import { uid, type Job, type PartLine } from "../model";

function blankPart(): PartLine {
  return { id: uid(), name: "", marketPrice: "", approvedPrice: "", purchasePrice: "" };
}

export function PartsEditor({ job, onChange }: { job: Job; onChange: (job: Job) => void }) {
  function update(id: string, patch: Partial<PartLine>) {
    onChange({
      ...job,
      parts: job.parts.map((part) => (part.id === id ? { ...part, ...patch } : part)),
    });
  }

  return (
    <div className="stack">
      {job.parts.map((part, index) => (
        <div key={part.id} className="part-line">
          <label className="field">
            <span>Part {index + 1}</span>
            <input value={part.name} onChange={(event) => update(part.id, { name: event.target.value })} placeholder="Part needed" />
          </label>
          <div className="price-grid">
            <label className="field">
              <span>Market £</span>
              <input inputMode="decimal" value={part.marketPrice} onChange={(event) => update(part.id, { marketPrice: event.target.value })} />
            </label>
            <label className="field">
              <span>Approved £</span>
              <input inputMode="decimal" value={part.approvedPrice} onChange={(event) => update(part.id, { approvedPrice: event.target.value })} />
            </label>
            <label className="field">
              <span>Purchase £</span>
              <input inputMode="decimal" value={part.purchasePrice} onChange={(event) => update(part.id, { purchasePrice: event.target.value })} />
            </label>
          </div>
          <button type="button" className="linkish" onClick={() => onChange({ ...job, parts: job.parts.filter((item) => item.id !== part.id) })}>
            Remove part
          </button>
        </div>
      ))}
      <button type="button" className="btn btn-ghost" onClick={() => onChange({ ...job, parts: [...job.parts, blankPart()] })}>
        Add a part
      </button>
    </div>
  );
}
