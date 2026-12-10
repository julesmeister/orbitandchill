/* eslint-disable @typescript-eslint/no-unused-vars */
import { memo } from 'react';
import type { ReactNode } from 'react';
import { cx } from '@/utils/cx';

export const PANEL_CLASS =
  'rounded-3xl border border-border-button-default bg-background-primary-default';

interface AdminPanelProps {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
  children?: ReactNode;
}

export function AdminPanel({ title, description, actions, className, children }: AdminPanelProps) {
  return (
    <section className={cx(PANEL_CLASS, 'flex min-w-0 flex-col gap-5 p-5 sm:p-6', className)}>
      {(title || actions) && (
        <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 flex-col gap-0.5">
            {title && <h3 className="text-headline-medium text-text-primary">{title}</h3>}
            {description && <p className="text-body-2-regular text-text-tertiary">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

interface StatRowProps {
  label: ReactNode;
  value: ReactNode;
  /** Background class for the leading dot, e.g. `bg-chart-4-active`. */
  dotClassName?: string;
}

export const StatRow = memo(function StatRow({ label, value, dotClassName }: StatRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-background-secondary-default px-4 py-3">
      <span className="flex min-w-0 items-center gap-2 text-body-medium text-text-secondary">
        {dotClassName && <span aria-hidden className={cx('size-2 shrink-0 rounded-full', dotClassName)} />}
        <span className="truncate">{label}</span>
      </span>
      <span className="shrink-0 text-body-semibold text-text-primary tabular-nums">{value}</span>
    </div>
  );
});

export function EmptyPanelState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl bg-background-secondary-default px-4 py-6 text-center text-body-regular text-text-tertiary">
      {children}
    </div>
  );
}
