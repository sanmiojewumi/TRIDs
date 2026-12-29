import assert from "node:assert/strict";
import { test } from "node:test";
import {
  findSpokenPostcode,
  isNo,
  isYes,
  matchContractor,
  moneyValues,
  parseAddress,
  parseSpokenDate,
  parseSpokenTime,
  parseStatus,
  parseVisit,
  parseWho,
} from "./voiceParse.ts";

const clients = ["Preferred Home Emergency", "Corgi Home Plan", "Your Repair", "Symple", "HomeTree", "OpenFix"];

test("matches a contractor from a short spoken name", () => {
  assert.equal(matchContractor("this one is corgi", clients), "Corgi Home Plan");
  assert.equal(matchContractor("home tree", clients), "HomeTree");
  assert.equal(matchContractor("open fix please", clients), "OpenFix");
});

test("reads an address and a spoken postcode", () => {
  assert.equal(findSpokenPostcode("S W 1 A 1 A A"), "SW1A 1AA");
  assert.deepEqual(parseAddress("14 King Street SW1A 1AA"), { address: "14 King Street", postcode: "SW1A 1AA" });
});

test("reads the visit, status, and yes or no", () => {
  assert.equal(parseVisit("first visit callout"), "First visit / callout");
  assert.equal(parseVisit("second visit"), "Second visit");
  assert.equal(parseStatus("part ordered awaiting part"), "Part ordered / awaiting part");
  assert.equal(parseStatus("the part has arrived"), "Part arrived");
  assert.equal(isYes("yes that's right"), true);
  assert.equal(isNo("no that's wrong"), true);
});

test("reads part prices, the day, and the time", () => {
  assert.deepEqual(moneyValues("market 80 approved 70 purchase 45"), ["80.00", "70.00", "45.00"]);
  assert.equal(parseSpokenDate("tomorrow", "2026-12-14"), "2026-12-15");
  assert.equal(parseSpokenDate("14 December", "2026-12-01"), "2026-12-14");
  assert.equal(parseSpokenTime("half past 9"), "09:30");
  assert.equal(parseSpokenTime("2 pm"), "14:00");
});

test("reads a policyholder and a claim number", () => {
  assert.deepEqual(parseWho("Mrs Adeyemi claim CG10442"), { policyholder: "Mrs Adeyemi", claimRef: "CG10442" });
});
