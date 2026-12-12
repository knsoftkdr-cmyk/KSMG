import { useEffect, useState } from 'react';
import { listQuoteFiles, quoteFileUrl } from '../services/attachments.js';

// Files a buyer attached to a quote request (shown to sales in the enquiry).
export default function QuoteFiles({ rfqId }) {
  const [files, setFiles] = useState([]);
  const [err, setErr] = useState('');
  useEffect(() => { listQuoteFiles(rfqId).then(setFiles).catch(() => setFiles([])); }, [rfqId]);
  const open = async f => {
    setErr('');
    const w = window.open('', '_blank');
    try { const url = await quoteFileUrl(f.filePath); if (w) { w.opener = null; w.location.href = url; } }
    catch { if (w) w.close(); setErr('Could not open the file.'); }
  };
  if (!files.length) return null;
  return (
    <details className="rfq-events" open>
      <summary>Buyer attachments ({files.length})</summary>
      {err && <p className="err" role="alert">{err}</p>}
      <ul>{files.map(f => (
        <li key={f.id}><strong>{f.fileName}</strong><br /><small>Attached {new Date(f.createdAt).toLocaleString()}</small>{' '}
          <button type="button" className="btn ghost" onClick={() => open(f)}>Open file</button></li>
      ))}</ul>
    </details>
  );
}
