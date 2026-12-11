// Extra data for the Design Studio: labels, templates, logo placements and size charts.

// The stored value stays "Pair" (saved designs, share links and pricing use it). Only the label changes.
export const GARMENT_LABEL = { Pair: 'Uniform set' };
export const gLabel = g => GARMENT_LABEL[g] || g;
export const SET_PIECES = 'Boys: shirt + trousers. Girls: shirt + skirt.';

// ---- Templates (applied from the Style step). Colours match the studio swatches. ----
export const TEMPLATES = [
  { id: 'junior', group: 'School', name: 'Junior school', note: 'Sky blue half-sleeve shirt, navy bottoms',
    set: { industry: 'schools', garment: 'Pair', fabric: 'Poly-cotton blend', shirtColour: '#7fb2e5', pantColour: '#0a1330', sleeve: 'Half', panels: {} } },
  { id: 'senior', group: 'School', name: 'Senior school', note: 'White full-sleeve shirt, grey bottoms',
    set: { industry: 'schools', garment: 'Pair', fabric: 'Poly-cotton blend', shirtColour: '#ffffff', pantColour: '#8b8f98', sleeve: 'Full', panels: {} } },
  { id: 'house-red', group: 'Sports house', name: 'Sports house: Red', note: 'White shirt, maroon collar and cuffs',
    set: { industry: 'schools', garment: 'Pair', fabric: 'Poly-cotton blend', shirtColour: '#ffffff', pantColour: '#0a1330', sleeve: 'Half', panels: { collar: '#7a1f2b', cuffs: '#7a1f2b' } } },
  { id: 'house-green', group: 'Sports house', name: 'Sports house: Green', note: 'White shirt, green collar and cuffs',
    set: { industry: 'schools', garment: 'Pair', fabric: 'Poly-cotton blend', shirtColour: '#ffffff', pantColour: '#0a1330', sleeve: 'Half', panels: { collar: '#1f6b4a', cuffs: '#1f6b4a' } } },
  { id: 'house-blue', group: 'Sports house', name: 'Sports house: Blue', note: 'White shirt, navy collar and cuffs',
    set: { industry: 'schools', garment: 'Pair', fabric: 'Poly-cotton blend', shirtColour: '#ffffff', pantColour: '#0a1330', sleeve: 'Half', panels: { collar: '#0a1330', cuffs: '#0a1330' } } },
  { id: 'nurse', group: 'Hospital', name: 'Nursing scrubs', note: 'Sky blue scrub top',
    set: { industry: 'healthcare', garment: 'Scrub top', fabric: 'Poly-cotton blend', colour: '#7fb2e5' } },
  { id: 'surgical', group: 'Hospital', name: 'Surgical scrubs', note: 'Green scrub top',
    set: { industry: 'healthcare', garment: 'Scrub top', fabric: 'Poly-cotton blend', colour: '#1f6b4a' } },
  { id: 'doctor', group: 'Hospital', name: 'Doctor lab coat', note: 'White lab coat',
    set: { industry: 'healthcare', garment: 'Lab coat', fabric: 'Poly-cotton blend', colour: '#ffffff' } },
];

// ---- Logo placement ----
export const LOGO_ZONES = ['Front: left chest', 'Front: centre', 'Front: right chest', 'Back: upper', 'Left sleeve', 'Right sleeve'];
export const FRONT_ZONES = LOGO_ZONES.slice(0, 3);
// Offsets from the default position (left chest). Fine-tune with the arrows afterwards.
export const LOGO_PRESETS = {
  'Front: left chest': { dx: 0, dy: 0, size: 32 },
  'Front: centre': { dx: -34, dy: 0, size: 32 },
  'Front: right chest': { dx: -68, dy: 0, size: 32 },
};
// Logo size in the picture is in drawing units; this converts to an approximate size on the real garment.
export const MM_PER_UNIT = 2.5;
export const toMm = u => Math.round((Number(u) || 0) * MM_PER_UNIT);

// ---- Buyer groups (labels used everywhere in the sizes step) ----
export const AGE_GROUPS = [['students', 'Students (Boys / Girls)'], ['adults', 'Staff (Men / Women)']];
export const sideLabel = (side, ageGroup) => (ageGroup === 'adults' ? (side === 'male' ? 'Men' : 'Women') : (side === 'male' ? 'Boys' : 'Girls'));

// ---- Fabric names, codes and patterns from texture names such as "Oxford 001" ----
export function texInfo(name = '') {
  const m = name.match(/^(.*?)(?:\s+(\d{2,6}))?$/);
  const base = (m && m[1] ? m[1] : name).trim();
  const code = m && m[2] ? m[2] : '';
  const t = ` ${name.toLowerCase()} `;
  const pattern = /plaid|tartan|check|gingham|box|scottish/.test(t) ? 'Checks'
    : /stripe|pinstripe/.test(t) ? 'Stripes'
      : /oxford|twill|herringbone|denim|modesto/.test(t) ? 'Weave / textured'
        : /plain|dot/.test(t) ? 'Plain' : 'Textured';
  return { name: base || name, code: code || '-', pattern };
}

// ---- Size charts per garment and buyer group (cm). GUIDE VALUES: replace with KSMG's confirmed charts. ----
export const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];
export const SIZE_CHARTS = {
  students: {
    Boys: {
      Shirt: { cols: ['Chest', 'Length', 'Approx. age'], rows: { XS: [64, 52, '6-7'], S: [70, 56, '8-9'], M: [76, 60, '10-11'], L: [82, 64, '12-13'], XL: [88, 68, '14-15'], '2XL': [92, 70, '16'], '3XL': [96, 72, '17+'] } },
      Trousers: { cols: ['Waist', 'Length'], rows: { XS: [56, 66], S: [60, 72], M: [64, 78], L: [68, 84], XL: [72, 90], '2XL': [76, 94], '3XL': [80, 98] } },
    },
    Girls: {
      Shirt: { cols: ['Chest', 'Length', 'Approx. age'], rows: { XS: [62, 50, '6-7'], S: [68, 54, '8-9'], M: [74, 58, '10-11'], L: [80, 62, '12-13'], XL: [86, 66, '14-15'], '2XL': [90, 68, '16'], '3XL': [94, 70, '17+'] } },
      Skirt: { cols: ['Waist', 'Length'], rows: { XS: [54, 40], S: [58, 44], M: [62, 48], L: [66, 52], XL: [70, 56], '2XL': [74, 58], '3XL': [78, 60] } },
    },
  },
  adults: {
    Men: {
      Shirt: { cols: ['Chest', 'Length', 'Sleeve'], rows: { XS: [86, 68, 58], S: [92, 70, 60], M: [98, 72, 61], L: [104, 74, 62], XL: [110, 76, 63], '2XL': [116, 78, 64], '3XL': [122, 80, 65] } },
      Trousers: { cols: ['Waist', 'Length'], rows: { XS: [71, 98], S: [76, 100], M: [81, 102], L: [86, 104], XL: [91, 106], '2XL': [97, 106], '3XL': [102, 108] } },
    },
    Women: {
      Shirt: { cols: ['Chest', 'Length', 'Sleeve'], rows: { XS: [80, 62, 55], S: [86, 64, 57], M: [92, 66, 58], L: [98, 68, 59], XL: [104, 70, 60], '2XL': [110, 72, 61], '3XL': [116, 74, 62] } },
      Skirt: { cols: ['Waist', 'Length'], rows: { XS: [64, 56], S: [69, 58], M: [74, 60], L: [79, 62], XL: [84, 64], '2XL': [90, 64], '3XL': [95, 66] } },
    },
  },
};
