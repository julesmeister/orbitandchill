/* eslint-disable @typescript-eslint/no-unused-vars */
import type { ReactNode } from "react";
import { cx } from "@/utils/cx";

export function InterpretationCard({ children }: { children: ReactNode }) {
  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-secondary-default p-4 sm:p-5">
      {children}
    </article>
  );
}

export function InterpretationDescription({ children, preview = false }: { children: ReactNode; preview?: boolean }) {
  return (
    <div className="rounded-xl border border-separator-border bg-background-primary-default p-4">
      <p className={cx("text-body-regular text-text-primary", preview && "line-clamp-2")}>{children}</p>
    </div>
  );
}
