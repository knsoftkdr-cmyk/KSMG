import { useEffect, useState } from 'react';
import { listDelivery, setConfirmedDelivery } from '../services/enquiries.js';

// Sales: the customer's requested delivery date and the date we confirm, kept separate.
export default function DeliveryDates({ enquiry }) {
  const [cur, setCur] = useState(null);
  const [date, setDate] = useState('');
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const load = () => listDelivery().then(m => { const d = m[enquiry.id] || null; setCur(d); setDate(d ? d.date : ''); setNote(d ? d.note : ''); }).catch(() => setCur(null));
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [enquiry.id]);
  const save = async clear => {
    setBusy(true); setErr(''); setMsg('');
    try { await setConfirmedDelivery(enquiry.id, clear ? '' : date, clear ? '' : note.trim()); setMsg(clear ? 'Confirmed date removed.' : 'Confirmed delivery date saved. The customer can see it.'); await load(); }
    catch (e) { setErr(e.message); }
    setBusy(false);
  };
  return (
    <details className="rfq-events">
      <summary>Delivery dates{cur ? `: confirmed ${cur.date}` : enquiry.neededBy ? `: requested ${enquiry.neededBy}` : ''}</summary>
      <p><strong>Requested by customer:</strong> {enquiry.neededBy || 'Not given'}</p>
      <label>Confirmed delivery date<input type="date" value={date} onChange={e => setDate(e.target.value)} /></label>
      <label>Note (optional)<input maxLength={300} value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. after sample approval" /></label>
      {err && <p className="err" role="alert">{err}</p>}
      {msg && <p role="status">{msg}</p>}
      <button type="button" className="btn gold" disabled={busy || !date} onClick={() => save(false)}>Save confirmed date</button>{' '}
      {cur && <button type="button" className="btn ghost" disabled={busy} onClick={() => save(true)}>Remove</button>}
    </details>
  );
}
