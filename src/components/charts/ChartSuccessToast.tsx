/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useEffect, useRef } from "react";
import { toast } from "@/components/base/toast/toast";

interface ChartSuccessToastProps {
  isVisible: boolean;
  chartTitle: string;
  chartType: "natal" | "horary" | "event";
  onHide: () => void;
  duration?: number;
}

/**
 * Fires one BoardUI toast when it becomes visible, then asks its parent to hide it.
 * The toast stack owns the timing, the close button and the animation now.
 */
export default function ChartSuccessToast({ isVisible, chartTitle, chartType, onHide, duration = 3000 }: ChartSuccessToastProps) {
  const fired = useRef(false);

  useEffect(() => {
    if (!isVisible) {
      fired.current = false;
      return;
    }
    if (fired.current) return;
    fired.current = true;
    toast.success("Chart Attached!", {
      description: chartTitle + " - " + chartType + " chart ready to share",
      duration,
    });
    onHide();
  }, [isVisible, chartTitle, chartType, duration, onHide]);

  return null;
}
