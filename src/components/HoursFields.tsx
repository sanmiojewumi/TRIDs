import { APPROVED_HOURS, formatGBPValue, labourTotal, type Job } from "../model";

export function HoursFields({ job, onChange }: { job: Job; onChange: (job: Job) => void }) {
  const labour = labourTotal(job);
  return (
    <div className="stack">
      <div className="split">
        <label className="field">
          <span>Hours approved</span>
          <select value={job.approvedHours} onChange={(event) => onChange({ ...job, approvedHours: event.target.value })}>
            <option value="">Not set</option>
            {APPROVED_HOURS.map((hours) => (
              <option key={hours} value={hours}>
                {hours} {hours === "1" ? "hr" : "hrs"}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Amount p/hr (£)</span>
          <input
            inputMode="decimal"
            value={job.hourlyRate}
            onChange={(event) => onChange({ ...job, hourlyRate: event.target.value })}
            onBlur={() => {
              if (!job.hourlyRate.trim()) return;
              const value = Number(job.hourlyRate);
              if (!Number.isNaN(value)) onChange({ ...job, hourlyRate: value.toFixed(2) });
            }}
          />
        </label>
      </div>
      {labour > 0 ? <p className="hint">Approved labour {formatGBPValue(labour)}</p> : null}
    </div>
  );
}
