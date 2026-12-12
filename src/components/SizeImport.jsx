import { useRef, useState } from 'react';
import { readSizeFile, validateSizeRows, applyRows, TEMPLATE_CSV } from '../services/sizeImport.js';

// Import a size list from CSV or Excel: preview, row errors and totals first, then apply.
export default function SizeImport({ pair, onApply }) {
  const [res, setRes] = useState(null);
  const [name, setName] = useState('');
  const [err, setErr] = useState('');
  const [drag, setDrag] = useState(false);
  const input = useRef(null);

  const load = async file => {
    setErr(''); setRes(null);
    if (!file) return;
    try { setName(file.name); setRes(validateSizeRows(await readSizeFile(file), { pair })); }
    catch (e) { setErr(e?.message || 'Could not read the file.'); }
  };
  const template = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([TEMPLATE_CSV], { type: 'text/csv' })); a.download = 'ksmg-size-list-template.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const ok = res && res.rows.length > 0 && res.errors.length === 0;
  return (
    <details className="ds-import">
      <summary>Import sizes from Excel or CSV</summary>
      <div className="ds-save">
        <p className="ds-hint">Columns: Class / Department, Garment (Shirt, Trousers, Skirt), Group (Boys, Girls, Men, Women), Size, Quantity. <button type="button" className="ds-link-btn" onClick={template}>Download template</button></p>
        <div className={drag ? 'ds-drop on' : 'ds-drop'} onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
          onDrop={e => { e.preventDefault(); setDrag(false); load(e.dataTransfer.files[0]); }}>
          <span>Drop a .csv or .xlsx file here or </span>
          <button type="button" className="ds-link-btn" onClick={() => input.current?.click()}>choose a file</button>
          <input ref={input} type="file" hidden accept=".csv,.xlsx,.txt" onChange={e => { load(e.target.files[0]); e.target.value = ''; }} />
        </div>
        {err && <p className="err" role="alert">{err}</p>}
        {res && (
          <div aria-live="polite">
            <p><strong>{name}</strong>: {res.rows.length} valid row{res.rows.length === 1 ? '' : 's'}, {res.errors.length} error{res.errors.length === 1 ? '' : 's'}</p>
            {res.errors.length > 0 && (
              <ul className="ds-import-errors">{res.errors.slice(0, 12).map((x, i) => <li key={i}>Row {x.line}: {x.msg}</li>)}{res.errors.length > 12 && <li>...and {res.errors.length - 12} more</li>}</ul>
            )}
            {res.totals && res.rows.length > 0 && (
              <>
                <div className="cmp-scroll"><table className="size-table"><thead><tr><th>Row</th><th>Class / dept</th><th>Garment</th><th>Group</th><th>Size</th><th>Qty</th></tr></thead>
                  <tbody>{res.rows.slice(0, 8).map(r => <tr key={r.line}><td>{r.line}</td><td>{r.cls}</td><td>{r.garment}</td><td>{r.side === 'female' ? 'Girls / Women' : 'Boys / Men'}</td><td>{r.size}</td><td>{r.qty}</td></tr>)}</tbody></table></div>
                {res.rows.length > 8 && <small>Showing the first 8 of {res.rows.length} rows.</small>}
                <p className="ds-hint"><strong>Total: {res.totals.all} pieces.</strong> By garment: {Object.entries(res.totals.garment).map(([k, v]) => `${k} ${v}`).join(', ')}. By class / department: {Object.entries(res.totals.cls).map(([k, v]) => `${k} ${v}`).join(', ')}.</p>
              </>
            )}
            <button type="button" className="btn gold" disabled={!ok} onClick={() => { onApply(applyRows(res.rows, pair)); setRes(null); }}>{ok ? 'Use these sizes (replaces the current numbers)' : 'Fix the errors to continue'}</button>
          </div>
        )}
      </div>
    </details>
  );
}
