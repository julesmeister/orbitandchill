/* eslint-disable @typescript-eslint/no-unused-vars */
import { createReply } from "@/db/services/seedUserService";
import type { PreviewReply } from "./adapters";

export interface PublishResult {
  created: number;
  votes: number;
  /** preview/temporary id → database id */
  idMap: Record<string, string>;
  errors: string[];
}

/** Parents before children, then chronological, so parent ids exist when children are inserted. */
export function orderForPublish<T extends { id: string; parentReplyId?: string | null; createdAt?: string }>(replies: T[]): T[] {
  const ids = new Set(replies.map((r) => r.id));
  const time = (r: T) => (r.createdAt ? new Date(r.createdAt).getTime() : 0);
  const remaining = [...replies].sort((a, b) => time(a) - time(b));
  const placed = new Set<string>();
  const out: T[] = [];
  while (remaining.length) {
    const index = remaining.findIndex((r) => !r.parentReplyId || !ids.has(r.parentReplyId) || placed.has(r.parentReplyId));
    // A cycle should be impossible; fall back to time order rather than loop forever.
    const [next] = remaining.splice(index === -1 ? 0 : index, 1);
    placed.add(next.id);
    out.push(next);
  }
  return out;
}

export async function publishReplies(
  discussionId: string,
  replies: PreviewReply[],
  options: { existingIds?: Set<string>; avatarFor?: (authorId: string) => string } = {},
): Promise<PublishResult> {
  const result: PublishResult = { created: 0, votes: 0, idMap: {}, errors: [] };
  const byId = new Map(replies.map((r) => [r.id, r]));
  // Closest ancestor that actually exists in the database (published now, or already there).
  const resolveParent = (parentId: string | null | undefined): string | null => {
    const seen = new Set<string>();
    let cursor = parentId ?? null;
    while (cursor && !seen.has(cursor)) {
      seen.add(cursor);
      if (result.idMap[cursor]) return result.idMap[cursor];
      if (options.existingIds?.has(cursor)) return cursor;
      cursor = byId.get(cursor)?.parentReplyId ?? null;
    }
    return null;
  };
  for (const reply of orderForPublish(replies)) {
    const parent = resolveParent(reply.parentReplyId);
    const scheduled = reply.createdAt ? new Date(reply.createdAt) : new Date();
    const upvotes = reply.upvotes ?? Math.floor(Math.random() * 20) + 1;
    const downvotes = reply.downvotes ?? Math.floor(Math.random() * 3);
    const id = await createReply({
      discussionId,
      content: reply.content,
      authorName: reply.authorName,
      authorId: reply.authorId,
      authorAvatar: options.avatarFor?.(reply.authorId) ?? reply.avatar,
      upvotes,
      downvotes,
      parentReplyId: parent,
      scheduledCreatedAt: Math.floor(scheduled.getTime() / 1000),
    });
    if (id) {
      result.idMap[reply.id] = id;
      result.created++;
      result.votes += upvotes + downvotes;
    } else {
      result.errors.push(`Failed to create reply by ${reply.authorName}`);
    }
  }
  return result;
}
