import { strict as assert } from "node:assert";
import { test } from "node:test";
import { PersonValidationService } from "./personValidationService";

const base = {
  userId: "anon_test123456",
  name: "Mia",
  relationship: "other",
  birthData: {
    dateOfBirth: "1998-03-02",
    timeOfBirth: "07:15",
    locationOfBirth: "Cebu City, Philippines",
    coordinates: { lat: "10.3157", lon: "123.8854" },
  },
};

test("other is an accepted relationship", () => {
  assert.equal(PersonValidationService.validateCreateRequest(base).isValid, true);
});

test("family is an accepted relationship (the UI offers it)", () => {
  assert.equal(PersonValidationService.validateCreateRequest({ ...base, relationship: "family" }).isValid, true);
});

test("an unknown relationship is rejected", () => {
  assert.equal(PersonValidationService.validateCreateRequest({ ...base, relationship: "nemesis" }).isValid, false);
});