/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextRequest, NextResponse } from "next/server";
import { withAdminAuth } from "@/middleware/adminAuth";
import { updateSeedingBatch } from "@/db/services/seedUserService";
import type { PreviewDiscussion, PreviewReply } from "@/lib/seeding/harness/adapters";
import { publishReplies } from "@/lib/seeding/harness/publish";
import { loadPersonaCards, resolveClientFactory } from "@/lib/seeding/harness/server";
import { loadJobContext, streamThreadJob } from "@/lib/seeding/harness/service";
import { ndjsonResponse } from "@/lib/seeding/harness/stream";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

interface BulkItem {
  key: string;
  preview?: PreviewDiscussion;
  discussionId?: string;
  count?: number;
}

/**
 * Seeds many discussions in one run. Events are the thread events tagged with
 * the item `key`, plus item_start / item_done / item_error and a final bulk_done.
 *
 * Body: { items: BulkItem[], repliesPerDiscussion?: {min,max}, maxDepth?, moodBias?,
 *         activePersonas?, aiConfig?, temperature?, publish?, batchId?, parallelDiscussions? }
 * With `publish`, items that have a discussionId are written to the database as they finish.
 */
export async function POST(request: NextRequest) {
  const auth = await withAdminAuth(request);
  if (!auth.success) return auth.response;

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const items: BulkItem[] = Array.isArray(body.items) ? body.items.filter((i: BulkItem) => i && i.key && (i.preview || i.discussionId)) : [];
  if (!items.length) return NextResponse.json({ success: false, error: "items[] is required" }, { status: 400 });
  if (items.length > 50) return NextResponse.json({ success: false, error: "At most 50 discussions per run" }, { status: 400 });

  const deadline = Date.now() + (maxDuration - 45) * 1000;
  let personas, factory;
  try {
    [personas, factory] = await Promise.all([
      loadPersonaCards(Array.isArray(body.activePersonas) ? body.activePersonas : []),
      resolveClientFactory(body.aiConfig ?? {}, { allowServerKey: true, deadline }),
    ]);
    if (!personas.length) throw new Error("No seed personas found. Initialize seed users first.");
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 400 });
  }

  const min = Math.max(1, Number(body.repliesPerDiscussion?.min) || 4);
  const max = Math.max(min, Number(body.repliesPerDiscussion?.max) || 8);
  // Free tiers rate-limit per minute; two threads at a time keeps ~4-6 calls in flight.
  const parallel = Math.max(1, Math.min(4, Number(body.parallelDiscussions) || (factory.mode === "mock" ? 4 : 2)));

  return ndjsonResponse(request, async (send, signal) => {
    send({ type: "bulk_start", mode: factory.mode, chain: factory.chain, items: items.length });
    const totals = { discussions: 0, replies: 0, failed: 0, published: 0, costUsd: 0, errors: [] as string[] };
    const queue = [...items];

    const runItem = async (item: BulkItem) => {
      const count = item.count ?? min + Math.floor(Math.random() * (max - min + 1));
      send({ type: "item_start", key: item.key, count });
      try {
        const loaded = await loadJobContext({ preview: item.preview, discussionId: item.discussionId, count });
        const replies: PreviewReply[] = [];
        for await (const event of streamThreadJob(
          { preview: item.preview, discussionId: item.discussionId, count, maxDepth: body.maxDepth, moodBias: body.moodBias },
          factory,
          personas,
          { signal, context: loaded.context, concurrency: factory.mode === "mock" ? 6 : 2, temperature: body.temperature },
        )) {
          if (event.type === "trace") continue; // keep bulk streams light
          send({ key: item.key, ...event });
          if (event.type === "reply") replies.push(event.reply);
          if (event.type === "reply_failed") totals.failed++;
          if (event.type === "done") totals.costUsd += event.summary.costUsd;
          if (event.type === "error") throw new Error(event.error);
        }
        totals.discussions++;
        totals.replies += replies.length;
        if (body.publish && item.discussionId && replies.length && !signal.aborted) {
          const result = await publishReplies(item.discussionId, replies, { existingIds: loaded.existingIds });
          totals.published += result.created;
          send({ type: "published", key: item.key, discussionId: item.discussionId, ...result });
        }
        send({ type: "item_done", key: item.key, replies: replies.length });
      } catch (error) {
        const message = (error as Error).message;
        totals.errors.push(`${item.key}: ${message}`);
        send({ type: "item_error", key: item.key, error: message });
        // A dead key or exhausted model chain will fail every remaining item the same way.
        if (/401|All models failed/.test(message)) skipRemaining(`Skipped: ${message}`);
      }
    };

    // Every item gets a terminal event, so the client never shows a run stuck "starting".
    const skipRemaining = (reason: string) => {
      for (const skipped of queue.splice(0)) {
        totals.errors.push(`${skipped.key}: ${reason}`);
        send({ type: "item_error", key: skipped.key, error: reason });
      }
    };

    await Promise.all(
      Array.from({ length: Math.min(parallel, queue.length) }, async () => {
        while (queue.length && !signal.aborted) {
          // Don't start a thread that cannot finish inside this request.
          if (deadline - Date.now() < 75_000) {
            skipRemaining("Skipped: time limit for this run reached. Run again for the remaining discussions.");
            break;
          }
          await runItem(queue.shift()!);
        }
      }),
    );
    if (signal.aborted) skipRemaining("Cancelled");

    if (body.batchId) {
      await updateSeedingBatch(body.batchId, { repliesCreated: totals.replies } as never).catch(() => {});
    }
    send({ type: "bulk_done", totals: { ...totals, costUsd: Number(totals.costUsd.toFixed(6)) } });
  });
}
