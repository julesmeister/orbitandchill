/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { RiCloseLine, RiSendPlaneLine, RiSparkling2Line } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { discussionRunKey } from "@/hooks/useThreadGenerator";
import type { useThreadGenerator } from "@/hooks/useThreadGenerator";
import type { PreviewReply } from "@/lib/seeding/harness/adapters";
import { useAdminStore } from "@/store/adminStore";
import { removeReplyAndReparent } from "@/utils/replyTree";
import { SeedingCard, SpinnerIcon } from "../seedingUi";
import NestedReplyList from "./NestedReplyList";
import ThreadGeneratorBar from "./ThreadGeneratorBar";
import ThreadRunPanel, { isRunActive } from "./ThreadRunPanel";
import { StanceChip, TooltipChip } from "./threadUi";

type GeneratorApi = Pick<ReturnType<typeof useThreadGenerator>, "runs" | "generateForDiscussion" | "cancel" | "clearRun">;

export interface ExistingDiscussionGeneratorProps {
  discussion: { id: string; title: string };
  generator: GeneratorApi;
  defaultCount: number;
  /** A bulk run is in progress; single runs are paused meanwhile. */
  isBulkRunning?: boolean;
  /** Called after replies were written to the database, to refetch the discussion. */
  onPublished: () => void;
  showLoadingToast: (title: string, message: string) => void;
  showSuccessToast: (title: string, message: string) => void;
  showErrorToast: (title: string, message: string) => void;
}

function DraftReply({ reply, onRemove }: { reply: PreviewReply; onRemove: (id: string) => void }) {
  const issues = reply.harness?.qualityIssues ?? [];
  return (
    <article className="flex items-start gap-3 rounded-xl border border-border-button-default bg-background-primary-default p-3">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-body-2-medium text-text-primary">{reply.authorName}</span>
          <StanceChip stance={reply.harness?.stance} />
          {issues.length > 0 && (
            <TooltipChip label={`${issues.length} quality ${issues.length === 1 ? "issue" : "issues"}`} details={issues} />
          )}
        </div>
        <p className="whitespace-pre-wrap text-body-2-regular text-text-secondary">{reply.content}</p>
      </div>
      <Button
        variant="ghost"
        size="xs"
        iconOnly
        leadingIcon={RiCloseLine}
        aria-label={`Remove draft reply by ${reply.authorName}`}
        onClick={() => onRemove(reply.id)}
      />
    </article>
  );
}

/** "Generate thread" for an existing discussion: drafts to review and publish, or publish straight away. */
export default function ExistingDiscussionGenerator({
  discussion,
  generator,
  defaultCount,
  isBulkRunning = false,
  onPublished,
  showLoadingToast,
  showSuccessToast,
  showErrorToast,
}: ExistingDiscussionGeneratorProps) {
  const key = discussionRunKey(discussion.id);
  const run = generator.runs[key];
  const active = isRunActive(run);
  const [removed, setRemoved] = useState<string[]>([]);
  const [publishing, setPublishing] = useState(false);

  // A new run starts with a fresh draft list.
  useEffect(() => {
    if (run?.status === "starting") setRemoved([]);
  }, [run?.status]);

  // Replies published by the server (publish: true) need the discussion refetched once.
  const onPublishedRef = useRef(onPublished);
  onPublishedRef.current = onPublished;
  const published = run?.published;
  useEffect(() => {
    if (published) onPublishedRef.current();
  }, [published]);

  const drafts = useMemo(
    () => removed.reduce((list, id) => removeReplyAndReparent(list, id), run?.drafts ?? []),
    [run?.drafts, removed],
  );
  const canPublishDrafts = !!run && !active && !run.published && drafts.length > 0;

  const handlePublishDrafts = async () => {
    setPublishing(true);
    showLoadingToast("Publishing replies", `Adding ${drafts.length} replies to "${discussion.title}"...`);
    try {
      const token = useAdminStore.getState().authToken;
      const response = await fetch("/api/admin/add-discussion-replies", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          discussionId: discussion.id,
          replies: drafts.map((d) => ({
            id: d.id,
            authorId: d.authorId,
            content: d.content,
            parentReplyId: d.parentReplyId ?? undefined,
          })),
        }),
      });
      const result = await response.json().catch(() => ({ success: false, error: `Request failed (${response.status})` }));
      if (!response.ok || !result.success) throw new Error(result.error || "Failed to publish replies");
      showSuccessToast("Replies published", result.message || `Published ${drafts.length} replies.`);
      generator.clearRun(key);
      onPublished();
    } catch (error) {
      showErrorToast("Publish failed", (error as Error).message);
    } finally {
      setPublishing(false);
    }
  };

  return (
    <SeedingCard
      title="Generate thread"
      description="Plan and write a natural thread of persona replies for this discussion."
      icon={RiSparkling2Line}
      bodyClassName="flex flex-col gap-4"
    >
      <ThreadGeneratorBar
        defaultCount={defaultCount}
        isRunning={active}
        isDisabled={isBulkRunning || publishing}
        showPublishToggle
        onGenerate={({ count, moodBias, publish }) => generator.generateForDiscussion(discussion.id, { count, moodBias, publish })}
        onCancel={() => generator.cancel(key)}
      />

      {run && <ThreadRunPanel run={run} onDismiss={publishing ? undefined : () => generator.clearRun(key)} />}

      {run && !run.published && drafts.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-body-medium text-text-primary">Draft replies ({drafts.length})</h4>
            <Button
              variant="primary"
              size="small"
              leadingIcon={publishing ? SpinnerIcon : RiSendPlaneLine}
              disabled={!canPublishDrafts || publishing}
              aria-busy={publishing || undefined}
              onClick={handlePublishDrafts}
            >
              {publishing ? "Publishing..." : `Publish ${drafts.length} ${drafts.length === 1 ? "reply" : "replies"}`}
            </Button>
          </div>
          <NestedReplyList
            replies={drafts}
            renderReply={({ reply }) => (
              <DraftReply reply={reply} onRemove={(id) => setRemoved((prev) => [...prev, id])} />
            )}
          />
        </div>
      )}
    </SeedingCard>
  );
}
