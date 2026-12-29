export const STATUSES = ["Booked", "Part ordered / awaiting part", "Part arrived", "Completed"] as const;

export const PARTS = ["Not needed", "On van", "To order", "Ordered", "Arrived"] as const;

export const JOB_TYPES = ["Callout", "Revisit", "Service", "Recall", "Parts fit", "Other"] as const;

export const VISITS = ["First visit / callout", "Second visit", "Third visit", "Other"] as const;

export type Status = (typeof STATUSES)[number];
export type PartsStatus = (typeof PARTS)[number];
export type JobType = (typeof JOB_TYPES)[number];
export type VisitKind = (typeof VISITS)[number];
export type CalloutOutcome = "" | "fixed" | "revisit";

export type PartLine = {
  id: string;
  name: string;
  marketPrice: string;
  approvedPrice: string;
  purchasePrice: string;
};

export type Charge = {
  id: string;
  description: string;
  amount: string;
};

export type Client = {
  id: string;
  name: string;
  payNote: string;
  active: boolean;
};

export type Job = {
  id: string;
  date: string;
  start: string;
  finish: string;
  clientId: string;
  claimRef: string;
  policyholder: string;
  address: string;
  postcode: string;
  phone: string;
  jobType: string;
  visitKind: VisitKind;
  visitNote: string;
  status: Status;
  diagnosis: string;
  partsNeeded: string;
  parts: PartLine[];
  partsStatus: PartsStatus;
  amount: string;
  approvedHours: string;
  hourlyRate: string;
  charges: Charge[];
  outcome: CalloutOutcome;
  revisit: boolean;
  revisitDate: string;
  portalBooked: boolean;
  notes: string;
  linkedFromId: string | null;
  createdAt: string;
  updatedAt: string;
};

export const CLIENT_COLOURS = ["#EF4444", "#38BDF8", "#FACC15", "#10B981", "#2563EB", "#F59E0B", "#34D399", "#F8FAFC"];

export function uid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function clientColour(id: string): string {
  let n = 0;
  for (let i = 0; i < id.length; i += 1) n = (n + id.charCodeAt(i) * (i + 1)) % CLIENT_COLOURS.length;
  return CLIENT_COLOURS[n];
}

export function isStatus(value: unknown): value is Status {
  return typeof value === "string" && (STATUSES as readonly string[]).includes(value);
}

export function isVisitKind(value: unknown): value is VisitKind {
  return typeof value === "string" && (VISITS as readonly string[]).includes(value);
}

export function migrateStatus(value: unknown): Status {
  if (isStatus(value)) return value;
  if (value === "Awaiting parts" || value === "Part ordered" || value === "Awaiting part") return "Part ordered / awaiting part";
  if (value === "Complete" || value === "Invoiced" || value === "Paid") return "Completed";
  if (value === "On site" || value === "Diagnosed" || value === "Revisit booked") return "Booked";
  return "Booked";
}

export function visitFromJobType(jobType: string, linkedFromId: string | null): VisitKind {
  if (linkedFromId || jobType === "Revisit") return "Second visit";
  if (jobType === "Callout" || jobType === "Breakdown") return "First visit / callout";
  return "Other";
}

export function partsLabel(job: Pick<Job, "parts" | "partsNeeded">): string {
  const named = (job.parts ?? []).map((part) => part.name.trim()).filter(Boolean);
  return named.length > 0 ? named.join(", ") : job.partsNeeded;
}

export function isPartsStatus(value: unknown): value is PartsStatus {
  return typeof value === "string" && (PARTS as readonly string[]).includes(value);
}

export function isFinished(status: string): boolean {
  return status === "Completed" || status === "Complete" || status === "Invoiced" || status === "Paid";
}

export function formatISO(date: Date): string {
  const z = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${z(date.getMonth() + 1)}-${z(date.getDate())}`;
}

export function todayISO(): string {
  return formatISO(new Date());
}

export function parseISO(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

export function addDays(iso: string, days: number): string {
  const date = parseISO(iso) ?? new Date();
  date.setDate(date.getDate() + days);
  return formatISO(date);
}

export function weekOf(iso: string): string[] {
  const date = parseISO(iso) ?? new Date();
  const mondayOffset = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - mondayOffset);
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(date);
    day.setDate(date.getDate() + index);
    return formatISO(day);
  });
}

export function longDate(iso: string): string {
  const date = parseISO(iso);
  if (!date) return "No date";
  return date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" });
}

export function shortWeekday(iso: string): string {
  const date = parseISO(iso);
  if (!date) return "";
  return date.toLocaleDateString("en-GB", { weekday: "narrow" });
}

export function dayNumber(iso: string): string {
  const date = parseISO(iso);
  if (!date) return "";
  return String(date.getDate());
}

export function formatGBP(amount: string): string {
  if (!amount.trim()) return "";
  const value = Number(amount);
  if (Number.isNaN(value)) return amount;
  return formatGBPValue(value);
}

export function formatGBPValue(value: number): string {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(value);
}

export const APPROVED_HOURS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"] as const;

export function labourTotal(job: Pick<Job, "approvedHours" | "hourlyRate">): number {
  const hours = Number(job.approvedHours);
  const rate = Number(job.hourlyRate);
  if (!job.approvedHours?.trim() || !job.hourlyRate?.trim() || Number.isNaN(hours) || Number.isNaN(rate)) return 0;
  return hours * rate;
}

export function jobTotal(job: Pick<Job, "amount" | "charges" | "approvedHours" | "hourlyRate">): number {
  const first = Number(job.amount);
  const extra = (job.charges ?? []).reduce((sum, charge) => {
    const value = Number(charge.amount);
    return sum + (Number.isNaN(value) ? 0 : value);
  }, 0);
  return (Number.isNaN(first) ? 0 : first) + extra + labourTotal(job);
}

export function hasMoney(job: Pick<Job, "amount" | "charges" | "approvedHours" | "hourlyRate">): boolean {
  return (
    job.amount.trim() !== "" ||
    labourTotal(job) > 0 ||
    Boolean(job.approvedHours?.trim()) ||
    (job.charges ?? []).some((charge) => charge.amount.trim() || charge.description.trim())
  );
}

export function isCallout(job: Pick<Job, "jobType" | "linkedFromId" | "visitKind">): boolean {
  if (job.visitKind) return job.visitKind === "First visit / callout";
  return !job.linkedFromId && job.jobType !== "Revisit";
}

export function clock(value: string): string {
  return value || "—";
}

export function blankJob(partial: Partial<Job> = {}): Job {
  const now = new Date().toISOString();
  return {
    id: uid(),
    date: todayISO(),
    start: "",
    finish: "",
    clientId: "",
    claimRef: "",
    policyholder: "",
    address: "",
    postcode: "",
    phone: "",
    jobType: "Callout",
    visitKind: "First visit / callout",
    visitNote: "",
    status: "Booked",
    diagnosis: "",
    partsNeeded: "",
    parts: [],
    partsStatus: "Not needed",
    amount: "",
    approvedHours: "",
    hourlyRate: "",
    charges: [],
    outcome: "",
    revisit: false,
    revisitDate: "",
    portalBooked: false,
    notes: "",
    linkedFromId: null,
    createdAt: now,
    updatedAt: now,
    ...partial,
  };
}

export function needsChase(job: Job, today: string): boolean {
  if (isFinished(job.status)) return false;
  if (job.status === "Part ordered / awaiting part") return true;
  if (job.revisit && !job.revisitDate) return true;
  if (job.date && job.date < today) return true;
  return false;
}

export const SEED_CLIENTS: Client[] = [
  { id: "client-preferred-home", name: "Preferred Home Emergency", payNote: "Book on their portal", active: true },
  { id: "client-corgi", name: "Corgi Home Plan", payNote: "Book on their portal", active: true },
  { id: "client-your-repair", name: "Your Repair", payNote: "Book on their portal", active: true },
  { id: "client-symple", name: "Symple", payNote: "Book on their portal", active: true },
  { id: "client-emergency-hero", name: "Emergency Hero", payNote: "Book on their portal", active: true },
  { id: "client-hometree", name: "HomeTree", payNote: "Book on their portal", active: true },
  { id: "client-openfix", name: "OpenFix", payNote: "Book on their portal", active: true },
];
