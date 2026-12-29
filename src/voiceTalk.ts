import { blankJob, todayISO, uid, type Client, type Job, type PartLine } from "./model.ts";
import { matchCatalogParts } from "./partsCatalog.ts";
import {
  findSpokenPostcode,
  isNo,
  isYes,
  matchContractor,
  moneyValues,
  parseAddress,
  parseApprovedHours,
  parseHourlyRate,
  parseSpokenDate,
  parseSpokenTime,
  parseStatus,
  parseVisit,
  parseWho,
  spellPostcode,
  wantsSave,
} from "./voiceParse.ts";

export type TalkResult = {
  job: Job;
  say: string;
  save: boolean;
};

function partLine(name: string, prices: string[] = []): PartLine {
  return {
    id: uid(),
    name,
    marketPrice: prices[0] ?? "",
    approvedPrice: prices[1] ?? "",
    purchasePrice: prices[2] ?? "",
  };
}

function extractAddress(spoken: string): { address: string; postcode: string } {
  const postcode = findSpokenPostcode(spoken);
  const at = spoken.match(/\b(?:at|address is|address)\s+(.+?)(?=\s+(?:tomorrow|today|on\s+\d|first visit|second visit|third visit|need|booked|status)\b|$)/i);
  if (at) return parseAddress(at[1]);
  if (postcode) {
    const place = parseAddress(spoken);
    if (place.address.split(" ").length <= 8) return place;
    return { address: "", postcode };
  }
  if (/\b(street|road|avenue|close|lane|drive|way|court|gardens)\b/i.test(spoken) && spoken.split(" ").length <= 10) {
    return parseAddress(spoken);
  }
  return { address: "", postcode: "" };
}

function extractPerson(spoken: string): { policyholder: string; claimRef: string } {
  const who = parseWho(spoken);
  if (who.policyholder.split(" ").length > 4) who.policyholder = "";
  const named = spoken.match(/\b(?:for|policyholder|customer)\s+((?:mrs|mr|miss|ms)\.?\s+)?([a-z]+(?:\s+[a-z]+)?)/i);
  if (named && !who.policyholder) {
    who.policyholder = `${named[1] ?? ""}${named[2]}`.replace(/\s+/g, " ").trim();
  }
  return who;
}

function missingPrompt(job: Job, clientName: string): string {
  if (!job.clientId) return "Which contractor is it for?";
  if (!job.policyholder.trim() && !job.claimRef.trim()) return "Who is the policyholder, or what is the claim number?";
  if (!job.address.trim() && !job.postcode.trim()) return "What is the address and postcode?";
  if (!job.start.trim()) return "What day and time should I put it in for?";
  return `I have enough to save this ${clientName || "job"}. Say save it, or tell me anything I should change.`;
}

export function describeJob(job: Job, clientName: string): string {
  const bits = [
    clientName,
    job.policyholder,
    job.claimRef ? `claim ${job.claimRef}` : "",
    [job.address, job.postcode ? `postcode ${spellPostcode(job.postcode)}` : ""].filter(Boolean).join(", "),
    job.visitKind,
    job.visitNote,
    job.start ? `${job.date.split("-").reverse().join("/")} at ${job.start}` : "",
    job.parts.map((part) => part.name).filter(Boolean).join(", "),
    job.approvedHours ? `${job.approvedHours} hours approved` : "",
    job.hourlyRate ? `${job.hourlyRate} pounds an hour` : "",
    job.status,
    job.revisit ? "further visit required" : "",
  ].filter(Boolean);
  return bits.join(". ");
}

export function replyTo(spoken: string, current: Job, clients: Client[]): TalkResult {
  const clientNames = clients.filter((client) => client.active).map((client) => client.name);
  let job = { ...current, parts: [...current.parts] };
  const heard = spoken.trim();
  if (!heard) {
    return { job, say: "I didn't catch that. Say it again in your own words.", save: false };
  }

  const contractor = matchContractor(heard, clientNames);
  if (contractor) {
    const client = clients.find((item) => item.name === contractor);
    if (client) job.clientId = client.id;
  }

  const person = extractPerson(heard);
  if (person.policyholder) job.policyholder = person.policyholder;
  if (person.claimRef) job.claimRef = person.claimRef;

  const place = extractAddress(heard);
  if (place.address) job.address = place.address;
  if (place.postcode) job.postcode = place.postcode;

  const visit = parseVisit(heard);
  if (visit) {
    job.visitKind = visit;
    job.jobType = visit === "First visit / callout" ? "Callout" : visit === "Other" ? "Other" : "Revisit";
  }

  const date = parseSpokenDate(heard);
  const start = parseSpokenTime(heard);
  if (date) job.date = date;
  if (start) job.start = start;

  const status = parseStatus(heard);
  if (status && /\b(status|booked|ordered|awaiting|arrived|completed|complete|finished)\b/i.test(heard)) job.status = status;

  if (/\b(no further visit|no revisit|not coming back)\b/i.test(heard)) job.revisit = false;
  else if (/\b(further visit|another visit|need to go back|revisit required)\b/i.test(heard)) {
    job.revisit = true;
    job.outcome = "revisit";
  }

  const hours = parseApprovedHours(heard);
  const rate = parseHourlyRate(heard);
  if (hours) job.approvedHours = hours;
  if (rate) job.hourlyRate = rate;

  const catalogParts = matchCatalogParts(heard);
  const prices = /market|approved|purchase/i.test(heard) ? moneyValues(heard) : [];
  if (catalogParts.length > 0) {
    const existing = new Set(job.parts.map((part) => part.name.toLowerCase()));
    for (const name of catalogParts) {
      if (existing.has(name.toLowerCase())) continue;
      job.parts.push(partLine(name, job.parts.length === 0 ? prices : []));
    }
  } else if (/\b(part|parts|need a|needs a)\b/i.test(heard) && !/\bno parts?\b/i.test(heard)) {
    const written = heard.replace(/\b(i need|we need|need|parts?|a|the)\b/gi, " ").replace(/\s+/g, " ").trim();
    if (written && written.split(" ").length <= 8) job.parts.push(partLine(written, prices));
  } else if (prices.length > 0 && job.parts.length > 0) {
    const last = job.parts[job.parts.length - 1];
    job.parts[job.parts.length - 1] = {
      ...last,
      marketPrice: prices[0] ?? last.marketPrice,
      approvedPrice: prices[1] ?? last.approvedPrice,
      purchasePrice: prices[2] ?? last.purchasePrice,
    };
  }

  const unchanged =
    job.clientId === current.clientId &&
    job.policyholder === current.policyholder &&
    job.claimRef === current.claimRef &&
    job.address === current.address &&
    job.postcode === current.postcode &&
    job.start === current.start &&
    job.parts.length === current.parts.length &&
    job.approvedHours === current.approvedHours &&
    job.hourlyRate === current.hourlyRate &&
    job.status === current.status &&
    job.revisit === current.revisit &&
    job.visitKind === current.visitKind;

  if (unchanged && !isYes(heard) && !isNo(heard) && !wantsSave(heard)) {
    if (!job.clientId) {
      const client = clients.find((item) => item.name === matchContractor(heard, clientNames));
      if (client) job.clientId = client.id;
    } else if (!job.policyholder && !job.claimRef) {
      const who = parseWho(heard);
      job.policyholder = who.policyholder || heard;
      job.claimRef = who.claimRef;
    } else if (!job.address && !job.postcode) {
      const placeOnly = parseAddress(heard);
      job.address = placeOnly.address;
      job.postcode = placeOnly.postcode;
    } else if (!job.start) {
      job.date = parseSpokenDate(heard) || job.date || todayISO();
      job.start = parseSpokenTime(heard);
    }
  }

  const clientName = clients.find((client) => client.id === job.clientId)?.name ?? "";
  const ready = Boolean(job.clientId && (job.policyholder.trim() || job.claimRef.trim()) && job.date && job.start);
  const save = ready && (wantsSave(heard) || /^(yes|yeah|yep|ok|okay)[.!]?$/i.test(heard));
  if (save) return { job, say: "Saved. I've put that job in the diary.", save: true };

  if (isNo(heard) && unchanged) {
    return { job, say: "Alright. Tell me what I should change.", save: false };
  }

  const summary = describeJob(job, clientName);
  const lead = summary ? `I've got ${summary}.` : "I'm listening.";
  return { job, say: `${lead} ${missingPrompt(job, clientName)}`, save: false };
}

export function freshTalkJob(): Job {
  return blankJob({ date: todayISO(), clientId: "", visitKind: "First visit / callout" });
}
