import { Link, useNavigate, useParams } from "react-router-dom";
import { findIssues } from "../clash";
import { Charges } from "../components/Charges";
import { STATUSES, clientColour, formatGBP, formatGBPValue, isCallout, isFinished, labourTotal, longDate, partsLabel, type Job, type Status } from "../model";
import { HoursFields } from "../components/HoursFields";
import { useStore } from "../store";

function Row({ label, value }: { label: string; value: string }) {
  if (!value.trim()) return null;
  return (
    <p className="detail-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </p>
  );
}

function Pair({ left, right }: { left: [string, string]; right: [string, string] }) {
  if (!left[1].trim() && !right[1].trim()) return null;
  return (
    <div className="pair">
      <p className="detail-row">
        <span>{left[0]}</span>
        <strong>{left[1].trim() || "—"}</strong>
      </p>
      <p className="detail-row">
        <span>{right[0]}</span>
        <strong>{right[1].trim() || "—"}</strong>
      </p>
    </div>
  );
}

export function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { jobs, saveJob, deleteJob, clientName } = useStore();
  const job = jobs.find((item) => item.id === id);

  if (!job) {
    return (
      <div className="empty">
        <p>That job is not on this phone.</p>
        <Link className="btn btn-gold" to="/">
          Back to today
        </Link>
      </div>
    );
  }

  const issues = findIssues(job, jobs);
  const mapQuery = encodeURIComponent(`${job.address} ${job.postcode}`.trim());
  const completed = isFinished(job.status);
  const revisitVisit = jobs.find((item) => item.linkedFromId === job.id);

  function setStatus(status: Status) {
    saveJob({ ...job!, status });
  }

  function markCompleted() {
    const done: Job = { ...job!, status: "Completed" };
    saveJob(done);
    if (job!.linkedFromId) {
      const original = jobs.find((item) => item.id === job!.linkedFromId);
      if (original && !isFinished(original.status)) saveJob({ ...original, status: "Completed" });
    }
  }

  return (
    <div className="stack">
      <p className="who large">
        <i style={{ background: clientColour(job.clientId) }} />
        {clientName(job.clientId)}
      </p>
      <div className="pair">
        <h2 className="job-title">{job.policyholder || "Unnamed job"}</h2>
        <p className="detail-row">
          <span>Claim ref</span>
          <strong>{job.claimRef || "—"}</strong>
        </p>
      </div>
      <p className="lede">
        {job.visitKind || job.jobType}
        {job.visitNote ? ` · ${job.visitNote}` : ""} · {job.date ? longDate(job.date) : "No date"} · {job.start || "No time"}
        {job.finish ? `–${job.finish}` : ""}
      </p>
      {issues.overlaps.length > 0 ? <p className="banner">This visit overlaps another job the same day.</p> : null}
      {issues.overlaps.length === 0 && issues.tight.length > 0 ? <p className="banner warn">Tight against another job. Check you can make the drive.</p> : null}

      {isCallout(job) ? (
        <section className="card">
          <h2>Callout</h2>
          <p className="hint">First visit. Either fix the problem today, or diagnose it and arrange a revisit.</p>
          <div className="stack">
            <button
              type="button"
              className={job.outcome === "fixed" ? "btn btn-gold" : "btn btn-ghost"}
              onClick={() => saveJob({ ...job, outcome: "fixed", status: "Completed", revisit: false })}
            >
              Fixed on this visit
            </button>
            <button
              type="button"
              className={job.outcome === "revisit" ? "btn btn-gold" : "btn btn-ghost"}
              onClick={() =>
                saveJob({
                  ...job,
                  outcome: "revisit",
                  revisit: true,
                  status: job.status === "Completed" ? "Booked" : job.status,
                })
              }
            >
              Diagnose and arrange a revisit
            </button>
          </div>
          {job.outcome === "revisit" && revisitVisit ? <p className="hint">Revisit is booked for {revisitVisit.date || "a date still to set"}.</p> : null}
        </section>
      ) : null}

      {completed ? (
        <p className="banner done">Completed</p>
      ) : (
        <button type="button" className="btn btn-gold" onClick={markCompleted}>
          Mark as completed
        </button>
      )}

      <div className="status-row" role="group" aria-label="Status">
        {STATUSES.map((status) => (
          <button key={status} type="button" className={job.status === status ? "pill on" : "pill"} data-status={status} onClick={() => setStatus(status)}>
            {status}
          </button>
        ))}
      </div>

      <section className="card">
        <Pair left={["Address", job.address]} right={["Postcode", job.postcode.toUpperCase()]} />
        <Row label="Phone" value={job.phone} />
        <Row label="Diagnosis" value={job.diagnosis} />
        <Row label="Visit" value={job.visitNote} />
        <Row label="Part needed" value={partsLabel(job)} />
        {job.parts.map((part) => (
          <Row
            key={part.id}
            label={part.name || "Part"}
            value={[
              part.marketPrice ? `Market ${formatGBP(part.marketPrice)}` : "",
              part.approvedPrice ? `Approved ${formatGBP(part.approvedPrice)}` : "",
              part.purchasePrice ? `Purchase ${formatGBP(part.purchasePrice)}` : "",
            ]
              .filter(Boolean)
              .join(" · ")}
          />
        ))}
        <Row label="Hours approved" value={job.approvedHours ? `${job.approvedHours} ${job.approvedHours === "1" ? "hr" : "hrs"}` : ""} />
        <Row label="Amount p/hr" value={job.hourlyRate ? formatGBP(job.hourlyRate) : ""} />
        <Row label="Approved labour" value={labourTotal(job) ? formatGBPValue(labourTotal(job)) : ""} />
        <Row label="Further visit" value={job.revisit ? job.revisitDate || "Required" : ""} />
        <Row label="Portal" value={job.portalBooked ? "Booked on their portal" : "Not on their portal yet"} />
        <Row label="Notes" value={job.notes} />
      </section>

      <section className="card">
        <h2>Hours approved</h2>
        <HoursFields job={job} onChange={saveJob} />
      </section>

      <section className="card">
        <h2>Amounts</h2>
        <Charges job={job} onChange={saveJob} />
      </section>

      <div className="action-grid">
        {job.phone ? (
          <a className="btn btn-ghost" href={`tel:${job.phone}`}>
            Call
          </a>
        ) : null}
        {mapQuery ? (
          <a className="btn btn-ghost" href={`https://maps.google.com/?q=${mapQuery}`} target="_blank" rel="noreferrer">
            Map
          </a>
        ) : null}
        <Link className="btn btn-ghost" to={`/job/${job.id}/edit`}>
          Edit
        </Link>
        {isCallout(job) ? (
          <Link className="btn btn-gold" to={`/job/new?from=${job.id}`}>
            Arrange revisit
          </Link>
        ) : null}
        {job.claimRef ? (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              void navigator.clipboard?.writeText(job.claimRef);
            }}
          >
            Copy claim ref
          </button>
        ) : null}
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => {
            if (!window.confirm("Delete this job from your phone?")) return;
            deleteJob(job.id);
            navigate("/");
          }}
        >
          Delete
        </button>
      </div>
    </div>
  );
}
