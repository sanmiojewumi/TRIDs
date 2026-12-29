import { useState } from "react";
import { readData, useStore } from "../store";

export function ClientsScreen() {
  const { clients, jobs, addClient, updateClient, removeClient, replaceAll } = useStore();
  const [name, setName] = useState("");
  const [payNote, setPayNote] = useState("");
  const [message, setMessage] = useState("");

  return (
    <div className="stack">
      <section className="card">
        <h2>Add a client</h2>
        <p className="hint">They show in the list when you file a job. Insurance companies and private customers both go here.</p>
        <label className="field">
          <span>Name</span>
          <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Preferred Home Emergency" />
        </label>
        <label className="field">
          <span>How you get paid</span>
          <input value={payNote} onChange={(event) => setPayNote(event.target.value)} placeholder="Their portal, or your invoice" />
        </label>
        <button
          type="button"
          className="btn btn-gold"
          onClick={() => {
            if (!name.trim()) {
              setMessage("Type the client name first.");
              return;
            }
            addClient(name, payNote);
            setName("");
            setPayNote("");
            setMessage(`${name.trim()} is on the list.`);
          }}
        >
          Save client
        </button>
        {message ? <p className="hint">{message}</p> : null}
      </section>

      <section className="stack">
        {clients.map((client) => {
          const count = jobs.filter((job) => job.clientId === client.id).length;
          return (
            <article key={client.id} className="card">
              <label className="field">
                <span>Name</span>
                <input value={client.name} onChange={(event) => updateClient({ ...client, name: event.target.value })} />
              </label>
              <label className="field">
                <span>How you get paid</span>
                <input value={client.payNote} onChange={(event) => updateClient({ ...client, payNote: event.target.value })} />
              </label>
              <p className="muted">{count} job{count === 1 ? "" : "s"}</p>
              <div className="split">
                <button type="button" className="btn btn-ghost" onClick={() => updateClient({ ...client, active: !client.active })}>
                  {client.active ? "Hide from new jobs" : "Show on new jobs"}
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    const removed = removeClient(client.id);
                    setMessage(removed ? `${client.name} removed.` : `${client.name} still has jobs, so they stay on the list.`);
                  }}
                >
                  Remove
                </button>
              </div>
            </article>
          );
        })}
      </section>

      <section className="card">
        <h2>Keep a copy</h2>
        <p className="hint">Jobs live on this phone only. Export a file now and again, and keep it in your files app. Import puts that copy back.</p>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            const blob = new Blob([JSON.stringify({ version: 1, clients, jobs }, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = "trids-manager-backup.json";
            link.click();
            URL.revokeObjectURL(url);
          }}
        >
          Export backup
        </button>
        <label className="btn btn-ghost file-btn">
          Import backup
          <input
            type="file"
            accept="application/json"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              const next = readData(await file.text());
              if (!next) {
                setMessage("That file is not a Trids Manager backup.");
                return;
              }
              if (!window.confirm("Replace the jobs and clients on this phone with the backup?")) return;
              replaceAll(next);
              setMessage("Backup loaded onto this phone.");
            }}
          />
        </label>
      </section>
    </div>
  );
}
