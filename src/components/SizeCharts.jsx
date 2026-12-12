import { useState } from 'react';
import { SIZE_CHARTS, SIZE_ORDER } from '../data/studioData.js';

// Size chart for the chosen garment and buyer group (guide values, confirmed with the customer before production).
export default function SizeCharts({ ageGroup, garment, open }) {
  const groups = SIZE_CHARTS[ageGroup] || SIZE_CHARTS.students;
  const [who, setWho] = useState(Object.keys(groups)[0]);
  const w = groups[who] ? who : Object.keys(groups)[0];
  const items = groups[w];
  const wanted = /skirt|pinafore/i.test(garment) ? 'Skirt' : /trouser|pant/i.test(garment) ? 'Trousers' : 'Shirt';
  const [piece, setPiece] = useState('');
  const key = items[piece] ? piece : (items[wanted] ? wanted : 'Shirt');
  const c = items[key];
  return (
    <details className="ds-chart" open={open}>
      <summary>Size chart (cm)</summary>
      <div className="ds-save">
        <div className="ds-seg" role="group" aria-label="Chart for">
          {Object.keys(groups).map(g => <button key={g} type="button" className={g === w ? 'on' : ''} aria-pressed={g === w} onClick={() => { setWho(g); setPiece(''); }}>{g}</button>)}
        </div>
        <div className="ds-seg" role="group" aria-label="Garment chart">
          {Object.keys(items).map(g => <button key={g} type="button" className={g === key ? 'on' : ''} aria-pressed={g === key} onClick={() => setPiece(g)}>{g}</button>)}
        </div>
        <div className="cmp-scroll"><table className="size-table"><thead><tr><th>Size</th>{c.cols.map(h => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{SIZE_ORDER.map(s => <tr key={s}><td>{s}</td>{c.rows[s].map((v, i) => <td key={i}>{v}</td>)}</tr>)}</tbody></table></div>
        <small className="ds-hint">Guide values for planning. Final measurements are confirmed with you before production.</small>
      </div>
    </details>
  );
}
