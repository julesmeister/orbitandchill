/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useEffect, useId, useRef } from "react";
import type { ComponentType, ReactNode } from "react";
import { SpinnerGlyph } from "@/components/base/spinner/spinner";
import { toast } from "@/components/base/toast/toast";
import type { NotificationStatus } from "@/components/base/notification/notification";
import { cx } from "@/utils/cx";

type IconComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

/** Spinner shaped like a Remix icon, for Button `leadingIcon` and Toast `icon` slots. */
export function SpinnerIcon({ className }: { className?: string; "aria-hidden"?: boolean | "true" | "false" }) {
  return <SpinnerGlyph size="sm" className={cx(className, "text-current")} />;
}

export interface SeedingCardProps {
  title?: ReactNode;
  description?: ReactNode;
  icon?: IconComponent;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
  bodyClassName?: string;
  id?: string;
}

/** BoardUI panel: rounded-3xl surface with an optional header row. */
export function SeedingCard({ title, description, icon: Icon, actions, children, className, bodyClassName, id }: SeedingCardProps) {
  const hasHeader = title != null || actions != null;
  return (
    <section
      id={id}
      className={cx(
        "flex flex-col rounded-3xl border border-border-button-default bg-background-primary-default",
        className,
      )}
    >
      {hasHeader && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-separator-border px-5 py-4">
          <div className="flex min-w-0 items-start gap-3">
            {Icon && (
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-background-secondary-default">
                <Icon className="size-5 text-foreground-icon-secondary" aria-hidden />
              </span>
            )}
            <div className="flex min-w-0 flex-col gap-0.5">
              {title != null && <h2 className="text-headline-medium text-text-primary">{title}</h2>}
              {description != null && <p className="text-body-regular text-text-secondary">{description}</p>}
            </div>
          </div>
          {actions != null && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
      )}
      {children != null && <div className={cx("p-5", bodyClassName)}>{children}</div>}
    </section>
  );
}

export type CalloutTone = "neutral" | "info" | "success" | "warning" | "error";

const CALLOUT_TONES: Record<CalloutTone, string> = {
  neutral: "bg-background-secondary-default text-text-secondary",
  info: "bg-status-blue-background text-status-blue-text",
  success: "bg-status-lime-background text-status-lime-text",
  warning: "bg-status-yellow-background text-status-yellow-text",
  error: "bg-background-tertiary-error text-text-error-primary",
};

export interface CalloutProps {
  tone?: CalloutTone;
  icon?: IconComponent;
  title?: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/** Inline status message tinted with BoardUI status tokens. */
export function Callout({ tone = "neutral", icon: Icon, title, children, actions, className }: CalloutProps) {
  return (
    <div className={cx("flex flex-wrap items-start gap-3 rounded-xl p-3", CALLOUT_TONES[tone], className)}>
      {Icon && <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {title != null && <p className="text-body-medium">{title}</p>}
        {children != null && <div className="text-body-2-regular">{children}</div>}
      </div>
      {actions != null && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}

export type LegacyToastStatus = "loading" | "success" | "error" | "info";

const TOAST_STATUS: Record<LegacyToastStatus, NotificationStatus> = {
  loading: "neutral",
  success: "success",
  error: "error",
  info: "information",
};

export interface StatusToastBridgeOptions {
  title: string;
  message: string;
  status: LegacyToastStatus;
  isVisible: boolean;
  onHide: () => void;
  /** Milliseconds before auto-hide; 0 keeps the toast until it is hidden. */
  duration?: number;
}

/**
 * Mirrors the app's `{ isVisible, title, message, status }` toast state onto
 * the global BoardUI Toaster, so existing toast hooks keep working unchanged.
 */
export function useStatusToastBridge({ title, message, status, isVisible, onHide, duration = 0 }: StatusToastBridgeOptions) {
  const id = useId();
  const onHideRef = useRef(onHide);
  const shownRef = useRef(false);

  useEffect(() => {
    onHideRef.current = onHide;
  });

  useEffect(() => {
    if (isVisible) {
      shownRef.current = true;
      toast(title, {
        id,
        description: message || undefined,
        status: TOAST_STATUS[status],
        icon: status === "loading" ? SpinnerIcon : undefined,
        duration: duration > 0 ? duration : Infinity,
        dismissible: status !== "loading",
        onDismiss: () => {
          if (shownRef.current) {
            shownRef.current = false;
            onHideRef.current();
          }
        },
      });
    } else if (shownRef.current) {
      shownRef.current = false;
      toast.dismiss(id);
    }
  }, [id, isVisible, title, message, status, duration]);

  useEffect(
    () => () => {
      shownRef.current = false;
      toast.dismiss(id);
    },
    [id],
  );
}
