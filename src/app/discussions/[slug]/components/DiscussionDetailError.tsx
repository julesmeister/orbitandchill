/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import Link from "next/link";
import { RiArrowLeftSLine } from "@remixicon/react";
import { ButtonLink } from "@/components/base/buttons/button";

interface DiscussionDetailErrorProps {
  error: string | null;
}

export default function DiscussionDetailError({ error }: DiscussionDetailErrorProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background-full p-4">
      <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-8 text-center shadow-xs">
        <h2 className="mb-4 text-title-2-semibold text-text-primary">
          {error || 'Discussion Not Found'}
        </h2>
        <Link href="/discussions" legacyBehavior passHref><ButtonLink variant="secondary" leadingIcon={RiArrowLeftSLine}>Back to discussions</ButtonLink></Link>
      </div>
    </div>
  );
}