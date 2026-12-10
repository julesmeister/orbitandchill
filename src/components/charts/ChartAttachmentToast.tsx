/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiArrowLeftLine, RiBarChartBoxLine, RiLoader4Line } from "@remixicon/react";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { Button } from "@/components/base/buttons/button";
import { useState, useEffect } from 'react';
import { EmbeddedChart } from '../../types/threads';
import { createEmbeddedChart, ChartShareData } from '../../utils/chartSharing';
import { useUserStore } from '../../store/userStore';
import { useNatalChart } from '../../hooks/useNatalChart';
import { useHoraryChart } from '../../hooks/useHoraryChart';
import { useHoraryStore } from '../../store/horaryStore';
import { useEventsStore } from '../../store/eventsStore';
import { parseEventParams } from '../../utils/urlParams';
import ChartSummaryCard from './ChartSummaryCard';
import StatusToast from '../reusable/StatusToast';
import { logger } from '../../utils/logger';

interface ChartAttachmentToastProps {
  isOpen: boolean;
  onClose: () => void;
  onChartSelect: (chart: EmbeddedChart) => void;
  isLoading: boolean;
}

export default function ChartAttachmentToast({ 
  isOpen, 
  onClose, 
  onChartSelect, 
  isLoading 
}: ChartAttachmentToastProps) {
  const [selectedChartType, setSelectedChartType] = useState<'natal' | 'horary' | 'event'>('natal');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAnimatingIn, setIsAnimatingIn] = useState(false);
  const [showSelectionList, setShowSelectionList] = useState(false);
  const [selectedHoraryQuestion, setSelectedHoraryQuestion] = useState<string | null>(null);
  const [selectedEventType, setSelectedEventType] = useState<'bookmarked' | 'manual' | null>(null);
  const [componentToast, setComponentToast] = useState({
    isVisible: false,
    title: '',
    message: '',
    status: 'info' as 'loading' | 'success' | 'error' | 'info'
  });

  const showComponentToast = (title: string, message: string, status: 'loading' | 'success' | 'error' | 'info') => {
    setComponentToast({ isVisible: true, title, message, status });
  };

  const hideComponentToast = () => {
    setComponentToast(prev => ({ ...prev, isVisible: false }));
  };

  const { user } = useUserStore();
  const { cachedChart, generateChart } = useNatalChart();
  const { generateHoraryChart, toast } = useHoraryChart();
  const { questions } = useHoraryStore();
  const { getAllEvents } = useEventsStore();
  
  // Get bookmarked events
  const bookmarkedEvents = getAllEvents().filter((event) => event.isBookmarked);
  
  // Detect current page and available charts
  const [currentPageType, setCurrentPageType] = useState<'natal' | 'horary' | 'event' | null>(null);
  
  // Debug logging
  useEffect(() => {
    if (isOpen) {
      logger.debug('Chart Toast Debug', {
        currentPageType,
        userHasBirthData: !!user?.birthData,
        questionsCount: questions.length,
        bookmarkedEventsCount: bookmarkedEvents.length,
        hasQuestions: questions.length > 0
      });
    }
  }, [isOpen, currentPageType, user?.birthData, questions.length, bookmarkedEvents.length]);
  
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      logger.debug('Page detection', { path, isOpen });
      
      if (path.includes('/horary')) {
        logger.debug('Setting page type to horary');
        setCurrentPageType('horary');
        setSelectedChartType('horary');
      } else if (path.includes('/event-chart')) {
        logger.debug('Setting page type to event');
        setCurrentPageType('event');
        setSelectedChartType('event');
      } else if (path.includes('/chart')) {
        logger.debug('Setting page type to natal');
        setCurrentPageType('natal');
        setSelectedChartType('natal');
      } else {
        logger.debug('No specific page type detected', { path });
      }
    }
  }, [isOpen]);

  // Animate in when opened
  useEffect(() => {
    if (isOpen) {
      setIsAnimatingIn(true);
    } else {
      setIsAnimatingIn(false);
    }
  }, [isOpen]);

  const handleGenerateAndAttach = async (chartType: 'natal' | 'horary' | 'event', specificData?: any) => {
    if (!user) return;

    setIsGenerating(true);
    try {
      let shareData: ChartShareData;
      
      switch (chartType) {
        case 'natal':
          if (!user.birthData) {
            showComponentToast('Birth Data Required', 'Please complete your birth data in your profile to generate a natal chart.', 'error');
            return;
          }
          
          // Generate or use cached natal chart
          let natalChart = cachedChart;
          if (!natalChart) {
            natalChart = await generateChart({
              name: user.username || 'User',
              dateOfBirth: user.birthData.dateOfBirth,
              timeOfBirth: user.birthData.timeOfBirth,
              locationOfBirth: user.birthData.locationOfBirth,
              coordinates: user.birthData.coordinates
            });
          }
          
          if (!natalChart) {
            showComponentToast('Generation Failed', 'Failed to generate natal chart. Please try again.', 'error');
            return;
          }

          shareData = {
            chartType: 'natal',
            svgContent: natalChart.svg,
            metadata: {
              ...natalChart.metadata,
              birthData: user.birthData
            },
            name: user.username || 'User'
          };
          break;
          
        case 'horary':
          const questionToUse = specificData || questions[0];
          if (!questionToUse) {
            showComponentToast('No Question Available', 'Please create a horary question first from the Horary page.', 'info');
            return;
          }

          // Generate horary chart from selected question
          const horaryChart = await generateHoraryChart(questionToUse);
          
          if (!horaryChart) {
            showComponentToast('Generation Failed', 'Failed to generate horary chart. Please try again.', 'error');
            return;
          }

          shareData = {
            chartType: 'horary',
            svgContent: horaryChart.svg,
            metadata: {
              ...horaryChart.metadata,
              horaryData: {
                question: questionToUse.question,
                questionDate: questionToUse.date ? 
                  (questionToUse.date instanceof Date ? questionToUse.date.toISOString() : questionToUse.date) : 
                  new Date().toISOString(),
                answer: questionToUse.answer,
                timing: questionToUse.timing
              }
            },
            name: user.username || 'User'
          };
          break;
          
        case 'event':
          if (!user.birthData) {
            showComponentToast('Birth Data Required', 'Please complete your birth data in your profile to generate event charts.', 'error');
            return;
          }

          let eventData;
          
          // If specificData is provided, it could be a bookmarked event or manual event
          if (specificData) {
            if (specificData.id) {
              // It's a bookmarked event
              eventData = {
                title: specificData.title,
                date: specificData.date,
                time: specificData.time || '12:00',
                isOptimal: specificData.type === 'benefic',
                optimalScore: specificData.score
              };
            } else {
              // It's manual event data
              eventData = specificData;
            }
          } else {
            // Check if we're on event-chart page with current event data
            if (currentPageType !== 'event') {
              showComponentToast('Page Navigation Required', 'Please navigate to the Event Chart page or select a bookmarked event.', 'info');
              return;
            }

            // Get current event data from URL params (if available)
            if (typeof window !== 'undefined') {
              const urlParams = new URLSearchParams(window.location.search);
              eventData = parseEventParams(urlParams);
            }

            if (!eventData || !eventData.date || !eventData.time) {
              showComponentToast('Event Data Required', 'Please select an event date and time first.', 'info');
              return;
            }
          }

          // Generate event chart using event data
          const eventChart = await generateChart({
            name: user.username || 'User',
            dateOfBirth: eventData.date,
            timeOfBirth: eventData.time,
            locationOfBirth: user.birthData.locationOfBirth,
            coordinates: user.birthData.coordinates
          });
          
          if (!eventChart) {
            showComponentToast('Generation Failed', 'Failed to generate event chart. Please try again.', 'error');
            return;
          }

          shareData = {
            chartType: 'event',
            svgContent: eventChart.svg,
            metadata: {
              ...eventChart.metadata,
              eventData: {
                eventTitle: eventData.title || 'Event Chart',
                eventDate: eventData.date,
                eventTime: eventData.time,
                isOptimal: eventData.isOptimal,
                optimalScore: eventData.optimalScore
              }
            },
            name: user.username || 'User'
          };
          break;
          
        default:
          return;
      }

      const embeddedChart = createEmbeddedChart(shareData);
      onChartSelect(embeddedChart);
    } catch (error) {
      logger.error('Error generating chart', error);
      showComponentToast('Unexpected Error', 'Failed to generate chart. Please try again.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClose = () => {
    setSelectedChartType('natal');
    onClose();
  };

  if (!isOpen) return null;

  const unavailableHint = (type: "natal" | "horary" | "event") => {
    if (type === "natal") return "Complete birth data required";
    if (type === "horary") {
      return questions.length === 0 && currentPageType !== "horary" ? "Create horary questions first" : "Create a question first";
    }
    return !user?.birthData ? "Birth data required" : "Create events or visit Event Chart page";
  };

  const chartOptions = [
    { type: "natal" as const, title: "Natal Chart", description: "Your birth chart", available: !!user?.birthData, icon: "\u{1F31F}" },
    { type: "horary" as const, title: "Horary Chart", description: "Question-based chart", available: questions.length > 0 || currentPageType === "horary", icon: "\u2753" },
    { type: "event" as const, title: "Event Chart", description: "Chart for specific event", available: !!user?.birthData, icon: "\u{1F4C5}" },
  ];

  const previewCard = (icon: string, title: string, text: string) => (
    <div className="mb-4 rounded-xl border border-border-button-default bg-background-secondary-default p-3">
      <div className="mb-1 flex items-center gap-2">
        <span className="text-body-regular">{icon}</span>
        <span className="text-caption-1-semibold text-text-primary">{title}</span>
      </div>
      <p className="truncate text-caption-1-regular text-text-secondary">{text}</p>
    </div>
  );

  return (
    <>
      <Modal
        isOpen
        isDismissable={!isGenerating}
        size="md"
        onOpenChange={(open) => {
          if (!open && !isGenerating) handleClose();
        }}
      >
        <ModalHeader title="Add Chart" description="Attach your astrological chart" icon={RiBarChartBoxLine} />
        <ModalBody>
          <h4 className="mb-3 text-body-semibold text-text-primary">Chart Type</h4>
          <div className="mb-4 space-y-2">
            {chartOptions.map((option) => (
              <Button
                key={option.type}
                type="button"
                variant={selectedChartType === option.type ? "primary" : "secondary"}
                disabled={!option.available}
                className="h-auto w-full justify-start whitespace-normal py-3 text-start"
                onClick={() => setSelectedChartType(option.type)}
              >
                <span className="flex items-center gap-2 text-start">
                  <span className="text-title-3-regular">{option.icon}</span>
                  <span className="flex flex-col items-start">
                    <span className="text-body-semibold">{option.title}</span>
                    <span className="text-caption-1-regular opacity-80">{option.description}</span>
                    {!option.available && <span className="mt-1 text-caption-1-regular opacity-70">{unavailableHint(option.type)}</span>}
                  </span>
                </span>
              </Button>
            ))}
          </div>

          {selectedChartType === "natal" && cachedChart && user?.birthData && previewCard("\u{1F31F}", "Current Natal Chart", "Ready to attach your saved natal chart")}
          {selectedChartType === "horary" && questions.length > 0 && currentPageType === "horary" && previewCard("\u2753", "Current Horary Question", questions[0].question)}
          {selectedChartType === "event" && currentPageType === "event" && user?.birthData && previewCard("\u{1F4C5}", "Current Event Chart", "Ready to attach chart for current event")}

          {showSelectionList && selectedChartType === "horary" && (
            <div className="border-t border-separator-border pt-4">
              <h4 className="mb-3 text-body-semibold text-text-primary">Select Horary Question</h4>
              <div className="max-h-40 space-y-2 overflow-y-auto">
                {questions.map((question) => (
                  <Button
                    key={question.id}
                    type="button"
                    variant="secondary"
                    className="h-auto w-full justify-start whitespace-normal py-3 text-start"
                    onClick={() => {
                      setSelectedHoraryQuestion(question.id);
                      setShowSelectionList(false);
                      handleGenerateAndAttach("horary", question);
                    }}
                  >
                    <span className="flex flex-col items-start text-start">
                      <span className="truncate text-body-semibold">{question.question}</span>
                      <span className="text-caption-1-regular opacity-70">
                        {new Date(question.date).toLocaleDateString()}
                        {question.answer && <span className="ms-2">{"\u2022 " + question.answer}</span>}
                      </span>
                    </span>
                  </Button>
                ))}
              </div>
            </div>
          )}

          {showSelectionList && selectedChartType === "event" && (
            <div className="border-t border-separator-border pt-4">
              <h4 className="mb-3 text-body-semibold text-text-primary">Select Event Type</h4>
              <div className="space-y-2">
                <Button
                  type="button"
                  variant="secondary"
                  className="h-auto w-full justify-start whitespace-normal py-3 text-start"
                  onClick={() => {
                    setSelectedEventType("bookmarked");
                  }}
                >
                  <span className="flex flex-col items-start text-start">
                    <span className="text-body-semibold">{"\u{1F4CB} Bookmarked Events"}</span>
                    <span className="text-caption-1-regular opacity-70">
                      {bookmarkedEvents.length > 0 ? bookmarkedEvents.length + " saved events" : "No bookmarked events"}
                    </span>
                  </span>
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="h-auto w-full justify-start whitespace-normal py-3 text-start"
                  onClick={() => {
                    setSelectedEventType("manual");
                    setShowSelectionList(false);
                    const now = new Date();
                    const eventData = {
                      title: "Current Moment",
                      date: now.toISOString().split("T")[0],
                      time: now.toTimeString().substring(0, 5),
                      isOptimal: false,
                      optimalScore: 50,
                    };
                    handleGenerateAndAttach("event", eventData);
                  }}
                >
                  <span className="flex flex-col items-start text-start">
                    <span className="text-body-semibold">{"\u26A1 Current Moment"}</span>
                    <span className="text-caption-1-regular opacity-70">Generate chart for right now</span>
                  </span>
                </Button>
              </div>

              {selectedEventType === "bookmarked" && (
                <div className="mt-4 border-t border-separator-border pt-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h5 className="text-body-semibold text-text-primary">Your Bookmarked Events</h5>
                    <Button type="button" variant="ghost" size="small" leadingIcon={RiArrowLeftLine} onClick={() => setSelectedEventType(null)}>
                      Back
                    </Button>
                  </div>
                  {bookmarkedEvents.length > 0 ? (
                    <div className="max-h-40 space-y-2 overflow-y-auto">
                      {bookmarkedEvents.map((event) => (
                        <Button
                          key={event.id}
                          type="button"
                          variant="secondary"
                          className="h-auto w-full justify-start whitespace-normal py-3 text-start"
                          onClick={() => {
                            setShowSelectionList(false);
                            handleGenerateAndAttach("event", event);
                          }}
                        >
                          <span className="flex flex-col items-start text-start">
                            <span className="truncate text-body-semibold">{event.title}</span>
                            <span className="text-caption-1-regular opacity-70">
                              {"\u{1F4C5} " + event.date + (event.time ? " at " + event.time : "")}
                              <span
                                className="ms-2 rounded px-1 text-text-primary"
                                style={{ backgroundColor: event.type === "benefic" ? "var(--color-brand-green-strong)" : event.type === "challenging" ? "var(--color-brand-pink-strong)" : "var(--color-background-tertiary-default)" }}
                              >
                                {event.type}
                              </span>
                            </span>
                          </span>
                        </Button>
                      ))}
                    </div>
                  ) : (
                    <div className="py-4 text-center text-body-2-regular text-text-tertiary">
                      No bookmarked events found.
                      <br />
                      <span className="text-caption-1-regular">Visit the Events page to bookmark some events first.</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </ModalBody>
        <ModalFooter>
          <Button type="button" variant="secondary" disabled={isGenerating} onClick={handleClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            disabled={isGenerating || (selectedChartType === "natal" && !user?.birthData)}
            onClick={() => {
              if (selectedChartType === "horary" && questions.length > 1) {
                setShowSelectionList(true);
              } else if (selectedChartType === "event") {
                setShowSelectionList(true);
              } else {
                handleGenerateAndAttach(selectedChartType);
              }
            }}
          >
            {isGenerating ? (
              <span className="flex items-center gap-2">
                <RiLoader4Line aria-hidden="true" className="size-4 animate-spin" />
                Attaching...
              </span>
            ) : selectedChartType === "horary" && questions.length > 1 ? (
              "Select Question"
            ) : selectedChartType === "event" ? (
              "Select Event"
            ) : (
              "Attach"
            )}
          </Button>
        </ModalFooter>
      </Modal>

      <StatusToast
        title={toast.title}
        message={toast.message}
        status={toast.status}
        isVisible={toast.isVisible}
        onHide={toast.hide}
        duration={toast.status === "success" ? 3000 : toast.status === "error" ? 5000 : 0}
      />

      <StatusToast
        title={componentToast.title}
        message={componentToast.message}
        status={componentToast.status}
        isVisible={componentToast.isVisible}
        onHide={hideComponentToast}
        duration={componentToast.status === "success" ? 3000 : componentToast.status === "error" ? 5000 : 0}
      />
    </>
  );
}