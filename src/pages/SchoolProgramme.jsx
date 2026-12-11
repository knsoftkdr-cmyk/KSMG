import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import usePageMeta from '../hooks/usePageMeta.js';
import { COMPANY } from '../data/company.js';
import { encodeProposal, decodeProposal, classTotals, proposalText, PROGRAMME_OPTIONS, PROGRAMME_YEAR } from '../services/programme.js';

const EMAIL = 'info@ksmgtextiles.com';
const mail = (subject, body) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
const blank = () => ({ name: '', boys: '', girls: '' });
const num = v => Math.max(0, Math.floor(Number(v)) || 0);

function Swatches({ t }) {
  const x = t.set; const p = x.panels || {};
  return <span className="sp-sw" aria-hidden="true"><i style={{ background: x.shirtColour }} /><i style={{ background: x.pantColour }} />{(p.collar || p.cuffs) && <i style={{ background: p.collar || p.cuffs }} />}</span>;
}

// Read-only proposal for management, opened from a shared link.
function ProposalView({ prop }) {
  const t = classTotals(prop.classes);
  const text = proposalText(prop);
  return (
    <section className="wrap sp">
      <h1>School Uniform Programme {PROGRAMME_YEAR}</h1>
      <p className="note">Proposal{prop.school ? ` for ${prop.school}` : ''}, prepared with {COMPANY.legalName}. Please review and tell us your decision.</p>
      <h2>Uniforms</h2>
      {prop.options.length === 0 ? <p>No uniforms chosen yet.</p> : (
        <ul className="sp-opts">{prop.options.map(id => { const o = PROGRAMME_OPTIONS.find(x => x.id === id); return <li key={id}><Swatches t={o} /><span><strong>{o.group}: {o.name}</strong><br /><small>{o.note}</small></span></li>; })}</ul>
      )}
      <h2>Class-wise quantities</h2>
      <div className="cmp-scroll"><table className="size-table"><thead><tr><th>Class</th><th>Boys</th><th>Girls</th><th>Total</th></tr></thead>
        <tbody>{prop.classes.map((r, i) => <tr key={i}><td>{r.name || '-'}</td><td>{r.boys}</td><td>{r.girls}</td><td>{r.boys + r.girls}</td></tr>)}
          <tr><th>Total</th><th>{t.boys}</th><th>{t.girls}</th><th>{t.boys + t.girls}</th></tr></tbody></table></div>
      <p className="note">Quantities are planning numbers. Sizes, fabric, colours and the school crest are confirmed with you before production.</p>
      <div className="row">
        <a className="btn gold" href={mail(`Approved: School Uniform Programme ${PROGRAMME_YEAR}`, `We approve this proposal.\n\n${text}`)}>Approve this proposal</a>
        <a className="btn ghost" href={mail(`Changes requested: School Uniform Programme ${PROGRAMME_YEAR}`, `We would like these changes:\n\n\n---\n${text}`)}>Ask for changes</a>
        <Link className="btn ghost" to="/school-programme">Plan your own programme</Link>
      </div>
    </section>
  );
}

export default function SchoolProgramme() {
  usePageMeta(`School Uniform Programme ${PROGRAMME_YEAR}`, 'Shortlist junior, senior and sports uniforms, add your crest, enter class-wise quantities, request samples and share one proposal with your management.');
  const [params] = useSearchParams();
  const nav = useNavigate();
  const shared = useMemo(() => (params.get('p') ? decodeProposal(params.get('p')) : null), [params]);
  const [school, setSchool] = useState('');
  const [options, setOptions] = useState(['junior', 'senior']);
  const [classes, setClasses] = useState([{ name: 'Class 1', boys: '', girls: '' }, { name: 'Class 2', boys: '', girls: '' }, { name: 'Class 3', boys: '', girls: '' }]);
  const [msg, setMsg] = useState('');
  if (params.get('p')) {
    return shared ? <ProposalView prop={shared} /> : <section className="wrap"><h1>Proposal link not valid</h1><p>This link is incomplete or damaged. Ask the sender to share it again, or <Link to="/school-programme">plan your own programme</Link>.</p></section>;
  }
  const prop = { school: school.trim(), options, classes: classes.map(r => ({ name: r.name.trim(), boys: num(r.boys), girls: num(r.girls) })) };
  const t = classTotals(prop.classes);
  const setRow = (i, k, v) => setClasses(classes.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const toggle = id => setOptions(o => (o.includes(id) ? o.filter(x => x !== id) : [...o, id]));
  const link = () => `${window.location.origin}/school-programme?p=${encodeProposal(prop)}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(link()); setMsg('Link copied. Send it to your management. They can review it without logging in.'); } catch { window.prompt('Copy this link:', link()); }
  };
  return (
    <section className="wrap sp">
      <h1>School Uniform Programme {PROGRAMME_YEAR}</h1>
      <p className="note">Plan the whole year in one place: choose uniforms, add your crest, enter class-wise quantities, request samples and share one proposal with your management.</p>
      <div className="sp-video">
        <video src="/video/ksmg-company.mp4" poster="/video/ksmg-company-poster.jpg" controls preload="metadata" playsInline aria-label="Promotional video: how KSMG makes school uniforms" />
        <p className="note">See where your uniforms are made, then follow the five steps below.</p>
      </div>

      <h2>1. Shortlist uniforms</h2>
      <p className="note">Tick the uniforms you want to consider, and open any of them to see it in 3D.</p>
      <ul className="sp-opts">
        {PROGRAMME_OPTIONS.map(o => (
          <li key={o.id}>
            <label><input type="checkbox" checked={options.includes(o.id)} onChange={() => toggle(o.id)} /> <Swatches t={o} /> <span><strong>{o.group}: {o.name}</strong><br /><small>{o.note}</small></span></label>
            <Link className="btn ghost" to={`/design-studio?template=${o.id}`}>Open in Design Studio</Link>
          </li>
        ))}
      </ul>

      <h2>2. Add your crest</h2>
      <p>Upload your crest as the logo in Design Studio, drag it into place and create an artwork proof for approval. <Link className="btn ghost" to="/design-studio?template=junior&step=logo">Add crest</Link></p>

      <h2>3. Class-wise quantities</h2>
      <label className="sp-school">School name (optional)<input maxLength={80} value={school} onChange={e => setSchool(e.target.value)} /></label>
      <div className="cmp-scroll"><table className="size-table sp-table"><thead><tr><th>Class</th><th>Boys</th><th>Girls</th><th /></tr></thead>
        <tbody>{classes.map((r, i) => (
          <tr key={i}>
            <td><input aria-label="Class" maxLength={30} value={r.name} onChange={e => setRow(i, 'name', e.target.value)} /></td>
            <td><input aria-label="Boys" type="number" min="0" value={r.boys} onChange={e => setRow(i, 'boys', e.target.value)} /></td>
            <td><input aria-label="Girls" type="number" min="0" value={r.girls} onChange={e => setRow(i, 'girls', e.target.value)} /></td>
            <td><button type="button" className="btn ghost" onClick={() => setClasses(classes.filter((_, j) => j !== i))}>Remove</button></td>
          </tr>))}
          <tr><th>Total</th><th>{t.boys}</th><th>{t.girls}</th><th>{t.boys + t.girls}</th></tr></tbody></table></div>
      {classes.length < 30 && <button type="button" className="btn ghost" onClick={() => setClasses([...classes, blank()])}>Add a class</button>}
      <p className="note">Have a full list by size? In Design Studio, step 4 imports Excel or CSV files. <Link to="/design-studio?template=junior&step=sizes">Open sizes</Link></p>

      <h2>4. Request samples</h2>
      <p>Send your shortlist and quantities to us. We send physical samples for you to approve before anything is made.</p>
      <button type="button" className="btn gold" onClick={() => nav('/quote?industry=schools&samples=1', { state: { message: `Sample request.\n\n${proposalText(prop)}\n` } })}>Request samples and a quotation</button>

      <h2>5. Share one proposal with management</h2>
      <p>Copy one link with your uniform shortlist and quantities. Your management can open it, then approve it or ask for changes.</p>
      <button type="button" className="btn gold" onClick={copy}>Copy proposal link</button>
      {msg && <p className="note" role="status">{msg}</p>}
    </section>
  );
}
