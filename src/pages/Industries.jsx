import { Link } from 'react-router-dom';
import { INDUSTRIES, industryItems } from '../data/industries.js';
import { kitsFor } from '../data/kits.js';
import usePageMeta from '../hooks/usePageMeta.js';

// Industries = choose by who wears it (role, department or programme). Products = choose by garment type.
export default function Industries() {
  usePageMeta('Uniforms by role, department and programme', 'Choose uniforms by role, department or programme: schools, hospitals, hotels, offices, factories and more. Whole-kit shortlists for School 2027–28, hospital departments and hotel staff.');
  return (
    <section className="wrap">
      <h1>Industries</h1>
      <p className="note ind-intro">Choose uniforms by <strong>who will wear them</strong>: role, department or programme. Prefer to browse by garment (shirts, trousers, blazers)? Go to <Link to="/products">Products</Link>.</p>
      <div className="grid">
        {INDUSTRIES.map(i => {
          const kits = kitsFor(i.slug);
          return (
            <div key={i.slug} className="card ind-card">
              <h3>{i.name}</h3>
              <p>{i.blurb}</p>
              <p className="ind-roles-label">Choose by role or programme</p>
              <ul className="ind-roles">
                {industryItems(i.slug).slice(0, 5).map(x => <li key={x}>{x}</li>)}
              </ul>
              {kits.map(k => <p key={k.id} className="ind-kit">Kit shortlist: <Link to={`/industries/${i.slug}#kits`}>{k.name}</Link></p>)}
              <Link to={`/industries/${i.slug}`}>See details</Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
