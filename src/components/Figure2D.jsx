import { useEffect, useState } from 'react';
import ShirtPhoto2D from './ShirtPhoto2D.jsx';

function hexToRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const okHex = h => /^#[0-9a-f]{6}$/i.test(h || '');

const SHIRT_T = { x: 22, y: 0, s: 0.78 };

// Shirt is cut at WAIST_Y, bottom garment starts a little above it (tucked in).
const WAIST_Y = 138;

// [x, y, width] of each garment. Height follows the picture shape.
// Keep x + width / 2 = 100 so everything stays centred.
const SPOT = {
  trousers: [56, WAIST_Y - 12, 88],
  shorts: [50, WAIST_Y - 8, 100],
  skirt: [29, WAIST_Y - 12, 140],
  pinafore: [34, 26, 132],
  blazer: [25, 6, 150],
};
const ASPECT = { trousers: 88 / 204, shorts: 894 / 1115, skirt: 993 / 1109, pinafore: 738 / 1231, blazer: 1093 / 1205 };

// Half width of the hidden shirt part at the waist (smaller = narrower).
const HIDE = { trousers: 56, shorts: 46, skirt: 58 };

function Piece({ name, colour }) {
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
      const col = hexToRgb(okHex(colour) ? colour : '#0a1330');
      const dark = (col[0] * 0.3 + col[1] * 0.59 + col[2] * 0.11) / 255 < 0.3;
      for (let o = 0; o < p.length; o += 4) {
        if (p[o + 3] === 0) continue;
        const lum = (p[o] + p[o + 1] + p[o + 2]) / 765;
        const f = 0.3 + 0.7 * Math.min(1, lum / 0.82);
        for (let t = 0; t < 3; t++) {
          const v = dark ? col[t] + (1 - f) * 190 : col[t] * f;
          p[o + t] = Math.max(0, Math.min(255, v));
        }
      }
      x.putImageData(d, 0, 0);
      setUrl(c.toDataURL('image/png'));
    };
    im.src = `/images/2d/${name}.webp`;
    return () => { off = true; };
  }, [name, colour]);

  const [px, py, pw] = SPOT[name];
  return url ? <image href={url} x={px} y={py} width={pw} height={pw / ASPECT[name]} preserveAspectRatio="none" /> : null;
}

function Tie({ colour, pattern, stripe }) {
  const c = okHex(colour) ? colour : '#7a1f2b';
  const s = okHex(stripe) ? stripe : '#e8dcc0';
  const knot = 'M93.5 29 H102.5 L104 37 H92 Z';
  const body = 'M92.5 37 H103.5 L108 100 L98 110 L88 100 Z';
  return (
    <g>
      <defs><clipPath id="tie-clip"><path d={body} /></clipPath></defs>
      <path d={body} fill={c} />
      {pattern === 'Stripes' && (
        <g clipPath="url(#tie-clip)" stroke={s} strokeWidth="2.5">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
            <line key={i} x1="84" y1={36 + i * 8} x2="112" y2={22 + i * 8} />
          ))}
        </g>
      )}
      <path d={body} fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth="0.8" />
      <path d={knot} fill={c} stroke="rgba(0,0,0,0.45)" strokeWidth="0.8" />
      <path d={knot} fill="rgba(0,0,0,0.18)" />
    </g>
  );
}

// Trousers / shorts / skirt: shirt tucked in (cut at the waist, bottom drawn over).
// Pinafore: drawn over the shirt (only the shirt below the sleeves is hidden at the sides).
// Blazer: only the V area of the shirt shows.
export default function Figure2D({ bottom = 'Trousers', bottomColour, shirt = {}, tie = {}, blazer = {} }) {
  const lower = bottom.toLowerCase();
  const name = SPOT[lower] ? lower : 'trousers';
  const tuck = name !== 'pinafore';
  const hx = HIDE[name] || 56;
  let pts = `0,0 200,0 200,340 ${200 - hx},340 ${200 - hx},${WAIST_Y} ${hx},${WAIST_Y} ${hx},340 0,340`;
  if (!tuck) pts = '0,0 200,0 200,84 160,84 134,100 138,340 66,340 62,100 40,84 0,84';
  if (blazer.on) pts = `80,0 120,0 120,${WAIST_Y} 80,${WAIST_Y}`;
  return (
    <g>
      <defs><clipPath id="tuck-clip"><polygon points={pts} /></clipPath></defs>
      <g clipPath="url(#tuck-clip)">
        <g transform={`translate(${SHIRT_T.x} ${SHIRT_T.y}) scale(${SHIRT_T.s})`}>
          <ShirtPhoto2D {...shirt} />
        </g>
      </g>
      {tie.on && <g transform="translate(2 0)"><Tie colour={tie.colour} pattern={tie.pattern} stripe={tie.stripe} /></g>}
      <Piece name={name} colour={bottomColour} />
      {blazer.on && <Piece name="blazer" colour={blazer.colour} />}
    </g>
  );
}