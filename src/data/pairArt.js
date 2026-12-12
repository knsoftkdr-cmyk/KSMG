// 2D school uniform set for the Design Studio "Pair" garment: shirt (half or full
// sleeves, collar / sleeve / cuff panel colours) over trousers (boys) or a pleated
// skirt (girls). Plain functions returning SVG markup, so they are easy to test.
// Each piece is drawn in its own 200 x 220 box, the same box the logo position uses.

const isLight = hex => {
  const n = parseInt(String(hex || '#000000').slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150;
};
const clean = v => String(v ?? '').replace(/[^a-zA-Z0-9_-]/g, '');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function inks(colour) {
  const light = isLight(colour);
  return {
    line: light ? 'rgba(0,0,0,0.30)' : 'rgba(255,255,255,0.32)',
    edge: light ? 'rgba(0,0,0,0.42)' : 'rgba(0,0,0,0.55)',
    btn: light ? '#f4f4f4' : '#e9e9e9',
    ink: light ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.20)',
  };
}

// Fill for one fabric piece: a texture photo, a drawn pattern, or the plain colour.
function fabricDefs(id, colour, pattern, tex) {
  const k = inks(colour);
  let defs = '';
  let fill = colour;
  if (tex) {
    defs += `<pattern id="tx-${id}" width="46" height="46" patternUnits="userSpaceOnUse"><image href="${esc(tex)}" width="46" height="46" preserveAspectRatio="xMidYMid slice"/></pattern>`;
    fill = `url(#tx-${id})`;
  } else if (pattern === 'Checks') {
    defs += `<pattern id="pt-${id}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="${colour}"/><rect width="12" height="5" fill="${k.ink}"/><rect width="5" height="12" fill="${k.ink}"/></pattern>`;
    fill = `url(#pt-${id})`;
  } else if (pattern === 'Stripes') {
    defs += `<pattern id="pt-${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${colour}"/><rect width="3" height="8" fill="${k.ink}"/></pattern>`;
    fill = `url(#pt-${id})`;
  }
  return { defs, fill, k };
}

// Shared light: shade at the sides, a soft highlight on top.
const SHADE = id => `<linearGradient id="sh-${id}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity="0.20"/><stop offset="0.25" stop-color="#000" stop-opacity="0"/><stop offset="0.7" stop-color="#fff" stop-opacity="0.08"/><stop offset="1" stop-color="#000" stop-opacity="0.22"/></linearGradient>
<linearGradient id="hl-${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.12"/><stop offset="0.45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.12"/></linearGradient>`;

const piece = (d, fill, k, id, extra = '') =>
  `<path d="${d}" fill="${fill}"/>` +
  `<path d="${d}" fill="url(#sh-${id})"/><path d="${d}" fill="url(#hl-${id})"/>${extra}` +
  `<path d="${d}" fill="none" stroke="${k.edge}" stroke-width="1.3" stroke-linejoin="round"/>`;
const line = (d, k, w = 1, dash = '') =>
  `<path d="${d}" fill="none" stroke="${k.line}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;

// ------------------------------------------------------------------ shirt
const SHIRT_BODY = 'M84 17 Q100 25 116 17 L150 29 Q146 54 144 80 Q146 140 145 197 Q123 209 100 205 Q77 209 55 197 Q54 140 56 80 Q54 54 50 29 Z';
const SLEEVE = {
  // right side of the picture; the left side is mirrored
  Half: { d: 'M150 29 Q166 36 180 58 L162 88 Q152 85 144 80 Q147 54 150 29 Z', cuff: 'M180 58 L162 88 L156.5 84.6 L174.5 54.6 Z', hem: 'M174.5 54.6 L156.5 84.6' },
  Full: { d: 'M150 29 Q168 37 177 58 L191 152 L169 157 L157 99 Q153 88 144 80 Q147 54 150 29 Z', cuff: 'M191 152 L169 157 L166.6 145 L188.8 140.4 Z', hem: 'M188.8 140.4 L166.6 145' },
};
const mirror = d => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${+(200 - x).toFixed(1)} ${y}`);

export function shirtSvg({ colour = '#7fb2e5', pattern = 'Plain', tex = '', sleeve = 'Half', panels = {}, id = 's' } = {}) {
  id = clean(id);
  const sl = SLEEVE[sleeve] || SLEEVE.Half;
  const main = fabricDefs(`${id}m`, colour, pattern, tex);
  const sleeveCol = panels.sleeves || '';
  const sv = sleeveCol ? fabricDefs(`${id}v`, sleeveCol, 'Plain', '') : main;
  const cuffCol = panels.cuffs || panels.sleeves || '';
  const cf = cuffCol ? fabricDefs(`${id}c`, cuffCol, 'Plain', '') : main;
  const cl = panels.collar ? fabricDefs(`${id}l`, panels.collar, 'Plain', '') : main;
  const k = main.k;

  const sleeves = [sl, { d: mirror(sl.d), cuff: mirror(sl.cuff), hem: mirror(sl.hem) }].map(s =>
    piece(s.d, sv.fill, sv.k, id) + piece(s.cuff, cf.fill, cf.k, id) + line(s.hem, cf.k, 0.8, '2 2')).join('');

  const collar =
    // back of the collar band, seen inside the neck
    piece('M84 17 Q100 9 116 17 Q100 23 84 17 Z', cl.fill, cl.k, id)
    + `<path d="M88 17 Q100 21 112 17 Q100 26 88 17 Z" fill="rgba(0,0,0,0.35)"/>`
    + piece('M100 29 L84 15 L75 22 L89 44 Z', cl.fill, cl.k, id)
    + piece('M100 29 L116 15 L125 22 L111 44 Z', cl.fill, cl.k, id)
    + line('M84 18 L78 22 L89 40', cl.k, 0.7, '2 2') + line('M116 18 L122 22 L111 40', cl.k, 0.7, '2 2');

  const placket = `<path d="M96 30 H104 V204 H96 Z" fill="rgba(0,0,0,0.05)"/>` + line('M96 30 V203', k, 0.9) + line('M104 30 V203', k, 0.9)
    + [50, 78, 106, 134, 162, 190].map(y => `<circle cx="100" cy="${y}" r="2.6" fill="${k.btn}" stroke="rgba(0,0,0,0.35)" stroke-width="0.6"/><circle cx="99.2" cy="${y - 0.6}" r="0.5" fill="rgba(0,0,0,0.45)"/><circle cx="100.8" cy="${y + 0.6}" r="0.5" fill="rgba(0,0,0,0.45)"/>`).join('');
  const pocket = piece('M110 64 H134 V88 L122 93 L110 88 Z', main.fill, k, id) + line('M110 69 H134', k, 0.8, '2 2');
  const body = piece(SHIRT_BODY, main.fill, k, id,
    line('M57 191 Q78 203 100 199 Q122 203 143 191', k, 0.8, '2 2')        // hem stitch
    + line('M52 34 Q100 46 148 34', k, 0.7)                               // yoke seam
    + line('M66 92 Q69 140 66 186', k, 0.6) + line('M134 92 Q131 140 134 186', k, 0.6)); // darts

  return `<defs>${SHADE(id)}${main.defs}${sv === main ? '' : sv.defs}${cf === main ? '' : cf.defs}${cl === main ? '' : cl.defs}</defs>`
    + sleeves + body + placket + pocket + collar;
}

// ------------------------------------------------------------------ trousers
export function trousersSvg({ colour = '#0a1330', tex = '', id = 't' } = {}) {
  id = clean(id);
  const f = fabricDefs(`${id}p`, colour, 'Plain', tex);
  const k = f.k;
  const legs = 'M56 22 H144 Q149 80 151 128 L155 212 H110 L101 96 Q100 92 99 96 L90 212 H45 L49 128 Q51 80 56 22 Z';
  return `<defs>${SHADE(id)}${f.defs}</defs>`
    + piece(legs, f.fill, k, id,
      line('M101 34 V84 Q100 92 94 92', k, 1)                                  // fly
      + line('M60 34 Q74 44 77 66', k, 1) + line('M140 34 Q126 44 123 66', k, 1) // pockets
      + line('M74 100 L67 210', k, 0.8) + line('M126 100 L133 210', k, 0.8)    // creases
      + line('M46 203 H90', k, 0.8, '2 2') + line('M110 203 H154', k, 0.8, '2 2'))
    + piece('M55 12 H145 L145 24 H55 Z', f.fill, k, id, line('M57 15 H143', k, 0.6, '2 2'))
    + [66, 88, 112, 134].map(x => `<rect x="${x}" y="10.5" width="4" height="16" rx="1" fill="${f.fill}" stroke="${k.edge}" stroke-width="0.8"/>`).join('')
    + `<circle cx="100" cy="18" r="2.2" fill="${k.btn}" stroke="rgba(0,0,0,0.4)" stroke-width="0.6"/>`;
}

// ------------------------------------------------------------------ skirt
export function skirtSvg({ colour = '#0a1330', tex = '', id = 'k' } = {}) {
  id = clean(id);
  const f = fabricDefs(`${id}p`, colour, 'Plain', tex);
  const k = f.k;
  const shape = 'M54 24 H146 L176 182 Q100 196 24 182 Z';
  const pleats = [-3, -2, -1, 0, 1, 2, 3].map(i => {
    const top = 100 + i * 13, bot = 100 + i * 21.5;
    return line(`M${top} 26 L${bot} ${189 - Math.abs(i) * 1.4}`, k, 0.9);
  }).join('');
  return `<defs>${SHADE(id)}${f.defs}</defs>`
    + piece(shape, f.fill, k, id, pleats + line('M27 176 Q100 190 173 176', k, 0.8, '2 2'))
    + piece('M53 13 H147 L147 26 H53 Z', f.fill, k, id, line('M55 16 H145', k, 0.6, '2 2'))
    + `<circle cx="138" cy="19.5" r="2.2" fill="${k.btn}" stroke="rgba(0,0,0,0.4)" stroke-width="0.6"/>`;
}

// ------------------------------------------------------------------ the set
// Layout of the 400 x 330 picture: boys on the left, girls on the right.
// The shirt sits at SHIRT_AT (translate + scale); the logo is drawn in shirt space.
export const PAIR_VIEWBOX = '0 0 400 330';
export const SHIRT_AT = { boy: { x: 12, y: 18, s: 0.88 }, girl: { x: 212, y: 18, s: 0.88 } };
const BOTTOM_AT = { boy: { x: 12, y: 136, s: 0.88 }, girl: { x: 212, y: 140, s: 0.88 } };
const at = p => `translate(${p.x} ${p.y}) scale(${p.s})`;

// logo(side) -> SVG markup for the logo in shirt space ('' for none)
export function pairSvg({ shirtColour, shirtPattern, shirtTex, pantColour, pantTex, skirtColour, skirtTex, sleeve, panels, id = 'pair', logo = () => '' } = {}) {
  id = clean(id);
  const shirt = side => `<g transform="${at(SHIRT_AT[side])}">${shirtSvg({ colour: shirtColour, pattern: shirtPattern, tex: shirtTex, sleeve, panels, id: `${id}${side}s` })}${logo(side)}</g>`;
  const label = (x, text) => `<text x="${x}" y="11" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="700" fill="currentColor" opacity="0.65">${text}</text>`;
  return `<ellipse cx="100" cy="322" rx="62" ry="5" fill="rgba(0,0,0,0.10)"/><ellipse cx="300" cy="318" rx="74" ry="6" fill="rgba(0,0,0,0.10)"/>`
    + shirt('boy') + `<g transform="${at(BOTTOM_AT.boy)}">${trousersSvg({ colour: pantColour, tex: pantTex, id: `${id}t` })}</g>`
    + shirt('girl') + `<g transform="${at(BOTTOM_AT.girl)}">${skirtSvg({ colour: skirtColour || pantColour, tex: skirtTex === undefined || skirtTex === null ? pantTex : skirtTex, id: `${id}k` })}</g>`
    + label(100, 'BOYS') + label(300, 'GIRLS');
}
