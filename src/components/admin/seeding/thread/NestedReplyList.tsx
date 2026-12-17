/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useMemo } from "react";
import { flattenReplyTree } from "@/utils/replyTree";
import type { FlatTreeNode, TreeReply } from "@/utils/replyTree";

const MAX_INDENT_DEPTH = 6;

export interface NestedReplyListProps<T extends TreeReply> {
  replies: T[];
  renderReply: (node: FlatTreeNode<T>) => React.ReactNode;
  /** When set, only the first N top-level threads (with all their children) are shown. */
  visibleThreads?: number;
  /** Receives how many replies the `visibleThreads` limit hides. */
  renderHidden?: (hiddenCount: number) => React.ReactNode;
}

/** Renders replies as a tree: children sit under their parent, indented with a start-edge connector. */
export default function NestedReplyList<T extends TreeReply>({ replies, renderReply, visibleThreads, renderHidden }: NestedReplyListProps<T>) {
  const nodes = useMemo(() => flattenReplyTree(replies), [replies]);
  const shown = visibleThreads == null ? nodes : nodes.filter((node) => node.rootIndex < visibleThreads);
  const hidden = nodes.length - shown.length;

  return (
    <div className="flex flex-col gap-3">
      {shown.map((node) => {
        const depth = Math.min(node.depth, MAX_INDENT_DEPTH);
        return (
          <div
            key={`${node.reply.id ?? "noid"}-${node.sourceIndex}`}
            style={depth > 0 ? { paddingInlineStart: `${(depth - 1) * 1.25}rem` } : undefined}
          >
            {depth > 0 ? <div className="border-s-2 border-separator-border ps-3">{renderReply(node)}</div> : renderReply(node)}
          </div>
        );
      })}
      {hidden > 0 && renderHidden ? renderHidden(hidden) : null}
    </div>
  );
}
