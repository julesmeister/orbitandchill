"use client";
import React, { useEffect, useState } from "react";
import {
  RiCheckLine,
  RiCloseLine,
  RiErrorWarningLine,
  RiInformationLine,
  RiLoader4Line,
} from "@remixicon/react";
import { cx } from "@/utils/cx";

interface StatusToastProps {
  title: string;
  message: string;
  status: "loading" | "success" | "error" | "info";
  isVisible: boolean;
  onHide: () => void;
  duration?: number;
  showProgress?: boolean;
  progress?: number;
}

const ICONS = {
  loading: RiLoader4Line,
  success: RiCheckLine,
  error: RiErrorWarningLine,
  info: RiInformationLine,
};

export default function StatusToast({
  title,
  message,
  status,
  isVisible,
  onHide,
  duration = 0,
  showProgress = false,
  progress = 0
}: StatusToastProps) {
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setShouldRender(true);
      if (duration > 0) {
        const timer = setTimeout(() => {
          onHide();
        }, duration);
        return () => clearTimeout(timer);
      }
    } else {
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onHide]);

  if (!shouldRender) return null;

  const Icon = ICONS[status];
  const isError = status === "error";
  const iconTone = isError
    ? "text-text-error-primary"
    : status === "success"
      ? "text-accent-600"
      : "text-foreground-icon-secondary";

  return (
    <div className="pointer-events-none fixed bottom-6 end-6 z-[9999]">
      <div
        role={isError ? "alert" : "status"}
        aria-live={isError ? "assertive" : "polite"}
        className={cx(
          "pointer-events-auto w-80 max-w-[calc(100vw-3rem)] overflow-hidden rounded-2xl border bg-background-primary-default shadow-dropdown transition-all duration-300 ease-out",
          isError ? "border-border-error-default" : "border-border-button-default",
          isVisible ? "translate-y-0 scale-100 opacity-100" : "translate-y-4 scale-95 opacity-0"
        )}
      >
        <div className="p-4">
          <div className="flex items-start gap-3">
            <Icon
              aria-hidden="true"
              className={cx("mt-0.5 size-5 shrink-0", status === "loading" && "animate-spin", iconTone)}
            />
            <div className="min-w-0 flex-1">
              <h4 className="text-body-semibold text-text-primary">{title}</h4>
              <p className="mt-0.5 text-body-2-regular text-text-secondary">{message}</p>
            </div>
            {status !== "loading" && (
              <button
                type="button"
                onClick={onHide}
                aria-label="Dismiss"
                className="shrink-0 rounded-md p-0.5 text-foreground-icon-secondary outline-none transition-colors hover:text-foreground-icon-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              >
                <RiCloseLine aria-hidden="true" className="size-4" />
              </button>
            )}
          </div>

          {showProgress && (
            <div className="mt-3">
              <div className="mb-1 flex justify-between text-caption-1-medium text-text-secondary">
                <span>Progress</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-background-secondary-default">
                <div
                  className="h-full rounded-full bg-accent-600 transition-all duration-300"
                  style={{ width: Math.max(0, Math.min(100, progress)) + "%" }}
                />
              </div>
            </div>
          )}
        </div>

        {duration > 0 && status !== "loading" && (
          <div className="h-0.5 bg-background-secondary-default">
            <div
              className={cx("h-full bg-accent-600 transition-all ease-linear", isVisible ? "w-full" : "w-0")}
              style={{ transitionDuration: isVisible ? duration + "ms" : "300ms" }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
