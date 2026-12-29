import assert from "node:assert/strict";
import { test } from "node:test";
import { SEED_CLIENTS } from "./model.ts";
import { parseApprovedHours, parseHourlyRate } from "./voiceParse.ts";
import { freshTalkJob, replyTo } from "./voiceTalk.ts";
import { matchCatalogParts, searchParts } from "./partsCatalog.ts";

test("reads approved hours and the hourly rate", () => {
  assert.equal(parseApprovedHours("2 hours approved"), "2");
  assert.equal(parseApprovedHours("ten hrs"), "10");
  assert.equal(parseHourlyRate("45 pounds an hour"), "45.00");
  assert.equal(parseHourlyRate("£38 per hour"), "38.00");
});

test("finds manufacturer and merchant part ideas", () => {
  assert.equal(searchParts("diverter")[0]?.name.toLowerCase().includes("diverter"), true);
  assert.deepEqual(matchCatalogParts("need a Worcester Bosch diverter valve"), ["Worcester Bosch diverter valve"]);
});

test("fills a job from one natural sentence and saves when asked", () => {
  const first = replyTo(
    "Corgi callout for Mrs Adeyemi at 14 King Street SW1A 1AA tomorrow at 9, first visit, need a diverter valve, 2 hours at 45 pounds an hour, booked",
    freshTalkJob(),
    SEED_CLIENTS,
  );
  assert.equal(first.job.clientId, "client-corgi");
  assert.equal(first.job.postcode, "SW1A 1AA");
  assert.equal(first.job.policyholder.toLowerCase().includes("adeyemi"), true);
  assert.equal(first.job.start, "09:00");
  assert.equal(first.job.approvedHours, "2");
  assert.equal(first.job.hourlyRate, "45.00");
  assert.equal(first.job.parts.some((part) => part.name === "Diverter valve"), true);
  assert.match(first.say, /save it/i);

  const saved = replyTo("save it", first.job, SEED_CLIENTS);
  assert.equal(saved.save, true);
});
