/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextRequest, NextResponse } from "next/server";
import { withAdminAuth } from "@/middleware/adminAuth";
import type { PreviewReply } from "@/lib/seeding/harness/adapters";
import { publishReplies } from "@/lib/seeding/harness/publish";
import { loadPersonaCards, resolveClientFactory } from "@/lib/seeding/harness/server";
import { loadJobContext, streamThreadJob, type ThreadJob } from "@/lib/seeding/harness/service";
import { ndjsonResponse } from "@/lib/seeding/harness/stream";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * Streams one planned thread as NDJSON:
 * start → plan → (reply | retry | reply_failed | trace)* → done [→ published]
 *
 * Body: { preview? | discussionId?, count, maxDepth?, moodBias?, targetReplyId?,
 *         activePersonas?, aiConfig?, temperature?, publish? }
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

  const job: ThreadJob = {
    preview: body.preview,
    discussionId: body.discussionId,
    count: Number(body.count) || 5,
    maxDepth: body.maxDepth,
    moodBias: body.moodBias,
    targetReplyId: body.targetReplyId ?? null,
  };
  if (!job.preview && !job.discussionId) {
    return NextResponse.json({ success: false, error: "preview or discussionId is required" }, { status: 400 });
  }

  let personas, factory, loaded;
  try {
    [personas, factory, loaded] = await Promise.all([
      loadPersonaCards(Array.isArray(body.activePersonas) ? body.activePersonas : []),
      // Leave headroom under maxDuration so terminal events and publishing still get out.
      resolveClientFactory(body.aiConfig ?? {}, { allowServerKey: true, deadline: Date.now() + (maxDuration - 45) * 1000 }),
      loadJobContext(job),
    ]);
    if (!personas.length) throw new Error("No seed personas found. Initialize seed users first.");
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 400 });
  }

  return ndjsonResponse(request, async (send, signal) => {
    send({ type: "start", mode: factory.mode, chain: factory.chain, personas: personas.length });
    const replies: PreviewReply[] = [];
    for await (const event of streamThreadJob(job, factory, personas, {
      signal,
      context: loaded.context,
      temperature: typeof body.temperature === "number" ? body.temperature : undefined,
    })) {
      send(event);
      if (event.type === "reply") replies.push(event.reply);
    }
    if (body.publish && job.discussionId && replies.length && !signal.aborted) {
      const result = await publishReplies(job.discussionId, replies, { existingIds: loaded.existingIds });
      send({ type: "published", discussionId: job.discussionId, ...result });
    }
  });
}
