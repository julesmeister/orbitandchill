/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Skeleton } from "@/components/base/skeleton/skeleton";

export default function DiscussionsLoadingState() {
  return (
    <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen bg-background-full px-4 py-8 lg:px-12" aria-label="Loading discussions" aria-busy="true">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-10 w-64 max-w-full" />
        <Skeleton className="h-4 w-80 max-w-full" />
        <Skeleton className="mt-4 h-10 w-full" />
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-4">
        <div className="hidden rounded-3xl border border-border-button-default bg-background-primary-default p-5 lg:block">
          <Skeleton className="h-6 w-32" />
          <div className="mt-5 flex flex-col gap-4">{[1, 2, 3, 4, 5].map((item) => <Skeleton key={item} className="h-8 w-full" />)}</div>
        </div>
        <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-5 lg:col-span-3">
          <Skeleton className="h-6 w-40" />
          <div className="mt-5 flex flex-col gap-6">
            {[1, 2, 3].map((item) => (
              <div key={item} className="flex flex-col gap-3 border-t border-separator-border pt-5">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
