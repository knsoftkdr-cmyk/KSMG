// PLACEHOLDER values. Company to confirm real figures. Metres are per piece for size M.
export const MATERIALS = {
  Shirt:           { metres: 1.6, buttons: 8, zips: 0 },
  Trousers:        { metres: 1.3, buttons: 1, zips: 1 },
  Apron:           { metres: 0.9, buttons: 0, zips: 0 },
  Skirt:           { metres: 1.0, buttons: 1, zips: 1 },
  Pinafore:        { metres: 1.6, buttons: 2, zips: 1 },
  Blazer:          { metres: 2.2, buttons: 6, zips: 0 },
  'Scrub top':     { metres: 1.5, buttons: 0, zips: 0 },
  'Lab coat':      { metres: 2.2, buttons: 6, zips: 0 },
  'Chef coat':     { metres: 2.1, buttons: 10, zips: 0 },
  'Salon wear':    { metres: 1.8, buttons: 6, zips: 0 },
  'Nurse dress':   { metres: 2.0, buttons: 6, zips: 0 },
  'Housekeeping tunic': { metres: 1.6, buttons: 5, zips: 0 },
  Coverall:        { metres: 3.0, buttons: 0, zips: 1 },
  'Hi-vis jacket': { metres: 2.2, buttons: 0, zips: 1 },
  Gown:            { metres: 2.5, buttons: 0, zips: 1 },
  Jersey:          { metres: 1.4, buttons: 0, zips: 0 },
  'Polo shirt':    { metres: 1.5, buttons: 3, zips: 0 },
};

// Bigger sizes need more fabric (multiplier on the size M figure)
export const SIZE_FACTOR = { XS: 0.9, S: 0.95, M: 1, L: 1.05, XL: 1.1, '2XL': 1.2, '3XL': 1.3 };

// Extra fabric for cutting waste (8%)
export const WASTAGE = 0.08;

// sizes example: { S: 10, M: 20, L: 5 }
export function materialsFor(garment, sizes) {
  const m = MATERIALS[garment];
  if (!m) return null;
  let pieces = 0;
  let metres = 0;
  Object.entries(sizes || {}).forEach(([s, n]) => {
    const q = Number(n) || 0;
    pieces += q;
    metres += q * m.metres * (SIZE_FACTOR[s] || 1);
  });
  if (!pieces) return null;
  return {
    pieces,
    fabricMetres: Math.ceil(metres * (1 + WASTAGE)),
    buttons: pieces * m.buttons,
    zips: pieces * m.zips,
    labels: pieces,
  };
}