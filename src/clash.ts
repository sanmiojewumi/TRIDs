export const DAY_START = 7 * 60;
export const DAY_END = 19 * 60;
export const DEFAULT_MINUTES = 90;
export const TIGHT_MINUTES = 30;

export type SlotJob = {
  id: string;
  date: string;
  start: string;
  finish: string;
};

export type Slot = { start: number; end: number };

export function toMinutes(value: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function timeSlot(job: SlotJob): Slot | null {
  const start = toMinutes(job.start);
  if (start == null) return null;
  let end = toMinutes(job.finish);
  if (end == null || end <= start) end = start + DEFAULT_MINUTES;
  return { start, end };
}

export function overlaps(a: Slot, b: Slot): boolean {
  return a.start < b.end && b.start < a.end;
}

export function gapMinutes(a: SlotJob, b: SlotJob): number | null {
  if (!a.date || a.date !== b.date) return null;
  const left = timeSlot(a);
  const right = timeSlot(b);
  if (!left || !right) return null;
  if (overlaps(left, right)) return -1;
  return left.start <= right.start ? right.start - left.end : left.start - right.end;
}

export function findIssues<T extends SlotJob>(job: SlotJob, jobs: T[]): { overlaps: T[]; tight: T[] } {
  const mine = timeSlot(job);
  const overlapsWith: T[] = [];
  const tight: T[] = [];
  if (!job.date || !mine) return { overlaps: overlapsWith, tight };
  for (const other of jobs) {
    if (other.id === job.id || other.date !== job.date) continue;
    const slot = timeSlot(other);
    if (!slot) continue;
    if (overlaps(mine, slot)) overlapsWith.push(other);
    else {
      const gap = mine.start <= slot.start ? slot.start - mine.end : mine.start - slot.end;
      if (gap >= 0 && gap < TIGHT_MINUTES) tight.push(other);
    }
  }
  return { overlaps: overlapsWith, tight };
}

export function assignLanes<T extends SlotJob>(items: T[]): { item: T; lane: number; lanes: number }[] {
  const rows = items
    .map((item) => ({ item, slot: timeSlot(item) }))
    .filter((row): row is { item: T; slot: Slot } => row.slot != null)
    .sort((a, b) => a.slot.start - b.slot.start || a.slot.end - b.slot.end);
  const laneEnds: number[] = [];
  const placed: { item: T; lane: number }[] = [];
  for (const row of rows) {
    let lane = laneEnds.findIndex((end) => end <= row.slot.start);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(row.slot.end);
    } else {
      laneEnds[lane] = row.slot.end;
    }
    placed.push({ item: row.item, lane });
  }
  const lanes = Math.max(1, laneEnds.length);
  return placed.map((row) => ({ ...row, lanes }));
}

export function minutesLabel(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}
