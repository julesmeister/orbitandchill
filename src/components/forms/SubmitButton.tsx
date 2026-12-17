/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import React from "react";
import { RiEyeLine, RiLoader4Line } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";
import { Person } from "../../types/people";

interface SubmitButtonProps {
  isFormValid: boolean;
  isGenerating: boolean;
  isChartGenerating: boolean;
  cachedChart: any;
  hasExistingChart?: boolean;
  isLoadingCache?: boolean;
  mode: "user" | "person";
  editingPerson?: Person | null;
  submitText: string;
}

const SpinIcon = ({ className }: { className?: string }) => (
  <RiLoader4Line aria-hidden="true" className={cx(className, "animate-spin")} />
);

const SubmitButton = React.memo(({
  isFormValid,
  isGenerating,
  isChartGenerating,
  cachedChart,
  hasExistingChart = false,
  isLoadingCache = false,
  mode,
  editingPerson,
  submitText,
}: SubmitButtonProps) => {
  const busy = isGenerating || isChartGenerating;
  const hasChart = Boolean(cachedChart) || hasExistingChart;
  let label = submitText;
  if (busy) {
    label = "Generating your chart...";
  } else if (hasChart) {
    label = isLoadingCache ? "Loading Chart..." : "View Your Chart";
  } else if (mode === "person") {
    label = editingPerson ? "Update Person" : "Add Person";
  }

  return (
    <Button
      type="submit"
      variant="primary"
      className="w-full"
      disabled={!isFormValid || busy}
      leadingIcon={busy ? SpinIcon : hasChart ? RiEyeLine : undefined}
    >
      {label}
    </Button>
  );
});

SubmitButton.displayName = "SubmitButton";

export default SubmitButton;
