/* eslint-disable @typescript-eslint/no-unused-vars */
import { Skeleton } from "@/components/base/skeleton/skeleton";

const ROWS = Array.from({ length: 6 }, (_, index) => index);

export function UserRowsSkeleton({ rows = ROWS.length }: { rows?: number }) {
  return (
    <div aria-hidden className="flex flex-col">
      {ROWS.slice(0, rows).map((row) => (
        <div key={row} className="flex items-center gap-3 border-b border-separator-border px-4 py-3 last:border-b-0 md:px-6">
          <Skeleton shape="circle" className="size-8 shrink-0" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton shape="text" className="h-3.5 w-40" />
            <Skeleton shape="text" className="h-3 w-64" />
          </div>
          <Skeleton className="h-6 w-14 rounded-md" />
          <Skeleton shape="text" className="h-3.5 w-8" />
          <Skeleton shape="text" className="h-3.5 w-8" />
          <Skeleton className="h-8 w-24 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

export default function UsersLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading users"
      className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default"
    >
      <div className="flex flex-col gap-2 border-b border-separator-border px-4 py-4 md:px-6">
        <Skeleton shape="text" className="h-5 w-40" />
        <Skeleton shape="text" className="h-3.5 w-72" />
      </div>
      <div className="flex flex-wrap gap-3 border-b border-separator-border bg-background-secondary-default px-4 py-3 md:px-6">
        <Skeleton className="h-9 w-24 rounded-2lg" />
        <Skeleton className="h-9 w-40 rounded-2lg" />
        <Skeleton className="h-9 w-36 rounded-2lg" />
        <Skeleton className="h-9 min-w-48 flex-1 rounded-full" />
      </div>
      <UserRowsSkeleton />
    </div>
  );
}
