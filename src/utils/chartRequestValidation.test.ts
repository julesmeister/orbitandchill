import { strict as assert } from "node:assert";
import { test } from "node:test";
import { normalizeBirthDate, normalizeBirthTime, normalizeChartRequest } from "./chartRequestValidation";

const base = {
  userId: "anon_test123456",
  subjectName: "Jules",
  dateOfBirth: "1995-07-14",
  timeOfBirth: "08:30",
  locationOfBirth: "Manila, Philippines",
  coordinates: { lat: "14.5995", lon: "120.9842" },
  chartType: "natal",
};

test("accepts a complete request", () => {
  const result = normalizeChartRequest(base);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value.latitude, 14.5995);
    assert.equal(result.value.timeOfBirth, "08:30");
    assert.equal(result.value.subjectName, "Jules");
  }
});

test("fills a blank name and place instead of rejecting the request", () => {
  const result = normalizeChartRequest({ ...base, subjectName: "  ", locationOfBirth: "" });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value.subjectName, "Natal Chart");
    assert.equal(result.value.locationOfBirth, "Unknown location");
  }
});

test("normalizes times and drops seconds", () => {
  assert.equal(normalizeBirthTime("9:05:30"), "09:05");
  assert.equal(normalizeBirthTime("24:00"), null);
  assert.equal(normalizeBirthTime("12"), null);
});

test("rejects impossible dates and pads short ones", () => {
  assert.equal(normalizeBirthDate("2001-02-29"), null);
  assert.equal(normalizeBirthDate("2000-02-29"), "2000-02-29");
  assert.equal(normalizeBirthDate("2000-2-9"), "2000-02-09");
});

test("reports every problem at once", () => {
  const result = normalizeChartRequest({ ...base, userId: "", dateOfBirth: "x", coordinates: { lat: "95", lon: "abc" } });
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.issues.length, 4);
});

test("accepts numeric coordinates and defaults unknown chart types to natal", () => {
  const result = normalizeChartRequest({ ...base, coordinates: { lat: 14.5, lon: 121 }, chartType: "weird" });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value.chartType, "natal");
    assert.equal(result.value.coordinates.lat, "14.5");
  }
});