import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCompare, setCompare, toggleCompare, MAX_COMPARE } from '../services/compare.js';

export function useCompare() {
  const [ids, setIds] = useState(getCompare);
  useEffect(() => {
    const on = () => setIds(getCompare());
    window.addEventListener('ksmg-compare', on);
    return () => window.removeEventListener('ksmg-compare', on);
  }, []);
  return ids;
}

// Small checkbox shown on a product card.
export function CompareToggle({ id }) {
  const ids = useCompare();
  const on = ids.includes(id);
  return (
    <label className="cmp-toggle">
      <input type="checkbox" checked={on} disabled={!on && ids.length >= MAX_COMPARE} onChange={() => toggleCompare(id)} /> Compare
    </label>
  );
}

// Bar at the bottom of the page once something is picked.
export default function CompareBar() {
  const ids = useCompare();
  if (!ids.length) return null;
  return (
    <div className="cmp-bar" role="region" aria-label="Product comparison">
      <span>{ids.length} product{ids.length > 1 ? 's' : ''} selected (up to {MAX_COMPARE})</span>
      <Link className="btn gold" to={`/products/compare?ids=${ids.join(',')}`}>Compare{ids.length < 2 ? ' (pick one more)' : ''}</Link>
      <button type="button" className="btn ghost" onClick={() => setCompare([])}>Clear</button>
    </div>
  );
}
