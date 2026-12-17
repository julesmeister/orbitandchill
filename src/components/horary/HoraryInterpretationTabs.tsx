/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react/no-unescaped-entities */
import React, { useState } from "react";
import { RiBookOpenLine, RiCheckLine, RiErrorWarningLine, RiMoonLine, RiTimeLine } from "@remixicon/react";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { getChartAnalysis } from "./InteractiveHoraryChart";
import { HoraryQuestion } from "@/store/horaryStore";
import HousesTab from "./HousesTab";
import SignificatorsTab from "./SignificatorsTab";
import SignsTab from "./SignsTab";
import EssentialDignityTab from "./EssentialDignityTab";
import AccidentalDignityTab from "./AccidentalDignityTab";
import AspectsTab from "./AspectsTab";
import { HoraryCard } from "./HorarySurface";

interface HoraryInterpretationTabsProps {
  chartData: any;
  question: HoraryQuestion;
}

type IconType = React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

const TABS = [
  { id: "traditional", label: "Factors" },
  { id: "houses", label: "Houses" },
  { id: "significators", label: "Significators" },
  { id: "signs", label: "Signs" },
  { id: "dignity", label: "Dignity" },
  { id: "accidental", label: "Power" },
  { id: "aspects", label: "Aspects" },
];

function Panel({ icon: Icon, title, tint, children, className = "" }: { icon: IconType; title: string; tint: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={"overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default " + className}>
      <div className="flex items-center gap-2 border-b border-separator-border px-4 py-2.5" style={{ backgroundColor: tint }}>
        <Icon aria-hidden="true" className="size-4 text-text-primary" />
        <h3 className="text-caption-1-semibold uppercase tracking-wider text-text-primary">{title}</h3>
      </div>
      <div className="space-y-2 p-4">{children}</div>
    </div>
  );
}

function Row({ label, value, description }: { label: string; value: string | number | null | undefined; description: string }) {
  return (
    <div className="rounded-xl bg-background-secondary-default px-3 py-2.5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-body-2-medium text-text-primary">{label}</span>
        <span className="text-body-2-medium capitalize text-text-primary">{value || "N/A"}</span>
      </div>
      <div className="text-caption-1-regular text-text-tertiary">{description}</div>
    </div>
  );
}

function Note({ title, message, tint, good = false }: { title: string; message: string; tint: string; good?: boolean }) {
  const Icon = good ? RiCheckLine : RiErrorWarningLine;
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border-button-default p-4" style={{ backgroundColor: tint }}>
      <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-text-primary" />
      <div>
        <div className="text-body-semibold text-text-primary">{title}</div>
        <div className="text-body-2-regular text-text-secondary">{message}</div>
      </div>
    </div>
  );
}

export default function HoraryInterpretationTabs({ chartData, question }: HoraryInterpretationTabsProps) {
  const [activeTab, setActiveTab] = useState("traditional");

  const analysisData = chartData?.planets ? getChartAnalysis(chartData, question) : getChartAnalysis(chartData?.metadata?.chartData, question);
  if (!analysisData) return null;

  const isRadical = analysisData.chartValidation.radical && analysisData.chartValidation.moonNotVoid && analysisData.chartValidation.saturnNotInSeventhOrFirst;
  const applying = analysisData.aspects.filter((aspect: any) => aspect.applying).length;

  return (
    <HoraryCard>
      <div className="flex flex-col gap-3 border-b border-separator-border px-5 py-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-body-semibold text-text-primary">Chart analysis</h2>
          <p className="text-caption-1-regular text-text-secondary">Traditional factors, houses, rulers and aspects behind the answer</p>
        </div>
        <div className="-mx-1 overflow-x-auto px-1 pb-1">
          <SegmentedControl
            aria-label="Analysis section"
            selectedKeys={[activeTab]}
            onSelectionChange={(keys) => {
              const next = Array.from(keys)[0];
              if (typeof next === "string") setActiveTab(next);
            }}
          >
            {TABS.map((tab) => (
              <SegmentedControlItem key={tab.id} id={tab.id}>
                {tab.label}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        </div>
      </div>

      <div className="p-5">
        {activeTab === "traditional" && (
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <Panel icon={isRadical ? RiCheckLine : RiErrorWarningLine} title="Chart radicality" tint={isRadical ? "var(--color-brand-green)" : "var(--color-brand-pink)"}>
                <Row
                  label="Ascendant"
                  value={analysisData.ascendant.degreeInSign.toFixed(1) + "\u00B0"}
                  description={analysisData.ascendant.tooEarly ? "Too early (impulsive)" : analysisData.ascendant.tooLate ? "Too late (predetermined)" : "Radical degree (valid)"}
                />
                {analysisData.moon && (
                  <Row label="Moon" value={analysisData.moon.voidOfCourse ? "Void" : "Active"} description={analysisData.moon.voidOfCourse ? "No more aspects before sign change" : "Normal progression"} />
                )}
                {analysisData.saturn && (
                  <Row label="Saturn" value={analysisData.saturn.inSeventhHouse ? "7th house" : "Clear"} description={analysisData.saturn.inSeventhHouse ? "Complications in partnerships" : "No obstructions"} />
                )}
              </Panel>

              {analysisData.moon && (
                <Panel icon={RiMoonLine} title="Lunar conditions" tint="var(--color-brand-sky)">
                  <Row label="Phase" value={analysisData.moon.phase} description="Current lunar energy" />
                  <Row label="Sign" value={analysisData.moon.sign} description="Moon's zodiacal position" />
                  <Row label="House" value={analysisData.moon.house} description="Life area of focus" />
                  {analysisData.moon.viaCombusta && <Row label="Via Combusta" value="Yes" description={"15\u00B0 Libra to 15\u00B0 Scorpio: volatile outcomes"} />}
                  {analysisData.moon.voidOfCourse && <Row label="Void of course" value="Yes" description={'"Nothing will come of the matter"'} />}
                </Panel>
              )}

              <Panel icon={RiTimeLine} title="Timing factors" tint="var(--color-brand-yellow)">
                {analysisData.planetaryHour && <Row label="Hour ruler" value={analysisData.planetaryHour} description="Planetary influence" />}
                <Row
                  label="Chart time"
                  value={new Date(question.date).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit" })}
                  description="Moment of question"
                />
                <p className="px-1 text-caption-1-regular text-text-secondary">The planetary hour ruler colors the question's energy and when it manifests.</p>
              </Panel>
            </div>

            <Panel icon={RiBookOpenLine} title="Planetary aspects" tint="var(--color-brand-pink)">
              <div className="grid gap-2 sm:grid-cols-3">
                <Row label="Total" value={String(analysisData.aspects.length)} description="Active connections" />
                <Row label="Retrograde" value={String(analysisData.retrogradeCount)} description="Planets in reverse" />
                <Row label="Applying" value={String(applying)} description="Connections forming" />
              </div>
              {analysisData.aspects.length > 0 && (
                <div className="grid gap-2 pt-2 sm:grid-cols-2 lg:grid-cols-3">
                  {analysisData.aspects.slice(0, 6).map((aspect: any, i: number) => (
                    <div key={i} className="rounded-xl border border-border-button-default px-3 py-2.5">
                      <div className="text-body-2-medium capitalize text-text-primary">
                        {aspect.planet1} {aspect.aspect} {aspect.planet2}
                      </div>
                      <div className="text-caption-1-regular text-text-tertiary">{aspect.applying ? "Applying (forming)" : "Separating (waning)"}</div>
                    </div>
                  ))}
                </div>
              )}
            </Panel>

            <div className="space-y-3">
              {question?.interpretation && (
                <div className="rounded-2xl border border-border-button-default bg-background-secondary-default p-5">
                  <div className="mb-2 text-caption-1-semibold uppercase tracking-wide text-text-tertiary">Oracle's interpretation</div>
                  <p className="text-body-regular text-text-primary">{question.interpretation}</p>
                </div>
              )}
              {!analysisData.chartValidation.radical && (
                <Note
                  title="Non-radical chart"
                  tint="var(--color-brand-pink)"
                  message="This chart may not be suitable for judgment. The ascendant degree suggests the question is either too early (impulsive) or too late (outcome already determined)."
                />
              )}
              {analysisData.moon?.voidOfCourse && (
                <Note
                  title="Void of course Moon"
                  tint="var(--color-brand-yellow)"
                  message={'Traditional horary teaches that when the Moon is void of course, "nothing will come of the matter." The situation may not develop or may fizzle out.'}
                />
              )}
              {analysisData.moon?.viaCombusta && (
                <Note
                  title="Via Combusta"
                  tint="var(--color-brand-sky)"
                  message={"The Moon in the \"Fiery Way\" (15\u00B0 Libra to 15\u00B0 Scorpio) traditionally indicates unpredictable, volatile or dangerous outcomes. Proceed with caution."}
                />
              )}
              {analysisData.saturn?.inSeventhHouse && (
                <Note
                  title="Saturn in the 7th house"
                  tint="var(--color-brand-lavender)"
                  message="Traditional horary warns against judgment when Saturn occupies the 7th house, as it may indicate complications, delays or obstacles in relationships and partnerships."
                />
              )}
              {analysisData.chartValidation.radical && !analysisData.moon?.voidOfCourse && !analysisData.moon?.viaCombusta && (
                <Note
                  good
                  title="Radical chart"
                  tint="var(--color-brand-green)"
                  message="This chart meets traditional criteria for reliable horary judgment. The ascendant degree, Moon condition and overall structure support interpretation."
                />
              )}
            </div>
          </div>
        )}

        {activeTab === "houses" && <HousesTab chartData={chartData} analysisData={analysisData} question={question} />}
        {activeTab === "significators" && <SignificatorsTab chartData={chartData} analysisData={analysisData} question={question} />}
        {activeTab === "signs" && <SignsTab chartData={chartData} analysisData={analysisData} question={question} />}
        {activeTab === "dignity" && <EssentialDignityTab chartData={chartData} analysisData={analysisData} question={question} />}
        {activeTab === "accidental" && <AccidentalDignityTab chartData={chartData} analysisData={analysisData} question={question} />}
        {activeTab === "aspects" && <AspectsTab chartData={chartData} analysisData={analysisData} question={question} />}
      </div>
    </HoraryCard>
  );
}
