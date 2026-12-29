import { addDays, formatISO, todayISO, type Status, type VisitKind } from "./model.ts";

const CONTRACTOR_ALIASES: { name: string; aliases: string[] }[] = [
  { name: "Preferred Home Emergency", aliases: ["preferred home emergency", "preferred home", "preferred", "phe"] },
  { name: "Corgi Home Plan", aliases: ["corgi home plan", "corgi home", "corgi"] },
  { name: "Your Repair", aliases: ["your repair", "yourrepair"] },
  { name: "Symple", aliases: ["symple"] },
  { name: "Emergency Hero", aliases: ["emergency hero", "hero"] },
  { name: "HomeTree", aliases: ["home tree", "hometree"] },
  { name: "OpenFix", aliases: ["open fix", "openfix"] },
];

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

function clean(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function words(value: string): string {
  return clean(value).toLowerCase().replace(/[^\w\s']/g, " ");
}

export function isYes(value: string): boolean {
  return /\b(yes|yeah|yep|correct|right|that's right|that is right|ok|okay|save it|do it)\b/.test(words(value));
}

export function isNo(value: string): boolean {
  return /\b(no|nope|wrong|not right|incorrect|change it)\b/.test(words(value));
}

export function isStop(value: string): boolean {
  return /\b(stop|cancel|never mind|forget it|that's all|that is all)\b/.test(words(value));
}

export function isSkip(value: string): boolean {
  return /\b(skip|none|no part|no parts|nothing|don't know|do not know|not sure|leave it)\b/.test(words(value));
}

export function matchContractor(spoken: string, clientNames: string[]): string {
  const heard = words(spoken);
  const names = [...new Set([...clientNames, ...CONTRACTOR_ALIASES.map((item) => item.name)])];
  let best = "";
  let bestLength = 0;
  for (const item of CONTRACTOR_ALIASES) {
    if (!names.some((name) => name.toLowerCase() === item.name.toLowerCase()) && !clientNames.some((name) => words(name) === words(item.name))) {
      // still allow known aliases even if the seed list was renamed
    }
    for (const alias of [item.name, ...item.aliases]) {
      const needle = words(alias);
      if (needle && heard.includes(needle) && needle.length > bestLength) {
        best = clientNames.find((name) => words(name) === words(item.name)) ?? item.name;
        bestLength = needle.length;
      }
    }
  }
  for (const name of clientNames) {
    const needle = words(name);
    if (needle && heard.includes(needle) && needle.length > bestLength) {
      best = name;
      bestLength = needle.length;
    }
  }
  return best;
}

function normalisePostcode(value: string): string {
  const compact = value.toUpperCase().replace(/\s+/g, "");
  if (compact.length < 5) return "";
  return `${compact.slice(0, -3)} ${compact.slice(-3)}`;
}

export function findSpokenPostcode(spoken: string): string {
  const direct = spoken.toUpperCase().match(/\b([A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2})\b/);
  if (direct) return normalisePostcode(direct[1]);
  const expanded = spoken.toUpperCase().replace(/\bDOUBLE\s+([A-Z0-9])\b/g, "$1$1");
  const compact = expanded.replace(/[^A-Z0-9]/g, "");
  const packed = compact.match(/([A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2})$/);
  return packed ? normalisePostcode(packed[1]) : "";
}

export function spellPostcode(postcode: string): string {
  return postcode.replace(/\s+/g, "").split("").join(" ");
}

export function parseAddress(spoken: string): { address: string; postcode: string } {
  const postcode = findSpokenPostcode(spoken);
  let address = spoken;
  if (postcode) {
    const compact = postcode.replace(/\s+/g, "");
    address = address.replace(new RegExp(postcode.replace(" ", "\\s*"), "ig"), " ");
    address = address.replace(new RegExp(compact.split("").join("\\s*"), "ig"), " ");
  }
  address = clean(address.replace(/\b(the address is|address|postcode|post code)\b/gi, " ").replace(/[,\-]+/g, " "));
  return { address, postcode };
}

export function parseVisit(spoken: string): VisitKind | "" {
  const heard = words(spoken);
  if (/\b(third|3rd)\b/.test(heard)) return "Third visit";
  if (/\b(second|2nd|revisit|return visit)\b/.test(heard)) return "Second visit";
  if (/\b(first|1st|callout|call out|breakdown)\b/.test(heard)) return "First visit / callout";
  if (/\bother\b/.test(heard)) return "Other";
  return "";
}

export function parseStatus(spoken: string): Status | "" {
  const heard = words(spoken);
  if (/\b(complete|completed|finished|done)\b/.test(heard)) return "Completed";
  if (/\barrived\b/.test(heard)) return "Part arrived";
  if (/\b(order|ordered|awaiting|waiting|on order)\b/.test(heard)) return "Part ordered / awaiting part";
  if (/\bbooked\b/.test(heard)) return "Booked";
  return "";
}

export function moneyValues(spoken: string): string[] {
  return [...spoken.matchAll(/\d+(?:\.\d{1,2})?/g)].map((match) => Number(match[0]).toFixed(2));
}

function toISO(day: number, month: number, year: number): string {
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return "";
  return formatISO(date);
}

export function parseSpokenDate(spoken: string, today = todayISO()): string {
  const heard = words(spoken);
  if (/\btoday\b/.test(heard)) return today;
  if (/\btomorrow\b/.test(heard)) return addDays(today, 1);
  const iso = spoken.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);
  if (iso) return toISO(Number(iso[3]), Number(iso[2]), Number(iso[1]));
  const numeric = spoken.match(/\b(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2,4}))?\b/);
  if (numeric) {
    const year = numeric[3] ? (Number(numeric[3]) < 100 ? 2000 + Number(numeric[3]) : Number(numeric[3])) : Number(today.slice(0, 4));
    return toISO(Number(numeric[1]), Number(numeric[2]), year);
  }
  const named = heard.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?(january|february|march|april|may|june|july|august|september|october|november|december)\b/);
  if (named) return toISO(Number(named[1]), MONTHS.indexOf(named[2]) + 1, Number(today.slice(0, 4)));
  const weekday = WEEKDAYS.findIndex((day) => heard.includes(day));
  if (weekday >= 0) {
    const current = new Date(`${today}T12:00:00`);
    const delta = (weekday - current.getDay() + 7) % 7 || 7;
    return addDays(today, delta);
  }
  return "";
}

function clock(hours: number, minutes: number): string {
  if (hours > 23 || minutes > 59) return "";
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function parseSpokenTime(spoken: string): string {
  const heard = words(spoken);
  const stamped = spoken.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/);
  if (stamped) return clock(Number(stamped[1]), Number(stamped[2]));
  const half = heard.match(/\bhalf past\s+(\d{1,2})\b/);
  if (half) return clock(Number(half[1]) === 12 ? 12 : Number(half[1]), 30);
  const quarterPast = heard.match(/\bquarter past\s+(\d{1,2})\b/);
  if (quarterPast) return clock(Number(quarterPast[1]), 15);
  const quarterTo = heard.match(/\bquarter to\s+(\d{1,2})\b/);
  if (quarterTo) {
    const hour = Number(quarterTo[1]);
    return clock(hour === 0 ? 23 : hour - 1, 45);
  }
  const ampm = heard.match(/\b(\d{1,2})(?:\s+(\d{2}))?\s*(am|pm|a m|p m)\b/);
  if (ampm) {
    let hour = Number(ampm[1]);
    const minutes = ampm[2] ? Number(ampm[2]) : 0;
    const afternoon = ampm[3].startsWith("p");
    if (afternoon && hour < 12) hour += 12;
    if (!afternoon && hour === 12) hour = 0;
    return clock(hour, minutes);
  }
  const oclock = heard.match(/\b(\d{1,2})\s*(?:o clock|oclock)\b/);
  if (oclock) return clock(Number(oclock[1]), 0);
  if (/\bmorning\b/.test(heard)) return "09:00";
  if (/\bafternoon\b/.test(heard)) return "13:00";
  if (/\bevening\b/.test(heard)) return "17:00";
  const street = /\bat\s+(\d{1,2})\s+[a-z]+(?:\s+[a-z]+)?\s+(?:street|road|avenue|close|lane|drive|way|court|gardens|place|terrace|crescent)\b/;
  const bare = [...heard.matchAll(/\bat\s+(\d{1,2})\b/g)].filter((match) => {
    const slice = heard.slice(match.index ?? 0);
    return !street.test(slice);
  });
  for (const match of bare.reverse()) {
    const hour = Number(match[1]);
    if (hour >= 1 && hour <= 12) return clock(hour < 7 ? hour + 12 : hour, 0);
    if (hour >= 13 && hour <= 19) return clock(hour, 0);
  }
  return "";
}

const HOUR_WORDS: Record<string, string> = {
  one: "1",
  two: "2",
  three: "3",
  four: "4",
  five: "5",
  six: "6",
  seven: "7",
  eight: "8",
  nine: "9",
  ten: "10",
};

export function parseApprovedHours(spoken: string): string {
  const heard = words(spoken);
  const named = heard.match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|\d{1,2})\s*(?:hours?|hrs?)\b/);
  if (!named) return "";
  const value = HOUR_WORDS[named[1]] ?? named[1];
  const hours = Number(value);
  if (!Number.isInteger(hours) || hours < 1 || hours > 10) return "";
  return String(hours);
}

export function parseHourlyRate(spoken: string): string {
  const heard = words(spoken);
  const match = heard.match(/\b(\d+(?:\.\d{1,2})?)\s*(?:pounds?|quid)?\s*(?:an hour|per hour|p hr|phr|p\/hr)\b/)
    ?? spoken.match(/£\s*(\d+(?:\.\d{1,2})?)\s*(?:an hour|per hour|p\/hr|\/hr)/i);
  if (!match) return "";
  return Number(match[1]).toFixed(2);
}

export function wantsSave(spoken: string): boolean {
  return /\b(save it|save the job|that's everything|that is everything|book it in|put it in)\b/.test(words(spoken));
}

export function parseWho(spoken: string): { policyholder: string; claimRef: string } {
  const claim = spoken.match(/\b([A-Z]{1,6}[-\s]?\d{3,}[A-Z0-9-]*)\b/i);
  const claimRef = claim ? claim[1].replace(/\s+/g, "").toUpperCase() : "";
  let policyholder = spoken;
  if (claim) policyholder = policyholder.replace(claim[0], " ");
  policyholder = clean(policyholder.replace(/\b(policyholder|policy holder|claim|claim ref|claim number|reference)\b/gi, " "));
  if (/^\d+$/.test(policyholder)) policyholder = "";
  return { policyholder, claimRef };
}
