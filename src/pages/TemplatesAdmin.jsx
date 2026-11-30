import { useEffect, useState } from 'react';
import usePageMeta from '../hooks/usePageMeta.js';
import { GARMENTS } from '../data/designEngine.js';
import { getSetting, saveSetting } from '../services/settings.js';

// Pair is the studio's starting garment, so it always stays visible.
const ALWAYS_ON = ['Pair'];

export default function TemplatesAdmin() {
  usePageMeta('Garment templates');
  const [hidden, setHidden] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getSetting('templates').then(d => {
      const h = d && Array.isArray(d.hidden) ? d.hidden.filter(x => GARMENTS.includes(x)) : [];
      setHidden(h);
    }).catch(() => {
      setHidden([]);
      setMsg('Could not load saved settings. Showing all garments.');
    });
  }, []);

  if (!hidden) return <section className="wrap">Loading...</section>;

  const toggle = g => setHidden(h => (h.includes(g) ? h.filter(x => x !== g) : [...h, g]));

  const save = async () => {
    setBusy(true);
    try { await saveSetting('templates', { hidden }); setMsg('Templates saved.'); }
    catch (e) { console.error(e); setMsg('Could not save: ' + (e?.message || 'unknown error')); }
    setBusy(false);
  };

  return (
    <section className="wrap narrow">
      <h1>Garment templates</h1>
      <p className="note">Choose which garments customers can pick in the Design Studio. A hidden garment is removed from the list. Saved designs that already use it still open.</p>
      <div className="card">
        {GARMENTS.map(g => (
          <label key={g} style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 10, padding: '6px 0' }}>
            <input type="checkbox" checked={!hidden.includes(g)} disabled={ALWAYS_ON.includes(g)} onChange={() => toggle(g)} />
            {' '}{g}{ALWAYS_ON.includes(g) ? ' (always shown)' : ''}
          </label>
        ))}
      </div>
      <button type="button" className="btn gold" disabled={busy} onClick={save}>{busy ? 'Saving...' : 'Save templates'}</button>
      {msg && <p role="status">{msg}</p>}
    </section>
  );
}