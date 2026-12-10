/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import Link from "next/link";
import { useState } from "react";
import { RiChat3Line, RiEyeLine, RiHeartLine, RiTimeLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalHeader } from "@/components/base/modal/modal";
import DiscussionAvatar from "@/components/discussions/DiscussionAvatar";
import VoteButtons from "@/components/reusable/VoteButtons";
import type { DiscussionTemp } from "@/types/threads";
import type { FirstImageData } from "./DiscussionContent";

interface DiscussionSidebarProps {
  discussion: DiscussionTemp;
  relatedDiscussions: DiscussionTemp[];
  firstImage?: FirstImageData | null;
}

function formatDate(value: string | Date | number) {
  const date = new Date(typeof value === "number" ? value * 1000 : value);
  return Number.isNaN(date.getTime()) ? "Recently" : date.toLocaleDateString("en-US", {
    year: "numeric", month: "short", day: "numeric",
  });
}

export default function DiscussionSidebar({ discussion, relatedDiscussions, firstImage }: DiscussionSidebarProps) {
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const words = (discussion.content || discussion.excerpt || "").replace(/<[^>]*>/g, "").trim().split(/\s+/).length;
  const metrics = [
    { label: "Views", value: discussion.views.toLocaleString(), icon: RiEyeLine },
    { label: "Replies", value: discussion.replies.toLocaleString(), icon: RiChat3Line },
    { label: "Upvotes", value: discussion.upvotes.toLocaleString(), icon: RiHeartLine },
    { label: "Reading time", value: `${Math.max(1, Math.ceil(words / 200))} min`, icon: RiTimeLine },
  ];

  return (
    <aside aria-label="Discussion details" className="flex flex-col gap-4 lg:sticky lg:top-6">
      {firstImage && (
        <div className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default shadow-xs">
          <img src={firstImage.url} alt={firstImage.alt || "Discussion featured image"} className="h-auto w-full object-cover" />
          <div className="p-3">
            <Button variant="secondary" size="small" onClick={() => setShowImageModal(true)}>View full image</Button>
          </div>
        </div>
      )}

      <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-xs">
        <p className="text-caption-1-semibold text-text-tertiary">DISCUSSION AUTHOR</p>
        <div className="mt-4 flex items-center gap-3">
          <DiscussionAvatar author={discussion.author} avatar={discussion.avatar} preferredAvatar={discussion.preferredAvatar} profilePictureUrl={discussion.profilePictureUrl} className="size-12" />
          <div className="min-w-0">
            <p className="break-words text-body-semibold text-text-primary">{discussion.author}</p>
            <p className="text-body-2-regular text-text-secondary">Started this conversation</p>
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-3 border-t border-separator-border pt-4 text-body-2-regular">
          <div className="flex justify-between gap-3"><span className="text-text-secondary">Created</span><span className="text-end text-text-primary">{formatDate(discussion.createdAt || discussion.lastActivity)}</span></div>
          <div className="flex justify-between gap-3"><span className="text-text-secondary">Last activity</span><span className="text-end text-text-primary">{formatDate(discussion.lastActivity)}</span></div>
        </div>
      </div>

      <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-xs">
        <h2 className="text-headline-semibold text-text-primary">Conversation at a glance</h2>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {metrics.map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-xl bg-background-secondary-default p-3">
              <Icon aria-hidden="true" className="size-4 text-foreground-icon-secondary" />
              <p className="mt-2 text-title-3-semibold text-text-primary">{value}</p>
              <p className="text-caption-1-regular text-text-secondary">{label}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-2xl border border-separator-border bg-background-secondary-default p-4">
          <h3 className="text-body-semibold text-text-primary">Rate this discussion</h3>
          <p className="mt-1 text-body-2-regular text-text-secondary">
            {showAuthPrompt ? "Creating anonymous user session... Please try voting again." : "Help the community discover helpful conversations."}
          </p>
          <div className="mt-3">
            <VoteButtons type="discussion" id={discussion.id} upvotes={discussion.upvotes} downvotes={discussion.downvotes} size="md" userVote={discussion.userVote} useHook onAuthRequired={() => setShowAuthPrompt(true)} />
          </div>
        </div>
      </div>

      {relatedDiscussions.length > 0 && (
        <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-xs">
          <h2 className="text-headline-semibold text-text-primary">Related discussions</h2>
          <div className="mt-3 flex flex-col gap-2">
            {relatedDiscussions.slice(0, 3).map((related) => (
              <Link key={related.id} href={`/discussions/${related.slug || related.id}`} className="rounded-xl bg-background-secondary-default p-3 text-body-medium text-text-primary hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
                {related.title}
              </Link>
            ))}
          </div>
        </div>
      )}

      {showImageModal && firstImage && (
        <Modal isOpen isDismissable size="xl" onOpenChange={(open) => { if (!open) setShowImageModal(false); }}>
          <ModalHeader title={firstImage.alt || "Discussion featured image"} />
          <ModalBody>
            <img src={firstImage.url} alt={firstImage.alt || "Discussion featured image"} className="mx-auto max-h-[70vh] max-w-full rounded-xl object-contain" />
          </ModalBody>
        </Modal>
      )}
    </aside>
  );
}
