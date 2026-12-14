import { Link, useNavigate, useParams } from "react-router-dom";
import { findIssues } from "../clash";
import { STATUSES, clientColour, formatGBP, longDate, type Job, type Status } from "../model";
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

  function setStatus(status: Status) {
    const next: Job = { ...job!, status };
    saveJob(next);
  }

  return (
    <div className="stack">
      <p className="who large">
        <i style={{ background: clientColour(job.clientId) }} />
        {clientName(job.clientId)}
      </p>
      <h2 className="job-title">{job.policyholder || "Unnamed job"}</h2>
      <p className="lede">
        {job.date ? longDate(job.date) : "No date"} · {job.start || "No time"}
        {job.finish ? `–${job.finish}` : ""}
      </p>
      {issues.overlaps.length > 0 ? <p className="banner">This visit overlaps another job the same day.</p> : null}
      {issues.overlaps.length === 0 && issues.tight.length > 0 ? <p className="banner warn">Tight against another job. Check you can make the drive.</p> : null}

      <div className="status-row" role="group" aria-label="Status">
        {STATUSES.map((status) => (
          <button key={status} type="button" className={job.status === status ? "pill on" : "pill"} data-status={status} onClick={() => setStatus(status)}>
            {status}
          </button>
        ))}
      </div>

      <section className="card">
        <Row label="Claim ref" value={job.claimRef} />
        <Row label="Type" value={job.jobType} />
        <Row label="Phone" value={job.phone} />
        <Row label="Address" value={job.address} />
        <Row label="Postcode" value={job.postcode.toUpperCase()} />
        <Row label="Diagnosis" value={job.diagnosis} />
        <Row label="Part needed" value={job.partsNeeded} />
        <Row label="Parts" value={job.partsNeeded || job.partsStatus !== "Not needed" ? job.partsStatus : ""} />
        <Row label="Amount" value={formatGBP(job.amount)} />
        <Row label="Revisit" value={job.revisit ? job.revisitDate || "Date not set" : ""} />
        <Row label="Portal" value={job.portalBooked ? "Booked on their portal" : "Not on their portal yet"} />
        <Row label="Notes" value={job.notes} />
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
        <Link className="btn btn-gold" to={`/job/new?from=${job.id}`}>
          Book revisit
        </Link>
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
