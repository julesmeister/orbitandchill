/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import type { NatalChartData } from "@/types/astrology";
import AngularAspectsSection from "./AngularAspectsSection";
import MajorAspectsSection from "./MajorAspectsSection";
import PlanetaryInfluencesSection from "./PlanetaryInfluencesSection";

Object.assign(globalThis, { React });

const chart: NatalChartData = {
  planets: [
    { name: "sun", longitude: 0, sign: "aries", house: 1, retrograde: false },
    { name: "mercury", longitude: 60, sign: "gemini", house: 3, retrograde: true },
  ],
  houses: [],
  aspects: [{ planet1: "sun", planet2: "mercury", aspect: "sextile", angle: 60, orb: 1, color: undefined, applying: false }],
  ascendant: 0,
  midheaven: 90,
};

const descriptionSurface = /bg-background-primary-default p-4"><p class="text-body-regular text-text-primary/;

test("major aspects retain their counts and filter gating alongside readable descriptions", () => {
  const html = renderToStaticMarkup(<MajorAspectsSection chartData={chart} userIsPremium={false} shouldShowFeature={() => false} />);
  assert.match(html, /Showing 1 of 1 aspects/);
  assert.match(html, /Premium Filtering/);
  assert.match(html, /sun sextile mercury/);
  assert.match(html, descriptionSurface);
});

test("planetary influence cards retain placement details and the detailed view action", () => {
  const html = renderToStaticMarkup(<PlanetaryInfluencesSection chartData={chart} openModal={() => {}} />);
  assert.match(html, /Planetary Influences/);
  assert.match(html, /mercury in Gemini/);
  assert.match(html, /House 3/);
  assert.match(html, /Retrograde/);
  assert.match(html, /View more/);
  assert.doesNotMatch(html, /sun in Aries/);
  assert.match(html, descriptionSurface);
});

test("angular aspect cards expose full descriptions when no modal is available", () => {
  const withoutModal = renderToStaticMarkup(<AngularAspectsSection chartData={chart} />);
  assert.match(withoutModal, /Sun Conjunction Ascendant/);
  assert.match(withoutModal, descriptionSurface);
  assert.doesNotMatch(withoutModal, /line-clamp-2|View interpretation/);

  const withModal = renderToStaticMarkup(<AngularAspectsSection chartData={chart} openModal={() => {}} />);
  assert.match(withModal, /line-clamp-2/);
  assert.match(withModal, /View interpretation/);
});
