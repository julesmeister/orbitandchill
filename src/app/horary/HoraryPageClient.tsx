/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/no-unescaped-entities */
// @ts-nocheck
"use client";

import { Button } from "@/components/base/buttons/button";
import { RiArrowLeftLine, RiQuestionLine, RiSparkling2Line } from "@remixicon/react";
import { useState, useEffect, useMemo } from "react";

import { useHoraryStore, HoraryQuestion } from "../../store/horaryStore";
import { useUserStore } from "../../store/userStore";
import { useHoraryChart } from "../../hooks/useHoraryChart";
import { useVoidMoonStatus } from "../../hooks/useVoidMoonStatus";
import { useSharedLocation } from "../../hooks/useSharedLocation";
import { useHoraryQuestionForm } from "../../hooks/useHoraryQuestionForm";
import { useHoraryQuestionDeletion } from "../../hooks/useHoraryQuestionDeletion";
import HoraryChartDisplay from "../../components/horary/HoraryChartDisplay";
import HoraryQuestionForm from "../../components/horary/HoraryQuestionForm";
import HoraryQuestionsList from "../../components/horary/HoraryQuestionsList";
import HoraryReferenceCards from "../../components/horary/HoraryReferenceCards";
import HoraryConfirmDialog from "../../components/horary/HoraryConfirmDialog";
import VoidMoonWarningModal from "../../components/horary/VoidMoonWarningModal";
import StatusToast from "../../components/reusable/StatusToast";
import LocationRequestToast from "../../components/reusable/LocationRequestToast";
import HoraryLimitBanner from "../../components/horary/HoraryLimitBanner";
import HoraryInterpretationTabs from "../../components/horary/HoraryInterpretationTabs";

export default function HoraryPageClient() {
  const { user } = useUserStore();
  const { questions, loadQuestions } = useHoraryStore();
  const { generateHoraryChart } = useHoraryChart();
  const { voidStatus } = useVoidMoonStatus();

  const {
    isLocationToastVisible: isSharedLocationToastVisible,
    showLocationToast: showSharedLocationToast,
    hideLocationToast: hideSharedLocationToast,
    requestLocationPermission: requestSharedLocationPermission,
  } = useSharedLocation();

  const {
    question,
    setQuestion,
    isAnalyzing,
    useCustomTime,
    setUseCustomTime,
    customTimeData,
    setCustomTimeData,
    showVoidMoonWarning,
    submitQuestion,
    proceedWithVoidMoon,
    cancelVoidMoonSubmission,
    handleLocationSetWithFeedback,
    toast,
    sharedLocationDisplay,
  } = useHoraryQuestionForm();

  const [forceUpdate, setForceUpdate] = useState(0);
  const [selectedQuestion, setSelectedQuestion] = useState<HoraryQuestion | null>(null);
  const [currentChartData, setCurrentChartData] = useState<any>(null);
  const [showQuestionForm, setShowQuestionForm] = useState(true);
  const [realChartData, setRealChartData] = useState<any>(null);
  // The old page called setIsAnalyzing here, which this component never defined. Regenerating now has its own flag.
  const [isGenerating, setIsGenerating] = useState(false);

  const { questionToDelete, showDeleteConfirm, handleDeleteQuestion, confirmDelete, cancelDelete } = useHoraryQuestionDeletion({
    userId: user?.id,
    onQuestionDeleted: (deletedQuestion) => {
      if (selectedQuestion?.id === deletedQuestion.id) {
        setShowQuestionForm(true);
        setSelectedQuestion(null);
        setCurrentChartData(null);
        setRealChartData(null);
      }
      setForceUpdate((prev) => prev + 1);
    },
    showToast: toast.show,
  });

  const userQuestions = useMemo(() => {
    if (!user?.id) return [];
    const filtered = questions.filter((q) => q.userId === user.id);
    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [questions, user?.id, user?.authProvider]);

  useEffect(() => {
    const loadWithDelay = async () => {
      if (user?.id) {
        if (user.authProvider === "google") {
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
        loadQuestions(user.id);
      }
    };
    loadWithDelay();
  }, [user?.id, user?.authProvider]);

  useEffect(() => {
    setForceUpdate((prev) => prev + 1);
  }, [questions]);

  const userIsPremium = user?.subscriptionTier === "premium";
  const displayQuestions = useMemo(() => (userIsPremium ? userQuestions : userQuestions.slice(0, 10)), [userQuestions, userIsPremium]);

  const openResult = async (result: any) => {
    if (!result) return;
    setSelectedQuestion(result.question);
    setCurrentChartData(result.chartData);
    setShowQuestionForm(false);
    if (user?.id) {
      await loadQuestions(user.id);
    }
    setForceUpdate((prev) => prev + 1);
  };

  const handleSubmitQuestion = async () => {
    await openResult(await submitQuestion(voidStatus));
  };

  const handleProceedWithVoidMoon = async () => {
    await openResult(await proceedWithVoidMoon());
  };

  const handleQuestionClick = (q: HoraryQuestion) => {
    const currentQuestion = useHoraryStore.getState().questions.find((item) => item.id === q.id);
    setSelectedQuestion(currentQuestion || q);
    setCurrentChartData(null);
    setRealChartData(null);
    setShowQuestionForm(false);
  };

  const handleAskAnotherQuestion = () => {
    setShowQuestionForm(true);
    setSelectedQuestion(null);
    setCurrentChartData(null);
    setRealChartData(null);
    setQuestion("");
  };

  const handleGenerateChart = async () => {
    if (!selectedQuestion) return;
    setIsGenerating(true);
    try {
      const chartData = await generateHoraryChart(selectedQuestion);
      if (chartData) setCurrentChartData(chartData);
    } finally {
      setIsGenerating(false);
    }
  };

  const chartSource = currentChartData || selectedQuestion?.chartData;

  return (
    <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen">
      <div className="min-h-screen bg-background-secondary-default">
        <section className="mx-auto max-w-7xl px-4 py-8 md:px-6 lg:py-10">
          <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border-button-default bg-background-primary-default shadow-xs">
                <RiSparkling2Line aria-hidden="true" className="size-5 text-accent-600" />
              </span>
              <div>
                <h1 className="text-title-1-semibold text-text-primary">Horary</h1>
                <p className="text-body-2-regular text-text-secondary">
                  Ask one clear question. The chart is cast for the moment and place you ask it.
                </p>
              </div>
            </div>
            {!showQuestionForm && (
              <Button variant="secondary" leadingIcon={RiArrowLeftLine} onClick={handleAskAnotherQuestion}>
                Ask another question
              </Button>
            )}
          </header>

          <HoraryLimitBanner />

          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0 space-y-6">
              {showQuestionForm ? (
                <HoraryQuestionForm
                  question={question}
                  setQuestion={setQuestion}
                  isAnalyzing={isAnalyzing}
                  onSubmit={handleSubmitQuestion}
                  voidStatus={voidStatus}
                  locationDisplay={sharedLocationDisplay}
                  onShowLocationToast={showSharedLocationToast}
                  useCustomTime={useCustomTime}
                  setUseCustomTime={setUseCustomTime}
                  customTimeData={customTimeData}
                  setCustomTimeData={setCustomTimeData}
                />
              ) : chartSource ? (
                <>
                  <HoraryChartDisplay
                    svgContent={chartSource.svg}
                    question={selectedQuestion!}
                    onShare={() => {
                      navigator.share?.({
                        title: "Horary Chart",
                        text: `Check out my horary chart for: ${selectedQuestion!.question}`,
                        url: window.location.href,
                      });
                    }}
                    onRealChartDataReady={(realData) => setRealChartData(realData)}
                  />
                  <HoraryInterpretationTabs chartData={realChartData || currentChartData || selectedQuestion!.chartData} question={selectedQuestion!} />
                </>
              ) : (
                <div className="rounded-2xl border border-border-button-default bg-background-primary-default px-6 py-12 text-center shadow-xs">
                  <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-background-tertiary-default">
                    <RiQuestionLine aria-hidden="true" className="size-6 text-text-tertiary" />
                  </span>
                  <h3 className="mb-1 text-body-semibold text-text-primary">Chart not available</h3>
                  <p className="mb-5 text-body-2-regular text-text-secondary">This question does not have a generated chart yet.</p>
                  <Button variant="primary" onClick={handleGenerateChart} disabled={isGenerating || !selectedQuestion}>
                    {isGenerating ? "Generating..." : "Generate chart"}
                  </Button>
                </div>
              )}
            </div>

            <aside className="lg:sticky lg:top-6">
              <HoraryQuestionsList
                userQuestions={userQuestions}
                displayQuestions={displayQuestions}
                userIsPremium={userIsPremium}
                onQuestionClick={handleQuestionClick}
                onDeleteQuestion={handleDeleteQuestion}
                selectedQuestionId={showQuestionForm ? undefined : selectedQuestion?.id}
              />
            </aside>
          </div>

          <HoraryReferenceCards />
        </section>

        <HoraryConfirmDialog tone="danger"
          isOpen={showDeleteConfirm}
          title="Delete Question"
          message={
            questionToDelete
              ? `Are you sure you want to delete this question: "${questionToDelete.question.length > 80 ? questionToDelete.question.substring(0, 80) + "..." : questionToDelete.question}"?`
              : "Are you sure you want to delete this question?"
          }
          confirmText="Delete"
          cancelText="Cancel"
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
          autoClose={10}
        />

        <VoidMoonWarningModal isOpen={showVoidMoonWarning} moonSign={voidStatus.moonSign} onProceed={handleProceedWithVoidMoon} onCancel={cancelVoidMoonSubmission} />

        <StatusToast
          title={toast.title}
          message={toast.message}
          status={toast.status}
          isVisible={toast.isVisible}
          onHide={toast.hide}
          duration={toast.status === "success" ? 3000 : toast.status === "error" ? 5000 : 0}
        />

        <LocationRequestToast
          isVisible={isSharedLocationToastVisible}
          onHide={hideSharedLocationToast}
          onLocationSet={handleLocationSetWithFeedback}
          onRequestPermission={async () => {
            try {
              await requestSharedLocationPermission();
              toast.show("Location Detected", "Using your current location for horary calculations", "success");
            } catch (error) {
              toast.show("Location Error", "Unable to get your current location. Please search for your city instead.", "error");
            }
          }}
        />
      </div>
    </div>
  );
}
