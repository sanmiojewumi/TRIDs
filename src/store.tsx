import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  SEED_CLIENTS,
  blankJob,
  isPartsStatus,
  isVisitKind,
  migrateStatus,
  partsLabel,
  uid,
  APPROVED_HOURS,
  visitFromJobType,
  type CalloutOutcome,
  type Charge,
  type Client,
  type Job,
  type PartLine,
} from "./model";

const KEY = "trids-manager-v1";

type Data = { clients: Client[]; jobs: Job[] };

type StoreValue = Data & {
  addClient: (name: string, payNote: string) => Client;
  updateClient: (client: Client) => void;
  removeClient: (id: string) => boolean;
  saveJob: (job: Job) => void;
  deleteJob: (id: string) => void;
  replaceAll: (data: Data) => void;
  clientName: (id: string) => string;
};

const StoreContext = createContext<StoreValue | null>(null);

function text(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function normaliseClient(value: unknown): Client | null {
  if (!value || typeof value !== "object") return null;
  const client = value as Partial<Client>;
  if (typeof client.id !== "string" || typeof client.name !== "string" || !client.name.trim()) return null;
  return {
    id: client.id,
    name: client.name.trim(),
    payNote: text(client.payNote),
    active: client.active !== false,
  };
}

function normaliseCharge(value: unknown): Charge | null {
  if (!value || typeof value !== "object") return null;
  const charge = value as Partial<Charge>;
  if (typeof charge.id !== "string") return null;
  return { id: charge.id, description: text(charge.description), amount: text(charge.amount) };
}

function normaliseOutcome(value: unknown): CalloutOutcome {
  return value === "fixed" || value === "revisit" ? value : "";
}

function normalisePart(value: unknown): PartLine | null {
  if (!value || typeof value !== "object") return null;
  const part = value as Partial<PartLine>;
  if (typeof part.id !== "string") return null;
  return {
    id: part.id,
    name: text(part.name),
    marketPrice: text(part.marketPrice),
    approvedPrice: text(part.approvedPrice),
    purchasePrice: text(part.purchasePrice),
  };
}

function normaliseJob(value: unknown): Job | null {
  if (!value || typeof value !== "object") return null;
  const job = value as Partial<Job>;
  if (typeof job.id !== "string") return null;
  const now = new Date().toISOString();
  const base = blankJob({ id: job.id, createdAt: text(job.createdAt, now) });
  return {
    ...base,
    date: text(job.date),
    start: text(job.start),
    finish: text(job.finish),
    clientId: text(job.clientId),
    claimRef: text(job.claimRef),
    policyholder: text(job.policyholder),
    address: text(job.address),
    postcode: text(job.postcode),
    phone: text(job.phone),
    jobType: text(job.jobType, "Callout"),
    visitKind: isVisitKind(job.visitKind) ? job.visitKind : visitFromJobType(text(job.jobType, "Callout"), typeof job.linkedFromId === "string" ? job.linkedFromId : null),
    visitNote: text(job.visitNote),
    status: migrateStatus(job.status),
    diagnosis: text(job.diagnosis),
    partsNeeded: text(job.partsNeeded),
    parts: Array.isArray(job.parts)
      ? job.parts.map(normalisePart).filter((part): part is PartLine => part != null)
      : text(job.partsNeeded)
        ? [{ id: uid(), name: text(job.partsNeeded), marketPrice: "", approvedPrice: "", purchasePrice: "" }]
        : [],
    partsStatus: isPartsStatus(job.partsStatus) ? job.partsStatus : "Not needed",
    amount: text(job.amount),
    approvedHours: APPROVED_HOURS.includes(text(job.approvedHours) as (typeof APPROVED_HOURS)[number]) ? text(job.approvedHours) : "",
    hourlyRate: text(job.hourlyRate),
    charges: Array.isArray(job.charges) ? job.charges.map(normaliseCharge).filter((charge): charge is Charge => charge != null) : [],
    outcome: normaliseOutcome(job.outcome),
    revisit: Boolean(job.revisit),
    revisitDate: text(job.revisitDate),
    portalBooked: Boolean(job.portalBooked),
    notes: text(job.notes),
    linkedFromId: typeof job.linkedFromId === "string" ? job.linkedFromId : null,
    createdAt: text(job.createdAt, now),
    updatedAt: text(job.updatedAt, now),
  };
}

export function readData(raw: string | null): Data | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { clients?: unknown; jobs?: unknown };
    if (!Array.isArray(parsed.clients) || !Array.isArray(parsed.jobs)) return null;
    return {
      clients: parsed.clients.map(normaliseClient).filter((client): client is Client => client != null),
      jobs: parsed.jobs.map(normaliseJob).filter((job): job is Job => job != null),
    };
  } catch {
    return null;
  }
}

function withSeedClients(clients: Client[]): Client[] {
  const names = new Set(clients.map((client) => client.name.toLowerCase()));
  return [...clients, ...SEED_CLIENTS.filter((client) => !names.has(client.name.toLowerCase()))];
}

function load(): Data {
  if (typeof localStorage === "undefined") return { clients: SEED_CLIENTS, jobs: [] };
  const stored = readData(localStorage.getItem(KEY));
  if (!stored) return { clients: SEED_CLIENTS, jobs: [] };
  return { clients: withSeedClients(stored.clients), jobs: stored.jobs };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>(load);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify({ version: 1, ...data }));
  }, [data]);

  const value = useMemo<StoreValue>(() => {
    return {
      ...data,
      addClient: (name, payNote) => {
        const client: Client = { id: uid(), name: name.trim(), payNote: payNote.trim(), active: true };
        setData((current) => ({ ...current, clients: [...current.clients, client] }));
        return client;
      },
      updateClient: (client) => {
        setData((current) => ({
          ...current,
          clients: current.clients.map((item) => (item.id === client.id ? client : item)),
        }));
      },
      removeClient: (id) => {
        if (data.jobs.some((job) => job.clientId === id)) return false;
        setData((current) => ({ ...current, clients: current.clients.filter((client) => client.id !== id) }));
        return true;
      },
      saveJob: (job) => {
        const updatedAt = new Date().toISOString();
        const next = { ...job, partsNeeded: partsLabel(job), updatedAt };
        setData((current) => {
          const exists = current.jobs.some((item) => item.id === next.id);
          let jobs = exists ? current.jobs.map((item) => (item.id === next.id ? next : item)) : [...current.jobs, next];
          if (next.linkedFromId) {
            jobs = jobs.map((item) => {
              if (item.id !== next.linkedFromId) return item;
              return {
                ...item,
                revisit: true,
                revisitDate: next.date,
                status: item.status,
                updatedAt,
              };
            });
          }
          return { ...current, jobs };
        });
      },
      deleteJob: (id) => {
        setData((current) => ({ ...current, jobs: current.jobs.filter((job) => job.id !== id) }));
      },
      replaceAll: (next) => setData(next),
      clientName: (id) => data.clients.find((client) => client.id === id)?.name ?? "Unknown client",
    };
  }, [data]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const store = useContext(StoreContext);
  if (!store) throw new Error("Store missing");
  return store;
}
