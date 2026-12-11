import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getAll } from '../services/db.js';
import { INDUSTRIES, industryName } from '../data/industries.js';
import { GARMENT_TYPES, matchesType } from '../data/garmentTypes.js';
import Photo from '../components/Photo.jsx';
import ProductShowcase from '../components/ProductShowcase.jsx';
import CompareBar, { CompareToggle } from '../components/CompareBar.jsx';
import usePageMeta from '../hooks/usePageMeta.js';

// Products are organised by garment type. Industries (who wears it) has its own page.
export default function Products() {
  usePageMeta('Uniforms by garment type', 'Browse uniforms by garment type: shirts, trousers, skirts, blazers, coats, aprons and more. Compare products and request a bulk quotation.');
  const [items, setItems] = useState(null);
  const [params, setParams] = useSearchParams();
  const industry = params.get('industry') || '';
  const type = params.get('type') || '';
  const [q, setQ] = useState('');
  useEffect(() => { getAll('products').then(setItems); }, []);
  const setParam = (k, v) => { const n = new URLSearchParams(params); if (v) n.set(k, v); else n.delete(k); setParams(n); };
  const list = (items || []).filter(p => (!industry || p.industry === industry) && matchesType(p, type) &&
    (p.name + p.sku + p.fabric + (p.category || '')).toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.createdAt - a.createdAt);
  const filtering = !!(industry || type || q.trim());
  return (
    <>
      <section className="wrap" style={{ paddingBottom: 0 }}>
        <h1>{industry ? industryName(industry) : 'Products'}</h1>
        <p className="note">Browse by garment type. To choose by role, department or programme instead, see <Link to="/industries">Industries</Link>.</p>
      </section>

      <section className="wrap">
        <div className="chips-pick" role="group" aria-label="Garment type">
          <button type="button" className={!type ? 'on' : ''} onClick={() => setParam('type', '')}>All garments</button>
          {GARMENT_TYPES.map(g => (
            <button type="button" key={g.key} className={type === g.key ? 'on' : ''} onClick={() => setParam('type', g.key)}>{g.label}</button>
          ))}
        </div>
        <div className="row">
          <input placeholder="Search name, SKU, category or fabric" value={q} onChange={e => setQ(e.target.value)} />
          <select value={industry} aria-label="Industry" onChange={e => setParam('industry', e.target.value)}>
            <option value="">All industries</option>
            {INDUSTRIES.map(i => <option key={i.slug} value={i.slug}>{i.name}</option>)}
          </select>
        </div>

        {filtering && items && (
          list.length === 0
            ? <p>No products match yet. <Link to="/quote">Tell us what you need</Link> and we will quote it to order.</p>
            : (
              <div className="grid">
                {list.map(p => (
                  <div key={p.id} className="card prod">
                    <Link to={`/products/${p.id}`} className="prod-link"><Photo blob={p.photos[0]} alt={p.name} /><h3>{p.name}{p.sample && <span className="tag">Sample</span>}</h3></Link>
                    {p.sku && <p className="sku">SKU {p.sku}</p>}
                    <CompareToggle id={p.id} />
                  </div>
                ))}
              </div>
            )
        )}

        {!filtering && <ProductShowcase />}
      </section>
      <CompareBar />
    </>
  );
}
