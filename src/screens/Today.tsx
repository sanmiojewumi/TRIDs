import { Link } from "react-router-dom";
import { findIssues } from "../clash";
import { JobCard } from "../components/JobCard";
import { isFinished, longDate, needsChase, todayISO, type Job } from "../model";
import { useStore } from "../store";

function byTime(a: Job, b: Job): number {
  return a.start.localeCompare(b.start) || a.policyholder.localeCompare(b.policyholder);
}

export function TodayScreen() {
  const { jobs, clientName } = useStore();
  const today = todayISO();
  const todays = jobs.filter((job) => job.date === today).sort(byTime);
  const chase = jobs.filter((job) => needsChase(job, today) && job.date !== today).sort(byTime);
  const toInvoice = jobs.filter((job) => job.status === "Completed" && job.date !== today).sort(byTime);
  const clashes = todays.filter((job) => findIssues(job, todays).overlaps.length > 0);

  return (
    <div className="stack">
      <p className="lede">{longDate(today)}</p>
      <Link className="btn btn-gold" to="/voice">
        Talk to fill a job
      </Link>
      <Link className="btn btn-ghost" to="/job/new">
        Read a screenshot
      </Link>
      {clashes.length > 0 ? (
        <p className="banner" role="alert">
          Visits overlap today. Move one before you confirm it on a portal.
        </p>
      ) : null}

      <section>
        <h2>Today’s visits</h2>
        {todays.length === 0 ? (
          <div className="empty">
            <p>Nothing booked today.</p>
            <Link className="btn btn-gold" to="/job/new">
              Add a job
            </Link>
          </div>
        ) : (
          <div className="stack">
            {todays.map((job) => {
              const issues = findIssues(job, todays);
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
          </div>
        )}
      </section>

      <section>
        <h2>Still to chase</h2>
        {chase.length === 0 ? (
          <p className="muted">No overdue visits or parts sitting without a revisit.</p>
        ) : (
          <div className="stack">
            {chase.map((job) => (
              <JobCard key={job.id} job={job} clientName={clientName(job.clientId)} />
            ))}
          </div>
        )}
      </section>

      {toInvoice.length > 0 ? (
        <section>
          <h2>Ready to invoice</h2>
          <div className="stack">
            {toInvoice.map((job) => (
              <JobCard key={job.id} job={job} clientName={clientName(job.clientId)} />
            ))}
          </div>
        </section>
      ) : null}

      <p className="hint">
        {jobs.filter((job) => !isFinished(job.status)).length} open jobs on this phone. Finished means completed.
      </p>
    </div>
  );
}
