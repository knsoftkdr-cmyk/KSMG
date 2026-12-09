import { useEffect, useRef, useState } from 'react';

function hexToRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const okHex = h => /^#[0-9a-f]{6}$/i.test(h || '');
const lumOfC = cl => (cl[0] * 0.3 + cl[1] * 0.59 + cl[2] * 0.11) / 255;
const PERIOD = { Small: 9, Medium: 15, Large: 26 };

// Pockets and buttons are drawn on top of the picture, in the picture's own pixels
// (picture is 800 wide). Tune the numbers here if something looks off.
const PSCALE = { Small: 0.8, Medium: 1, Large: 1.1 };
const BSCALE = { Small: 0.75, Medium: 1, Large: 1.3 };
// Nurse dress picture is 800 x 1200. x = centre line, ys = button heights, r = button radius.
const BUTTONS = {
  'nurse-dress': { x: 400, ys: [300, 410, 520, 630, 740, 850], r: 12 },
};
// Pocket outline: Square (straight), Rounded (round bottom corners) or Pointed (V bottom).
function pocketPath(x, y, w, h, kind, r) {
  if (kind === 'Pointed') {
    const m = h * 0.2;
    return `M${x} ${y}H${x + w}V${y + h - m}L${x + w / 2} ${y + h}L${x} ${y + h - m}Z`;
  }
  const R = kind === 'Rounded' ? Math.min(w * 0.28, h * 0.3) : r * 0.35;
  return `M${x} ${y}H${x + w}V${y + h - R}Q${x + w} ${y + h} ${x + w - R} ${y + h}H${x + R}Q${x} ${y + h} ${x} ${y + h - R}Z`;
}
// x, y, width, height, corner. Nurse dress: first = chest pocket, then the two lower pockets.
const POCKETS = {
  'nurse-dress': [[452, 330, 100, 115, 16], [222, 730, 125, 165, 16], [453, 730, 125, 165, 16]],
  'housekeeping-tunic': [[172, 700, 138, 186, 12], [490, 700, 138, 186, 12]],
};

// One flat garment picture (skirt, pinafore, blazer, nurse dress...) tinted to any colour,
// with optional checks or stripes. Fits inside the 200 x 220 preview.
// pocketCount (nurse dress): None / Two / Three. buttonColour: '' = no drawn buttons.
export default function Flat2D({ name, colour, pattern = 'Plain', patternSize = 'Medium', patternColour = '#ffffff', trimColour = '', pocketColour = '', pocketSize = 'Medium', pocketShape = 'Square', pocketCount = 'None', buttonColour = '', buttonSize = 'Medium', buttonShape = 'Round' }) {
  const [out, setOut] = useState(null);
  const [prev, setPrev] = useState(null);
  const last = useRef(null);

  useEffect(() => {
    let off = false;
    const im = new Image();
    im.onload = () => {
      if (off) return;
      const w = im.naturalWidth, h = im.naturalHeight;
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, w, h);
      const p = d.data;
      const base = hexToRgb(okHex(colour) ? colour : '#0a1330');
      const trim = okHex(trimColour) ? hexToRgb(trimColour) : null;
      const pcol = hexToRgb(okHex(patternColour) ? patternColour : '#ffffff');
      const per = PERIOD[patternSize] || 15;
      const band = per * 0.3;
      const sx = w / 800;
      for (let k = 0; k < w * h; k++) {
        const o = k * 4;
        if (p[o + 3] === 0) continue;
        const lum = (p[o] + p[o + 1] + p[o + 2]) / 765;
        const f = 0.3 + 0.7 * Math.min(1, lum / 0.82);
        let col = base;
        if (pattern === 'Stripes' || pattern === 'Checks') {
          const X = (k % w) / sx, Y = ((k / w) | 0) / sx;
          if (pattern === 'Stripes') {
            if ((X % per) < band) col = pcol;
          } else {
            const vb = (X % per) < per * 0.5;
            const hb = (Y % per) < per * 0.5;
            if (vb && hb) col = pcol;
            else if (vb || hb) col = col.map((cc, t) => Math.round(cc * 0.45 + pcol[t] * 0.55));
          }
        }
        const dark = lumOfC(col) < 0.3;
        const wt = trim ? Math.max(0, Math.min(1, (0.5 - lum) / 0.15)) : 0;
        const ft = 0.7 + 0.3 * Math.min(1, lum / 0.35);
        const trimDark = trim && lumOfC(trim) < 0.3;
        for (let t = 0; t < 3; t++) {
          const v = dark ? col[t] + (1 - f) * 190 : col[t] * f;
          let r = v;
          if (wt > 0) {
            const tv = trimDark ? trim[t] + (1 - ft) * 190 : trim[t] * ft;
            r = v * (1 - wt) + tv * wt;
          }
          p[o + t] = Math.max(0, Math.min(255, r));
        }
      }
      x.putImageData(d, 0, 0);
      const nx = { url: c.toDataURL('image/png'), ratio: w / h };
      setPrev(last.current); last.current = nx; setOut(nx);
    };
    im.src = `/images/2d/${name}.webp`;
    return () => { off = true; };
  }, [name, colour, pattern, patternSize, patternColour, trimColour]);

  if (!out) return null;
  const H = 210;
  const W = H * out.ratio;
  const x0 = (200 - W) / 2;
  const s = W / 800;
  const changed = pocketSize !== 'Medium' || pocketShape !== 'Square';
  let pk = null;
  if (name === 'nurse-dress') {
    if (pocketCount === 'Two') pk = POCKETS[name].slice(1);
    else if (pocketCount === 'Three') pk = POCKETS[name];
  } else if (okHex(pocketColour) || changed) {
    pk = POCKETS[name] || null;
  }
  const fillC = okHex(pocketColour) ? pocketColour : (okHex(colour) ? colour : '#0a1330');
  const dark = lumOfC(hexToRgb(fillC)) < 0.3;
  const k = PSCALE[pocketSize] || 1;
  const bt = okHex(buttonColour) && BUTTONS[name] ? BUTTONS[name] : null;
  const bk = BSCALE[buttonSize] || 1;
  const bdark = okHex(buttonColour) && lumOfC(hexToRgb(buttonColour)) < 0.3;
  return (
    <>
      {prev && <image href={prev.url} x={(200 - H * prev.ratio) / 2} y="5" width={H * prev.ratio} height={H} preserveAspectRatio="xMidYMid meet" />}
      <image key={out.url} className="f2d-fade" href={out.url} x={x0} y="5" width={W} height={H} preserveAspectRatio="xMidYMid meet" />
      {bt && bt.ys.map((by, i) => {
        const r = bt.r * bk * s;
        const cx = x0 + bt.x * s, cy = 5 + by * s;
        const st = bdark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.4)';
        return buttonShape === 'Square'
          ? <rect key={'b' + i} x={cx - r} y={cy - r} width={r * 2} height={r * 2} rx={r * 0.15} fill={buttonColour} stroke={st} strokeWidth="0.5" />
          : <circle key={'b' + i} cx={cx} cy={cy} r={r} fill={buttonColour} stroke={st} strokeWidth="0.5" />;
      })}
      {pk && pk.map(([px, py, pw, ph, r], i) => {
        const w2 = pw * k, h2 = ph * k, nx = px + (pw - w2) / 2, ny = py + (ph - h2) / 2;
        return (
          <g key={i}>
            <path d={pocketPath(x0 + nx * s, 5 + ny * s, w2 * s, h2 * s, pocketShape, r * s)} fill={fillC} stroke={dark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.4)'} strokeWidth="0.5" />
            <line x1={x0 + (nx + 6) * s} y1={5 + (ny + h2 * 0.14) * s} x2={x0 + (nx + w2 - 6) * s} y2={5 + (ny + h2 * 0.14) * s} stroke={dark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)'} strokeWidth="0.4" />
          </g>
        );
      })}
    </>
  );
}