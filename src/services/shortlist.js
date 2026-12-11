// Catalogue shortlist: pick designs and fabrics, then share or export them (print / PDF, CSV) or request samples.
import { lookTitle, fabricTitle, collectionName, fabricCode } from './catalogue.js';

const KEY = 'ksmg-shortlist';
export const getShortlist = () => {
  try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter(x => typeof x === 'string').slice(0, 60) : []; } catch { return []; }
};
export const setShortlist = ids => {
  try { localStorage.setItem(KEY, JSON.stringify(ids.slice(0, 60))); } catch { /* storage blocked */ }
  window.dispatchEvent(new Event('ksmg-shortlist'));
};
export const toggleShortlist = id => { const c = getShortlist(); setShortlist(c.includes(id) ? c.filter(x => x !== id) : [...c, id]); };

// ---- Filters ----
const has = (t, words) => words.some(w => t.includes(w));
const PATTERNS = [
  ['Checks', ['check', 'plaid', 'tartan', 'scottish', 'square box', 'gingham']],
  ['Stripes', ['stripe', 'pin stripe', 'pinstripe']],
  ['Oxford / weave', ['oxford', 'twill', 'herringbone', 'filafil', 'fil-a-fil']],
  ['Plain', ['plain', 'solid', 'single ply', 'doubleply', 'double ply']],
];
export const PATTERN_NAMES = PATTERNS.map(p => p[0]);
const COMPOSITIONS = [
  ['Poly-cotton (PC)', ['pc', 'poly cotton', 'poly-cotton', 'polycotton']],
  ['Poly-viscose (PV)', ['pv', 'viscose']],
  ['Cotton rich', ['cotton rich', 'cotton']],
  ['Fibre dyed', ['fibre dyed', 'fiber dyed']],
  ['Vat dyed', ['vat dyed']],
];
export const COMPOSITION_NAMES = COMPOSITIONS.map(p => p[0]);
const COLOURS = ['White', 'Blue', 'Navy', 'Red', 'Maroon', 'Green', 'Grey', 'Black', 'Cream', 'Yellow', 'Pink', 'Brown', 'Orange', 'Purple', 'Beige', 'Sky'];
export const COLOUR_NAMES = COLOURS;
export const colourOf = (x, tab) => {
  const t = words(itemFabrics(x, tab).map(f => f.n).join(' '));
  return COLOURS.filter(c => t.includes(` ${c.toLowerCase()} `));
};
export const GARMENT_ROLES = ['Shirt', 'Trousers / skirt'];

const words = s => ` ${String(s || '').toLowerCase().replace(/[^a-z0-9/ -]/g, ' ')} `;
const tokenHas = (t, w) => (w.length <= 2 ? new RegExp(`[ /]${w}[ /]`).test(t) : t.includes(w));

export const itemFabrics = (x, tab) => (tab === 'looks' ? (x.f || []).map(f => ({ n: f.n, d: f.d, code: f.code, role: f.role })) : x.q.map(q => ({ n: q.n, d: q.d, code: '', role: '' })));
export const patternsOf = (x, tab) => {
  const t = words(itemFabrics(x, tab).map(f => f.n).join(' '));
  return PATTERNS.filter(([, w]) => w.some(k => tokenHas(t, k))).map(p => p[0]);
};
export const compositionsOf = (x, tab) => {
  const t = words(itemFabrics(x, tab).map(f => f.d).join(' '));
  return COMPOSITIONS.filter(([, w]) => w.some(k => tokenHas(t, k))).map(p => p[0]);
};
export const garmentsOf = x => [...new Set((x.f || []).map(f => f.role).filter(r => GARMENT_ROLES.includes(r)))];
// Placeholder = an entry whose fabric details are not yet filled in.
export const isPlaceholder = (x, tab) => (tab === 'looks' ? !(x.f || []).length : x.q.every(q => !q.d));

// ---- Shortlist rows (used by the share page, print and CSV) ----
export function shortlistRows(data, ids) {
  const rows = [];
  ids.forEach(id => {
    const look = data.looks.find(l => l.id === id);
    if (look) {
      rows.push({ id, kind: 'Uniform design', title: lookTitle(look, data), collection: collectionName(data, look.c), placeholder: isPlaceholder(look, 'looks'),
        garments: garmentsOf(look).join(' / '), fabrics: (look.f || []).map(f => ({ role: f.role, name: f.n, code: f.code, spec: f.d })) });
      return;
    }
    const fab = data.fabrics.find(f => f.id === id);
    if (fab) rows.push({ id, kind: 'Fabric', title: fabricTitle(fab), collection: collectionName(data, fab.c), placeholder: isPlaceholder(fab, 'fabrics'), garments: '',
      fabrics: fab.q.map(q => ({ role: '', name: q.n, code: q.r ? `shades ${q.r}` : '', spec: q.d })) });
  });
  return rows;
}

const csvCell = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
export function shortlistCsv(rows) {
  const head = ['Ref', 'Type', 'Collection', 'Title', 'Used for', 'Fabric', 'Fabric code / shades', 'Specification', 'Note'];
  const out = [head.map(csvCell).join(',')];
  rows.forEach(r => {
    const fs = r.fabrics.length ? r.fabrics : [{ role: '', name: '', code: '', spec: '' }];
    fs.forEach(f => out.push([r.id, r.kind, r.collection, r.title, f.role, f.name, f.code, f.spec, r.placeholder ? 'Details to be confirmed' : ''].map(csvCell).join(',')));
  });
  return out.join('\r\n');
}

// Plain-text version for the quote form (sample request).
export function shortlistText(rows) {
  return ['Sample request from my catalogue shortlist:', ...rows.map((r, i) => {
    const f = r.fabrics.map(x => [x.role && `${x.role}:`, x.name, x.code].filter(Boolean).join(' ')).join('; ');
    return `${i + 1}. [${r.id}] ${r.title} (${r.collection})${f ? ` - ${f}` : ''}${r.placeholder ? ' - details to be confirmed' : ''}`;
  })].join('\n');
}

export const shortlistUrl = (ids, origin = window.location.origin) => `${origin}/catalogue/shortlist?ids=${ids.join(',')}`;
export const idsFromParam = v => (v || '').split(',').map(s => s.trim()).filter(s => /^[a-z0-9_-]{1,20}$/i.test(s)).slice(0, 60);
export { fabricCode };
