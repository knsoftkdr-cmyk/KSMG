import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getAll } from '../services/db.js';
import { industryName } from '../data/industries.js';
import Photo from '../components/Photo.jsx';
import { setCompare, getCompare } from '../services/compare.js';
import usePageMeta from '../hooks/usePageMeta.js';

const ROWS = [
  ['SKU', p => p.sku], ['Industry', p => industryName(p.industry)], ['Category', p => p.category], ['Fabric', p => p.fabric], ['GSM', p => p.gsm],
  ['Fit', p => p.fit], ['Collar', p => p.collar], ['Pockets', p => p.pockets], ['Colours', p => p.colours], ['Sizes', p => p.sizes],
  ['Customisation', p => [p.embroidery && 'Embroidery', p.print && 'Printing', p.logo && 'Logo placement'].filter(Boolean).join(', ')],
  ['Unit price (quantity-based)', p => p.pricing], ['Minimum order quantity', p => p.moq], ['Lead time', p => p.leadTime], ['Sample', p => (p.sampleAvailable ? 'Available' : '')], ['Wash and care', p => p.washcare],
];

export default function ProductCompare() {
  usePageMeta('Compare products', 'Compare uniform products side by side by fabric, fit, sizes and customisation.');
  const [params] = useSearchParams();
  const [all, setAll] = useState(null);
  useEffect(() => { getAll('products').then(setAll); }, []);
  const ids = (params.get('ids') || getCompare().join(',')).split(',').filter(Boolean).slice(0, 4);
  if (!all) return <section className="wrap">Loading...</section>;
  const picked = ids.map(id => all.find(p => p.id === id)).filter(Boolean);
  if (picked.length < 2) {
    return <section className="wrap"><h1>Compare products</h1><p>Pick at least two products on the <Link to="/products">Products page</Link> using the Compare box on each card.</p></section>;
  }
  const rows = ROWS.filter(([, f]) => picked.some(p => f(p)));
  return (
    <section className="wrap">
      <h1>Compare products</h1>
      <div className="cmp-scroll">
        <table className="cmp-table">
          <thead>
            <tr><th />{picked.map(p => <th key={p.id}><Link to={`/products/${p.id}`}><Photo blob={p.photos[0]} alt={p.name} /><span>{p.name}</span></Link></th>)}</tr>
          </thead>
          <tbody>
            {rows.map(([k, f]) => {
              const vals = picked.map(p => f(p) || '-');
              const differs = new Set(vals).size > 1;
              return <tr key={k} className={differs ? 'diff' : ''}><th scope="row">{k}</th>{vals.map((v, i) => <td key={i}>{v}</td>)}</tr>;
            })}
            <tr><th scope="row">Next step</th>{picked.map(p => (
              <td key={p.id}>
                <Link className="btn gold" to={`/design-studio?product=${p.id}`}>Open in Design Studio</Link>{' '}
                <Link className="btn ghost" to={`/quote?product=${p.id}`}>Request a quote</Link>
              </td>
            ))}</tr>
          </tbody>
        </table>
      </div>
      <p className="note">Highlighted rows are where the products differ.</p>
      <div className="row"><Link className="btn ghost" to="/products">Back to products</Link><button type="button" className="btn ghost" onClick={() => setCompare([])}>Clear selection</button></div>
    </section>
  );
}
