import { useEffect, useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import usePageMeta from '../hooks/usePageMeta.js';
import { loadCatalogue, lookSrc, swatchSrc } from '../services/catalogue.js';
import { COMPANY } from '../data/company.js';
import { getShortlist, setShortlist, toggleShortlist, shortlistRows, shortlistCsv, shortlistText, shortlistUrl, idsFromParam } from '../services/shortlist.js';

const PHONE = '+91 98-9628 9628';
const EMAIL = 'info@ksmgtextiles.com';

// Branded shortlist. Opens from your own picks, or from a link someone shared (?ids=...).
export default function CatalogueShortlist() {
  usePageMeta('Catalogue shortlist', 'Your KSMG Global catalogue shortlist with garment details, fabric codes and sample requests.');
  const [params] = useSearchParams();
  const nav = useNavigate();
  const shared = params.get('ids');
  const [mine, setMine] = useState(getShortlist);
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  useEffect(() => { loadCatalogue().then(setData).catch(() => setErr('The catalogue could not be loaded. Please try again.')); }, []);
  useEffect(() => { const on = () => setMine(getShortlist()); window.addEventListener('ksmg-shortlist', on); return () => window.removeEventListener('ksmg-shortlist', on); }, []);
  const ids = shared ? idsFromParam(shared) : mine;
  const rows = data ? shortlistRows(data, ids) : [];

  const copy = async () => {
    const url = shortlistUrl(ids);
    try { await navigator.clipboard.writeText(url); setMsg('Link copied. Anyone with it can see this shortlist.'); } catch { window.prompt('Copy this link:', url); }
  };
  const csv = () => {
    const blob = new Blob(['\ufeff' + shortlistCsv(rows)], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'ksmg-shortlist.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const requestSamples = () => nav('/quote?samples=1', { state: { message: shortlistText(rows) } });
  const saveShared = () => { setShortlist(ids); nav('/catalogue/shortlist'); };

  return (
    <section className="wrap sl-page">
      <div className="sl-brand">
        <img src="/images/ksmg-logo.png" alt="KSMG Global Private Limited" />
        <div><strong>{COMPANY.brand} | {COMPANY.legalName}</strong><span>{PHONE} · {EMAIL} · www.ksmgtextiles.com</span></div>
      </div>
      <h1>Catalogue shortlist</h1>
      <p className="note sl-noprint"><Link to="/catalogue">‹ Back to the catalogue</Link></p>
      {err && <p className="err">{err}</p>}
      {!data && !err && <p>Loading...</p>}
      {data && rows.length === 0 && <p>Your shortlist is empty. Open a <Link to="/catalogue">catalogue sector</Link> and use "Add to shortlist" on the designs and fabrics you like.</p>}

      {rows.length > 0 && (
        <>
          <div className="row sl-noprint">
            <button type="button" className="btn gold" onClick={requestSamples}>Request samples for these</button>
            <button type="button" className="btn ghost" onClick={() => window.print()}>Print / save as PDF</button>
            <button type="button" className="btn ghost" onClick={csv}>Download CSV</button>
            <button type="button" className="btn ghost" onClick={copy}>Copy share link</button>
            {shared && <button type="button" className="btn ghost" onClick={saveShared}>Save as my shortlist</button>}
          </div>
          {msg && <p className="note sl-noprint" role="status">{msg}</p>}
          <p className="sl-count">{rows.length} item{rows.length > 1 ? 's' : ''}</p>
          <div className="sl-list">
            {rows.map(r => (
              <article className="sl-item" key={r.id}>
                <img src={r.kind === 'Fabric' ? swatchSrc(r.id) : lookSrc(r.id)} alt={r.title} loading="lazy" onContextMenu={e => e.preventDefault()} draggable={false} />
                <div>
                  <span className="cs-eyebrow">{r.kind} · {r.collection} · Ref {r.id}</span>
                  <h3>{r.title}{r.placeholder && <span className="tag ph-tag">Details to be confirmed</span>}</h3>
                  {r.garments && <p>Garments: {r.garments}</p>}
                  {r.fabrics.length > 0 && (
                    <table className="cs-table">
                      <thead><tr><th>Used for</th><th>Fabric</th><th>Code / shades</th><th>Specification</th></tr></thead>
                      <tbody>{r.fabrics.map((f, i) => <tr key={i}><td>{f.role || '-'}</td><td><strong>{f.name}</strong></td><td>{f.code || '-'}</td><td>{f.spec || '-'}</td></tr>)}</tbody>
                    </table>
                  )}
                  {!shared && <button type="button" className="btn ghost sl-noprint" onClick={() => toggleShortlist(r.id)}>Remove</button>}
                </div>
              </article>
            ))}
          </div>
          <p className="note">Colours and fabric availability are confirmed by our sales team before production. Reference numbers are catalogue references, not stock codes.</p>
        </>
      )}
    </section>
  );
}
