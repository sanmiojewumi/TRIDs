import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { DAY_END, DAY_START, assignLanes, findIssues, timeSlot } from "../clash";
import { JobCard } from "../components/JobCard";
import { addDays, clientColour, dayNumber, isFinished, longDate, shortWeekday, todayISO, weekOf, type Job } from "../model";
import { useStore } from "../store";

function byWhen(a: Job, b: Job): number {
  return a.date.localeCompare(b.date) || a.start.localeCompare(b.start);
}

export function DiaryScreen() {
  const { jobs, clients, clientName } = useStore();
  const [date, setDate] = useState(todayISO);
  const [mode, setMode] = useState<"day" | "open">("day");
  const [query, setQuery] = useState("");
  const [clientId, setClientId] = useState("");
  const week = weekOf(date);
  const today = todayISO();

  const matches = (job: Job) => {
    if (clientId && job.clientId !== clientId) return false;
    const haystack = [
      job.policyholder,
      job.claimRef,
      job.postcode,
      job.address,
      job.diagnosis,
      job.partsNeeded,
      ...job.parts.map((part) => part.name),
      clientName(job.clientId),
      ...job.charges.map((charge) => charge.description),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(query.trim().toLowerCase());
  };

  const dayJobs = jobs.filter((job) => job.date === date && matches(job)).sort(byWhen);
  const openJobs = jobs.filter((job) => !isFinished(job.status) && matches(job)).sort(byWhen);
  const lanes = useMemo(() => assignLanes(dayJobs), [dayJobs]);
  const span = DAY_END - DAY_START;

  return (
    <div className="stack">
      <div className="segment">
        <button type="button" className={mode === "day" ? "on" : ""} onClick={() => setMode("day")}>
          Day
        </button>
        <button type="button" className={mode === "open" ? "on" : ""} onClick={() => setMode("open")}>
          Open
        </button>
      </div>

      <label className="field">
        <span>Search</span>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name, postcode, claim, part" />
      </label>
      <label className="field">
        <span>Client</span>
        <select value={clientId} onChange={(event) => setClientId(event.target.value)}>
          <option value="">All clients</option>
          {clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.name}
            </option>
          ))}
        </select>
      </label>

      {mode === "day" ? (
        <>
          <div className="dayhead">
            <button type="button" onClick={() => setDate(addDays(date, -1))} aria-label="Previous day">
              ‹
            </button>
            <div>
              <strong>{longDate(date)}</strong>
              <button type="button" className="linkish" onClick={() => setDate(today)}>
                Jump to today
              </button>
            </div>
            <button type="button" onClick={() => setDate(addDays(date, 1))} aria-label="Next day">
              ›
            </button>
          </div>
          <div className="week">
            {week.map((iso) => {
              const count = jobs.filter((job) => job.date === iso).length;
              const clash = jobs.some((job) => job.date === iso && findIssues(job, jobs).overlaps.length > 0);
              return (
                <button key={iso} type="button" className={iso === date ? "day on" : "day"} onClick={() => setDate(iso)}>
                  <span>{shortWeekday(iso)}</span>
                  <strong>{dayNumber(iso)}</strong>
                  {count > 0 ? <i className={clash ? "dot bad" : "dot"} /> : <i className="dot empty" />}
                </button>
              );
            })}
          </div>

          <div className="hours" aria-hidden="true">
            {[7, 10, 13, 16, 19].map((hour) => (
              <span key={hour}>{hour}</span>
            ))}
          </div>
          <div className="track" aria-hidden="true">
            {lanes.map(({ item, lane, lanes: laneCount }) => {
              const slot = timeSlot(item);
              if (!slot) return null;
              const start = Math.max(slot.start, DAY_START);
              const end = Math.min(slot.end, DAY_END);
              if (end <= DAY_START || start >= DAY_END) return null;
              const clash = findIssues(item, dayJobs).overlaps.length > 0;
              return (
                <b
                  key={item.id}
                  className={clash ? "block clash" : "block"}
                  style={{
                    left: `${((start - DAY_START) / span) * 100}%`,
                    width: `${Math.max(((end - start) / span) * 100, 2)}%`,
                    top: `${8 + lane * (laneCount > 1 ? 22 : 36)}px`,
                    height: laneCount > 1 ? 20 : 36,
                    background: clientColour(item.clientId),
                  }}
                />
              );
            })}
          </div>

          {dayJobs.length === 0 ? (
            <div className="empty">
              <p>No jobs this day.</p>
              <Link className="btn btn-gold" to={`/job/new?date=${date}`}>
                Book this day
              </Link>
            </div>
          ) : (
            <div className="stack">
              {dayJobs.map((job) => {
                const issues = findIssues(job, jobs);
                return (
                  <JobCard
                    key={job.id}
                    job={job}
                    clientName={clientName(job.clientId)}
                    clash={issues.overlaps.length > 0}
                    tight={issues.tight.length > 0}
                  />
                );
              })}
              <Link className="btn btn-ghost" to={`/job/new?date=${date}`}>
                Add another job this day
              </Link>
            </div>
          )}
        </>
      ) : openJobs.length === 0 ? (
        <p className="muted">No open jobs. Invoiced and paid jobs stay on the day you did them.</p>
      ) : (
        <div className="stack">
          {Array.from(openJobs.reduce((groups, job) => {
            const key = job.date || "none";
            groups.set(key, [...(groups.get(key) ?? []), job]);
            return groups;
          }, new Map<string, Job[]>())).map(([key, group]) => (
            <section key={key} className="stack">
              <p className="kicker">{key === "none" ? "No date yet" : longDate(key)}</p>
              {group.map((job) => (
                <JobCard key={job.id} job={job} clientName={clientName(job.clientId)} />
              ))}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
