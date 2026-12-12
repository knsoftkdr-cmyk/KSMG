// Products picked for comparison (kept in this browser only, max 4).
const KEY = 'ksmg-compare';
export const MAX_COMPARE = 4;
export function getCompare() {
  try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.slice(0, MAX_COMPARE) : []; } catch { return []; }
}
export function setCompare(ids) {
  try { localStorage.setItem(KEY, JSON.stringify(ids.slice(0, MAX_COMPARE))); } catch { /* storage blocked */ }
  window.dispatchEvent(new Event('ksmg-compare'));
}
export function toggleCompare(id) {
  const cur = getCompare();
  setCompare(cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id]);
}
