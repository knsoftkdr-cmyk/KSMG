import { useEffect, useState } from 'react';
import { listInvoicesFor, uploadInvoice, invoiceSignedUrl, listPosFor } from '../services/enquiries.js';
import { makeInvoiceTemplatePdf } from '../services/quotePdf.js';
import { notifyCustomer } from '../services/notify.js';
import { invoicePaymentInfo, setInvoiceAmount } from '../services/payments.js';

const MAX_BYTES = 5 * 1024 * 1024;
const rupees = n => `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
// Quote total including GST, used as the default amount to collect.
const quoteTotal = q => (q ? Math.round(q.unitPrice * q.quantity * (1 + q.gst / 100) * 100) / 100 : '');
const badAmount = v => !(Number(v) >= 1 && Number(v) <= 50000000);

// Lets sales set or correct the amount of an unpaid invoice.
function AmountEditor({ invoiceId, current, onSaved, onError }) {
  const [open, setOpen] = useState(false);
  const [v, setV] = useState(current ?? '');
  const [busy, setBusy] = useState(false);
  if (!open) {
    return <button type="button" className="btn ghost" onClick={() => { setV(current ?? ''); setOpen(true); }}>
      {current == null ? 'Set amount to collect' : 'Change amount'}
    </button>;
  }
  const save = async () => {
    if (badAmount(v)) return onError('Amount must be between ₹1 and ₹5,00,00,000.');
    setBusy(true);
    try { await setInvoiceAmount(invoiceId, Number(v)); setOpen(false); onError(''); onSaved(); }
    catch (e) { onError(e.message); }
    setBusy(false);
  };
  return (
    <span>
      <input type="number" min="1" step="0.01" value={v} aria-label="Amount in rupees" style={{ width: '10rem' }}
        onChange={e => setV(e.target.value)} />{' '}
      <button type="button" className="btn gold" disabled={busy} onClick={save}>Save</button>{' '}
      <button type="button" className="btn ghost" onClick={() => setOpen(false)}>Cancel</button>
    </span>
  );
}

export default function InvoiceUpload({ enquiryId, customerId, enquiry, quote, dispatch, onMail }) {
  const [items, setItems] = useState(null);
  const [no, setNo] = useState('');
  const [amount, setAmount] = useState(() => quoteTotal(quote));
  const [pay, setPay] = useState({});
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => {
    invoicePaymentInfo(enquiryId).then(setPay).catch(() => setPay({}));
    return listInvoicesFor(enquiryId).then(setItems).catch(() => setItems([]));
  };
  useEffect(() => { load(); }, [enquiryId]);

  const open = async it => {
    setErr('');
    const w = window.open('', '_blank');
    try {
      const url = await invoiceSignedUrl(it.filePath);
      if (w) { w.opener = null; w.location.href = url; }
    } catch {
      if (w) w.close();
      setErr('Could not open the file.');
    }
  };

  const template = async () => {
    setErr('');
    let po = null;
    try { po = (await listPosFor(enquiryId))[0] || null; } catch { /* PO line stays blank */ }
    makeInvoiceTemplatePdf(enquiry, quote, po, dispatch);
  };

  const submit = async () => {
    if (!customerId) return setErr('This request has no customer account.');
    if (!no.trim()) return setErr('Please enter the invoice number.');
    if (badAmount(amount)) return setErr('Please enter the invoice amount (₹1 or more, including GST).');
    if (!file) return setErr('Please choose a PDF file.');
    if (!/\.pdf$/i.test(file.name)) return setErr('Only PDF files are allowed.');
    if (file.size === 0) return setErr('This file is empty.');
    if (file.size > MAX_BYTES) return setErr('The file is too big. Keep it under 5 MB.');
    setErr('');
    setBusy(true);
    try {
      await uploadInvoice(enquiryId, customerId, file, no.trim());
      const created = (await listInvoicesFor(enquiryId)).find(i => i.invoiceNumber === no.trim());
      try {
        if (created) await setInvoiceAmount(created.id, Number(amount));
      } catch (e) {
        setErr(`Invoice uploaded, but the amount was not saved: ${e.message}. Use "Set amount to collect" below.`);
      }
      setFile(null); setNo(''); setFileKey(k => k + 1);
      await load();
      const mailed = await notifyCustomer('invoice_uploaded', { enquiryId });
      if (onMail) onMail(mailed);
    } catch (e) {
      setErr(e?.message || 'Could not upload. Please try again.');
    }
    setBusy(false);
  };

  return (
    <div className="po-box">
      <h3>Invoices {items ? `(${items.length})` : ''}</h3>
      {enquiry && quote && (
        <p className="note">
          Need an invoice format? Download the template. It already has the customer, PO, items, price and GST from
          quote v{quote.version}. Fill in the invoice number, GSTINs and HSN code, tick one tax option, sign it, then upload the PDF here.
          <br />
          <button type="button" className="btn ghost" onClick={template}>Download invoice template</button>
        </p>
      )}
      {items && items.length > 0 && (
        <ul>
          {items.map(it => {
            const p = pay[it.id] || {};
            return (
              <li key={it.id}>
                <strong>{it.invoiceNumber}</strong> | {it.fileName}
                {p.amount != null && <> | <strong>{rupees(p.amount)}</strong></>}
                <br />
                <small>Uploaded {new Date(it.createdAt).toLocaleString()}</small>{' '}
                <button type="button" className="btn ghost" onClick={() => open(it)}>Open file</button>
                <br />
                {p.paidAt
                  ? <span className="quote-reply"><strong>Paid online</strong> on {new Date(p.paidAt).toLocaleString()}
                      {p.paymentId && <> | Razorpay ID: {p.paymentId}</>}{!p.live && <> (test mode)</>}</span>
                  : <>
                      <small>{p.amount != null ? 'Not paid yet. The customer sees a "Pay now" button.' : 'No amount set: the customer cannot pay online.'}</small>{' '}
                      <AmountEditor invoiceId={it.id} current={p.amount} onSaved={load} onError={setErr} />
                    </>}
              </li>
            );
          })}
        </ul>
      )}
      {items && items.length < 10 && (
        <>
          <label>Invoice number
            <input value={no} maxLength={50} onChange={e => setNo(e.target.value)} />
          </label>
          <label>Invoice amount to collect (₹, including GST)
            <input type="number" min="1" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} />
          </label>
          <label>Invoice PDF
            <input key={fileKey} type="file" accept=".pdf,application/pdf"
              onChange={e => setFile(e.target.files[0] || null)} />
          </label>
          {err && <p className="err" role="alert">{err}</p>}
          <button type="button" className="btn gold" disabled={busy} onClick={submit}>
            {busy ? 'Uploading...' : 'Upload invoice'}
          </button>
        </>
      )}
    </div>
  );
}