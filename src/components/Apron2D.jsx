import { useEffect, useState } from 'react';

function hexToRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const okHex = h => /^#[0-9a-f]{6}$/i.test(h || '');
const PERIOD = { Small: 9, Medium: 15, Large: 26 };
const lumOfC = cl => (cl[0] * 0.3 + cl[1] * 0.59 + cl[2] * 0.11) / 255;

// Pocket outline: Square, Rounded or Pointed bottom.
function pocketPath(bx, by, bw, bh, shape) {
  const r = Math.min(bw * 0.22, bh * 0.4);
  if (shape === 'Rounded') {
    return `M${bx} ${by} H${bx + bw} V${by + bh - r} Q${bx + bw} ${by + bh} ${bx + bw - r} ${by + bh} H${bx + r} Q${bx} ${by + bh} ${bx} ${by + bh - r} Z`;
  }
  if (shape === 'Pointed') {
    const m = bh * 0.2;
    return `M${bx} ${by} H${bx + bw} V${by + bh - m} L${bx + bw / 2} ${by + bh} L${bx} ${by + bh - m} Z`;
  }
  return `M${bx} ${by} H${bx + bw} V${by + bh} H${bx} Z`;
}

// Flat apron picture tinted to any colour, with optional checks or stripes,
// and an optional pocket (shape and colour).
export default function Apron2D({ pocket = 'One', pocketShape = 'Square', pocketColour = '', colour, pattern = 'Plain', patternSize = 'Medium', patternColour = '#ffffff' }) {
  const [url, setUrl] = useState('');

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
        for (let t = 0; t < 3; t++) {
          const v = dark ? col[t] + (1 - f) * 190 : col[t] * f;
          p[o + t] = Math.max(0, Math.min(255, v));
        }
      }
      x.putImageData(d, 0, 0);
      setUrl(c.toDataURL('image/png'));
    };
    im.src = '/images/2d/apron.webp';
    return () => { off = true; };
  }, [colour, pattern, patternSize, patternColour]);

  if (!url) return null;
  const own = okHex(pocketColour);
  const c0 = hexToRgb(own ? pocketColour : (okHex(colour) ? colour : '#0a1330'));
  const isDark = (own || pattern === 'Plain') && lumOfC(c0) < 0.3;
  const line = isDark ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.5)';
  const boxes = pocket === 'Two' ? [[60.6, 122.6, 32.4, 30.7], [106.6, 122.6, 32.4, 30.7]] : pocket === 'One' ? [[67.4, 124.3, 65, 39.2]] : [];
  return (
    <g>
      <image href={url} x="38.4" y="5" width="123.2" height="210" preserveAspectRatio="xMidYMid meet" />
      {boxes.map(([bx, by, bw, bh]) => (
        <g key={bx}>
          <path d={pocketPath(bx, by, bw, bh, pocketShape)} fill={own ? pocketColour : 'rgba(0,0,0,0.05)'} stroke={line} strokeWidth="0.7" />
          <line x1={bx} y1={by + 3} x2={bx + bw} y2={by + 3} stroke={line} strokeWidth="0.5" />
        </g>
      ))}
    </g>
  );
}