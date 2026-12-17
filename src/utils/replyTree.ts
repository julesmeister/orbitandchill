/* eslint-disable @typescript-eslint/no-unused-vars */

/** Minimal reply shape for threading: preview replies use `parentReplyId`, DB replies `parentId`. */
export interface TreeReply {
  id: string;
  parentReplyId?: string | null;
  parentId?: string | null;
}

export interface FlatTreeNode<T> {
  reply: T;
  /** Position of the reply in the original (unordered) array. */
  sourceIndex: number;
  depth: number;
  /** Index of the top-level thread this node belongs to. */
  rootIndex: number;
}

export const parentOf = (reply: TreeReply): string | null => reply.parentReplyId ?? reply.parentId ?? null;

/**
 * Orders replies depth-first so children follow their parent. Replies whose
 * parent is not in the list render top-level; array order is kept among siblings.
 */
export function flattenReplyTree<T extends TreeReply>(replies: T[]): FlatTreeNode<T>[] {
  const ids = new Set(replies.map((r) => r.id));
  const children = new Map<string, number[]>();
  const roots: number[] = [];

  replies.forEach((reply, index) => {
    const parent = parentOf(reply);
    if (parent && parent !== reply.id && ids.has(parent)) {
      const list = children.get(parent) ?? [];
      list.push(index);
      children.set(parent, list);
    } else {
      roots.push(index);
    }
  });

  const out: FlatTreeNode<T>[] = [];
  const visited = new Set<number>();
  const walk = (index: number, depth: number, rootIndex: number) => {
    if (visited.has(index)) return;
    visited.add(index);
    const reply = replies[index];
    out.push({ reply, sourceIndex: index, depth, rootIndex });
    for (const child of children.get(reply.id) ?? []) walk(child, depth + 1, rootIndex);
  };
  roots.forEach((index, rootIndex) => walk(index, 0, rootIndex));

  // Cycles leave nodes unreachable from any root; surface them top-level.
  let nextRoot = roots.length;
  replies.forEach((_, index) => {
    if (!visited.has(index)) walk(index, 0, nextRoot++);
  });
  return out;
}

/** Number of top-level threads (replies whose parent is not in the list). */
export function countThreads<T extends TreeReply>(replies: T[]): number {
  const ids = new Set(replies.map((r) => r.id));
  return replies.filter((r) => {
    const parent = parentOf(r);
    return !parent || parent === r.id || !ids.has(parent);
  }).length;
}

/** Moves the direct children of `replyId` up to its parent; the reply itself is kept. */
export function reparentChildren<T extends TreeReply>(replies: T[], replyId: string): T[] {
  const target = replies.find((r) => r.id === replyId);
  if (!target) return replies;
  const newParent = parentOf(target);
  return replies.map((r) => {
    if (r.id === replyId || parentOf(r) !== replyId) return r;
    const next = { ...r, parentReplyId: newParent };
    if ("parentId" in r) next.parentId = newParent;
    return next;
  });
}

/** Removes a reply and moves its direct children up to the removed reply's parent. */
export function removeReplyAndReparent<T extends TreeReply>(replies: T[], replyId: string): T[] {
  if (!replies.some((r) => r.id === replyId)) return replies;
  return reparentChildren(replies, replyId).filter((r) => r.id !== replyId);
}
