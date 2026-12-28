export type ScreenshotFields = {
  clientName: string;
  claimRef: string;
  policyholder: string;
  address: string;
  postcode: string;
  phone: string;
  date: string;
  start: string;
  finish: string;
};

const POSTCODE = /\b([A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2})\b/i;
const PHONE = /(?:\+44\s?\d{2,4}|\b0\d{2,4})[\s-]?\d{3,4}[\s-]?\d{3,4}\b/;
const TIME = /\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/g;

function clean(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function normalisePostcode(value: string): string {
  const compact = value.toUpperCase().replace(/\s+/g, "");
  return `${compact.slice(0, -3)} ${compact.slice(-3)}`;
}

function toISO(day: number, month: number, year: number): string {
  const fullYear = year < 100 ? 2000 + year : year;
  if (month < 1 || month > 12 || day < 1 || day > 31) return "";
  const date = new Date(fullYear, month - 1, day);
  if (date.getFullYear() !== fullYear || date.getMonth() !== month - 1 || date.getDate() !== day) return "";
  const z = (n: number) => String(n).padStart(2, "0");
  return `${fullYear}-${z(month)}-${z(day)}`;
}

function findDate(text: string): string {
  const iso = text.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);
  if (iso) return toISO(Number(iso[3]), Number(iso[2]), Number(iso[1]));
  const numeric = text.match(/\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})\b/);
  if (numeric) return toISO(Number(numeric[1]), Number(numeric[2]), Number(numeric[3]));
  const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  const named = text.match(/\b(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(20\d{2})\b/i);
  if (!named) return "";
  return toISO(Number(named[1]), months.indexOf(named[2].slice(0, 3).toLowerCase()) + 1, Number(named[3]));
}

function findTimes(text: string): { start: string; finish: string } {
  const found = [...text.matchAll(TIME)].map((match) => `${match[1].padStart(2, "0")}:${match[2]}`);
  const unique = [...new Set(found)];
  return { start: unique[0] ?? "", finish: unique[1] ?? "" };
}

function labelled(text: string, labels: string[]): string {
  const pattern = new RegExp(`(?:${labels.join("|")})\\s*(?:no\\.?|number|ref(?:erence)?)?\\s*[:#\\-]?\\s*([^\\n]{2,60})`, "i");
  const match = text.match(pattern);
  return match ? clean(match[1]) : "";
}

function findClaim(text: string): string {
  const labelledRef = labelled(text, ["claim", "job ref", "job number", "reference", "ref"]);
  const token = labelledRef.match(/[A-Z0-9][A-Z0-9\-\/]{3,}/i);
  if (token) return token[0].toUpperCase();
  return "";
}

function findName(text: string): string {
  const value = labelled(text, ["policyholder", "policy holder", "customer", "tenant", "name"]);
  if (!value) return "";
  const name = value.split(/[,|]/)[0].trim();
  if (!/^[A-Za-z][A-Za-z' .\-]{1,40}$/.test(name)) return "";
  return clean(name);
}

function findAddress(text: string, postcode: string): string {
  if (!postcode) return "";
  const lines = text.split(/\n+/).map(clean).filter(Boolean);
  const index = lines.findIndex((line) => POSTCODE.test(line));
  if (index < 0) return "";
  const withoutPostcode = clean(lines[index].replace(POSTCODE, "").replace(/[,\-]+$/, ""));
  if (withoutPostcode.length > 4) return withoutPostcode;
  const previous = lines[index - 1] ?? "";
  if (!previous || POSTCODE.test(previous) || /claim|phone|date|time/i.test(previous)) return "";
  return previous;
}

export function parseScreenshot(text: string, clientNames: string[]): ScreenshotFields {
  const postcodeMatch = text.match(POSTCODE);
  const postcode = postcodeMatch ? normalisePostcode(postcodeMatch[1]) : "";
  const phoneMatch = text.match(PHONE);
  const times = findTimes(text);
  const clientName = clientNames.find((name) => text.toLowerCase().includes(name.toLowerCase())) ?? "";
  return {
    clientName,
    claimRef: findClaim(text),
    policyholder: findName(text),
    address: findAddress(text, postcode),
    postcode,
    phone: phoneMatch ? clean(phoneMatch[0]) : "",
    date: findDate(text),
    start: times.start,
    finish: times.finish,
  };
}
