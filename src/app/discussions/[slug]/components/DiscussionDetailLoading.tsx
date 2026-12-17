/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Skeleton } from "@/components/base/skeleton/skeleton";

export default function DiscussionDetailLoading() {
  return (
    <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen bg-background-full px-4 py-6 md:px-8 lg:px-12" aria-label="Loading discussion" aria-busy="true">
      <div className="flex flex-col gap-4">
        <Skeleton className="h-9 w-36" />
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-10 w-2/3" />
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-4">
        <div className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-8 lg:col-span-3">
          <Skeleton className="h-4 w-1/3" />
          {[1, 2, 3, 4].map((item) => <Skeleton key={item} className="h-4 w-full" />)}
          <Skeleton className="h-4 w-2/3" />
        </div>
        <div className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="size-12 rounded-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    </div>
  );
}
