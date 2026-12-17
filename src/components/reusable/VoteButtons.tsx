/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useCallback, useEffect, useState } from "react";
import { RiArrowDownSFill, RiArrowDownSLine, RiArrowUpSFill, RiArrowUpSLine } from "@remixicon/react";
import { ButtonGroup, ButtonGroupItem } from "@/components/base/buttons/button-group";
import { SpinnerGlyph } from "@/components/base/spinner/spinner";
import { useVoting } from "@/hooks/useVoting";
import { cx } from "@/utils/cx";

interface VoteButtonsProps {
  type?: "discussion" | "reply";
  id?: string;
  upvotes: number;
  downvotes?: number;
  userVote?: "up" | "down" | null;
  onUpvote?: () => void;
  onDownvote?: () => void;
  onAuthRequired?: () => void;
  onVoteSuccess?: (upvotes: number, downvotes: number) => void;
  size?: "sm" | "md" | "lg";
  layout?: "horizontal" | "vertical" | "compact";
  showDownvote?: boolean;
  showCount?: boolean;
  countPosition?: "center" | "right" | "below";
  useHook?: boolean;
  className?: string;
}

function LoadingIcon() {
  return <SpinnerGlyph size="sm" className="text-current" />;
}

export default function VoteButtons({
  type = "discussion",
  id,
  upvotes: initialUpvotes,
  downvotes: initialDownvotes,
  userVote: initialUserVote,
  onUpvote: manualOnUpvote,
  onDownvote: manualOnDownvote,
  onAuthRequired,
  onVoteSuccess,
  size = "md",
  layout = "horizontal",
  showDownvote = true,
  showCount = true,
  countPosition = "center",
  useHook = false,
  className,
}: VoteButtonsProps) {
  const [clickedButton, setClickedButton] = useState<"up" | "down" | null>(null);
  const votingHook = useVoting(type, id || "", initialUpvotes, initialDownvotes || 0, initialUserVote, {
    onVoteSuccess,
    onVoteError: (error) => {
      console.error("Vote error:", error);
      if (error.includes("logged in") && onAuthRequired) onAuthRequired();
    },
  });

  const upvotes = useHook && id ? votingHook.upvotes : initialUpvotes;
  const userVote = useHook && id ? votingHook.userVote : initialUserVote;
  const isVoting = useHook && id ? votingHook.isVoting : false;
  const buttonSize = size === "sm" ? "small" : "medium";

  const handleUpvote = useCallback(() => {
    setClickedButton("up");
    if (useHook && id) votingHook.handleUpvote();
    else manualOnUpvote?.();
  }, [useHook, id, votingHook, manualOnUpvote]);

  const handleDownvote = useCallback(() => {
    setClickedButton("down");
    if (useHook && id) votingHook.handleDownvote();
    else manualOnDownvote?.();
  }, [useHook, id, votingHook, manualOnDownvote]);

  useEffect(() => {
    if (!isVoting) setClickedButton(null);
  }, [isVoting]);

  const upvoteButton = (
    <ButtonGroupItem
      size={buttonSize}
      iconOnly
      leadingIcon={isVoting && clickedButton === "up" ? LoadingIcon : userVote === "up" ? RiArrowUpSFill : RiArrowUpSLine}
      aria-label="Upvote"
      aria-pressed={userVote === "up"}
      aria-busy={isVoting && clickedButton === "up"}
      selected={userVote === "up"}
      disabled={isVoting}
      onClick={handleUpvote}
      title="Upvote"
    />
  );
  const downvoteButton = showDownvote ? (
    <ButtonGroupItem
      size={buttonSize}
      iconOnly
      leadingIcon={isVoting && clickedButton === "down" ? LoadingIcon : userVote === "down" ? RiArrowDownSFill : RiArrowDownSLine}
      aria-label="Downvote"
      aria-pressed={userVote === "down"}
      aria-busy={isVoting && clickedButton === "down"}
      selected={userVote === "down"}
      disabled={isVoting}
      onClick={handleDownvote}
      title="Downvote"
    />
  ) : null;
  const voteCount = showCount ? (
    <span aria-live="polite" className="flex min-w-10 items-center justify-center bg-background-primary-default px-2 text-body-2-semibold tabular-nums text-text-secondary">
      {upvotes}{layout === "compact" ? <span className="ms-1">votes</span> : <span className="sr-only"> upvotes</span>}
    </span>
  ) : null;

  return (
    <ButtonGroup
      size={buttonSize}
      aria-label={type === "reply" ? "Rate this reply" : "Rate this discussion"}
      className={cx("w-fit", layout === "vertical" && "flex-col divide-x-0 divide-y", className)}
    >
      {upvoteButton}
      {(layout === "compact" || countPosition === "center") && voteCount}
      {layout !== "compact" && downvoteButton}
      {layout === "vertical" && countPosition === "below" && voteCount}
      {layout === "horizontal" && countPosition === "right" && voteCount}
    </ButtonGroup>
  );
}
