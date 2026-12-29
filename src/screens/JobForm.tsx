import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { findIssues, gapMinutes } from "../clash";
import { Charges } from "../components/Charges";
import { HoursFields } from "../components/HoursFields";
import { PartsEditor } from "../components/PartsEditor";
import { ScreenshotReader } from "../components/ScreenshotReader";
import type { ScreenshotFields } from "../screenshotParse";
import { STATUSES, VISITS, blankJob, isCallout, todayISO, type Job } from "../model";
import { useStore } from "../store";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function JobForm() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { jobs, clients, addClient, saveJob, clientName } = useStore();
  const existing = jobs.find((job) => job.id === id);

  const [draft, setDraft] = useState<Job>(() => {
    if (existing) return existing;
    const from = jobs.find((job) => job.id === params.get("from"));
    if (from) {
      return blankJob({
        date: from.revisitDate || "",
        clientId: from.clientId,
        claimRef: from.claimRef,
        policyholder: from.policyholder,
        address: from.address,
        postcode: from.postcode,
        phone: from.phone,
        jobType: "Revisit",
        visitKind: from.visitKind === "Second visit" ? "Third visit" : "Second visit",
        status: "Booked",
        diagnosis: from.diagnosis,
        partsNeeded: from.partsNeeded,
        parts: from.parts,
        partsStatus: from.partsStatus === "Not needed" ? "To order" : from.partsStatus,
        notes: from.notes,
        linkedFromId: from.id,
      });
    }
    return blankJob({ date: params.get("date") || todayISO(), clientId: clients.find((client) => client.active)?.id ?? "" });
  });
  const [allowClash, setAllowClash] = useState(false);
  const [addingClient, setAddingClient] = useState(false);
  const [newClient, setNewClient] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setAllowClash(false);
  }, [draft.date, draft.start, draft.finish]);

  const issues = useMemo(() => findIssues(draft, jobs), [draft, jobs]);
  const choices = clients.filter((client) => client.active || client.id === draft.clientId);

  function set<K extends keyof Job>(key: K, value: Job[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function applyScreenshot(fields: ScreenshotFields) {
    const client = clients.find((item) => item.name === fields.clientName);
    setDraft((current) => ({
      ...current,
      clientId: client?.id ?? current.clientId,
      claimRef: fields.claimRef || current.claimRef,
      policyholder: fields.policyholder || current.policyholder,
      address: fields.address || current.address,
      postcode: fields.postcode || current.postcode,
      phone: fields.phone || current.phone,
      date: fields.date || current.date,
      start: fields.start || current.start,
      finish: fields.finish || current.finish,
    }));
  }

  function save() {
    if (!draft.clientId) {
      setError("Choose the client this job belongs to.");
      return;
    }
    if (!draft.policyholder.trim() && !draft.claimRef.trim()) {
      setError("Add the policyholder or the claim number.");
      return;
    }
    if (!draft.date || !draft.start) {
      setError("Add the date and start time before you save.");
      return;
    }
    if (issues.overlaps.length > 0 && !allowClash) {
      setError("These times overlap another job. Change them, or tick the box to keep both.");
      return;
    }
    saveJob({ ...draft, postcode: draft.postcode.toUpperCase() });
    navigate(`/job/${draft.id}`, { replace: true });
  }

  if (id && !existing) {
    return (
      <div className="empty">
        <p>That job is not on this phone.</p>
        <Link className="btn btn-gold" to="/">
          Back to today
        </Link>
      </div>
    );
  }

  return (
    <form
      className="stack"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      {draft.linkedFromId ? <p className="banner quiet">Revisit for {clientName(draft.clientId) || "the original callout"}.</p> : null}
      <Link className="btn btn-gold" to="/voice">
        Talk to fill this job
      </Link>
      <ScreenshotReader clientNames={clients.map((client) => client.name)} onRead={applyScreenshot} />
      {isCallout(draft) ? (
        <p className="hint">A callout is the first visit. Fix it that day, or diagnose it and arrange a revisit from the job.</p>
      ) : null}

      <section className="card">
        <h2>When</h2>
        <Field label="Date">
          <input type="date" value={draft.date} onChange={(event) => set("date", event.target.value)} required />
        </Field>
        <div className="split">
          <Field label="Start">
            <input type="time" value={draft.start} onChange={(event) => set("start", event.target.value)} required />
          </Field>
          <Field label="Finish">
            <input type="time" value={draft.finish} onChange={(event) => set("finish", event.target.value)} />
          </Field>
        </div>
        <p className="hint">Leave finish blank and clash checks allow an hour and a half.</p>
        {issues.overlaps.length > 0 ? (
          <div className="banner" role="alert">
            <p>Overlaps:</p>
            <ul>
              {issues.overlaps.map((job) => (
                <li key={job.id}>
                  {job.start}
                  {job.finish ? `–${job.finish}` : ""} · {clientName(job.clientId)}
                </li>
              ))}
            </ul>
            <label className="check">
              <input type="checkbox" checked={allowClash} onChange={(event) => setAllowClash(event.target.checked)} />
              Keep it anyway
            </label>
          </div>
        ) : null}
        {issues.tight.length > 0 ? (
          <p className="banner warn">
            Tight for travel:{" "}
            {issues.tight
              .map((job) => {
                const gap = gapMinutes(draft, job);
                const gapText = gap != null && gap >= 0 ? `${gap} min` : "back to back";
                return `${gapText} beside ${job.start} ${clientName(job.clientId)}`;
              })
              .join(". ")}
          </p>
        ) : null}
      </section>

      <section className="card">
        <h2>Whose job</h2>
        <Field label="Contractor">
          <select value={draft.clientId} onChange={(event) => set("clientId", event.target.value)} required>
            <option value="">Select a client</option>
            {choices.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>
        </Field>
        {addingClient ? (
          <div className="split">
            <input value={newClient} onChange={(event) => setNewClient(event.target.value)} placeholder="New client name" />
            <button
              type="button"
              className="btn btn-gold"
              onClick={() => {
                if (!newClient.trim()) return;
                const client = addClient(newClient, "");
                set("clientId", client.id);
                setNewClient("");
                setAddingClient(false);
              }}
            >
              Add
            </button>
          </div>
        ) : (
          <button type="button" className="linkish" onClick={() => setAddingClient(true)}>
            Add a client
          </button>
        )}
        <p className="hint">Put the time in here first, then book it on their portal.</p>
        <div className="split">
          <Field label="Policyholder">
            <input value={draft.policyholder} onChange={(event) => set("policyholder", event.target.value)} />
          </Field>
          <Field label="Claim ref">
            <input value={draft.claimRef} onChange={(event) => set("claimRef", event.target.value)} autoCapitalize="characters" />
          </Field>
        </div>
        <Field label="Phone">
          <input type="tel" inputMode="tel" value={draft.phone} onChange={(event) => set("phone", event.target.value)} />
        </Field>
        <div className="split address-line">
          <Field label="Address">
            <input value={draft.address} onChange={(event) => set("address", event.target.value)} />
          </Field>
          <Field label="Postcode">
            <input value={draft.postcode} onChange={(event) => set("postcode", event.target.value)} autoCapitalize="characters" />
          </Field>
        </div>
        <Field label="Visit">
          <select
            value={draft.visitKind}
            onChange={(event) => {
              const visitKind = event.target.value as Job["visitKind"];
              setDraft((current) => ({
                ...current,
                visitKind,
                jobType: visitKind === "First visit / callout" ? "Callout" : visitKind === "Other" ? "Other" : "Revisit",
              }));
            }}
          >
            {VISITS.map((visit) => (
              <option key={visit}>{visit}</option>
            ))}
          </select>
        </Field>
        <Field label="Write the visit">
          <input value={draft.visitNote} onChange={(event) => set("visitNote", event.target.value)} placeholder="Anything else about this visit" />
        </Field>
        <Field label="Status">
          <select value={draft.status} onChange={(event) => set("status", event.target.value as Job["status"])}>
            {STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </Field>
        <label className="check">
          <input type="checkbox" checked={draft.portalBooked} onChange={(event) => set("portalBooked", event.target.checked)} />
          Booked on their portal
        </label>
      </section>

      <section className="card">
        <h2>What you found</h2>
        <Field label="Diagnosis">
          <textarea rows={3} value={draft.diagnosis} onChange={(event) => set("diagnosis", event.target.value)} />
        </Field>
        <PartsEditor job={draft} onChange={setDraft} />
        <HoursFields job={draft} onChange={setDraft} />
        <Field label="Amount (£)">
          <input
            inputMode="decimal"
            value={draft.amount}
            onChange={(event) => set("amount", event.target.value)}
            onBlur={() => {
              if (!draft.amount.trim()) return;
              const value = Number(draft.amount);
              if (!Number.isNaN(value)) set("amount", value.toFixed(2));
            }}
          />
        </Field>
        <Charges job={draft} onChange={setDraft} showFirst={false} />
      </section>

      <section className="card">
        <h2>Revisit</h2>
        <label className="check">
          <input type="checkbox" checked={draft.revisit} onChange={(event) => set("revisit", event.target.checked)} />
          Further visit required
        </label>
        {draft.revisit ? (
          <Field label="Revisit date">
            <input type="date" value={draft.revisitDate} onChange={(event) => set("revisitDate", event.target.value)} />
          </Field>
        ) : null}
        <p className="hint">Leave the revisit date blank until the part is actually due. Then use Book revisit so it gets its own time.</p>
        <Field label="Notes">
          <textarea rows={3} value={draft.notes} onChange={(event) => set("notes", event.target.value)} />
        </Field>
      </section>

      {error ? <p className="banner">{error}</p> : null}
      <div className="savebar">
        <button type="submit" className="btn btn-gold">
          Save job
        </button>
      </div>
    </form>
  );
}
