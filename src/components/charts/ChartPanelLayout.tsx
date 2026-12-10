/* eslint-disable @typescript-eslint/no-unused-vars */
import type { ReactNode } from "react";

interface ChartPanelLayoutProps {
  children: ReactNode;
  sidebar: ReactNode;
}

export default function ChartPanelLayout({ children, sidebar }: ChartPanelLayoutProps) {
  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-6">
      <div className="min-w-0 lg:col-span-4">{children}</div>
      <div className="flex min-w-0 flex-col gap-5 lg:col-span-2">{sidebar}</div>
    </div>
  );
}
