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

// [x, y, width] of each lower garment. Height follows the picture shape.
const SPOT = {
  trousers: [56, WAIST_Y - 12, 88],
  shorts: [55, WAIST_Y - 4, 90],
  skirt: [29, WAIST_Y - 12, 140],
  pinafore: [60, 40, 80],
};
const ASPECT = { trousers: 88 / 204, shorts: 894 / 1115, skirt: 993 / 1109, pinafore: 738 / 1231 };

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

// Trousers / shorts / skirt: shirt tucked in (cut at the waist, bottom drawn over).
// Pinafore: drawn over the shirt.
export default function Figure2D({ bottom = 'Trousers', bottomColour, shirt = {} }) {
  const lower = bottom.toLowerCase();
  const name = SPOT[lower] ? lower : 'trousers';
  const tuck = name !== 'pinafore';
  const hw = { trousers: 40, shorts: 40, skirt: 36 }[name] || 36;
  const T = WAIST_Y - 24;
  const hx = { trousers: 56, shorts: 66, skirt: 58 }[name] || 56;
  const pts = `0,0 200,0 200,340 ${200 - hx},340 ${200 - hx},${WAIST_Y} ${hx},${WAIST_Y} ${hx},340 0,340`;
  return (
    <g>
      {tuck && <defs><clipPath id="tuck-clip"><polygon points={pts} /></clipPath></defs>}
      <g clipPath={tuck ? 'url(#tuck-clip)' : undefined}>
        <g transform={`translate(${SHIRT_T.x} ${SHIRT_T.y}) scale(${SHIRT_T.s})`}>
          <ShirtPhoto2D {...shirt} />
        </g>
      </g>
      <Piece name={name} colour={bottomColour} />
    </g>
  );
}