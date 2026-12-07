import { useEffect, useRef, useState } from 'react';

function hexToRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const okHex = h => /^#[0-9a-f]{6}$/i.test(h || '');
const lumOfC = cl => (cl[0] * 0.3 + cl[1] * 0.59 + cl[2] * 0.11) / 255;
const PERIOD = { Small: 9, Medium: 15, Large: 26 };

// One flat garment picture (skirt, pinafore, blazer) tinted to any colour,
// with optional checks or stripes. Fits inside the 200 x 220 preview.
export default function Flat2D({ name, colour, pattern = 'Plain', patternSize = 'Medium', patternColour = '#ffffff', trimColour = '' }) {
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
  return (
    <>
      {prev && <image href={prev.url} x={(200 - H * prev.ratio) / 2} y="5" width={H * prev.ratio} height={H} preserveAspectRatio="xMidYMid meet" />}
      <image key={out.url} className="f2d-fade" href={out.url} x={(200 - W) / 2} y="5" width={W} height={H} preserveAspectRatio="xMidYMid meet" />
    </>
  );
}