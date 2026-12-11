import { useEffect, useState } from 'react';
import { listInvoicesFor, uploadInvoice, invoiceSignedUrl, listPosFor } from '../services/enquiries.js';
import { makeInvoiceTemplatePdf } from '../services/quotePdf.js';
import { notifyCustomer } from '../services/notify.js';
import { invoicePaymentInfo, setInvoiceDetails, voidInvoice } from '../services/payments.js';
import { HOLD_TEXT, difference, isAdjusted } from '../services/invoiceView.js';

const MAX_BYTES = 5 * 1024 * 1024;
const rupees = n => `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
// Quote total including GST, used as the default amount to collect.
const quoteTotal = q => (q ? Math.round(q.unitPrice * q.quantity * (1 + q.gst / 100) * 100) / 100 : '');
const badAmount = v => !(Number(v) >= 1 && Number(v) <= 50000000);

// Lets sales set or correct the amount of an unpaid invoice. A reason is required when it differs from the accepted quotation.
function AmountEditor({ invoiceId, current, reason, quote, onSaved, onError }) {
  const [open, setOpen] = useState(false);
  const [v, setV] = useState(current ?? '');
  const [why, setWhy] = useState(reason || '');
  const [busy, setBusy] = useState(false);
  const qt = quote ? quoteTotal(quote) : null;
  const differs = qt !== null && qt !== '' && v !== '' && Math.abs(Number(v) - qt) > 0.5;
  if (!open) {
    return <button type="button" className="btn ghost" onClick={() => { setV(current ?? qt ?? ''); setWhy(reason || ''); setOpen(true); }}>
      {current == null ? 'Set amount to collect' : 'Change amount or reason'}
    </button>;
  }
  const save = async () => {
    if (badAmount(v)) return onError('Amount must be between ₹1 and ₹5,00,00,000.');
    if (differs && !why.trim()) return onError(`The amount differs from the accepted quotation (${rupees(qt)}). Please explain why; the customer sees it.`);
    setBusy(true);
    try { await setInvoiceDetails(invoiceId, Number(v), quote ? quote.version : null, differs ? why.trim() : ''); setOpen(false); onError(''); onSaved(); }
    catch (e) { onError(e.message); }
    setBusy(false);
  };
  return (
    <span className="amount-edit">
      <input type="number" min="1" step="0.01" value={v} aria-label="Amount in rupees" style={{ width: '10rem' }} onChange={e => setV(e.target.value)} />
      {differs && (
        <textarea rows="2" maxLength={500} value={why} aria-label="Why the amount differs from the quotation" onChange={e => setWhy(e.target.value)}
          placeholder={`Why is this different from the accepted quotation (${rupees(qt)})? e.g. Approved change: 20 extra shirts added on 12 Dec.`} />
      )}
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
  const [reason, setReason] = useState('');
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
    // The file name must not point at a different request (this is how an invoice ends up on the wrong request).
    const other = (file.name.match(/RFQ-\d{4}-\d{4}/gi) || []).find(x => enquiry && enquiry.rfqId && x.toUpperCase() !== String(enquiry.rfqId).toUpperCase());
    if (other) return setErr(`This file name mentions ${other.toUpperCase()}, but this request is ${enquiry.rfqId}. Please check you are on the right request, or rename the file.`);
    if (quote && Math.abs(Number(amount) - quoteTotal(quote)) > 0.5 && !reason.trim()) return setErr(`The amount differs from the accepted quotation (${rupees(quoteTotal(quote))}). Please explain why below; the customer sees it before paying.`);
    if (file.size === 0) return setErr('This file is empty.');
    if (file.size > MAX_BYTES) return setErr('The file is too big. Keep it under 5 MB.');
    setErr('');
    setBusy(true);
    try {
      await uploadInvoice(enquiryId, customerId, file, no.trim());
      const created = (await listInvoicesFor(enquiryId)).find(i => i.invoiceNumber === no.trim());
      try {
        if (created) await setInvoiceDetails(created.id, Number(amount), quote ? quote.version : null, quote && Math.abs(Number(amount) - quoteTotal(quote)) > 0.5 ? reason.trim() : '');
      } catch (e) {
        setErr(`Invoice uploaded, but the amount was not saved: ${e.message}. Use "Set amount to collect" below.`);
      }
      setFile(null); setNo(''); setReason(''); setFileKey(k => k + 1);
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
            if (p.voided) return <li key={it.id}><s>{it.invoiceNumber}</s> <small>(removed from this request)</small></li>;
            return (
              <li key={it.id}>
                <strong>{it.invoiceNumber}</strong> | {it.fileName}{p.quoteVersion ? ` | quote v${p.quoteVersion}` : ''}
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
                      {p.hold && <span className="inv-hold">Payment on hold: {HOLD_TEXT[p.hold]}</span>}
                      {isAdjusted(p) && p.adjustmentReason && <small> Adjustment shown to customer: {p.adjustmentReason} ({difference(p) > 0 ? '+' : '-'}{rupees(Math.abs(difference(p)))})</small>}
                      <AmountEditor invoiceId={it.id} current={p.amount} reason={p.adjustmentReason} quote={quote} onSaved={load} onError={setErr} />{' '}
                      <button type="button" className="btn ghost" onClick={async () => {
                        const why = window.prompt('Remove this invoice from the request (for example it was attached to the wrong request). Reason:');
                        if (why === null) return;
                        try { await voidInvoice(it.id, why); setErr(''); load(); } catch (e) { setErr(e.message); }
                      }}>Remove (wrong request)</button>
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
          {quote && Math.abs(Number(amount) - quoteTotal(quote)) > 0.5 && (
            <label>Why is the amount different from the accepted quotation ({rupees(quoteTotal(quote))})? The customer sees this.
              <textarea rows="2" maxLength={500} value={reason} onChange={e => setReason(e.target.value)} placeholder="e.g. Approved change: 20 extra shirts added." />
            </label>
          )}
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