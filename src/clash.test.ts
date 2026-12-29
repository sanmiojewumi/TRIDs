import assert from "node:assert/strict";
import { test } from "node:test";
import { assignLanes, findIssues, type SlotJob } from "./clash.ts";

function job(partial: Partial<SlotJob> & Pick<SlotJob, "id" | "start">): SlotJob {
  return { date: "2026-12-14", finish: "", ...partial };
}

test("overlapping times on the same day clash", () => {
  const mine = job({ id: "a", start: "09:00", finish: "10:00" });
  const other = job({ id: "b", start: "09:30", finish: "11:00" });
  const issues = findIssues(mine, [mine, other]);
  assert.deepEqual(issues.overlaps.map((item) => item.id), ["b"]);
  assert.equal(issues.tight.length, 0);
});

test("a job that ends when the next one starts is not an overlap", () => {
  const mine = job({ id: "a", start: "09:00", finish: "10:00" });
  const other = job({ id: "b", start: "10:00", finish: "11:00" });
  const issues = findIssues(mine, [other]);
  assert.equal(issues.overlaps.length, 0);
  assert.deepEqual(issues.tight.map((item) => item.id), ["b"]);
});

test("less than 30 minutes between jobs is a tight run", () => {
  const mine = job({ id: "a", start: "09:00", finish: "10:00" });
  const close = job({ id: "b", start: "10:20", finish: "11:00" });
  const fine = job({ id: "c", start: "10:40", finish: "11:30" });
  const issues = findIssues(mine, [close, fine]);
  assert.deepEqual(issues.tight.map((item) => item.id), ["b"]);
});

test("jobs on different days do not clash", () => {
  const mine = job({ id: "a", start: "09:00", finish: "12:00" });
  const other = job({ id: "b", date: "2026-12-15", start: "09:00", finish: "12:00" });
  const issues = findIssues(mine, [other]);
  assert.equal(issues.overlaps.length, 0);
  assert.equal(issues.tight.length, 0);
});

test("a blank finish counts as an hour and a half", () => {
  const mine = job({ id: "a", start: "09:00" });
  const other = job({ id: "b", start: "10:00", finish: "11:00" });
  const issues = findIssues(mine, [other]);
  assert.deepEqual(issues.overlaps.map((item) => item.id), ["b"]);
});

test("overlapping jobs sit on separate lanes and a later gap reuses the first lane", () => {
  const first = job({ id: "a", start: "09:00", finish: "11:00" });
  const second = job({ id: "b", start: "10:00", finish: "12:00" });
  const third = job({ id: "c", start: "11:00", finish: "12:00" });
  const lanes = assignLanes([second, first, third]);
  const byId = Object.fromEntries(lanes.map((row) => [row.item.id, row.lane]));
  assert.equal(byId.a, 0);
  assert.equal(byId.b, 1);
  assert.equal(byId.c, 0);
  assert.equal(lanes[0]?.lanes, 2);
});
