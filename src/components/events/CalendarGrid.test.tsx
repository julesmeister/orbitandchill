/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import CalendarGrid from "./CalendarGrid";
import type { AdvancedFilterState } from "./types/filterTypes";
import type { AstrologicalEvent } from "@/store/eventsStore";

Object.assign(globalThis, { React });

const advancedFilters: AdvancedFilterState = {
  mercuryFilter: "all", moonPhaseFilter: "all", moonSignFilter: "all",
  dignityFilter: "all", maleficFilter: "all", scoreFilter: "all",
  electionalFilter: "all", jupiterSectorFilter: "all", magicFormulaFilter: "all",
  voidMoonFilter: "all", ingressFilter: "all", economicCycleFilter: "all",
};
const filters = {
  hideChallengingDates: true, showCombosOnly: false, showHousesOnly: false,
  showAspectsOnly: false, showElectionalOnly: false,
};
const event: AstrologicalEvent = {
  id: "1", userId: "user", title: "Favorable timing", date: "2026-03-10T12:00:00",
  time: "", type: "benefic", description: "", aspects: [], planetaryPositions: [],
  score: 9, isGenerated: false, createdAt: "2026-03-01",
};

test("calendar skips hidden aspects and preserves day filtering", () => {
  let calls = 0;
  const html = renderToStaticMarkup(
    <CalendarGrid
      currentDate={new Date(2026, 2, 1)}
      events={[event, { ...event, id: "2", title: "Challenging timing", type: "challenging" }, { ...event, id: "3", title: "Outside grid", date: "2026-05-01T12:00:00" }]}
      filters={filters}
      advancedFilters={advancedFilters}
      showAspects={false}
      generateDailyAspects={() => { calls++; return []; }}
      aspectTimeOfDay="noon"
      customHour={12}
      showOnlyAllDay={false}
      handleEventClick={() => {}}
      toggleBookmark={() => {}}
    />,
  );
  assert.equal(calls, 0);
  assert.match(html, /Favorable timing/);
  assert.doesNotMatch(html, /Challenging timing|Outside grid/);
});

test("visible aspects are generated once per calendar day with selected options", () => {
  const calls: { date: Date; options: unknown }[] = [];
  renderToStaticMarkup(
    <CalendarGrid
      currentDate={new Date(2026, 2, 1)}
      events={[]}
      filters={filters}
      advancedFilters={advancedFilters}
      showAspects
      generateDailyAspects={(date, options) => { calls.push({ date, options }); return []; }}
      aspectTimeOfDay="custom"
      customHour={17}
      showOnlyAllDay
      handleEventClick={() => {}}
      toggleBookmark={() => {}}
    />,
  );
  assert.equal(calls.length, 42);
  assert.equal(calls[0].date.toDateString(), new Date(2026, 2, 1).toDateString());
  assert.equal(calls[41].date.toDateString(), new Date(2026, 3, 11).toDateString());
  assert.ok(calls.every(({ options }) => JSON.stringify(options) === JSON.stringify({ timeOfDay: "custom", customHour: 17, showOnlyAllDay: true })));
});
