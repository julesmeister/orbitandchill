/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import Link from "next/link";

interface DiscussionDetailErrorProps {
  error: string | null;
}

export default function DiscussionDetailError({ error }: DiscussionDetailErrorProps) {
  return (
    <div className="min-h-screen bg-background-secondary-default flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-text-primary mb-4">
          {error || 'Discussion Not Found'}
        </h2>
        <Link
          href="/discussions"
          className="text-accent-600 hover:text-accent-700"
        >
          ← Back to Discussions
        </Link>
      </div>
    </div>
  );
}