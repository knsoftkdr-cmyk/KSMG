import { useEffect, useState } from 'react';
import { listMessagesFor, askForDetails } from '../services/enquiries.js';
import { notifyCustomer } from '../services/notify.js';

// Sales: ask the customer for more details, and see their replies.
export default function DetailsAsk({ enquiryId }) {
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const load = () => listMessagesFor(enquiryId).then(setMsgs).catch(() => setMsgs([]));
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [enquiryId]);
  const last = msgs[msgs.length - 1];
  const send = async () => {
    if (!text.trim()) return setErr('Please write your question.');
    setBusy(true); setErr(''); setNote('');
    try {
      await askForDetails(enquiryId, text.trim());
      setText('');
      const r = await notifyCustomer('details_needed', { enquiryId });
      setNote(`Question sent. ${r.message}`);
      await load();
    } catch (e) { setErr(e?.message || 'Could not send the question.'); }
    setBusy(false);
  };
  return (
    <details className="rfq-events" open={last && last.sender === 'customer'}>
      <summary>Ask the customer for details ({msgs.length}){last && last.sender === 'customer' ? ' - customer replied' : last ? ' - waiting for reply' : ''}</summary>
      {msgs.map(m => <p key={m.id}><strong>{m.sender === 'sales' ? 'Our question' : 'Customer reply'}</strong> <small>{new Date(m.createdAt).toLocaleString()}</small><br />{m.body}</p>)}
      <textarea rows="3" maxLength={2000} value={text} onChange={e => setText(e.target.value)} placeholder="e.g. Please confirm the sizes and the logo file for the shirts." />
      {err && <p className="err" role="alert">{err}</p>}
      {note && <p role="status">{note}</p>}
      <button type="button" className="btn ghost" disabled={busy} onClick={send}>{busy ? 'Sending...' : 'Send question to customer'}</button>
    </details>
  );
}
