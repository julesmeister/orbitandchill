/* eslint-disable react/no-unescaped-entities */
"use client";

import React, { useEffect, useState } from "react";
import { RiDownloadLine, RiHourglassLine, RiMapPinLine, RiShareLine, RiSparkling2Line, RiTimeLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { HoraryQuestion } from "../../store/horaryStore";
import { useUserStore } from "../../store/userStore";
import { useSharedLocation } from "../../hooks/useSharedLocation";
import { convertToNatalFormat } from "../../utils/horaryCalculations";
import { NatalChartData } from "../../utils/natalChart";
import InteractiveHoraryChart from "./InteractiveHoraryChart";
import { HoraryCard, HoraryCardHeader } from "./HorarySurface";

interface HoraryChartDisplayProps {
  svgContent: string;
  question: HoraryQuestion;
  onShare?: () => void;
  onRealChartDataReady?: (realChartData: NatalChartData) => void;
}

const ANSWER_COPY: Record<string, string> = {
  Yes: "The stars favor your inquiry",
  No: "The celestial counsel advises against",
};

export default function HoraryChartDisplay({ svgContent, question, onShare, onRealChartDataReady }: HoraryChartDisplayProps) {
  const [showFullQuestion, setShowFullQuestion] = useState(false);
  const { user } = useUserStore();
  const { locationDisplay } = useSharedLocation();

  const questionDate = (() => {
    if (question.date instanceof Date) return question.date;
    const dateValue = new Date(question.date);
    if (isNaN(dateValue.getTime()) || dateValue.getFullYear() < 1990) return new Date();
    return dateValue;
  })();

  useEffect(() => {
    const generateRealChartData = async () => {
      if (!onRealChartDataReady) return;
      try {
        let coordinates: { lat: number; lng: number } | undefined;
        if (question?.customLocation) {
          coordinates = { lat: parseFloat(question.customLocation.coordinates.lat), lng: parseFloat(question.customLocation.coordinates.lon) };
        } else if (user?.birthData?.coordinates) {
          coordinates = { lat: parseFloat(user.birthData.coordinates.lat), lng: parseFloat(user.birthData.coordinates.lon) };
        }
        const realChartData = await convertToNatalFormat(questionDate, coordinates);
        onRealChartDataReady(realChartData);
      } catch (error) {
        console.error("Error generating real chart data:", error);
      }
    };
    generateRealChartData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question?.id, question?.customLocation, user?.birthData?.coordinates, questionDate.getTime()]);

  const handleDownload = () => {
    const blob = new Blob([svgContent], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `horary-chart-${questionDate.toISOString().split("T")[0]}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const locationText =
    question?.location ||
    question?.customLocation?.name ||
    user?.birthData?.locationOfBirth ||
    (locationDisplay?.name ? `${locationDisplay.name} (current)` : null) ||
    "Location not recorded";

  const answerBg = question.answer === "Yes" ? "var(--color-brand-green)" : question.answer === "No" ? "var(--color-brand-pink)" : "var(--color-brand-yellow)";
  const long = question.question.length > 150;

  return (
    <div className="space-y-6">
      <HoraryCard>
        <HoraryCardHeader
          icon={RiSparkling2Line}
          title="Horary reading"
          tint="var(--color-brand-lavender)"
          description={
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-1">
                <RiTimeLine aria-hidden="true" className="size-3.5" />
                {questionDate.toLocaleDateString("en-US", { weekday: "short", year: "numeric", month: "short", day: "numeric" })}{" "}
                {questionDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
              </span>
              <span className="inline-flex items-center gap-1">
                <RiMapPinLine aria-hidden="true" className="size-3.5" />
                {locationText}
              </span>
            </span>
          }
          actions={
            <>
              <Button variant="secondary" size="small" leadingIcon={RiDownloadLine} onClick={handleDownload}>
                Download
              </Button>
              {onShare && (
                <Button variant="secondary" size="small" leadingIcon={RiShareLine} onClick={onShare}>
                  Share
                </Button>
              )}
            </>
          }
        />

        <div className="space-y-4 p-5">
          <div className="rounded-xl bg-background-secondary-default p-4">
            <div className="mb-1 text-caption-1-semibold uppercase tracking-wide text-text-tertiary">Your question</div>
            <p className={`text-body-regular text-text-primary ${!showFullQuestion && long ? "line-clamp-3" : ""}`}>{question.question}</p>
            {long && (
              <Button variant="ghost" size="small" className="mt-2" onClick={() => setShowFullQuestion(!showFullQuestion)}>
                {showFullQuestion ? "Show less" : "Show more"}
              </Button>
            )}
          </div>

          {question.answer && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-border-button-default p-4" style={{ backgroundColor: answerBg }}>
                <div className="text-caption-1-semibold uppercase tracking-wide text-text-secondary">Answer</div>
                <div className="text-title-1-semibold text-text-primary">{question.answer}</div>
                <p className="text-body-2-regular text-text-secondary">{ANSWER_COPY[question.answer] || "The outcome remains in the balance"}</p>
              </div>
              {question.timing && (
                <div className="rounded-xl border border-border-button-default bg-background-secondary-default p-4">
                  <div className="flex items-center gap-1 text-caption-1-semibold uppercase tracking-wide text-text-secondary">
                    <RiHourglassLine aria-hidden="true" className="size-3.5" />
                    Timing
                  </div>
                  <div className="text-title-3-semibold text-text-primary">{question.timing}</div>
                  <p className="text-body-2-regular text-text-secondary">When the matter is likely to resolve</p>
                </div>
              )}
            </div>
          )}
        </div>
      </HoraryCard>

      <HoraryCard className="p-4 md:p-6">
        <div className="flex w-full justify-center">
          <InteractiveHoraryChart svgContent={svgContent} chartData={question.chartData?.metadata?.chartData} question={question} className="h-full w-full" />
        </div>
      </HoraryCard>
    </div>
  );
}
