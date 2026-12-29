import { useState } from "react";
import { formatGBP, formatGBPValue, hasMoney, jobTotal, labourTotal, uid, type Job } from "../model";

export function Charges({ job, onChange, showFirst = true }: { job: Job; onChange: (job: Job) => void; showFirst?: boolean }) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  function add() {
    if (!description.trim()) {
      setError("Say what this amount is for.");
      return;
    }
    const value = Number(amount);
    if (!amount.trim() || Number.isNaN(value)) {
      setError("Enter the amount.");
      return;
    }
    onChange({
      ...job,
      charges: [...job.charges, { id: uid(), description: description.trim(), amount: value.toFixed(2) }],
    });
    setDescription("");
    setAmount("");
    setError("");
  }

  return (
    <div className="stack">
      {showFirst && job.amount.trim() ? (
        <p className="charge-line">
          <span>Callout amount</span>
          <strong>{formatGBP(job.amount)}</strong>
        </p>
      ) : null}
      {labourTotal(job) > 0 ? (
        <p className="charge-line">
          <span>
            {job.approvedHours} {job.approvedHours === "1" ? "hr" : "hrs"} at {formatGBP(job.hourlyRate)}
          </span>
          <strong>{formatGBPValue(labourTotal(job))}</strong>
        </p>
      ) : null}
      {job.charges.map((charge) => (
        <p key={charge.id} className="charge-line">
          <span>{charge.description}</span>
          <strong>{formatGBP(charge.amount)}</strong>
          <button
            type="button"
            className="linkish"
            onClick={() => onChange({ ...job, charges: job.charges.filter((item) => item.id !== charge.id) })}
          >
            Remove
          </button>
        </p>
      ))}
      {hasMoney(job) ? (
        <p className="charge-line total">
          <span>Total</span>
          <strong>{formatGBPValue(jobTotal(job))}</strong>
        </p>
      ) : showFirst ? (
        <p className="hint">No amount yet.</p>
      ) : null}
      <div className="split">
        <label className="field">
          <span>What it’s for</span>
          <input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Extra part or further work" />
        </label>
        <label className="field">
          <span>Amount (£)</span>
          <input inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} />
        </label>
      </div>
      {error ? <p className="hint">{error}</p> : null}
      <button type="button" className="btn btn-ghost" onClick={add}>
        Add amount
      </button>
    </div>
  );
}
