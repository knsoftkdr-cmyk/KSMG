import { useEffect, useState } from 'react';
import { myInvoices, invoiceSignedUrl } from '../services/enquiries.js';
import { invoicePaymentInfo, payInvoice } from '../services/payments.js';

const rupees = n => `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function InvoiceDownloads({ enquiryId }) {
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
      a.href = url;
      a.download = it.fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      setErr('Could not download the file.');
    }
  };

  const payNow = async it => {
    setErr(''); setMsg('');
    setBusy(it.id);
    try {
      const r = await payInvoice(it.id);
      if (r.status === 'paid') {
        setMsg(`Payment successful. Payment ID: ${r.paymentId}.${r.emailed ? ' A receipt has been emailed to you.' : ''}`);
        load();
      }
    } catch (e) {
      setErr(e.message || 'Payment could not be completed. Please try again.');
      load();
    }
    setBusy('');
  };

  if (items.length === 0) return null;
  return (
    <details className="rfq-events" open>
      <summary>Invoices ({items.length})</summary>
      {err && <p className="err" role="alert">{err}</p>}
      {msg && <p className="note" role="status">{msg}</p>}
      <ul>
        {items.map(it => {
          const p = pay[it.id] || {};
          return (
            <li key={it.id}>
              <strong>Invoice {it.invoiceNumber}</strong> | {it.fileName}
              {p.amount != null && <> | <strong>{rupees(p.amount)}</strong></>}
              <br />
              <small>Uploaded {new Date(it.createdAt).toLocaleString()}</small>{' '}
              <button type="button" className="btn ghost" onClick={() => open(it)}>Download</button>
              {p.paidAt && (
                <p className="quote-reply">
                  <strong>Paid</strong> on {new Date(p.paidAt).toLocaleString()}
                  {p.paymentId && <> | Payment ID: {p.paymentId}</>}
                  {!p.live && <> (test mode)</>}
                </p>
              )}
              {!p.paidAt && p.amount != null && (
                <p>
                  <button type="button" className="btn gold" disabled={busy === it.id} onClick={() => payNow(it)}>
                    {busy === it.id ? 'Opening payment...' : `Pay ${rupees(p.amount)} now`}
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
