import { useEffect, useState } from 'react';
import usePageMeta from '../hooks/usePageMeta.js';
import { FABRIC_SPECS, FABRIC_FIELDS } from '../data/fabrics.js';
import { getSetting, saveSetting } from '../services/settings.js';

const FIELDS = [...FABRIC_FIELDS, ['good', 'Good for'], ['supplier', 'Supplier'], ['availability', 'Availability'], ['stock', 'Stock (metres)']];
const NAMES = Object.keys(FABRIC_SPECS);

const typical = n => {
  const o = {};
  FIELDS.forEach(([k]) => { o[k] = FABRIC_SPECS[n][k] || ''; });
  return o;
};

export default function FabricsAdmin() {
  usePageMeta('Fabric details');
  const [own, setOwn] = useState({});
  const [vals, setVals] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getSetting('fabrics').then(d => {
      const o = d && typeof d === 'object' ? d : {};
      const v = {};
      NAMES.forEach(n => { v[n] = { ...typical(n), ...(o[n] || {}) }; });
      setOwn(o);
      setVals(v);
    }).catch(() => {
      const v = {};
      NAMES.forEach(n => { v[n] = typical(n); });
      setVals(v);
      setMsg('Could not load saved values. Showing typical values.');
    });
  }, []);

  if (!vals) return <section className="wrap">Loading...</section>;

  const setField = (n, k, text) => setVals(v => ({ ...v, [n]: { ...v[n], [k]: text } }));
  const reset = n => setVals(v => ({ ...v, [n]: typical(n) }));

  const save = async () => {
    const out = { ...own };
    NAMES.forEach(n => {
      const base = typical(n);
      const diff = {};
      FIELDS.forEach(([k]) => {
        const t = (vals[n][k] || '').trim();
        if (t && t !== base[k]) diff[k] = t;
      });
      if (Object.keys(diff).length) out[n] = diff; else delete out[n];
    });
    setBusy(true);
    try { await saveSetting('fabrics', out); setOwn(out); setMsg('Fabric details saved.'); }
    catch (e) { console.error(e); setMsg('Could not save: ' + (e?.message || 'unknown error')); }
    setBusy(false);
  };

  return (
    <section className="wrap narrow">
      <h1>Fabric details</h1>
      <p className="note">Type the real values from the supplier. A fabric you change shows as "KSMG specification" in the Design Studio. A fabric you do not change keeps the typical values.</p>
      {NAMES.map(n => (
        <div className="card" key={n}>
          <h2>{n}</h2>
          {FIELDS.map(([k, label]) => (
            <label key={k}>{label}
              <input type="text" maxLength={200} value={vals[n][k]} onChange={e => setField(n, k, e.target.value)} />
            </label>
          ))}
          <button type="button" className="btn ghost" onClick={() => reset(n)}>Back to typical values</button>
        </div>
      ))}
      <button type="button" className="btn gold" disabled={busy} onClick={save}>{busy ? 'Saving...' : 'Save fabric details'}</button>
      {msg && <p role="status">{msg}</p>}
    </section>
  );
}