import { Link } from "react-router-dom";
import { clientColour, clock, formatGBPValue, hasMoney, jobTotal, type Job } from "../model";

export function JobCard({
  job,
  clientName,
  clash = false,
  tight = false,
}: {
  job: Job;
  clientName: string;
  clash?: boolean;
  tight?: boolean;
}) {
  const money = hasMoney(job) ? formatGBPValue(jobTotal(job)) : "";
  const className = `job${clash ? " clash" : ""}${!clash && tight ? " tight" : ""}`;
  return (
    <Link to={`/job/${job.id}`} className={className}>
      <div className="job-top">
        <strong>
          {clock(job.start)}
          {job.finish ? `–${job.finish}` : ""}
        </strong>
        <span className="pill" data-status={job.status}>
          {job.status}
        </span>
      </div>
      {clash ? <p className="flag">Times overlap another job</p> : null}
      {!clash && tight ? <p className="flag warn">Tight run — check the drive</p> : null}
      <p className="who">
        <i style={{ background: clientColour(job.clientId) }} />
        {clientName}
      </p>
      <h3 className="ellipsis">
        {[job.policyholder, job.claimRef].filter(Boolean).join(" · ") || "Unnamed job"}
      </h3>
      <p className="muted ellipsis">{[job.address, job.postcode.toUpperCase()].filter(Boolean).join(", ") || "No address yet"}</p>
      {job.diagnosis ? <p className="ellipsis">{job.diagnosis}</p> : null}
      {job.partsNeeded ? (
        <p className="ellipsis muted">
          Part: {job.partsNeeded} · {job.partsStatus}
        </p>
      ) : null}
      <div className="job-foot">
        <span>{money || "No amount"}</span>
        <span className="muted">
          {job.revisitDate ? `Revisit ${job.revisitDate.split("-").reverse().join("/")}` : job.jobType}
          {job.status === "Booked" && !job.portalBooked ? " · Not on their portal" : ""}
        </span>
      </div>
    </Link>
  );
}
