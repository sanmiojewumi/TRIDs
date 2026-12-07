import { docLabel, money, totals } from "./model.js";

export default function Sheet({ doc, company }) {
  const figures = totals(doc, company.vatRate);
  const title = docLabel(doc.type);
  return (
    <article className="sheet">
      <header className="sheet-head">
        <div>
          <img src="./logo.png" alt="PrimeFlow" />
          <p>
            {company.name}
            <br />
            {company.address}
            <br />
            {company.phone}
            <br />
            {company.email}
          </p>
        </div>
        <div className="sheet-meta">
          <div className="sheet-type">{title}</div>
          <p>
            {doc.number}
            <br />
            Date {doc.date}
            {doc.due ? (
              <>
                <br />
                Due {doc.due}
              </>
            ) : null}
            <br />
            {doc.status}
          </p>
        </div>
      </header>
      <div className="sheet-band" />
      <div className="sheet-body">
        <div className="sheet-bill">
          <strong>Bill to</strong>
          <br />
          {doc.clientName || "—"}
          {doc.clientAddress ? (
            <>
              <br />
              {doc.clientAddress}
            </>
          ) : null}
          {doc.clientEmail ? (
            <>
              <br />
              {doc.clientEmail}
            </>
          ) : null}
          {doc.clientPhone ? (
            <>
              <br />
              {doc.clientPhone}
            </>
          ) : null}
        </div>
        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th>Qty</th>
              <th>Rate</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {(doc.lines || []).map((line, index) => (
              <tr key={index}>
                <td>{line.name}</td>
                <td>{line.qty}</td>
                <td>{money(line.rate)}</td>
                <td>{money(Number(line.qty || 0) * Number(line.rate || 0))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="sheet-tot">
          <div>
            <span>Subtotal</span>
            <span>{money(figures.sub)}</span>
          </div>
          {doc.applyVat ? (
            <div>
              <span>VAT {company.vatRate}%</span>
              <span>{money(figures.vat)}</span>
            </div>
          ) : null}
          <div className="grand">
            <span>Total</span>
            <span>{money(figures.total)}</span>
          </div>
        </div>
        {company.bankAccountNumber ? (
          <div className="sheet-pay">
            <strong>Pay by transfer</strong>
            <br />
            {company.bankName}
            <br />
            {company.bankAccountName}
            <br />
            {company.bankAccountNumber}
          </div>
        ) : null}
        {doc.notes ? (
          <p className="sheet-notes">
            <strong>Notes</strong>
            <br />
            {doc.notes}
          </p>
        ) : null}
        <p className="sheet-thanks">Thank you for choosing PrimeFlow Consulting Services.</p>
      </div>
    </article>
  );
}
