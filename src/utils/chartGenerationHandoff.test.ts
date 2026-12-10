/* eslint-disable @typescript-eslint/no-unused-vars */
import { strict as assert } from "node:assert";
import { test } from "node:test";
import type { BirthData } from "@/types/user";
import { setPendingChartGeneration, takePendingChartGeneration } from "./chartGenerationHandoff";

const birthData: BirthData = {
  dateOfBirth: "2000-02-29",
  timeOfBirth: "12:30",
  locationOfBirth: "Test city",
  coordinates: { lat: "25.5000", lon: "-80.2500" },
};

test("the chart page can reuse an in-flight generation exactly once", async () => {
  const result = Promise.resolve(null);
  setPendingChartGeneration({ userId: "user-1", birthData, result });
  const handoff = takePendingChartGeneration("user-1", {
    ...birthData,
    coordinates: { lat: "25.5", lon: "-80.25" },
  });
  assert.equal(handoff, result);
  assert.equal(await handoff, null);
  assert.equal(takePendingChartGeneration("user-1", birthData), null);
});

test("a different user or birth data cannot reuse the generation", () => {
  const result = Promise.resolve(null);
  for (const [userId, data] of [
    ["user-2", birthData],
    ["user-1", { ...birthData, timeOfBirth: "12:31" }],
    ["user-1", { ...birthData, coordinates: { ...birthData.coordinates, lon: "-80.3" } }],
    ["user-1", { ...birthData, locationOfBirth: "Another city" }],
  ] as const) {
    setPendingChartGeneration({ userId: "user-1", birthData, result });
    assert.equal(takePendingChartGeneration(userId, data), null);
    assert.equal(takePendingChartGeneration("user-1", birthData), null);
  }
});
