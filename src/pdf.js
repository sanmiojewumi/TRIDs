import { jsPDF } from "jspdf";
import { docLabel, money, totals } from "./model.js";

const NAVY = [13, 27, 42];
const RED = [215, 25, 32];
const MUTED = [100, 116, 139];
const PAPER = [244, 247, 251];
const LOGO_RATIO = 552 / 302;

let fontPromise;

function uint8ToBase64(bytes) {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function loadFontBase64() {
  if (!fontPromise) {
    fontPromise = fetch(new URL("./fonts/NotoSans-Regular.ttf", import.meta.url))
      .then((res) => {
        if (!res.ok) throw new Error("Could not load the invoice font");
        return res.arrayBuffer();
      })
      .then((buf) => uint8ToBase64(new Uint8Array(buf)));
  }
  return fontPromise;
}

function applyFont(pdf, fontBase64) {
  pdf.addFileToVFS("NotoSans-Regular.ttf", fontBase64);
  pdf.addFont("NotoSans-Regular.ttf", "NotoSans", "normal");
  pdf.setFont("NotoSans");
}

export async function buildInvoicePdf(doc, company, logoDataUrl) {
  const fontBase64 = await loadFontBase64();
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  applyFont(pdf, fontBase64);

  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 14;
  let y = 0;

  const paintHeader = () => {
    pdf.setFillColor(...NAVY);
    pdf.rect(0, 0, pageW, 48, "F");
    pdf.setFillColor(...RED);
    pdf.rect(0, 48, pageW, 2.4, "F");

    const logoH = 16;
    const logoW = logoH * LOGO_RATIO;
    let textX = margin;
    if (logoDataUrl) {
      try {
        pdf.addImage(logoDataUrl, "PNG", margin, 8, logoW, logoH);
        textX = margin + logoW + 4;
      } catch {
        /* A bad logo should not block the PDF. */
      }
    }

    const textW = Math.max(70, pageW - textX - margin - 50);
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(11);
    const nameLines = pdf.splitTextToSize(company.name || "PrimeFlow Consulting Services", textW);
    pdf.text(nameLines.slice(0, 2), textX, 14);
    pdf.setFontSize(8);
    pdf.setTextColor(203, 213, 225);
    const contact = [company.address, company.phone, company.email].filter(Boolean);
    const contactLines = pdf.splitTextToSize(contact.join("\n"), textW);
    pdf.text(contactLines.slice(0, 4), textX, 14 + nameLines.slice(0, 2).length * 5 + 1);

    const title = docLabel(doc.type);
    pdf.setFillColor(...RED);
    pdf.roundedRect(pageW - margin - 46, 8, 46, 8, 1.2, 1.2, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(9);
    pdf.text(title, pageW - margin - 23, 13.3, { align: "center" });
    pdf.setFontSize(8);
    pdf.setTextColor(203, 213, 225);
    const meta = [
      doc.number || "",
      doc.date ? `Date ${doc.date}` : "",
      doc.due ? `Due ${doc.due}` : "",
      doc.status || "",
    ].filter(Boolean);
    pdf.text(meta, pageW - margin, 22, { align: "right" });
    return 58;
  };

  const paintTableHead = () => {
    pdf.setFillColor(...NAVY);
    pdf.rect(margin, y, pageW - margin * 2, 8, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(8);
    pdf.text("Description", margin + 2, y + 5.3);
    pdf.text("Qty", 128, y + 5.3, { align: "right" });
    pdf.text("Rate", 162, y + 5.3, { align: "right" });
    pdf.text("Amount", pageW - margin - 2, y + 5.3, { align: "right" });
    y += 8;
  };

  const newPage = () => {
    pdf.addPage();
    applyFont(pdf, fontBase64);
    y = 14;
    paintTableHead();
  };

  const ensure = (need) => {
    if (y + need > pageH - 14) newPage();
  };

  y = paintHeader();

  const billWidth = pageW - margin * 2 - 8;
  const addressLines = doc.clientAddress
    ? pdf.splitTextToSize(String(doc.clientAddress), billWidth)
    : [];
  const who = [doc.clientEmail, doc.clientPhone].filter(Boolean).join("   ·   ");
  const whoLines = who ? pdf.splitTextToSize(who, billWidth) : [];
  const billH = 16 + addressLines.length * 4 + whoLines.length * 4;
  pdf.setFillColor(...PAPER);
  pdf.rect(margin, y, pageW - margin * 2, billH, "F");
  pdf.setFillColor(...RED);
  pdf.rect(margin, y, 1.5, billH, "F");
  pdf.setTextColor(...NAVY);
  pdf.setFontSize(8);
  pdf.text("Bill to", margin + 4, y + 6);
  pdf.setFontSize(11);
  pdf.text(doc.clientName || "—", margin + 4, y + 12);
  let billY = y + 17;
  if (addressLines.length) {
    pdf.setFontSize(8);
    pdf.setTextColor(...MUTED);
    pdf.text(addressLines, margin + 4, billY);
    billY += addressLines.length * 4;
  }
  if (whoLines.length) {
    pdf.setFontSize(8);
    pdf.setTextColor(...MUTED);
    pdf.text(whoLines, margin + 4, billY);
  }
  y += billH + 6;

  paintTableHead();
  const lines = doc.lines?.length ? doc.lines : [{ name: "", qty: 0, rate: 0 }];
  lines.forEach((line, index) => {
    const name = pdf.splitTextToSize(line.name || "—", 96);
    const rowH = Math.max(8, name.length * 4 + 3);
    ensure(rowH);
    if (index % 2 === 0) {
      pdf.setFillColor(248, 250, 252);
      pdf.rect(margin, y, pageW - margin * 2, rowH, "F");
    }
    pdf.setTextColor(...NAVY);
    pdf.setFontSize(8);
    pdf.text(name, margin + 2, y + 5);
    pdf.text(String(line.qty ?? ""), 128, y + 5, { align: "right" });
    pdf.text(money(line.rate), 162, y + 5, { align: "right" });
    pdf.text(money(Number(line.qty || 0) * Number(line.rate || 0)), pageW - margin - 2, y + 5, {
      align: "right",
    });
    y += rowH;
  });

  const figures = totals(doc, company.vatRate);
  const boxH = doc.applyVat ? 28 : 20;
  ensure(boxH + 8);
  y += 6;
  const boxW = 74;
  const boxX = pageW - margin - boxW;
  pdf.setFillColor(...NAVY);
  pdf.roundedRect(boxX, y, boxW, boxH, 2, 2, "F");
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(8);
  let ty = y + 7;
  const row = (label, value, size = 8) => {
    pdf.setFontSize(size);
    pdf.text(label, boxX + 3, ty);
    pdf.text(value, boxX + boxW - 3, ty, { align: "right" });
  };
  row("Subtotal", money(figures.sub));
  if (doc.applyVat) {
    ty += 6;
    row(`VAT ${company.vatRate}%`, money(figures.vat));
  }
  ty += 7;
  row("Total", money(figures.total), 11);
  y += boxH + 8;

  if (company.bankAccountNumber) {
    const bankLines = [company.bankName, company.bankAccountName, company.bankAccountNumber].filter(
      Boolean,
    );
    ensure(12 + bankLines.length * 4);
    pdf.setFillColor(...RED);
    pdf.rect(margin, y, pageW - margin * 2, 1.2, "F");
    y += 6;
    pdf.setTextColor(...NAVY);
    pdf.setFontSize(9);
    pdf.text("Pay by transfer", margin, y);
    pdf.setTextColor(...MUTED);
    pdf.setFontSize(8);
    y += 5;
    pdf.text(bankLines, margin, y);
    y += bankLines.length * 4 + 4;
  }

  const note = String(doc.notes || "").trim();
  if (note) {
    const noteLines = pdf.splitTextToSize(note, pageW - margin * 2);
    ensure(10 + noteLines.length * 4);
    pdf.setTextColor(...NAVY);
    pdf.setFontSize(9);
    pdf.text("Notes", margin, y);
    pdf.setTextColor(...MUTED);
    pdf.setFontSize(8);
    y += 5;
    pdf.text(noteLines, margin, y);
    y += noteLines.length * 4 + 4;
  }

  ensure(12);
  pdf.setTextColor(...MUTED);
  pdf.setFontSize(8);
  pdf.text("Thank you for choosing PrimeFlow Consulting Services.", margin, y + 2);

  const bytes = pdf.output("arraybuffer");
  return new Blob([bytes], { type: "application/pdf" });
}
