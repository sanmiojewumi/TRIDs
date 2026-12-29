import assert from "node:assert/strict";
import { test } from "node:test";
import { parseScreenshot } from "./screenshotParse.ts";

const sample = `
Corgi Home Plan
Claim ref: CG-10442
Policyholder: Mrs Adeyemi
14 King Street
SW1A 1AA
Phone: 07700 900123
Date: 14/12/2026
Time: 09:00 - 10:30
`;

test("reads the job details off a contractor screenshot", () => {
  const fields = parseScreenshot(sample, ["Corgi Home Plan", "Symple"]);
  assert.equal(fields.clientName, "Corgi Home Plan");
  assert.equal(fields.claimRef, "CG-10442");
  assert.equal(fields.policyholder, "Mrs Adeyemi");
  assert.equal(fields.address, "14 King Street");
  assert.equal(fields.postcode, "SW1A 1AA");
  assert.equal(fields.phone, "07700 900123");
  assert.equal(fields.date, "2026-12-14");
  assert.equal(fields.start, "09:00");
  assert.equal(fields.finish, "10:30");
});

test("leaves fields blank when the screenshot does not show them", () => {
  const fields = parseScreenshot("Boiler not heating", ["Symple"]);
  assert.equal(fields.clientName, "");
  assert.equal(fields.postcode, "");
  assert.equal(fields.claimRef, "");
  assert.equal(fields.start, "");
});
