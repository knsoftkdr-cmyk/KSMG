import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import usePageMeta from '../hooks/usePageMeta.js';
import { loadCatalogue, lookSrc, swatchSrc, lookTitle, fabricTitle, collectionName } from '../services/catalogue.js';
import { ROLES, USES, priceByTier, tierForBudget, recommend } from '../services/guide.js';
import { toggleShortlist, getShortlist } from '../services/shortlist.js';

// Guided selection: role, usage and budget in, real catalogue items out.
export default function Guide() {
  usePageMeta('Find the right uniform', 'Tell us who the uniform is for, how it is used and your budget. We suggest items from the KSMG catalogue.');
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [role, setRole] = useState('students');
  const [use, setUse] = useState('daily');
  const [budget, setBudget] = useState('');
  const [shown, setShown] = useState(false);
  const [list, setList] = useState(getShortlist);
  useEffect(() => { loadCatalogue().then(setData).catch(() => setErr('The catalogue could not be loaded. Please try again.')); }, []);

  const r = ROLES.find(x => x.id === role);
  const prices = priceByTier(r.garment);
  const b = Number(budget) > 0 ? Number(budget) : 0;
  const { tier, fits } = tierForBudget(prices, b);
  const results = data && shown ? recommend(data, { role, use, tier: tier || prices[1] }) : [];
  const add = id => { toggleShortlist(id); setList(getShortlist()); };

  return (
    <section className="wrap guide">
      <h1>Find the right uniform</h1>
      <p className="note">Answer three questions. We suggest items from our own catalogue that fit. Final fabric, colour and price are confirmed by our team in your quotation.</p>
      <form className="guide-form" onSubmit={e => { e.preventDefault(); setShown(true); }}>
        <label>Who is it for?
          <select value={role} onChange={e => { setRole(e.target.value); setShown(false); }}>{ROLES.map(x => <option key={x.id} value={x.id}>{x.label}</option>)}</select>
        </label>
        <label>How will it be used?
          <select value={use} onChange={e => { setUse(e.target.value); setShown(false); }}>{USES.map(x => <option key={x.id} value={x.id}>{x.label}</option>)}</select>
        </label>
        <label>Budget per piece in rupees (optional)
          <input type="number" min="1" value={budget} placeholder="e.g. 500" onChange={e => { setBudget(e.target.value); setShown(false); }} />
        </label>
        <button className="btn gold">Show suggestions</button>
      </form>
      {err && <p className="err" role="alert">{err}</p>}
      {shown && (
        <div className="guide-prices" aria-live="polite">
          <h2>Indicative price for a {r.garment.toLowerCase()} (100 pieces)</h2>
          <ul>{prices.map(p => <li key={p.id} className={tier && tier.id === p.id ? 'on' : ''}><strong>{p.label}</strong>: about ₹{p.unit} per piece</li>)}</ul>
          {b > 0 && (fits
            ? <p>Within your ₹{b} budget, the best fit is <strong>{tier.label}</strong>.</p>
            : <p>₹{b} is below our lowest indicative price of ₹{prices[0].unit}. Talk to our team: quantity and fabric choice can change this.</p>)}
          <p className="note">Prices come from our indicative rate card and are confirmed in your quotation.</p>
        </div>
      )}
      {shown && data && results.length === 0 && <p>No catalogue items found for this role yet. <Link to="/quote">Tell us what you need</Link> and we will advise.</p>}
      {results.length > 0 && (
        <>
          <h2>Suggested from the catalogue</h2>
          <div className="guide-grid">
            {results.map(({ x, tab, why }) => (
              <article className="card" key={x.id}>
                <img src={tab === 'looks' ? lookSrc(x.id) : swatchSrc(x.id)} alt={tab === 'looks' ? lookTitle(x, data) : fabricTitle(x)} loading="lazy" onContextMenu={e => e.preventDefault()} draggable={false} />
                <h3>{tab === 'looks' ? lookTitle(x, data) : fabricTitle(x)}</h3>
                <p className="note">{collectionName(data, x.c)} · Ref {x.id}</p>
                <p>{why.join(', ')}.</p>
                <div className="row">
                  {tab === 'looks' && <Link className="btn gold" to={`/design-studio?look=${x.id}`}>Customise</Link>}
                  <button type="button" className="btn ghost" onClick={() => add(x.id)}>{list.includes(x.id) ? '✓ In shortlist' : '+ Add to shortlist'}</button>
                </div>
              </article>
            ))}
          </div>
          <p><Link to="/catalogue/shortlist">View your shortlist</Link> · <Link to="/quote?samples=1">Request samples</Link></p>
        </>
      )}
    </section>
  );
}
