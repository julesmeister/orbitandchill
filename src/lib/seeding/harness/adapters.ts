/* eslint-disable @typescript-eslint/no-unused-vars */
import type { HarnessReply, ThreadContext, ThreadReply } from "./types";

/** Shape of a reply inside the seeding preview (localStorage `seeding_preview_content`). */
export interface PreviewReply {
  id: string;
  content: string;
  authorName: string;
  authorId: string;
  avatar: string;
  timestamp: string;
  createdAt: string;
  scheduledDelay: number;
  upvotes: number;
  downvotes: number;
  reactionType: string;
  addingValue?: string;
  aiGenerated: boolean;
  writingStyle?: string;
  userExpertise?: string[];
  parentReplyId?: string | null;
  isTemporary?: boolean;
  harness?: {
    stance: string;
    point: string;
    model: string;
    attempts: number;
    qualityIssues: string[];
  };
}

export interface PreviewDiscussion {
  id?: string;
  transformedTitle: string;
  transformedContent?: string;
  content?: string;
  category?: string;
  tags?: string[];
  assignedAuthor?: string;
  createdAt?: string;
  replies?: PreviewReply[];
}

export function previewToContext(item: PreviewDiscussion): ThreadContext {
  return {
    title: item.transformedTitle,
    body: item.transformedContent || item.content || "",
    category: item.category,
    tags: item.tags,
    authorName: item.assignedAuthor,
    createdAt: item.createdAt || new Date().toISOString(),
    replies: (item.replies ?? []).map((r) => ({
      ref: r.id,
      authorId: r.authorId,
      authorName: r.authorName,
      content: r.content,
      parentRef: r.parentReplyId ?? null,
      createdAt: r.createdAt,
    })),
  };
}

export const newReplyId = () => `reply_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;

/**
 * Harness refs ("p1"…) are only unique within one run; this maps them to
 * stable preview ids and rewrites parent links accordingly.
 */
export function createPreviewMapper() {
  const ids = new Map<string, string>();
  return (reply: HarnessReply): PreviewReply => {
    const id = newReplyId();
    ids.set(reply.ref, id);
    const parentReplyId = reply.parentRef ? ids.get(reply.parentRef) ?? reply.parentRef : null;
    return {
      id,
      content: reply.content,
      authorName: reply.authorName,
      authorId: reply.authorId,
      avatar: reply.avatar,
      timestamp: reply.createdAt!,
      createdAt: reply.createdAt!,
      scheduledDelay: reply.scheduledDelayMinutes,
      upvotes: reply.upvotes,
      downvotes: reply.downvotes,
      reactionType: reply.plan.mood,
      addingValue: reply.plan.point,
      aiGenerated: true,
      writingStyle: reply.writingStyle,
      userExpertise: reply.expertise,
      parentReplyId,
      isTemporary: true,
      harness: {
        stance: reply.plan.stance,
        point: reply.plan.point,
        model: reply.model,
        attempts: reply.attempts,
        qualityIssues: reply.qualityIssues,
      },
    };
  };
}

/** Existing DB replies → thread replies (management tab). */
export function dbRepliesToThread(
  replies: Array<{ id: string; content: string; authorId?: string | null; authorName?: string | null; author?: string; parentReplyId?: string | null; createdAt?: string | number | Date }>,
): ThreadReply[] {
  return replies.map((r) => ({
    ref: r.id,
    authorId: r.authorId ?? "anonymous",
    authorName: r.authorName ?? r.author ?? "Member",
    content: r.content,
    parentRef: r.parentReplyId ?? null,
    createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : undefined,
  }));
}
