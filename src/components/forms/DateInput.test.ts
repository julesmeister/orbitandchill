/* eslint-disable @typescript-eslint/no-unused-vars */
import { strict as assert } from "node:assert";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import DateInput, { birthDateFromParts, isValidBirthDate } from "./DateInput";

Object.assign(globalThis, { React });

test("birth date parts produce a complete ISO date", () => {
  assert.equal(birthDateFromParts({ month: "2", day: "9", year: "2000" }), "2000-02-09");
  assert.equal(birthDateFromParts({ month: "2", day: "29", year: "2000" }), "2000-02-29");
  assert.ok(isValidBirthDate("1980-04-20"));
});

test("incomplete or impossible dates do not preserve a valid value", () => {
  assert.equal(birthDateFromParts({ month: "2", day: "", year: "2000" }), "");
  assert.equal(birthDateFromParts({ month: "2", day: "29", year: "1900" }), "");
  assert.equal(birthDateFromParts({ month: "4", day: "31", year: "2020" }), "");
  assert.equal(birthDateFromParts({ month: "13", day: "1", year: "2020" }), "");
  assert.equal(birthDateFromParts({ month: "1", day: "1", year: "20" }), "");
  assert.equal(isValidBirthDate("0000-01-01"), false);
  assert.equal(isValidBirthDate("1899-12-31"), false);
  assert.equal(isValidBirthDate("2031-01-01"), false);
});

test("saved birth dates populate the BoardUI fields", () => {
  const html = renderToStaticMarkup(React.createElement(DateInput, { value: "1980-04-20", onChange: () => {} }));
  assert.match(html, /Month/);
  assert.match(html, /April/);
  assert.match(html, /value="20"/);
  assert.match(html, /value="1980"/);
});
