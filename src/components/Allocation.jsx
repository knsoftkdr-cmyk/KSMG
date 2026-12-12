// Campus / branch allocation for one order: how many pieces go where.
export const MAX_ROWS = 20;
export const allocationText = rows => {
  const r = rows.filter(x => x.name.trim() || x.qty);
  if (!r.length) return '';
  return `\n\nAllocation by campus / branch:\n${r.map(x => `- ${x.name.trim() || 'Branch'}: ${x.qty || 0} pieces${x.location.trim() ? `, deliver to ${x.location.trim()}` : ''}`).join('\n')}`;
};
export const allocationError = (rows, quantity) => {
  const r = rows.filter(x => x.name.trim() || x.qty || x.location.trim());
  for (const x of r) {
    if (!x.name.trim()) return 'Please name each campus or branch in the allocation.';
    if (!Number.isInteger(Number(x.qty)) || Number(x.qty) < 1 || Number(x.qty) > 1000000) return `Allocation for ${x.name}: pieces must be a whole number from 1 to 1,000,000.`;
  }
  const sum = r.reduce((a, x) => a + Number(x.qty), 0);
  if (quantity && r.length && sum !== Number(quantity)) return `The allocation adds up to ${sum} but the total quantity is ${quantity}. Please make them match.`;
  return '';
};

export default function Allocation({ rows, setRows, quantity }) {
  const set = (i, k, v) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const sum = rows.reduce((a, r) => a + (Number(r.qty) || 0), 0);
  return (
    <fieldset className="alloc">
      <legend>Campus or branch allocation (optional)</legend>
      <p className="note">Splitting one order across campuses or branches? List how many pieces go where.</p>
      {rows.map((r, i) => (
        <div className="alloc-row" key={i}>
          <input aria-label="Campus or branch name" placeholder="Campus / branch" maxLength={60} value={r.name} onChange={e => set(i, 'name', e.target.value)} />
          <input aria-label="Pieces" type="number" min="1" placeholder="Pieces" value={r.qty} onChange={e => set(i, 'qty', e.target.value)} />
          <input aria-label="Delivery location" placeholder="Delivery location (optional)" maxLength={120} value={r.location} onChange={e => set(i, 'location', e.target.value)} />
          <button type="button" className="btn ghost" onClick={() => setRows(rows.filter((_, j) => j !== i))}>Remove</button>
        </div>
      ))}
      <div className="row">
        {rows.length < MAX_ROWS && <button type="button" className="btn ghost" onClick={() => setRows([...rows, { name: '', qty: '', location: '' }])}>Add a campus or branch</button>}
        {rows.length > 0 && <span className="note" role="status">Allocated: {sum}{quantity ? ` of ${quantity}` : ''}</span>}
      </div>
    </fieldset>
  );
}
