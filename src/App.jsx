import { useEffect, useMemo, useRef, useState } from "react";
import Sheet from "./Sheet.jsx";
import {
  loadState,
  money,
  nextNumber,
  plusDays,
  saveState,
  today,
  totals,
} from "./model.js";
import { chooseFolder, printAndSave } from "./save.js";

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
          }
        : { ...current, clientId },
    );
  };

  const showError = (error) => {
    const message = String(error?.message || error || "Something went wrong");
    if (message === "cancelled" || error?.name === "AbortError") return;
    setNotice({ kind: "error", text: message });
  };

  const onPrintSave = async (currentDoc) => {
    if (!currentDoc || busy) return;
    setBusy(true);
    setNotice(null);
    try {
      persistDoc(currentDoc);
      const text = await printAndSave(currentDoc, state.company, updateCompany);
      setNotice({ kind: "ok", text });
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <img src="./logo.png" alt="PrimeFlow" />
          <span style={{ color: "#fff" }}>INVOICE DESK</span>
        </div>
        <div className="muted" style={{ color: "#94a3b8" }}>
          NGN · VAT {state.company.vatRate}%
        </div>
      </header>

      {doc && preview ? (
        <Preview
          doc={doc}
          company={state.company}
          busy={busy}
          notice={notice}
          onBack={() => setPreview(false)}
          onPrint={() => onPrintSave(doc)}
        />
      ) : doc ? (
        <Editor
          doc={doc}
          state={state}
          busy={busy}
          notice={notice}
          onChange={setDoc}
          onFill={fillClient}
          onPreview={() => {
            setNotice(null);
            setPreview(true);
          }}
          onPrint={() => onPrintSave(doc)}
          onSave={() => {
            persistDoc(doc);
            setDoc(null);
            setPreview(false);
            setTab(doc.type === "quote" ? "quotes" : "invoices");
            setNotice({ kind: "ok", text: `Saved ${doc.number}.` });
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
          onSave={() => {
            setState((current) => {
              const exists = current.clients.some((item) => item.id === client.id);
              return {
                ...current,
                clients: exists
                  ? current.clients.map((item) => (item.id === client.id ? client : item))
                  : [client, ...current.clients],
              };
            });
            setClient(null);
          }}
        />
      ) : (
        <main className="screen">
          {notice ? <Notice notice={notice} /> : null}
          {tab === "home" && (
            <>
              <div className="kpis">
                <Kpi label="Unpaid" value={money(outstanding)} />
                <Kpi label="Overdue" value={String(overdue.length)} />
                <Kpi label="Collected" value={money(collected)} />
                <Kpi label="Documents" value={String(docs.length)} />
              </div>
              <div className="btn-row">
                <button className="btn btn-primary" onClick={() => setDoc(blankDoc("invoice", state))}>
                  New invoice
                </button>
                <button className="btn btn-navy" onClick={() => setDoc(blankDoc("quote", state))}>
                  New quotation
                </button>
                <button className="btn btn-ghost" onClick={() => setDoc(blankDoc("receipt", state))}>
                  Receipt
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
                <p className="muted">Nothing here yet.</p>
              )}
            </div>
          )}
          {tab === "clients" && (
            <div className="card">
              {state.clients.map((item) => (
                <div
                  key={item.id}
                  className="row"
                  onClick={() => setClient(item)}
                  style={{ cursor: "pointer" }}
                >
                  <div>
                    <strong>{item.name}</strong>
                    <div className="muted">
                      {item.email} · {item.phone}
                    </div>
                  </div>
                </div>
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
              onChosen={(name) => setNotice({ kind: "ok", text: `Save folder set to ${name}.` })}
            />
          )}
        </main>
      )}

      {!doc && !client && (
        <>
          <button
            className="fab"
            onClick={() =>
              tab === "clients"
                ? setClient({ id: crypto.randomUUID(), name: "", email: "", phone: "", address: "" })
                : setDoc(blankDoc(tab === "quotes" ? "quote" : "invoice", state))
            }
          >
            +
          </button>
          <nav className="nav">
            {TABS.map(([id, label]) => (
              <button key={id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}

function Notice({ notice }) {
  return (
    <div className={notice.kind === "error" ? "notice error" : "notice"} role="status">
      {notice.text}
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

function DocRow({ doc, vat, onOpen }) {
  const figures = totals(doc, vat);
  return (
    <div className="row" onClick={onOpen} style={{ cursor: "pointer" }}>
      <div>
        <strong>{doc.number}</strong>
        <div className="muted">
          {doc.clientName || "No client"} · {doc.date}
        </div>
      </div>
      <div style={{ textAlign: "right" }}>
        <div>{money(figures.total)}</div>
        <span className={`badge ${doc.type === "quote" ? "quote" : doc.status}`}>
          {doc.type === "quote" ? "quote" : doc.status}
        </span>
      </div>
    </div>
  );
}

function Editor({
  doc,
  state,
  busy,
  notice,
  onChange,
  onFill,
  onPreview,
  onPrint,
  onSave,
  onCancel,
}) {
  const figures = useMemo(() => totals(doc, state.company.vatRate), [doc, state.company.vatRate]);
  const patch = (partial) => onChange({ ...doc, ...partial });
  const patchLine = (index, partial) => {
    patch({
      lines: doc.lines.map((line, lineIndex) => (lineIndex === index ? { ...line, ...partial } : line)),
    });
  };

  return (
    <main className="screen">
      {notice ? <Notice notice={notice} /> : null}
      <div className="btn-row">
        <button className="btn btn-ghost" onClick={onCancel}>
          Back
        </button>
        <button className="btn btn-ghost" onClick={onPreview}>
          Preview
        </button>
        <button className="btn btn-navy" onClick={onPrint} disabled={busy}>
          {busy ? "Saving…" : "Print / Save"}
        </button>
        <button className="btn btn-primary" onClick={onSave}>
          Save
        </button>
      </div>
      <div className="card">
        <label>Type</label>
        <select value={doc.type} onChange={(event) => patch({ type: event.target.value })}>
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
        <label>Client</label>
        <select value={doc.clientId} onChange={(event) => onFill(event.target.value)}>
          <option value="">Walk-in / new</option>
          {state.clients.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <label>Client name</label>
        <input value={doc.clientName} onChange={(event) => patch({ clientName: event.target.value })} />
        <label>Email / phone</label>
        <input
          value={doc.clientEmail}
          placeholder="email"
          onChange={(event) => patch({ clientEmail: event.target.value })}
        />
        <input
          value={doc.clientPhone}
          placeholder="phone"
          onChange={(event) => patch({ clientPhone: event.target.value })}
        />
        <div className="btn-row" style={{ marginTop: 8 }}>
          <input type="date" value={doc.date} onChange={(event) => patch({ date: event.target.value })} />
          <input type="date" value={doc.due} onChange={(event) => patch({ due: event.target.value })} />
        </div>
      </div>
      <div className="card">
        <strong>Line items</strong>
        <select
          defaultValue=""
          onChange={(event) => {
            const service = state.services.find((item) => item.id === event.target.value);
            if (service) {
              patch({ lines: [...doc.lines, { name: service.name, qty: 1, rate: service.price }] });
            }
            event.target.value = "";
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
              value={line.name}
              placeholder="Item"
              onChange={(event) => patchLine(index, { name: event.target.value })}
            />
            <input
              type="number"
              value={line.qty}
              onChange={(event) => patchLine(index, { qty: Number(event.target.value) })}
            />
            <input
              type="number"
              value={line.rate}
              onChange={(event) => patchLine(index, { rate: Number(event.target.value) })}
            />
            <button
              className="btn btn-ghost"
              onClick={() => patch({ lines: doc.lines.filter((_, lineIndex) => lineIndex !== index) })}
            >
              ×
            </button>
          </div>
        ))}
        <button
          className="btn btn-ghost"
          onClick={() => patch({ lines: [...doc.lines, { name: "", qty: 1, rate: 0 }] })}
        >
          Add line
        </button>
        <label style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 12 }}>
          <input
            type="checkbox"
            checked={doc.applyVat}
            onChange={(event) => patch({ applyVat: event.target.checked })}
            style={{ width: "auto" }}
          />
          Apply VAT {state.company.vatRate}%
        </label>
        <p>
          <strong>Total {money(figures.total)}</strong>
          <span className="muted">
            {" "}
            · sub {money(figures.sub)}
            {doc.applyVat ? ` · VAT ${money(figures.vat)}` : ""}
          </span>
        </p>
      </div>
    </main>
  );
}

function Preview({ doc, company, busy, notice, onBack, onPrint }) {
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
      {notice ? <Notice notice={notice} /> : null}
      <div className="btn-row">
        <button className="btn btn-ghost" onClick={onBack}>
          Back
        </button>
        <button className="btn btn-navy" onClick={onPrint} disabled={busy}>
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

function ClientForm({ client, onChange, onSave, onCancel }) {
  const patch = (partial) => onChange({ ...client, ...partial });
  return (
    <main className="screen">
      <div className="btn-row">
        <button className="btn btn-ghost" onClick={onCancel}>
          Back
        </button>
        <button className="btn btn-primary" onClick={onSave}>
          Save client
        </button>
      </div>
      <div className="card">
        <label>Name</label>
        <input value={client.name} onChange={(event) => patch({ name: event.target.value })} />
        <label>Email</label>
        <input value={client.email} onChange={(event) => patch({ email: event.target.value })} />
        <label>Phone</label>
        <input value={client.phone} onChange={(event) => patch({ phone: event.target.value })} />
        <label>Address</label>
        <textarea
          rows={3}
          value={client.address}
          onChange={(event) => patch({ address: event.target.value })}
        />
      </div>
    </main>
  );
}

function More({ state, updateCompany, onError, onChosen }) {
  const company = state.company;
  const set = (patch) => updateCompany(patch);
  return (
    <div className="card">
      <strong>Business profile</strong>
      <label>Name</label>
      <input value={company.name} onChange={(event) => set({ name: event.target.value })} />
      <label>Address</label>
      <textarea rows={3} value={company.address} onChange={(event) => set({ address: event.target.value })} />
      <label>Phone</label>
      <input value={company.phone} onChange={(event) => set({ phone: event.target.value })} />
      <label>Email</label>
      <input value={company.email} onChange={(event) => set({ email: event.target.value })} />
      <label>VAT %</label>
      <input
        type="number"
        value={company.vatRate}
        onChange={(event) => set({ vatRate: Number(event.target.value) })}
      />
      <label>Bank</label>
      <input
        value={company.bankName}
        placeholder="Bank name"
        onChange={(event) => set({ bankName: event.target.value })}
      />
      <input
        value={company.bankAccountName}
        placeholder="Account name"
        onChange={(event) => set({ bankAccountName: event.target.value })}
      />
      <input
        value={company.bankAccountNumber}
        placeholder="Account number"
        onChange={(event) => set({ bankAccountNumber: event.target.value })}
      />
      <label>Invoice save folder</label>
      <p className="muted">
        {company.saveFolderName
          ? `Current: ${company.saveFolderName}`
          : "Not set. Print / Save will ask for a folder, then keep the PDF there."}
      </p>
      <button
        className="btn btn-navy"
        type="button"
        onClick={async () => {
          try {
            const name = await chooseFolder(updateCompany);
            onChosen(name);
          } catch (error) {
            onError(error);
          }
        }}
      >
        Choose folder
      </button>
      <p className="muted">
        Documents stay in portrait. Print / Save downloads a PDF and copies that same file into this
        folder.
      </p>
    </div>
  );
}
