/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { RiChat3Line, RiReplyLine } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs";
import { stripHtmlTags } from "@/utils/textUtils";

interface Discussion {
  id: string;
  title: string;
  slug?: string;
  excerpt: string;
  category: string;
  createdAt: string;
  replies: number;
  views: number;
  upvotes: number;
}

interface Reply {
  id: string;
  discussionId: string;
  discussionSlug?: string;
  discussionTitle: string;
  content: string;
  createdAt: string;
  upvotes: number;
}

export default function UserDiscussionsSection({ userId }: { userId: string }) {
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUserContent = async () => {
      setIsLoading(true);
      try {
        const discussionsResponse = await fetch(`/api/discussions?authorId=${userId}`);
        if (discussionsResponse.ok) {
          const data = await discussionsResponse.json();
          setDiscussions(data.discussions || []);
        }
        const repliesResponse = await fetch(`/api/users/${userId}/replies`);
        if (repliesResponse.ok) {
          const data = await repliesResponse.json();
          setReplies(data.replies || []);
        }
      } catch (error) {
        console.error("Error fetching user content:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUserContent();
  }, [userId]);

  if (isLoading) {
    return <p className="p-6 text-body-2-regular text-text-secondary" aria-live="polite">Loading discussions and replies...</p>;
  }

  return (
    <div className="p-4 sm:p-6">
      <p className="mb-4 text-body-2-regular text-text-secondary">Discussions and replies</p>
      <Tabs defaultSelectedKey="discussions">
        <TabList aria-label="Forum activity">
          <Tab id="discussions">Discussions ({discussions.length})</Tab>
          <Tab id="replies">Replies ({replies.length})</Tab>
        </TabList>
        <TabPanel id="discussions">
          <div className="flex flex-col gap-3">
            {discussions.length === 0 ? (
              <div className="rounded-2xl bg-background-secondary-default p-8 text-center">
                <RiChat3Line aria-hidden="true" className="mx-auto mb-3 size-6 text-foreground-icon-secondary" />
                <h3 className="text-headline-medium text-text-primary">No discussions yet</h3>
                <p className="mt-1 text-body-2-regular text-text-secondary">Start a discussion to share your thoughts.</p>
              </div>
            ) : discussions.map((discussion) => (
              <Link key={discussion.id} href={`/discussions/${discussion.slug || discussion.id}`} className="group rounded-2xl border border-border-button-default p-4 transition-colors hover:bg-background-primary-hover outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h4 className="text-body-semibold text-text-primary group-hover:underline">{discussion.title}</h4>
                  <Chip color="purple" variant="caption">{discussion.category}</Chip>
                </div>
                <p className="mt-2 line-clamp-2 text-body-2-regular text-text-secondary">{stripHtmlTags(discussion.excerpt)}</p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-caption-1-regular text-text-secondary">
                  <span>{formatDistanceToNow(new Date(typeof discussion.createdAt === "number" ? discussion.createdAt * 1000 : discussion.createdAt))} ago</span>
                  <span>{discussion.replies} replies</span><span>{discussion.views} views</span><span>{discussion.upvotes} upvotes</span>
                </div>
              </Link>
            ))}
          </div>
        </TabPanel>
        <TabPanel id="replies">
          <div className="flex flex-col gap-3">
            {replies.length === 0 ? (
              <div className="rounded-2xl bg-background-secondary-default p-8 text-center">
                <RiReplyLine aria-hidden="true" className="mx-auto mb-3 size-6 text-foreground-icon-secondary" />
                <h3 className="text-headline-medium text-text-primary">No replies yet</h3>
                <p className="mt-1 text-body-2-regular text-text-secondary">Join discussions to share your insights.</p>
              </div>
            ) : replies.map((reply) => (
              <Link key={reply.id} href={`/discussions/${reply.discussionSlug || reply.discussionId}`} className="group rounded-2xl border border-border-button-default p-4 transition-colors hover:bg-background-primary-hover outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
                <p className="text-caption-1-regular text-text-secondary">Replied to:</p>
                <h4 className="text-body-semibold text-text-primary group-hover:underline">{reply.discussionTitle}</h4>
                <p className="mt-2 line-clamp-2 text-body-2-regular text-text-secondary">{stripHtmlTags(reply.content)}</p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-caption-1-regular text-text-secondary">
                  <span>{formatDistanceToNow(new Date(typeof reply.createdAt === "number" ? reply.createdAt * 1000 : reply.createdAt))} ago</span>
                  <span>{reply.upvotes} upvotes</span>
                </div>
              </Link>
            ))}
          </div>
        </TabPanel>
      </Tabs>
    </div>
  );
}
