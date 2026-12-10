/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from "react";
import { Avatar } from "@/components/base/avatar/avatar";
import { useUserAvatar } from "@/hooks/useUserAvatar";

interface DiscussionAvatarProps {
  author: string;
  avatar?: string;
  preferredAvatar?: string;
  profilePictureUrl?: string;
  className?: string;
}

export default function DiscussionAvatar({ className, ...person }: DiscussionAvatarProps) {
  const { avatarSrc, initials } = useUserAvatar(person);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  return (
    <Avatar
      size="lg"
      className={className}
      src={avatarSrc && avatarSrc !== failedSrc ? avatarSrc : undefined}
      alt={`${person.author}'s avatar`}
      initials={initials}
      onErrorCapture={() => setFailedSrc(avatarSrc)}
    />
  );
}
