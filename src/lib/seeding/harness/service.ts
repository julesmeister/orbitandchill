/* eslint-disable @typescript-eslint/no-unused-vars */
import { DiscussionService } from "@/db/services/discussionService";
import { createPreviewMapper, dbRepliesToThread, previewToContext, type PreviewDiscussion, type PreviewReply } from "./adapters";
import type { PersonaCard } from "./personas";
import { runThread } from "./runThread";
import type { ClientFactory } from "./server";
import { MOODS, type HarnessSummary, type LlmCallTrace, type Mood, type PlannedReply, type ThreadContext } from "./types";

export interface ThreadJob {
  preview?: PreviewDiscussion;
  discussionId?: string;
  count: number;
  maxDepth?: number;
  moodBias?: string;
  /** Put every new reply under this reply id. */
  targetReplyId?: string | null;
}

/** Events sent to the browser. Replies arrive already in preview shape. */
export type ClientEvent =
  | { type: "plan"; plan: Array<PlannedReply & { personaName: string }> }
  | { type: "reply"; ref: string; reply: PreviewReply }
  | { type: "retry"; ref: string; issues: string[]; attempt: number }
  | { type: "reply_failed"; ref: string; error: string }
  | { type: "trace"; trace: LlmCallTrace }
  | { type: "done"; summary: HarnessSummary }
  | { type: "error"; error: string };

const toIso = (value: unknown): string => {
  if (value === null || value === undefined) return new Date().toISOString();
  if (typeof value === "number") return new Date(value < 1e12 ? value * 1000 : value).toISOString();
  const date = new Date(value as string);
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
};

export async function loadJobContext(job: ThreadJob): Promise<{ context: ThreadContext; existingIds: Set<string> }> {
  if (job.preview) {
    const context = previewToContext(job.preview);
    return { context, existingIds: new Set(context.replies.map((r) => r.ref)) };
  }
  if (!job.discussionId) throw new Error("A preview discussion or a discussionId is required.");

  const discussion = await DiscussionService.getDiscussionById(job.discussionId);
  if (!discussion) throw new Error(`Discussion ${job.discussionId} not found.`);
  const replies = await DiscussionService.getRepliesWithAuthors(job.discussionId, 200, 0);
  const context: ThreadContext = {
    title: discussion.title,
    body: discussion.content || discussion.excerpt || "",
    category: discussion.category,
    tags: discussion.tags,
    authorName: discussion.authorName,
    createdAt: toIso(discussion.createdAt),
    replies: dbRepliesToThread(replies.map((r: any) => ({ ...r, createdAt: toIso(r.createdAt) }))),
  };
  return { context, existingIds: new Set(context.replies.map((r) => r.ref)) };
}

export async function* streamThreadJob(
  job: ThreadJob,
  factory: ClientFactory,
  personas: PersonaCard[],
  options: { concurrency?: number; temperature?: number; signal?: AbortSignal; context?: ThreadContext } = {},
): AsyncGenerator<ClientEvent> {
  const context = options.context ?? (await loadJobContext(job)).context;
  const toPreview = createPreviewMapper();
  const names = new Map(personas.map((p) => [p.userId, p.username]));
  const moodBias = (MOODS as string[]).includes(job.moodBias ?? "") ? (job.moodBias as Mood) : undefined;
  const targetRef = job.targetReplyId && context.replies.some((r) => r.ref === job.targetReplyId) ? job.targetReplyId : null;

  for await (const event of runThread({
    context,
    personas,
    count: Math.max(1, Math.min(25, Math.round(job.count))),
    maxDepth: Math.max(1, Math.min(5, job.maxDepth ?? 3)),
    moodBias,
    targetRef,
    createClient: factory.createClient,
    concurrency: options.concurrency ?? (factory.mode === "mock" ? 6 : 3),
    temperature: options.temperature,
    signal: options.signal,
  })) {
    if (event.type === "plan") {
      yield { type: "plan", plan: event.plan.map((p) => ({ ...p, personaName: names.get(p.personaId) ?? p.personaId })) };
    } else if (event.type === "reply") {
      yield { type: "reply", ref: event.reply.ref, reply: toPreview(event.reply) };
    } else {
      yield event;
    }
  }
}
