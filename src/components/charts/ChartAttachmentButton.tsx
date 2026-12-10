/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from "react";
import { RiBarChartBoxLine, RiLoader4Line } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { StatusDot } from "@/components/base/badges/status-dot";
import { cx } from "@/utils/cx";
import { EmbeddedChart } from "../../types/threads";
import { useUserStore } from "../../store/userStore";
import { useNatalChart } from "../../hooks/useNatalChart";
import ChartAttachmentToast from "./ChartAttachmentToast";
import ChartSuccessToast from "./ChartSuccessToast";

interface ChartAttachmentButtonProps {
  onChartAttach: (chart: EmbeddedChart) => void;
  disabled?: boolean;
}

const SpinIcon = ({ className }: { className?: string }) => (
  <RiLoader4Line aria-hidden="true" className={cx(className, "animate-spin")} />
);

export default function ChartAttachmentButton({ onChartAttach, disabled = false }: ChartAttachmentButtonProps) {
  const [showToast, setShowToast] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [attachedChart, setAttachedChart] = useState<EmbeddedChart | null>(null);
  const { user } = useUserStore();
  const { cachedChart } = useNatalChart();

  const handleAttachChart = async (chart: EmbeddedChart) => {
    setIsLoading(true);
    try {
      onChartAttach(chart);
      setShowToast(false);
      setAttachedChart(chart);
      setShowSuccessToast(true);
    } catch (error) {
      console.error("Error attaching chart:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const hasCurrentChart = !!cachedChart;

  return (
    <>
      <div className="relative">
        <Button
          type="button"
          variant="secondary"
          size="small"
          title="Attach a chart to your discussion"
          leadingIcon={isLoading ? SpinIcon : RiBarChartBoxLine}
          disabled={disabled || isLoading}
          onClick={() => setShowToast(true)}
        >
          {isLoading ? "Attaching..." : "Add Chart"}
        </Button>
        {hasCurrentChart && (
          <span className="absolute -end-1 -top-1" title="Current chart available">
            <StatusDot color="green" halo={false} />
          </span>
        )}
      </div>

      <ChartAttachmentToast
        isOpen={showToast}
        onClose={() => setShowToast(false)}
        onChartSelect={handleAttachChart}
        isLoading={isLoading}
      />

      {attachedChart && (
        <ChartSuccessToast
          isVisible={showSuccessToast}
          chartTitle={attachedChart.metadata.chartTitle}
          chartType={attachedChart.chartType}
          onHide={() => {
            setShowSuccessToast(false);
            setAttachedChart(null);
          }}
        />
      )}
    </>
  );
}
