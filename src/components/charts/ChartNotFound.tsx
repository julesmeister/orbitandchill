"use client";
import React from "react";
import { useRouter } from "next/navigation";
import { RiArrowRightLine, RiErrorWarningLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";

interface ChartNotFoundProps {
  onNavigateHome?: () => void;
}

export default function ChartNotFound({ onNavigateHome }: ChartNotFoundProps) {
  const router = useRouter();

  const handleNavigateHome = () => {
    if (onNavigateHome) {
      onNavigateHome();
    } else {
      router.push("/");
    }
  };

  return (
    <div className="rounded-2xl border border-border-button-default bg-background-primary-default shadow-xs">
      <div className="p-12 text-center">
        <div className="mx-auto mb-8 flex size-16 items-center justify-center rounded-2xl bg-text-primary">
          <RiErrorWarningLine aria-hidden="true" className="size-8 text-text-white" />
        </div>
        <h2 className="mb-6 text-display-4-semibold text-text-primary">Chart Not Found</h2>
        <p className="mx-auto mb-12 max-w-3xl text-body-regular text-text-secondary">
          This chart link is invalid or no longer available. The chart may have been deleted or the link may be incorrect.
        </p>
        <div className="flex justify-center">
          <Button variant="primary" trailingIcon={RiArrowRightLine} onClick={handleNavigateHome}>
            Create Your Own Chart
          </Button>
        </div>
      </div>
    </div>
  );
}
