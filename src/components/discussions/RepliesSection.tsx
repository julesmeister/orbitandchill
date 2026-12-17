/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useEffect, useState } from "react";
import { RiChat3Line, RiRefreshLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Skeleton } from "@/components/base/skeleton/skeleton";
import DiscussionAvatar from "@/components/discussions/DiscussionAvatar";
import ThreadingLines from "@/components/threading/ThreadingLines";
import VoteButtons from "@/components/reusable/VoteButtons";
import type { Reply } from "@/types/threads";

interface RepliesSectionProps {
  discussionId: string;
  onReplyToComment: (replyId: string, authorName: string) => void;
  onReplyCountChange?: (count: number) => void;
}

function ReplyCard({ reply, nested, onReplyToComment }: {
  reply: Reply;
  nested?: boolean;
  onReplyToComment: RepliesSectionProps["onReplyToComment"];
}) {
  return (
    <article className="rounded-2xl border border-border-button-default bg-background-primary-default p-4" itemScope itemType="https://schema.org/Comment">
      <div className="flex items-start gap-3">
        <DiscussionAvatar author={reply.author} avatar={reply.avatar} preferredAvatar={reply.preferredAvatar} profilePictureUrl={reply.profilePictureUrl} className={nested ? "size-9" : "size-10"} />
        <div className="min-w-0 flex-1">
          <header className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-body-semibold text-text-primary" itemProp="author">{reply.author}</span>
            {nested && reply.replyToAuthor && <span className="text-caption-1-regular text-text-secondary">replying to {reply.replyToAuthor}</span>}
            <time className="text-caption-1-regular text-text-tertiary" itemProp="dateCreated">{reply.timestamp}</time>
          </header>
          <p itemProp="text" className="mt-2 whitespace-pre-wrap break-words text-body-regular text-text-primary">{reply.content}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <VoteButtons type="reply" id={reply.id} upvotes={reply.upvotes} downvotes={reply.downvotes} size={nested ? "sm" : "md"} userVote={reply.userVote} useHook />
            <Button variant="ghost" size="small" leadingIcon={RiChat3Line} onClick={() => onReplyToComment(reply.id, reply.author)}>Reply</Button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function RepliesSection({ discussionId, onReplyToComment, onReplyCountChange }: RepliesSectionProps) {
  const [replies, setReplies] = useState<Reply[]>([]);
  const [totalReplies, setTotalReplies] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshReplies = async (useCache = true) => {
    try {
      const response = await fetch(`/api/discussions/${discussionId}/replies`, {
        headers: { "Cache-Control": useCache ? "max-age=60" : "no-cache", Accept: "application/json" },
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.error || "Failed to fetch replies");
      setReplies(data.replies || []);
      setTotalReplies(data.total || 0);
      setError(null);
      onReplyCountChange?.(data.total || 0);
    } catch (err) {
      console.error("Error refreshing replies:", err);
      setError("Failed to load replies");
    }
  };

  useEffect(() => {
    if (discussionId) {
      setLoading(true);
      refreshReplies().finally(() => setLoading(false));
    }
    // Fetch again only when the discussion changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [discussionId]);

  return (
    <section className="bg-background-primary-default p-5 sm:p-8">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-title-3-semibold text-text-primary">{loading ? "Replies" : `${totalReplies} ${totalReplies === 1 ? "reply" : "replies"}`}</h2>
          <p className="mt-1 text-body-2-regular text-text-secondary">Continue the conversation with the community.</p>
        </div>
        {!loading && !error && totalReplies > 0 && (
          <Button variant="secondary" size="small" leadingIcon={RiRefreshLine} onClick={() => refreshReplies()} title="Refresh replies">Refresh</Button>
        )}
      </header>

      {loading ? (
        <div className="flex flex-col gap-3" aria-label="Loading replies">
          {[1, 2, 3].map((item) => (
            <div key={item} className="flex gap-3 rounded-2xl border border-border-button-default p-4">
              <Skeleton className="size-10 rounded-full" />
              <div className="flex flex-1 flex-col gap-3"><Skeleton className="h-4 w-32" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-2/3" /></div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl bg-background-secondary-default p-6 text-center">
          <p className="text-body-regular text-text-secondary">{error}</p>
          <Button variant="secondary" className="mt-4" onClick={() => refreshReplies(false)}>Try again</Button>
        </div>
      ) : totalReplies === 0 ? (
        <div className="rounded-2xl bg-background-secondary-default px-5 py-10 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-background-primary-default"><RiChat3Line aria-hidden="true" className="size-6 text-foreground-icon-secondary" /></div>
          <h3 className="mt-4 text-headline-semibold text-text-primary">Start the conversation</h3>
          <p className="mt-2 text-body-2-regular text-text-secondary">No replies yet. Share your thoughts or ask a question.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {replies.map((reply) => (
            <div key={reply.id}>
              <ReplyCard reply={reply} onReplyToComment={onReplyToComment} />
              {reply.children && reply.children.length > 0 && (
                <div className="relative ms-8 mt-4 sm:ms-16">
                  {reply.children.map((child, index) => (
                    <div key={child.id} className="relative mb-4">
                      <div className="pointer-events-none absolute inset-0 rtl:-scale-x-100">
                        <ThreadingLines isNested isLastChild={index === (reply.children?.length ?? 0) - 1} hasMoreSiblings={index < (reply.children?.length ?? 0) - 1} />
                      </div>
                      <div className="ms-4"><ReplyCard reply={child} nested onReplyToComment={onReplyToComment} /></div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
