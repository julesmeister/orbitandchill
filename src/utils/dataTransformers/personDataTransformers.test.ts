import { strict as assert } from "node:assert";
import { test } from "node:test";
import { PersonDataTransformers } from "./personDataTransformers";

const row = {
  id: "person_1",
  user_id: "anon_test123456",
  name: "Mia",
  relationship: "friend",
  date_of_birth: "1998-03-02",
  time_of_birth: "07:15",
  location_of_birth: "Cebu City, Philippines",
  coordinates: '{"lat":"10.3157","lon":"123.8854"}',
  notes: null,
  is_default: 0,
  created_at: "2026-12-17T08:00:00.000Z",
  updated_at: "2026-12-17T08:00:00.000Z",
};

test("reads coordinates from the JSON coordinates column", () => {
  const person = PersonDataTransformers.fromDatabase(row);
  assert.equal(person.birthData.coordinates.lat, "10.3157");
  assert.equal(person.birthData.coordinates.lon, "123.8854");
  assert.equal(person.name, "Mia");
});

test("accepts numeric JSON and object coordinates", () => {
  const a = PersonDataTransformers.fromDatabase({ ...row, coordinates: '{"lat":14.5995,"lon":120.9842}' });
  assert.equal(a.birthData.coordinates.lat, "14.5995");
  const b = PersonDataTransformers.fromDatabase({ ...row, coordinates: { lat: "1.5", lon: "2.5" } });
  assert.equal(b.birthData.coordinates.lon, "2.5");
});

test("falls back to legacy latitude/longitude columns", () => {
  const person = PersonDataTransformers.fromDatabase({ ...row, coordinates: null, latitude: 35.68, longitude: 139.69 });
  assert.equal(person.birthData.coordinates.lat, "35.68");
  assert.equal(person.birthData.coordinates.lon, "139.69");
});

test("broken coordinate JSON gives empty strings instead of crashing", () => {
  const person = PersonDataTransformers.fromDatabase({ ...row, coordinates: "not json" });
  assert.equal(person.birthData.coordinates.lat, "");
  assert.equal(person.birthData.coordinates.lon, "");
});

test("is_default 0/1 becomes a real boolean", () => {
  assert.equal(PersonDataTransformers.fromDatabase({ ...row, is_default: 0 }).isDefault, false);
  assert.equal(PersonDataTransformers.fromDatabase({ ...row, is_default: 1 }).isDefault, true);
});