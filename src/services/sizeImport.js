// Import size lists from CSV or Excel. Columns (any order, header names are flexible):
//   Class / Department (optional), Garment, Group, Size, Quantity
export const SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];
export const TEMPLATE_CSV = 'Class / Department,Garment,Group,Size,Quantity\r\nClass 6,Shirt,Boys,M,25\r\nClass 6,Trousers,Boys,M,25\r\nClass 6,Shirt,Girls,S,20\r\nClass 6,Skirt,Girls,S,20\r\n';

export function parseCsv(text) {
  const clean = text.replace(/^\ufeff/, '');
  const first = clean.split(/\r?\n/)[0] || '';
  const delim = [',', ';', '\t'].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  const rows = []; let row = []; let cell = ''; let q = false;
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i];
    if (q) {
      if (c === '"' && clean[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c;
    } else if (c === '"') q = true;
    else if (c === delim) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && clean[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(x => String(x).trim() !== ''));
}

export async function readSizeFile(file) {
  if (file.size > 2 * 1024 * 1024) throw new Error('The file is over 2 MB.');
    if (/\.xlsx$/i.test(file.name)) {
    throw new Error('Please save the Excel file as CSV and upload that.');
  }
  if (/\.(csv|txt|tsv)$/i.test(file.name)) return parseCsv(await file.text());
  throw new Error('Please choose a .csv or .xlsx file.');
}

const HEAD = { class: /class|department|dept|section|division/i, garment: /garment|item|piece|product/i, group: /group|gender|boys|girls|for|type/i, size: /^size$|size/i, qty: /qty|quantity|pieces|count|nos/i };
const SIZE_ALIAS = { XXL: '2XL', XXXL: '3XL', '2X': '2XL', '3X': '3XL' };
const GARMENT = [[/shirt|top|blouse|tee/i, 'Shirt'], [/trouser|pant/i, 'Trousers'], [/skirt|pinafore/i, 'Skirt']];
const GROUP = [[/^(boy|boys|male|men|man|gents)$/i, 'male'], [/^(girl|girls|female|women|woman|ladies)$/i, 'female']];

// Returns { rows, errors, totals } without changing anything. `rawRows` includes the header row.
export function validateSizeRows(rawRows, { pair = true } = {}) {
  const errors = []; const rows = [];
  if (rawRows.length < 2) return { rows, errors: [{ line: 1, msg: 'The file has no data rows.' }], totals: null };
  const head = rawRows[0].map(h => String(h).trim());
  const idx = {};
  Object.keys(HEAD).forEach(k => { idx[k] = head.findIndex(h => HEAD[k].test(h)); });
  ['garment', 'size', 'qty'].forEach(k => { if (idx[k] < 0) errors.push({ line: 1, msg: `Missing a "${k === 'qty' ? 'Quantity' : k[0].toUpperCase() + k.slice(1)}" column.` }); });
  if (pair && idx.group < 0) errors.push({ line: 1, msg: 'Missing a "Group" column (Boys, Girls, Men or Women).' });
  if (errors.length) return { rows, errors, totals: null };
  rawRows.slice(1).forEach((r, i) => {
    const line = i + 2; const bad = [];
    const g = String(r[idx.garment] || '').trim(); const sz0 = String(r[idx.size] || '').trim().toUpperCase().replace(/\s/g, '');
    const size = SIZE_ALIAS[sz0] || sz0; const qRaw = String(r[idx.qty] || '').trim();
    const garment = (GARMENT.find(([re]) => re.test(g)) || [])[1];
    const side = idx.group >= 0 ? (GROUP.find(([re]) => re.test(String(r[idx.group] || '').trim())) || [])[1] : 'male';
    const qty = Number(qRaw);
    if (!garment) bad.push(`Unknown garment "${g}" (use Shirt, Trousers or Skirt).`);
    if (pair && !side) bad.push(`Unknown group "${r[idx.group] || ''}" (use Boys, Girls, Men or Women).`);
    if (!SIZES.includes(size)) bad.push(`Unknown size "${r[idx.size] || ''}" (use ${SIZES.join(', ')}).`);
    if (!Number.isInteger(qty) || qty < 0 || qty > 100000) bad.push(`Quantity "${qRaw}" must be a whole number from 0 to 100000.`);
    let key = '';
    if (pair && garment && side) {
      key = side === 'male' ? (garment === 'Shirt' ? 'mShirt' : garment === 'Trousers' ? 'mPant' : '') : (garment === 'Shirt' ? 'fShirt' : garment === 'Skirt' ? 'fSkirt' : '');
      if (!key) bad.push(side === 'male' ? 'Boys / Men take a Shirt or Trousers.' : 'Girls / Women take a Shirt or Skirt.');
    }
    if (bad.length) { bad.forEach(msg => errors.push({ line, msg })); return; }
    rows.push({ line, cls: idx.class >= 0 ? String(r[idx.class] || '').trim() || '(none)' : '(none)', garment, side, key, size, qty });
  });
  const by = f => rows.reduce((o, r) => { const k = f(r); o[k] = (o[k] || 0) + r.qty; return o; }, {});
  return { rows, errors, totals: { all: rows.reduce((a, r) => a + r.qty, 0), garment: by(r => r.garment), cls: by(r => r.cls) } };
}

export function applyRows(rows, pair) {
  const empty = () => SIZES.reduce((o, s) => ({ ...o, [s]: 0 }), {});
  if (pair) {
    const pq = { mShirt: empty(), mPant: empty(), fShirt: empty(), fSkirt: empty() };
    rows.forEach(r => { pq[r.key][r.size] += r.qty; });
    return pq;
  }
  const q = empty(); rows.forEach(r => { q[r.size] += r.qty; }); return q;
}
