// School Uniform Programme 2027-28: one proposal a principal can share with management as a link.
import { TEMPLATES } from '../data/studioData.js';

export const PROGRAMME_YEAR = '2027–28';
export const PROGRAMME_OPTIONS = TEMPLATES.filter(t => t.group === 'School' || t.group === 'Sports house');
const IDS = PROGRAMME_OPTIONS.map(t => t.id);
const int = v => Math.min(100000, Math.max(0, Math.floor(Number(v)) || 0));
const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n);

export function encodeProposal(p) {
  const clean = { s: str(p.school, 80), t: (p.options || []).filter(x => IDS.includes(x)), c: (p.classes || []).slice(0, 30).map(r => [str(r.name, 30), int(r.boys), int(r.girls)]) };
  const bytes = new TextEncoder().encode(JSON.stringify(clean));
  let bin = ''; bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// Returns null when the link is not a valid proposal. Only known template ids and small numbers survive.
export function decodeProposal(code) {
  try {
    if (!code || code.length > 6000) return null;
    const b64 = code.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
    const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
    if (!o || typeof o !== 'object') return null;
    return { school: str(o.s, 80), options: (Array.isArray(o.t) ? o.t : []).filter(x => IDS.includes(x)),
      classes: (Array.isArray(o.c) ? o.c : []).slice(0, 30).map(r => ({ name: str(r && r[0], 30), boys: int(r && r[1]), girls: int(r && r[2]) })) };
  } catch { return null; }
}

export const classTotals = classes => classes.reduce((a, r) => ({ boys: a.boys + r.boys, girls: a.girls + r.girls }), { boys: 0, girls: 0 });

export function proposalText(p) {
  const t = classTotals(p.classes);
  const names = p.options.map(id => PROGRAMME_OPTIONS.find(x => x.id === id)).filter(Boolean).map(x => `${x.group}: ${x.name}`);
  return [`School Uniform Programme ${PROGRAMME_YEAR}${p.school ? ` for ${p.school}` : ''}`,
    `Uniforms: ${names.join('; ') || 'to be decided'}`,
    'Class-wise quantities (boys / girls):', ...p.classes.filter(r => r.name || r.boys || r.girls).map(r => `- ${r.name || 'Class'}: ${r.boys} / ${r.girls}`),
    `Total: ${t.boys} boys, ${t.girls} girls (${t.boys + t.girls} students)`].join('\n');
}
