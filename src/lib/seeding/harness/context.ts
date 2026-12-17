/* eslint-disable @typescript-eslint/no-unused-vars */
import type { ThreadContext, ThreadReply } from "./types";

const clip = (text: string, max: number) => (text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`);

/** Keeps the opening and the ending of long posts; the middle is usually the least quotable. */
export function clipBody(body: string, max = 3500): string {
  const clean = body.replace(/<[^>]+>/g, " ").replace(/\s+\n/g, "\n").trim();
  if (clean.length <= max) return clean;
  const head = Math.round(max * 0.7);
  return `${clean.slice(0, head).trimEnd()}\n[…]\n${clean.slice(clean.length - (max - head)).trimStart()}`;
}

function childrenOf(replies: ThreadReply[], parentRef: string | null) {
  return replies.filter((r) => (r.parentRef ?? null) === parentRef);
}

/** Indented, ref-labelled thread so the model can target specific replies. */
export function renderReplies(replies: ThreadReply[], maxReplies = 30, maxChars = 420): string {
  if (!replies.length) return "(no replies yet)";
  const known = new Set(replies.map((r) => r.ref));
  // Orphans (parent not in this view) render as top-level.
  const normalized = replies.map((r) => (r.parentRef && !known.has(r.parentRef) ? { ...r, parentRef: null } : r));
  const lines: string[] = [];
  const walk = (parent: string | null, depth: number) => {
    for (const reply of childrenOf(normalized, parent)) {
      if (lines.length >= maxReplies) return;
      lines.push(`${"  ".repeat(depth)}[${reply.ref}] ${reply.authorName}: ${clip(reply.content.replace(/\s+/g, " "), maxChars)}`);
      walk(reply.ref, depth + 1);
    }
  };
  walk(null, 0);
  if (replies.length > lines.length) lines.push(`(…${replies.length - lines.length} more replies not shown)`);
  return lines.join("\n");
}

export function renderThread(ctx: ThreadContext, opts: { bodyChars?: number; maxReplies?: number } = {}): string {
  const meta = [ctx.category && `Category: ${ctx.category}`, ctx.tags?.length && `Tags: ${ctx.tags.join(", ")}`]
    .filter(Boolean)
    .join(" · ");
  return [
    `TITLE: ${ctx.title}`,
    ctx.authorName ? `POSTED BY: ${ctx.authorName}` : null,
    meta || null,
    "",
    "POST:",
    clipBody(ctx.body, opts.bodyChars),
    "",
    "REPLIES SO FAR:",
    renderReplies(ctx.replies, opts.maxReplies),
  ]
    .filter((line) => line !== null)
    .join("\n");
}

export function depthOf(ref: string | null, byRef: Map<string, { parentRef: string | null }>): number {
  let depth = 0;
  let cursor = ref;
  const seen = new Set<string>();
  while (cursor && byRef.has(cursor) && !seen.has(cursor)) {
    seen.add(cursor);
    depth++;
    cursor = byRef.get(cursor)!.parentRef;
  }
  return depth;
}
