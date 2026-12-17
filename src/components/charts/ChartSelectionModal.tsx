/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from "react";
import { RiBarChartBoxLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { EmbeddedChart } from "../../types/threads";
import { createEmbeddedChart, ChartShareData } from "../../utils/chartSharing";
import { useUserStore } from "../../store/userStore";
import { useNatalChart } from "../../hooks/useNatalChart";
import ChartSummaryCard from "./ChartSummaryCard";

interface ChartSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onChartSelect: (chart: EmbeddedChart) => void;
}

export default function ChartSelectionModal({ isOpen, onClose, onChartSelect }: ChartSelectionModalProps) {
  const [selectedChartType, setSelectedChartType] = useState<"natal" | "horary" | "event">("natal");
  const [isGenerating, setIsGenerating] = useState(false);
  const { user } = useUserStore();
  const { cachedChart, generateChart } = useNatalChart();

  if (!isOpen) {
    return null;
  }

  const handleGenerateAndAttach = async (chartType: "natal" | "horary" | "event") => {
    if (!user) return;
    setIsGenerating(true);
    try {
      let shareData: ChartShareData;
      switch (chartType) {
        case "natal":
          if (!user.birthData) {
            alert("Please complete your birth data in your profile to generate a natal chart.");
            return;
          }
          let natalChart = cachedChart;
          if (!natalChart) {
            natalChart = await generateChart({
              name: user.username || "User",
              dateOfBirth: user.birthData.dateOfBirth,
              timeOfBirth: user.birthData.timeOfBirth,
              locationOfBirth: user.birthData.locationOfBirth,
              coordinates: user.birthData.coordinates
            });
          }
          if (!natalChart) {
            alert("Failed to generate natal chart.");
            return;
          }
          shareData = {
            chartType: "natal",
            svgContent: natalChart.svg,
            metadata: {
              ...natalChart.metadata,
              birthData: user.birthData
            },
            name: user.username || "User"
          };
          break;
        case "horary":
          alert("To attach a horary chart, please create one from the Horary page first.");
          return;
        case "event":
          alert("To attach an event chart, please create one from the Events page first.");
          return;
        default:
          return;
      }
      const embeddedChart = createEmbeddedChart(shareData);
      onChartSelect(embeddedChart);
    } catch (error) {
      console.error("Error generating chart:", error);
      alert("Failed to generate chart. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const options = [
    { type: "natal" as const, title: "Natal Chart", description: "Your birth chart with planetary positions", available: !!user?.birthData },
    { type: "horary" as const, title: "Horary Chart", description: "Question-based divination chart", available: false },
    { type: "event" as const, title: "Event Chart", description: "Chart for a specific time and event", available: false },
  ];

  return (
    <Modal isOpen isDismissable size="lg"
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <ModalHeader
        title="Select Chart to Attach"
        description="Choose which type of chart you would like to share in your discussion"
        icon={RiBarChartBoxLine}
      />
      <ModalBody>
        <h3 className="mb-3 text-body-semibold text-text-primary">Chart Type</h3>
        <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-3">
          {options.map((option) => (
            <Button
              key={option.type}
              variant={selectedChartType === option.type ? "primary" : "secondary"}
              disabled={!option.available}
              className="h-auto w-full justify-start whitespace-normal py-3 text-start"
              onClick={() => setSelectedChartType(option.type)}
            >
              <span className="flex flex-col items-start text-start">
                <span className="text-body-semibold">{option.title}</span>
                <span className="text-caption-1-regular opacity-80">{option.description}</span>
                {!option.available && (
                  <span className="mt-1 text-caption-1-regular opacity-70">
                    {option.type === "natal" ? "Complete birth data required" : "Coming soon"}
                  </span>
                )}
              </span>
            </Button>
          ))}
        </div>

        {selectedChartType === "natal" && cachedChart && user?.birthData && (
          <div>
            <h3 className="mb-3 text-body-semibold text-text-primary">Current Chart</h3>
            <ChartSummaryCard
              chartType="natal"
              metadata={{
                name: user.username || "User",
                chartTitle: (user.username || "User") + " Natal Chart",
                birthData: user.birthData,
                planetSummary: [],
                houseSummary: [],
                majorAspects: []
              }}
              isSelected={true}
            />
          </div>
        )}
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="primary"
          disabled={isGenerating || (selectedChartType === "natal" && !user?.birthData)}
          onClick={() => handleGenerateAndAttach(selectedChartType)}
        >
          {isGenerating ? "Generating..." : "Attach Chart"}
        </Button>
      </ModalFooter>
    </Modal>
  );
}
