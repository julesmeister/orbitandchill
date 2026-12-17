"use client";

import React from "react";
import { RiBookOpenLine, RiCheckLine, RiCompass3Line, RiHourglassLine, RiMoonLine, RiShareCircleLine, RiStarLine, RiTimeLine } from "@remixicon/react";

type IconType = React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

const REFERENCE: { icon: IconType; title: string; tint: string; rows: [string, string][] }[] = [
  {
    icon: RiCheckLine,
    title: "Radical chart",
    tint: "var(--color-brand-green)",
    rows: [
      ["Ascendant", "3\u00B0 to 27\u00B0 in sign"],
      ["Moon", "Not void of course"],
      ["Saturn", "Not in 1st or 7th"],
      ["Question", "Sincere"],
    ],
  },
  {
    icon: RiMoonLine,
    title: "Moon states",
    tint: "var(--color-brand-sky)",
    rows: [
      ["Void", "Nothing comes of the matter"],
      ["Via Combusta", "Unpredictable"],
      ["Active", "Normal progression"],
      ["Phase", "Waxing means growth"],
    ],
  },
  {
    icon: RiShareCircleLine,
    title: "Aspects",
    tint: "var(--color-brand-yellow)",
    rows: [
      ["Applying", "Coming together"],
      ["Separating", "Moving apart"],
      ["Conjunction", "Strong union"],
      ["Trine", "Harmonious flow"],
    ],
  },
  {
    icon: RiHourglassLine,
    title: "Timing",
    tint: "var(--color-brand-pink)",
    rows: [
      ["Angular", "Months or years"],
      ["Succedent", "Weeks or months"],
      ["Cadent", "Days or weeks"],
      ["Fast planets", "Sooner"],
    ],
  },
];

const FEATURES: { icon: IconType; title: string; text: string }[] = [
  { icon: RiBookOpenLine, title: "Traditional method", text: "Based on centuries-old techniques from William Lilly and other masters of horary astrology." },
  { icon: RiTimeLine, title: "Precise timing", text: "Charts are cast for the exact moment you submit, capturing the planets with precision." },
  { icon: RiStarLine, title: "Seven planets", text: "Uses only the seven traditional planets visible to the naked eye, following classical rules." },
  { icon: RiCompass3Line, title: "Clear answers", text: "Yes or no answers with timing predictions and the astrological reasoning behind them." },
];

export default function HoraryReferenceCards() {
  return (
    <div className="mt-10 space-y-6">
      <div>
        <h2 className="text-title-3-semibold text-text-primary">Quick horary reference</h2>
        <p className="text-body-2-regular text-text-secondary">The rules the oracle checks before it answers.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {REFERENCE.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default shadow-xs">
              <div className="flex items-center gap-2 border-b border-separator-border px-4 py-2.5" style={{ backgroundColor: card.tint }}>
                <Icon aria-hidden="true" className="size-4 text-text-primary" />
                <h3 className="text-caption-1-semibold uppercase tracking-wider text-text-primary">{card.title}</h3>
              </div>
              <dl className="divide-y divide-separator-border">
                {card.rows.map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-3 px-4 py-2">
                    <dt className="text-body-2-medium text-text-primary">{k}</dt>
                    <dd className="text-right text-caption-1-regular text-text-secondary">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.title} className="rounded-2xl border border-border-button-default bg-background-primary-default p-4 shadow-xs">
              <span className="mb-3 flex size-9 items-center justify-center rounded-xl bg-background-secondary-default">
                <Icon aria-hidden="true" className="size-[18px] text-text-primary" />
              </span>
              <h3 className="mb-1 text-body-semibold text-text-primary">{f.title}</h3>
              <p className="text-body-2-regular text-text-secondary">{f.text}</p>
            </div>
          );
        })}
      </div>

      <p className="text-center text-caption-1-regular text-text-tertiary">Powered by traditional horary methods following William Lilly's principles.</p>
    </div>
  );
}
