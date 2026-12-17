/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from "react";
import { Avatar } from "@/components/base/avatar/avatar";

export default function BlogByline({ author, avatar, date }: { author: string; avatar: string; date: Date }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const formattedDate = new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <div className="flex min-w-0 items-center gap-2">
      <Avatar size="md" src={failedSrc === avatar ? undefined : avatar || undefined} initials={author.slice(0, 1).toUpperCase()} alt="" onError={() => setFailedSrc(avatar)} />
      <div className="min-w-0">
        <p className="truncate text-body-2-semibold text-text-primary">{author}</p>
        <p className="text-caption-1-regular text-text-tertiary">{formattedDate}</p>
      </div>
    </div>
  );
}
