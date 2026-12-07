export const STORAGE_KEY = "primeflow_invoice_desk_v1";

export const SERVICES = [
  { id: "s1", name: "Business name registration", price: 35000, vat: true },
  { id: "s2", name: "Company incorporation", price: 85000, vat: true },
  { id: "s3", name: "Annual returns", price: 30000, vat: true },
  { id: "s4", name: "SCUML registration", price: 40000, vat: true },
  { id: "s5", name: "PENCOM set-up", price: 50000, vat: true },
  { id: "s6", name: "NSITF registration", price: 45000, vat: true },
  { id: "s7", name: "Trademark (per class)", price: 120000, vat: true },
  { id: "s8", name: "Tax compliance (annual)", price: 60000, vat: true },
];

export function defaultState() {
  return {
    company: {
      name: "PrimeFlow Consulting Services",
      address: "Suite 29, Ejimuz Plaza, Aso Savings Road, Kubwa, Abuja",
      phone: "+234 707 292 8256",
      email: "primeflowconsultingservices@gmail.com",
      bankName: "",
      bankAccountName: "PrimeFlow Consulting Services",
      bankAccountNumber: "",
      vatRate: 7.5,
      nextInvoice: 1,
      nextQuote: 1,
      saveFolderUri: "",
      saveFolderName: "",
      folderAccessGranted: false,
    },
    clients: [],
    services: SERVICES,
    docs: [],
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const saved = JSON.parse(raw);
    const base = defaultState();
    return {
      ...base,
      ...saved,
      company: { ...base.company, ...(saved.company || {}) },
      clients: saved.clients || [],
      services: saved.services?.length ? saved.services : base.services,
      docs: saved.docs || [],
    };
  } catch {
    return defaultState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function money(value) {
  return `₦${Number(value || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function totals(doc, vatRate) {
  const sub = (doc.lines || []).reduce(
    (sum, line) => sum + Number(line.qty || 0) * Number(line.rate || 0),
    0,
  );
  const vat = doc.applyVat ? sub * (Number(vatRate) / 100) : 0;
  return { sub, vat, total: sub + vat };
}

export function docPrefix(type) {
  if (type === "quote") return "PFQ";
  if (type === "receipt") return "PFR";
  return "PFI";
}

export function nextNumber(prefix, sequence) {
  return `${prefix}-${String(sequence).padStart(4, "0")}`;
}

export function validateDoc(doc) {
  if (!String(doc.clientName || "").trim()) return "Enter the client name.";
  const email = String(doc.clientEmail || "").trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Enter a valid email, or leave it blank.";
  }
  const named = (doc.lines || []).some((line) => String(line.name || "").trim());
  if (!named) return "Add at least one line item with a description.";
  const negative = (doc.lines || []).some(
    (line) => Number(line.qty) < 0 || Number(line.rate) < 0,
  );
  if (negative) return "Quantity and rate cannot be negative.";
  return "";
}

export function prepareDoc(doc) {
  return {
    ...doc,
    clientName: String(doc.clientName || "").trim(),
    clientEmail: String(doc.clientEmail || "").trim(),
    clientPhone: String(doc.clientPhone || "").trim(),
    clientAddress: String(doc.clientAddress || "").trim(),
    notes: String(doc.notes || "").trim(),
    lines: (doc.lines || [])
      .map((line) => ({
        name: String(line.name || "").trim(),
        qty: Number(line.qty) || 0,
        rate: Number(line.rate) || 0,
      }))
      .filter((line) => line.name),
  };
}

export function validateClient(client) {
  if (!String(client.name || "").trim()) return "Enter the client name.";
  const email = String(client.email || "").trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Enter a valid email, or leave it blank.";
  }
  return "";
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function plusDays(days) {
  return new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);
}

export function pdfFilename(doc) {
  const base = String(doc.number || "document").replace(/[^\w.-]+/g, "_");
  return base.toLowerCase().endsWith(".pdf") ? base : `${base}.pdf`;
}

export function docLabel(type) {
  if (type === "quote") return "QUOTATION";
  if (type === "receipt") return "RECEIPT";
  return "INVOICE";
}
