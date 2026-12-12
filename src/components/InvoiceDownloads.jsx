import { useEffect, useState } from 'react';
import { myInvoices, invoiceSignedUrl } from '../services/enquiries.js';
import { invoicePaymentInfo, payInvoice } from '../services/payments.js';
import { balanceDue, difference, isAdjusted, canPay, paymentState, HOLD_TEXT } from '../services/invoiceView.js';
import { downloadReceiptPdf } from '../services/receipt.js';

const rupees = n => `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const when = t => (t ? new Date(t).toLocaleString() : '');

// Invoices on one request: what they match, what is paid, what is due, and the outcome of each payment.
export default function InvoiceDownloads({ enquiryId, rfqId, customer }) {
  const [items, setItems] = useState([]);
  const [pay, setPay] = useState({});
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState('');

  const load = () => {
    myInvoices().then(all => setItems(all.filter(i => i.enquiryId === enquiryId))).catch(() => setItems([]));
    invoicePaymentInfo(enquiryId).then(setPay).catch(() => setPay({}));
  };
  useEffect(load, [enquiryId]);

  const open = async it => {
    setErr('');
    try {
      const url = await invoiceSignedUrl(it.filePath, it.fileName);
      const a = document.createElement('a');
      a.href = url; a.download = it.fileName;
      document.body.appendChild(a); a.click(); a.remove();
    } catch { setErr('Could not download the file.'); }
  };

  const payNow = async it => {
    setErr(''); setMsg(''); setBusy(it.id);
    try {
      const r = await payInvoice(it.id);
      if (r.status === 'paid') { setMsg(`Payment successful. Transaction reference: ${r.paymentId}.${r.emailed ? ' A receipt has been emailed to you.' : ''}`); }
    } catch (e) { setErr(e.message || 'Payment could not be completed. Please try again.'); }
    load();
    setBusy('');
  };

  // Invoices our team has removed (for example one attached to the wrong request) are not shown.
  const shown = items.filter(it => !(pay[it.id] && pay[it.id].voided));
  if (shown.length === 0) return null;
  return (
    <details className="rfq-events" open id="invoices">
      <summary>Invoices and payment ({shown.length})</summary>
      {err && <p className="err" role="alert">{err}</p>}
      {msg && <p className="note" role="status">{msg}</p>}
      <ul className="inv-list">
        {shown.map(it => {
          const p = pay[it.id] || {};
          const st = paymentState(p);
          const diff = difference(p);
          const known = p.amount != null;
          return (
            <li key={it.id} className="inv-card">
              <p><strong>{String(it.invoiceNumber).toUpperCase().startsWith('PRO') ? 'Proforma invoice' : 'Invoice'} {it.invoiceNumber}</strong> <small>for {rfqId || 'this request'}{p.quoteVersion ? `, accepted quotation v${p.quoteVersion}` : ''}</small>{' '}
                <button type="button" className="btn ghost" onClick={() => open(it)}>Download invoice</button></p>
              <small>Uploaded {new Date(it.createdAt).toLocaleString()} | {it.fileName}</small>

              {known && (
                <table className="size-table inv-table" aria-label={`Invoice ${it.invoiceNumber} amounts`}>
                  <tbody>
                    {p.quoteTotal != null && <tr><th scope="row">Accepted quotation{p.quoteVersion ? ` v${p.quoteVersion}` : ''} (incl. GST)</th><td>{rupees(p.quoteTotal)}</td></tr>}
                    {isAdjusted(p) && <tr><th scope="row">Approved adjustment</th><td>{diff > 0 ? '+' : '-'}{rupees(Math.abs(diff))}</td></tr>}
                    <tr><th scope="row">Invoice total</th><td><strong>{rupees(p.amount)}</strong></td></tr>
                    <tr><th scope="row">Amount paid</th><td>{rupees(p.paidAmount)}</td></tr>
                    <tr><th scope="row">Balance due</th><td><strong>{rupees(balanceDue(p))}</strong></td></tr>
                  </tbody>
                </table>
              )}
              {isAdjusted(p) && p.adjustmentReason && <p className="inv-adjust"><strong>Why the invoice differs from the quotation:</strong> {p.adjustmentReason}</p>}

              {p.hold && <p className="inv-hold" role="status">{HOLD_TEXT[p.hold] || 'Payment is on hold for now.'}</p>}

              {st.kind === 'paid' && (
                <div className="pay-state paid" role="status">
                  <p><strong>Paid</strong> on {when(st.at)}</p>
                  {p.paymentId && <p>Transaction reference: <strong>{p.paymentId}</strong>{!p.live && ' (test mode)'}</p>}
                  <button type="button" className="btn ghost" onClick={() => downloadReceiptPdf({ rfqId, invoiceNumber: it.invoiceNumber, amount: p.paidAmount || p.amount, paymentId: p.paymentId, paidAt: st.at, method: p.method, live: p.live, customer })}>Download receipt</button>
                </div>
              )}
              {st.kind === 'pending' && (
                <div className="pay-state pending" role="status">
                  <p><strong>Payment pending</strong>: we have not received confirmation yet. Last update {when(st.at)}.</p>
                  <button type="button" className="btn ghost" onClick={load}>Refresh status</button>
                </div>
              )}
              {st.kind === 'failed' && (
                <div className="pay-state failed" role="status">
                  <p><strong>Payment failed</strong>{st.reason ? `: ${st.reason}` : ''}. Last update {when(st.at)}. No money is taken for a failed payment.</p>
                </div>
              )}
              {canPay(p) && (
                <p>
                  <button type="button" className="btn gold" disabled={busy === it.id} onClick={() => payNow(it)}>
                    {busy === it.id ? 'Opening payment...' : st.kind === 'failed' ? `Try again: pay ${rupees(balanceDue(p))}` : `Pay ${rupees(balanceDue(p))} now`}
                  </button>
                  <br /><small>Secure payment by Razorpay: UPI, cards, net banking and wallets.</small>
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </details>
  );
}
