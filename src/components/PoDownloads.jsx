import { useEffect, useState } from 'react';
import { listPosFor, poSignedUrl, reviewPo } from '../services/enquiries.js';
import { notifyCustomer } from '../services/notify.js';

const REVIEW = { received: 'Received, not reviewed', accepted: 'Accepted', correction_needed: 'Correction needed' };

// Sales: purchase orders on a request. Mark one accepted, or ask for a correction (the customer is emailed).
export default function PoDownloads({ enquiryId }) {
  const [pos, setPos] = useState([]);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const load = () => listPosFor(enquiryId).then(setPos).catch(() => setPos([]));
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [enquiryId]);

  const open = async p => {
    setErr('');
    const w = window.open('', '_blank');
    try {
      const url = await poSignedUrl(p.filePath);
      if (w) { w.opener = null; w.location.href = url; }
    } catch {
      if (w) w.close();
      setErr('Could not open the file.');
    }
  };
  const accept = async p => {
    setErr(''); setMsg('');
    try { await reviewPo(p.id, 'accepted'); await load(); } catch (e) { setErr(e.message); }
  };
  const correct = async p => {
    const note = window.prompt('What needs to be corrected? The customer will see this and get an email.');
    if (note === null) return;
    setErr(''); setMsg('');
    try {
      await reviewPo(p.id, 'correction_needed', note);
      const r = await notifyCustomer('po_correction', { enquiryId });
      setMsg(`Correction requested. ${r.message}`);
      await load();
    } catch (e) { setErr(e.message); }
  };

  if (pos.length === 0) return null;
  return (
    <details className="rfq-events" open>
      <summary>Purchase orders ({pos.length})</summary>
      {err && <p className="err" role="alert">{err}</p>}
      {msg && <p role="status">{msg}</p>}
      <ul>
        {pos.map(p => (
          <li key={p.id}>
            <strong>{p.fileName}</strong>{p.poNumber && <> | PO {p.poNumber}</>}<br />
            <small>Uploaded {new Date(p.createdAt).toLocaleString()}</small>{' '}
            <button type="button" className="btn ghost" onClick={() => open(p)}>Open file</button><br />
            <span className={`status status-po-${p.reviewStatus}`}>{REVIEW[p.reviewStatus] || p.reviewStatus}</span>
            {p.reviewNote && <small> {p.reviewNote}</small>}{' '}
            <button type="button" className="btn ghost" onClick={() => accept(p)}>Accept PO</button>{' '}
            <button type="button" className="btn ghost" onClick={() => correct(p)}>Ask for correction</button>
          </li>
        ))}
      </ul>
    </details>
  );
}
