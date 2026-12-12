import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAll } from '../services/db.js';
import { SIZE_CHART } from '../data/sizeChart.js';
import usePageMeta from '../hooks/usePageMeta.js';

// One place for buyer resources: brochure, sample ordering, measurement guide and verified product documents.
export default function Resources() {
  usePageMeta('Buyer resources', 'Brochure, sample ordering, measurement guides and verified product documents from KSMG Global.');
  const [docs, setDocs] = useState(null);
  useEffect(() => { getAll('products').then(all => setDocs(all.filter(p => p.compliance || p.techSpecs))).catch(() => setDocs([])); }, []);
  return (
    <section className="wrap resources">
      <h1>Buyer resources</h1>
      <p className="note">Everything you need to evaluate, sample and order, in one place.</p>

      <div className="grid">
        <div className="card res-card" id="brochures">
          <h2>Brochures</h2>
          <p>Our uniform and fabric brochure, view-only.</p>
          <Link className="btn gold" to="/brochure">View brochure</Link>
          <p><Link to="/catalogue">Browse the catalogue</Link> · <Link to="/catalogue/shortlist">Your catalogue shortlist</Link></p>
          <p><Link to="/guide">Find the right uniform</Link> · <Link to="/school-programme">School Uniform Programme 2027–28</Link></p>
        </div>
        <div className="card res-card" id="samples">
          <h2>Sample ordering</h2>
          <ol>
            <li>Pick designs or fabrics in the catalogue and add them to your shortlist.</li>
            <li>Send them to us with "Request samples for these", or start a sample request.</li>
            <li>We confirm availability and charges, send the sample, and you approve it in the Buyer Portal.</li>
          </ol>
          <Link className="btn gold" to="/quote?samples=1">Request samples</Link>
          <p><Link to="/contact#book">Book a fabric or sample review</Link> · <Link to="/samples">Sample policy</Link></p>
        </div>
        <div className="card res-card" id="measure">
          <h2>Measurement guide</h2>
          <ul>
            <li><strong>Chest:</strong> around the fullest part, arms relaxed.</li>
            <li><strong>Shoulder:</strong> edge to edge across the back.</li>
            <li><strong>Hip:</strong> around the fullest part of the hips.</li>
            <li><strong>Height:</strong> standing straight without shoes.</li>
          </ul>
          <p><Link to="/design-studio">Use the size advisor in Design Studio</Link></p>
        </div>
      </div>

      <h2>Size chart (cm)</h2>
      <div className="cmp-scroll">
        <table className="size-table">
          <thead><tr><th>Size</th><th>Height</th><th>Chest</th><th>Shoulder</th><th>Hip width</th></tr></thead>
          <tbody>{SIZE_CHART.map(r => <tr key={r.size}><td>{r.size}</td><td>{r.heightMin}-{r.heightMax}</td><td>{r.chest}</td><td>{r.shoulder}</td><td>{r.hipWidth}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="note">Guide chart. Final measurements are confirmed with you before production.</p>

      <h2 id="documents">Verified product documents</h2>
      <p className="note">Technical specifications and compliance evidence appear here only when we hold valid supporting documents. See <Link to="/quality">Quality &amp; Standards</Link>.</p>
      {docs === null && <p>Loading...</p>}
      {docs && docs.length === 0 && <p>No verified product documents are published yet. Ask our team for the documents for a product you are considering: <Link to="/contact">contact us</Link>.</p>}
      {docs && docs.length > 0 && (
        <ul className="res-docs">
          {docs.map(p => (
            <li key={p.id}><Link to={`/products/${p.id}`}><strong>{p.name}</strong>{p.sku && ` (SKU ${p.sku})`}</Link>
              <span>{[p.techSpecs && 'Technical specifications', p.compliance && 'Compliance evidence'].filter(Boolean).join(' · ')}</span></li>
          ))}
        </ul>
      )}
    </section>
  );
}
