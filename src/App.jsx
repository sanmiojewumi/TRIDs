import { useEffect, useMemo, useRef, useState } from "react";
import Sheet from "./Sheet.jsx";
import {
  docPrefix,
  loadState,
  money,
  nextNumber,
  plusDays,
  prepareDoc,
  saveState,
  today,
  totals,
  validateClient,
  validateDoc,
} from "./model.js";
import { allowAccess, chooseFolder, createNamedFolder, printAndSave } from "./save.js";

const TABS = [
  ["home", "Home"],
  ["invoices", "Invoices"],
  ["quotes", "Quotes"],
  ["clients", "Clients"],
  ["more", "More"],
];

function blankDoc(type, state) {
  const quote = type === "quote";
  const sequence = quote ? state.company.nextQuote : state.company.nextInvoice;
  return {
    id: crypto.randomUUID(),
    type,
    number: nextNumber(quote ? "PFQ" : type === "receipt" ? "PFR" : "PFI", sequence),
    date: today(),
    due: plusDays(7),
    status: type === "receipt" ? "paid" : "draft",
    clientId: "",
    clientName: "",
    clientEmail: "",
    clientPhone: "",
    clientAddress: "",
    applyVat: true,
    notes: "",
    lines: [{ name: "Company incorporation", qty: 1, rate: 85000 }],
  };
}

export default function App() {
  const [state, setState] = useState(loadState);
  const [tab, setTab] = useState("home");
  const [doc, setDoc] = useState(null);
  const [client, setClient] = useState(null);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const [folderPrompt, setFolderPrompt] = useState(false);
  const companyRef = useRef(state.company);
  companyRef.current = state.company;

  useEffect(() => saveState(state), [state]);

  const docs = state.docs || [];
  const invoices = docs.filter((item) => item.type !== "quote");
  const quotes = docs.filter((item) => item.type === "quote");
  const unpaid = invoices.filter((item) => item.status !== "paid" && item.type === "invoice");
  const overdue = unpaid.filter((item) => item.due && item.due < today());
  const collected = invoices
    .filter((item) => item.status === "paid")
    .reduce((sum, item) => sum + totals(item, state.company.vatRate).total, 0);
  const outstanding = unpaid.reduce(
    (sum, item) => sum + totals(item, state.company.vatRate).total,
    0,
  );

  const updateCompany = (patch) =>
    setState((current) => ({ ...current, company: { ...current.company, ...patch } }));

  const persistDoc = (currentDoc) => {
    setState((current) => {
      const exists = current.docs.some((item) => item.id === currentDoc.id);
      const next = {
        ...current,
        docs: exists
          ? current.docs.map((item) => (item.id === currentDoc.id ? currentDoc : item))
          : [currentDoc, ...current.docs],
      };
      if (!exists) {
        next.company =
          currentDoc.type === "quote"
            ? { ...current.company, nextQuote: current.company.nextQuote + 1 }
            : { ...current.company, nextInvoice: current.company.nextInvoice + 1 };
      }
      return next;
    });
  };

  const fillClient = (clientId) => {
    const match = state.clients.find((item) => item.id === clientId);
    setDoc((current) =>
      match
        ? {
            ...current,
            clientId,
            clientName: match.name,
            clientEmail: match.email,
            clientPhone: match.phone,
            clientAddress: match.address || "",
          }
        : { ...current, clientId: "" },
    );
  };

  const showError = (error) => {
    const message = String(error?.message || error || "Something went wrong");
    if (message === "cancelled" || error?.name === "AbortError") {
      setNotice({ kind: "error", text: "Folder selection was cancelled." });
      return;
    }
    setNotice({ kind: "error", text: message });
  };

  const onPrintSave = async (currentDoc, companyOverride) => {
    const company = companyOverride || companyRef.current;
    if (!currentDoc || busy) return;
    const problem = validateDoc(currentDoc);
    if (problem) {
      setNotice({ kind: "error", text: problem });
      return;
    }
    const ready = prepareDoc(currentDoc);
    if (!company.saveFolderUri) {
      setFolderPrompt(true);
      setNotice({
        kind: "error",
        text: "Allow access, then create a folder or select one. The invoice is saved there.",
      });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      persistDoc(ready);
      setDoc(ready);
      const text = await printAndSave(ready, company, updateCompany);
      setFolderPrompt(false);
      setNotice({ kind: "ok", text });
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  };

  const onFolderReady = async (folder) => {
    setNotice({ kind: "ok", text: `Folder ready: ${folder.name}.` });
    if (!doc || !folderPrompt) return;
    await onPrintSave(doc, {
      ...companyRef.current,
      saveFolderUri: folder.uri,
      saveFolderName: folder.name,
      folderAccessGranted: true,
    });
  };

  const removeDoc = (currentDoc) => {
    if (!window.confirm(`Delete ${currentDoc.number}? This cannot be undone.`)) return;
    setState((current) => ({
      ...current,
      docs: current.docs.filter((item) => item.id !== currentDoc.id),
    }));
    setDoc(null);
    setPreview(false);
    setNotice({ kind: "ok", text: `Deleted ${currentDoc.number}.` });
  };

  const saveClient = () => {
    const problem = validateClient(client);
    if (problem) {
      setNotice({ kind: "error", text: problem });
      return false;
    }
    const ready = {
      ...client,
      name: client.name.trim(),
      email: client.email.trim(),
      phone: client.phone.trim(),
      address: String(client.address || "").trim(),
    };
    setState((current) => {
      const exists = current.clients.some((item) => item.id === ready.id);
      return {
        ...current,
        clients: exists
          ? current.clients.map((item) => (item.id === ready.id ? ready : item))
          : [ready, ...current.clients],
      };
    });
    setClient(null);
    setNotice({ kind: "ok", text: `Saved ${ready.name}.` });
    return true;
  };

  const removeClient = (current) => {
    if (!window.confirm(`Delete ${current.name || "this client"}?`)) return;
    setState((previous) => ({
      ...previous,
      clients: previous.clients.filter((item) => item.id !== current.id),
    }));
    setClient(null);
    setNotice({ kind: "ok", text: `Deleted ${current.name}.` });
  };

  const openNewDoc = () => setDoc(blankDoc(tab === "quotes" ? "quote" : "invoice", state));

  return (
    <div className={doc || client ? "app app-focus" : "app"}>
      <header className="topbar">
        <div className="brand">
          <img src="./logo.png" alt="PrimeFlow" />
          <span>INVOICE DESK</span>
        </div>
        <div className="vat-chip">VAT {state.company.vatRate}%</div>
      </header>

      {doc && preview ? (
        <Preview
          doc={doc}
          company={state.company}
          busy={busy}
          notice={notice}
          folderPrompt={folderPrompt}
          onFolderReady={onFolderReady}
          onError={showError}
          onDismiss={() => setNotice(null)}
          updateCompany={updateCompany}
          onBack={() => setPreview(false)}
          onPrint={() => onPrintSave(doc)}
        />
      ) : doc ? (
        <Editor
          doc={doc}
          state={state}
          busy={busy}
          notice={notice}
          folderPrompt={folderPrompt}
          onFolderReady={onFolderReady}
          onError={showError}
          onDismiss={() => setNotice(null)}
          updateCompany={updateCompany}
          onChange={setDoc}
          onFill={fillClient}
          onPreview={() => {
            setNotice(null);
            setPreview(true);
          }}
          onPrint={() => onPrintSave(doc)}
          onDelete={() => removeDoc(doc)}
          saved={docs.some((item) => item.id === doc.id)}
          onSave={() => {
            const problem = validateDoc(doc);
            if (problem) {
              setNotice({ kind: "error", text: problem });
              return;
            }
            const ready = prepareDoc(doc);
            persistDoc(ready);
            setDoc(null);
            setPreview(false);
            setTab(ready.type === "quote" ? "quotes" : "invoices");
            setNotice({ kind: "ok", text: `Saved ${ready.number}.` });
          }}
          onCancel={() => {
            setDoc(null);
            setPreview(false);
          }}
        />
      ) : client ? (
        <ClientForm
          client={client}
          onChange={setClient}
          onCancel={() => setClient(null)}
          onSave={saveClient}
          existing={state.clients.some((item) => item.id === client.id)}
          onDelete={() => removeClient(client)}
          notice={notice}
          onDismiss={() => setNotice(null)}
        />
      ) : (
        <main className="screen with-nav">
          {notice ? <Notice notice={notice} onDismiss={() => setNotice(null)} /> : null}
          {tab === "home" && (
            <>
              <div className="kpis">
                <Kpi label="Unpaid" value={money(outstanding)} />
                <Kpi label="Overdue" value={String(overdue.length)} />
                <Kpi label="Collected" value={money(collected)} />
                <Kpi label="Documents" value={String(docs.length)} />
              </div>
              <div className="stack">
                <button className="btn btn-primary" type="button" onClick={() => setDoc(blankDoc("invoice", state))}>
                  New invoice
                </button>
                <button className="btn btn-navy" type="button" onClick={() => setDoc(blankDoc("quote", state))}>
                  New quotation
                </button>
                <button className="btn btn-ghost" type="button" onClick={() => setDoc(blankDoc("receipt", state))}>
                  New receipt
                </button>
              </div>
              <div className="card">
                <strong>Recent</strong>
                {docs.slice(0, 8).map((item) => (
                  <DocRow
                    key={item.id}
                    doc={item}
                    vat={state.company.vatRate}
                    onOpen={() => setDoc(item)}
                  />
                ))}
                {docs.length === 0 && (
                  <p className="muted">
                    No documents yet. Create an invoice in a few taps — data stays on this device.
                  </p>
                )}
              </div>
            </>
          )}
          {(tab === "invoices" || tab === "quotes") && (
            <div className="card">
              {(tab === "invoices" ? invoices : quotes).map((item) => (
                <DocRow
                  key={item.id}
                  doc={item}
                  vat={state.company.vatRate}
                  onOpen={() => setDoc(item)}
                />
              ))}
              {(tab === "invoices" ? invoices : quotes).length === 0 && (
                <div className="stack">
                  <p className="muted">Nothing here yet.</p>
                  <button className="btn btn-primary" type="button" onClick={openNewDoc}>
                    {tab === "quotes" ? "New quotation" : "New invoice"}
                  </button>
                </div>
              )}
            </div>
          )}
          {tab === "clients" && (
            <div className="card">
              {state.clients.map((item) => (
                <button key={item.id} className="row-btn" type="button" onClick={() => setClient(item)}>
                  <div>
                    <strong>{item.name}</strong>
                    <div className="muted">
                      {[item.email, item.phone].filter(Boolean).join(" · ") || "No contact details"}
                    </div>
                  </div>
                </button>
              ))}
              {state.clients.length === 0 && (
                <p className="muted">Add clients so you can bill them without retyping.</p>
              )}
            </div>
          )}
          {tab === "more" && (
            <More
              state={state}
              updateCompany={updateCompany}
              onError={showError}
              onFolderReady={(folder) => setNotice({ kind: "ok", text: `Folder ready: ${folder.name}.` })}
            />
          )}
        </main>
      )}

      {!doc && !client && (
        <>
          {tab !== "more" && (
            <button
              className="fab"
              type="button"
              aria-label={tab === "clients" ? "New client" : tab === "quotes" ? "New quotation" : "New invoice"}
              onClick={() =>
                tab === "clients"
                  ? setClient({ id: crypto.randomUUID(), name: "", email: "", phone: "", address: "" })
                  : openNewDoc()
              }
            >
              +
            </button>
          )}
          <nav className="nav">
            {TABS.map(([id, label]) => (
              <button key={id} type="button" className={tab === id ? "on" : ""} onClick={() => { setNotice(null); setTab(id); }}>
                {label}
              </button>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}

function Notice({ notice, onDismiss }) {
  return (
    <div className={notice.kind === "error" ? "notice error" : "notice"}>
      <span role="status">{notice.text}</span>
      {onDismiss ? (
        <button className="notice-x" type="button" onClick={onDismiss} aria-label="Dismiss">
          ×
        </button>
      ) : null}
    </div>
  );
}

function Kpi({ label, value }) {
  return (
    <div className="kpi">
      <div className="l">{label}</div>
      <div className="v">{value}</div>
    </div>
  );
}

function docBadge(doc) {
  if (doc.type === "quote") return ["quote", "quote"];
  if (doc.type === "receipt") return ["paid", "receipt"];
  if (doc.status !== "paid" && doc.due && doc.due < today()) return ["overdue", "overdue"];
  return [doc.status, doc.status];
}

function DocRow({ doc, vat, onOpen }) {
  const figures = totals(doc, vat);
  const [tone, label] = docBadge(doc);
  return (
    <button className="row-btn" type="button" onClick={onOpen}>
      <div>
        <strong>{doc.number}</strong>
        <div className="muted">
          {doc.clientName || "No client"} · {doc.date}
        </div>
      </div>
      <div style={{ textAlign: "right" }}>
        <div>{money(figures.total)}</div>
        <span className={`badge ${tone}`}>{label}</span>
      </div>
    </button>
  );
}

function Editor({
  doc,
  state,
  busy,
  notice,
  folderPrompt,
  onFolderReady,
  onError,
  onDismiss,
  updateCompany,
  onChange,
  onFill,
  onPreview,
  onPrint,
  onSave,
  onCancel,
  onDelete,
  saved,
}) {
  const figures = useMemo(() => totals(doc, state.company.vatRate), [doc, state.company.vatRate]);
  const opened = useRef(JSON.stringify(doc));
  const patch = (partial) => onChange({ ...doc, ...partial });
  const leave = () => {
    if (JSON.stringify(doc) !== opened.current && !window.confirm("Leave without saving changes?")) return;
    onCancel();
  };
  const changeType = (type) => {
    if (saved) {
      patch({ type, status: type === "receipt" ? "paid" : doc.status });
      return;
    }
    const sequence = type === "quote" ? state.company.nextQuote : state.company.nextInvoice;
    patch({
      type,
      number: nextNumber(docPrefix(type), sequence),
      status: type === "receipt" ? "paid" : doc.status === "paid" ? "draft" : doc.status,
    });
  };
  const patchLine = (index, partial) => {
    patch({
      lines: doc.lines.map((line, lineIndex) => (lineIndex === index ? { ...line, ...partial } : line)),
    });
  };

  return (
    <main className="screen">
      {notice ? <Notice notice={notice} onDismiss={onDismiss} /> : null}
      {folderPrompt ? (
        <FolderChooser company={state.company} updateCompany={updateCompany} onError={onError} onReady={onFolderReady} />
      ) : null}
      <form
        className="screen"
        style={{ padding: 0 }}
        onSubmit={(event) => {
          event.preventDefault();
          onSave();
        }}
      >
      <div className="actions">
        <button className="btn btn-ghost" type="button" onClick={leave}>
          Back
        </button>
        <button className="btn btn-ghost" type="button" onClick={onPreview}>
          Preview
        </button>
        <button className="btn btn-navy span-2" type="button" onClick={onPrint} disabled={busy}>
          {busy ? "Saving…" : "Print / Save"}
        </button>
        <button className="btn btn-primary span-2" type="submit" disabled={busy}>
          Save
        </button>
      </div>
      <div className="card">
        <div className="doc-kicker">{doc.number}</div>
        <label htmlFor="doc-type">Type</label>
        <select id="doc-type" value={doc.type} onChange={(event) => changeType(event.target.value)}>
          <option value="invoice">Invoice</option>
          <option value="quote">Quotation</option>
          <option value="receipt">Receipt</option>
        </select>
        <label>Status</label>
        <select value={doc.status} onChange={(event) => patch({ status: event.target.value })}>
          <option value="draft">Draft</option>
          <option value="sent">Sent</option>
          <option value="paid">Paid</option>
          <option value="overdue">Overdue</option>
        </select>
        <label htmlFor="doc-client">Client</label>
        <select id="doc-client" value={doc.clientId} onChange={(event) => onFill(event.target.value)}>
          <option value="">Walk-in / new</option>
          {state.clients.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <label htmlFor="client-name">Client name</label>
        <input
          id="client-name"
          required
          autoComplete="name"
          value={doc.clientName}
          onChange={(event) => patch({ clientName: event.target.value })}
        />
        <label htmlFor="client-email">Email</label>
        <input
          id="client-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="email"
          value={doc.clientEmail}
          onChange={(event) => patch({ clientEmail: event.target.value })}
        />
        <label htmlFor="client-phone">Phone</label>
        <input
          id="client-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="phone"
          value={doc.clientPhone}
          onChange={(event) => patch({ clientPhone: event.target.value })}
        />
        <label htmlFor="client-address">Address</label>
        <textarea
          id="client-address"
          rows={2}
          value={doc.clientAddress || ""}
          onChange={(event) => patch({ clientAddress: event.target.value })}
        />
        <div className="split">
          <div>
            <label htmlFor="doc-date">Issued</label>
            <input id="doc-date" type="date" value={doc.date} onChange={(event) => patch({ date: event.target.value })} />
          </div>
          <div>
            <label htmlFor="doc-due">Due</label>
            <input id="doc-due" type="date" value={doc.due} onChange={(event) => patch({ due: event.target.value })} />
          </div>
        </div>
      </div>
      <div className="card">
        <strong>Line items</strong>
        <label htmlFor="add-service">Add a service</label>
        <select
          id="add-service"
          value=""
          onChange={(event) => {
            const service = state.services.find((item) => item.id === event.target.value);
            if (service) {
              patch({ lines: [...doc.lines, { name: service.name, qty: 1, rate: service.price }] });
            }
          }}
        >
          <option value="">Add PrimeFlow service…</option>
          {state.services.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name} · {money(service.price)}
            </option>
          ))}
        </select>
        {doc.lines.map((line, index) => (
          <div className="line" key={index}>
            <input
              className="desc"
              value={line.name}
              placeholder="Description"
              aria-label="Description"
              onChange={(event) => patchLine(index, { name: event.target.value })}
            />
            <input
              type="number"
              min="0"
              inputMode="decimal"
              aria-label="Quantity"
              value={line.qty}
              onChange={(event) =>
                patchLine(index, { qty: event.target.value === "" ? "" : Number(event.target.value) })
              }
            />
            <input
              type="number"
              min="0"
              inputMode="decimal"
              aria-label="Rate"
              value={line.rate}
              onChange={(event) =>
                patchLine(index, { rate: event.target.value === "" ? "" : Number(event.target.value) })
              }
            />
            <button
              className="btn btn-ghost icon-btn"
              type="button"
              aria-label={`Remove ${line.name || "line"}`}
              onClick={() => patch({ lines: doc.lines.filter((_, lineIndex) => lineIndex !== index) })}
            >
              ×
            </button>
          </div>
        ))}
        <button
          className="btn btn-ghost"
          type="button"
          onClick={() => patch({ lines: [...doc.lines, { name: "", qty: 1, rate: 0 }] })}
        >
          Add line
        </button>
        <label className="check" htmlFor="apply-vat">
          <input
            id="apply-vat"
            type="checkbox"
            checked={doc.applyVat}
            onChange={(event) => patch({ applyVat: event.target.checked })}
          />
          Apply VAT {state.company.vatRate}%
        </label>
        <label htmlFor="doc-notes">Notes</label>
        <textarea
          id="doc-notes"
          rows={3}
          placeholder="Shown on the invoice"
          value={doc.notes || ""}
          onChange={(event) => patch({ notes: event.target.value })}
        />
        <p>
          <strong>Total {money(figures.total)}</strong>
          <span className="muted">
            {" "}
            · sub {money(figures.sub)}
            {doc.applyVat ? ` · VAT ${money(figures.vat)}` : ""}
          </span>
        </p>
        {saved ? (
          <button className="btn btn-danger" type="button" onClick={onDelete}>
            Delete
          </button>
        ) : null}
      </div>
      </form>
    </main>
  );
}

function Preview({ doc, company, busy, notice, folderPrompt, onFolderReady, onError, onDismiss, updateCompany, onBack, onPrint }) {
  const frameRef = useRef(null);
  const sheetRef = useRef(null);
  const [scale, setScale] = useState(0.4);
  const [height, setHeight] = useState(480);

  useEffect(() => {
    const fit = () => {
      const frame = frameRef.current;
      const sheet = sheetRef.current;
      if (!frame || !sheet) return;
      const next = frame.clientWidth / sheet.offsetWidth;
      setScale(next);
      setHeight(sheet.offsetHeight * next);
    };
    fit();
    const observer = new ResizeObserver(fit);
    if (sheetRef.current) observer.observe(sheetRef.current);
    window.addEventListener("resize", fit);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, [doc, company]);

  return (
    <main className="screen preview-screen">
      {notice ? <Notice notice={notice} onDismiss={onDismiss} /> : null}
      {folderPrompt ? (
        <FolderChooser company={company} updateCompany={updateCompany} onError={onError} onReady={onFolderReady} />
      ) : null}
      <div className="actions">
        <button className="btn btn-ghost" type="button" onClick={onBack}>
          Back
        </button>
        <button className="btn btn-navy" type="button" onClick={onPrint} disabled={busy}>
          {busy ? "Saving…" : "Print / Save"}
        </button>
      </div>
      <p className="muted">Portrait preview. Print / Save downloads this page as a PDF.</p>
      <div className="preview-frame" ref={frameRef} style={{ height }}>
        <div style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: 794 }}>
          <div ref={sheetRef}>
            <Sheet doc={doc} company={company} />
          </div>
        </div>
      </div>
    </main>
  );
}

function ClientForm({ client, onChange, onSave, onCancel, existing, onDelete, notice, onDismiss }) {
  const patch = (partial) => onChange({ ...client, ...partial });
  const opened = useRef(JSON.stringify(client));
  const leave = () => {
    if (JSON.stringify(client) !== opened.current && !window.confirm("Leave without saving changes?")) return;
    onCancel();
  };
  return (
    <main className="screen">
      {notice ? <Notice notice={notice} onDismiss={onDismiss} /> : null}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSave();
        }}
      >
        <div className="actions">
          <button className="btn btn-ghost" type="button" onClick={leave}>
            Back
          </button>
          <button className="btn btn-primary" type="submit">
            Save client
          </button>
        </div>
        <div className="card">
          <label htmlFor="person-name">Name</label>
          <input
            id="person-name"
            required
            autoComplete="name"
            value={client.name}
            onChange={(event) => patch({ name: event.target.value })}
          />
          <label htmlFor="person-email">Email</label>
          <input
            id="person-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={client.email}
            onChange={(event) => patch({ email: event.target.value })}
          />
          <label htmlFor="person-phone">Phone</label>
          <input
            id="person-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={client.phone}
            onChange={(event) => patch({ phone: event.target.value })}
          />
          <label htmlFor="person-address">Address</label>
          <textarea
            id="person-address"
            rows={3}
            value={client.address}
            onChange={(event) => patch({ address: event.target.value })}
          />
          {existing ? (
            <button className="btn btn-danger" type="button" onClick={onDelete}>
              Delete client
            </button>
          ) : null}
        </div>
      </form>
    </main>
  );
}

function FolderChooser({ company, updateCompany, onError, onReady }) {
  const granted = Boolean(company.folderAccessGranted);
  const [folderName, setFolderName] = useState(company.saveFolderName || "PrimeFlow Invoices");
  const [busy, setBusy] = useState(false);

  const run = async (action) => {
    if (busy) return;
    setBusy(true);
    try {
      await action();
    } catch (error) {
      onError(error);
    } finally {
      setBusy(false);
    }
  };

  if (!granted) {
    return (
      <div className="card">
        <strong>Save invoices</strong>
        <p className="muted">
          Allow access so PrimeFlow can save PDFs into a folder you choose, or into a new folder you create.
        </p>
        <button
          className="btn btn-primary"
          style={{ width: "100%" }}
          type="button"
          disabled={busy}
          onClick={() =>
            run(async () => {
              await allowAccess();
              updateCompany({ folderAccessGranted: true });
            })
          }
        >
          {busy ? "Waiting for permission…" : "Allow access"}
        </button>
      </div>
    );
  }

  return (
    <div className="card">
      <strong>Invoice folder</strong>
      <p className="muted">
        {company.saveFolderName
          ? `Current: ${company.saveFolderName}`
          : "Access allowed. Create a folder or select one on this phone."}
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          run(async () => {
            const folder = await createNamedFolder(folderName, updateCompany);
            onReady(folder);
          });
        }}
      >
        <label htmlFor="folder-name">New folder name</label>
        <input
          id="folder-name"
          value={folderName}
          onChange={(event) => setFolderName(event.target.value)}
        />
        <div className="btn-row" style={{ marginTop: 8 }}>
          <button className="btn btn-primary" type="submit" disabled={busy}>
            {busy ? "Working…" : "Create folder"}
          </button>
          <button
            className="btn btn-navy"
            type="button"
            disabled={busy}
            onClick={() =>
              run(async () => {
                const folder = await chooseFolder(updateCompany);
                onReady(folder);
              })
            }
          >
            Select folder
          </button>
        </div>
      </form>
      <p className="muted">
        Create folder puts it in Documents. Select folder opens the phone’s folders. You can make a new one
        there, then tap Allow. Print / Save downloads the PDF and keeps a copy in that folder.
      </p>
    </div>
  );
}

function More({ state, updateCompany, onError, onFolderReady }) {
  const company = state.company;
  const set = (patch) => updateCompany(patch);
  return (
    <>
      <form
        className="card"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <strong>Business profile</strong>
        <p className="muted">Changes save on this phone as you type.</p>
        <label htmlFor="co-name">Name</label>
        <input id="co-name" value={company.name} onChange={(event) => set({ name: event.target.value })} />
        <label htmlFor="co-address">Address</label>
        <textarea id="co-address" rows={3} value={company.address} onChange={(event) => set({ address: event.target.value })} />
        <label htmlFor="co-phone">Phone</label>
        <input id="co-phone" type="tel" inputMode="tel" value={company.phone} onChange={(event) => set({ phone: event.target.value })} />
        <label htmlFor="co-email">Email</label>
        <input id="co-email" type="email" inputMode="email" value={company.email} onChange={(event) => set({ email: event.target.value })} />
        <label htmlFor="co-vat">VAT %</label>
        <input
          id="co-vat"
          type="number"
          min="0"
          max="100"
          step="0.1"
          inputMode="decimal"
          value={company.vatRate}
          onChange={(event) => {
            const next = event.target.value === "" ? 0 : Number(event.target.value);
            set({ vatRate: Number.isFinite(next) ? Math.min(100, Math.max(0, next)) : 0 });
          }}
        />
        <label htmlFor="co-bank">Bank</label>
        <input id="co-bank" value={company.bankName} placeholder="Bank name" onChange={(event) => set({ bankName: event.target.value })} />
        <input
          aria-label="Account name"
          value={company.bankAccountName}
          placeholder="Account name"
          onChange={(event) => set({ bankAccountName: event.target.value })}
        />
        <input
          aria-label="Account number"
          inputMode="numeric"
          value={company.bankAccountNumber}
          placeholder="Account number"
          onChange={(event) => set({ bankAccountNumber: event.target.value })}
        />
      </form>
      <FolderChooser
        company={company}
        updateCompany={updateCompany}
        onError={onError}
        onReady={onFolderReady}
      />
      <p className="muted">
        Print / Save downloads the portrait PDF and writes that same file into this folder.
      </p>
    </>
  );
}
