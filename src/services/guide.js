// Guided selection: recommends items from the actual KSMG catalogue by role, usage and budget.
import { compositionsOf, patternsOf } from './shortlist.js';
import { fabricText, lookText } from './catalogue.js';
import { estimate } from '../data/pricing.js';

export const ROLES = [
  { id: 'students', label: 'Students', sectors: ['schools'], garment: 'Shirt' },
  { id: 'teachers', label: 'Teachers and school staff', sectors: ['schools', 'corporate'], garment: 'Shirt' },
  { id: 'clinical', label: 'Nurses and doctors', sectors: ['healthcare'], garment: 'Scrub top' },
  { id: 'hospital-support', label: 'Hospital support and housekeeping', sectors: ['healthcare', 'facilities'], garment: 'Coverall' },
  { id: 'office', label: 'Office and corporate teams', sectors: ['corporate'], garment: 'Shirt' },
  { id: 'hotel', label: 'Hotel and restaurant staff', sectors: ['hospitality'], garment: 'Shirt' },
  { id: 'factory', label: 'Factory and workshop teams', sectors: ['industrial'], garment: 'Coverall' },
  { id: 'transport', label: 'Drivers and transport staff', sectors: ['transport'], garment: 'Shirt' },
];
export const USES = [
  { id: 'daily', label: 'Daily wear', words: ['pc', 'poly', 'plain'], patterns: ['Plain', 'Checks'] },
  { id: 'formal', label: 'Formal or ceremonial', words: ['suiting', 'premium'], patterns: ['Stripes', 'Checks', 'Oxford / weave'] },
  { id: 'sports', label: 'Sports and outdoor', words: ['pv', 'poly'], patterns: ['Plain'] },
  { id: 'heavy', label: 'Heavy duty', words: ['twill', 'drill', 'gaberdine'], patterns: ['Oxford / weave'] },
];
// Budget tiers use the rate card (indicative). The fabric the tier is priced with, and the catalogue compositions that usually fit.
export const TIERS = [
  { id: 'economy', label: 'Economy', fabric: 'Polyester', comps: ['Poly-viscose (PV)', 'Poly-cotton (PC)'] },
  { id: 'standard', label: 'Standard', fabric: 'Poly-cotton blend', comps: ['Poly-cotton (PC)'] },
  { id: 'premium', label: 'Premium', fabric: 'Cotton', comps: ['Cotton rich', 'Fibre dyed', 'Vat dyed'] },
];

export function priceByTier(garment, qty = 100) {
  return TIERS.map(t => ({ ...t, unit: (estimate({ garment, fabric: t.fabric, decoration: 'None', pattern: 'Plain', total: qty }) || {}).unitNet || 0 }));
}
export function tierForBudget(prices, budget) {
  if (!budget) return { tier: null, fits: true };
  const ok = prices.filter(p => p.unit <= budget);
  return ok.length ? { tier: ok[ok.length - 1], fits: true } : { tier: prices[0], fits: false };
}

export function recommend(data, { role, use, tier }, limit = 6) {
  const r = ROLES.find(x => x.id === role); const u = USES.find(x => x.id === use);
  if (!r) return [];
  const lookPool = data.looks.filter(l => l.s.some(s => r.sectors.includes(s)));
  const useLooks = lookPool.length >= 3;
  const pool = useLooks ? lookPool : data.fabrics.filter(f => f.s.some(s => r.sectors.includes(s)));
  const tab = useLooks ? 'looks' : 'fabrics';
  const scored = pool.map(x => {
    const why = ['Made for ' + r.label.toLowerCase()];
    let score = 0;
    const text = useLooks ? lookText(x, data) : fabricText(x, data);
    if (u) {
      const hit = u.words.some(w => (w.length <= 2 ? new RegExp(`[ /]${w}[ /]`).test(` ${text} `) : text.includes(w))) || patternsOf(x, tab).some(p => u.patterns.includes(p));
      if (hit) { score += 2; why.push(`suits ${u.label.toLowerCase()}`); }
    }
    if (tier) {
      const hit = compositionsOf(x, tab).some(c => tier.comps.includes(c));
      if (hit) { score += 2; why.push(`${tier.label.toLowerCase()} composition`); }
    }
    return { x, tab, score, why };
  });
  return scored.sort((a, b) => b.score - a.score || String(a.x.id).localeCompare(String(b.x.id))).slice(0, limit);
}
