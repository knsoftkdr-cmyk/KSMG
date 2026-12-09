export const GARMENTS = ['Pair', 'Apron', 'Skirt', 'Pinafore', 'Blazer', 'Scrub top', 'Lab coat', 'Chef coat', 'Salon wear', 'Nurse dress', 'Housekeeping tunic', 'Coverall', 'Hi-vis jacket', 'Gown', 'Tie', 'Jersey', 'Polo shirt', 'Tracksuit', 'Sports shorts'];
export const FABRICS = ['Cotton', 'Poly-cotton blend', 'Polyester', 'To be advised by sales team'];
export const DECORATIONS = ['None', 'Embroidery', 'Screen print', 'Heat transfer'];
export const PATTERNS = ['Plain', 'Checks', 'Stripes'];
export const SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];

export function emptyDesign() {
  return {
    industry: '',
    garment: 'Pair',
    fabric: FABRICS[0],
    colour: '#0a1330',
    decoration: 'None',
    pattern: 'Plain',
    sizes: Object.fromEntries(SIZES.map(s => [s, 0])),
    extra: {},
  };
}

export function checkDesign(d) {
  const errors = [];
  if (!d || typeof d !== 'object') return ['Design is missing.'];
  if (!GARMENTS.includes(d.garment)) errors.push('Unknown garment: ' + d.garment);
  if (!FABRICS.includes(d.fabric)) errors.push('Unknown fabric: ' + d.fabric);
  if (!DECORATIONS.includes(d.decoration)) errors.push('Unknown decoration: ' + d.decoration);
  if (d.pattern && !PATTERNS.includes(d.pattern)) errors.push('Unknown pattern: ' + d.pattern);
  if (!/^#[0-9a-fA-F]{6}$/.test(d.colour || '')) errors.push('Colour must look like #aabbcc');
  const sizes = d.sizes || {};
  Object.keys(sizes).forEach(s => {
    if (!SIZES.includes(s)) errors.push('Unknown size: ' + s);
    else if (!(Number(sizes[s]) >= 0)) errors.push('Quantity for ' + s + ' must be 0 or more');
  });
  return errors;
}