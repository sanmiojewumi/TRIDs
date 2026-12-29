import { useState } from "react";
import { uid, type Job, type PartLine } from "../model";
import { searchParts } from "../partsCatalog";

function blankPart(name = ""): PartLine {
  return { id: uid(), name, marketPrice: "", approvedPrice: "", purchasePrice: "" };
}

export function PartsEditor({ job, onChange }: { job: Job; onChange: (job: Job) => void }) {
  const [query, setQuery] = useState("");
  const ideas = searchParts(query);

  function update(id: string, patch: Partial<PartLine>) {
    onChange({
      ...job,
      parts: job.parts.map((part) => (part.id === id ? { ...part, ...patch } : part)),
    });
  }

  function addNamed(name: string) {
    onChange({ ...job, parts: [...job.parts, blankPart(name)] });
    setQuery("");
  }

  return (
    <div className="stack">
      <label className="field">
        <span>Parts ideas</span>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search manufacturer or merchant parts" />
      </label>
      <div className="idea-list">
        {ideas.map((part) => (
          <button key={`${part.source}-${part.name}`} type="button" className="idea" onClick={() => addNamed(part.name)}>
            <strong>{part.name}</strong>
            <span>{part.source}</span>
          </button>
        ))}
      </div>
      <button type="button" className="btn btn-ghost" onClick={() => addNamed(query.trim())}>
        Write my own part
      </button>
      {job.parts.map((part, index) => (
        <div key={part.id} className="part-line">
          <label className="field">
            <span>Part {index + 1}</span>
            <input value={part.name} onChange={(event) => update(part.id, { name: event.target.value })} placeholder="Write the part name" />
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
    </div>
  );
}
