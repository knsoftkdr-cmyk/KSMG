import { useEffect, useState } from 'react';

function hexToRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const okHex = h => /^#[0-9a-f]{6}$/i.test(h || '');
const lumOf = cl => (cl[0] * 0.3 + cl[1] * 0.59 + cl[2] * 0.11) / 255;

const BTN_R = { Small: 9, Medium: 12, Large: 15 };
const PERIOD = { Small: 9, Medium: 15, Large: 26 };
const TILE = 100;
const mir = (n, m) => { const q = ((n % (2 * m)) + 2 * m) % (2 * m); return q < m ? q : 2 * m - 1 - q; };

function pocketPath(kind) {
  if (/round/i.test(kind)) return 'M700 430 H880 V540 Q880 600 790 600 Q700 600 700 540 Z';
  if (/squar|flat/i.test(kind)) return 'M700 430 H880 V600 H700 Z';
  return 'M700 430 H880 V560 L790 612 L700 560 Z';
}

function load(src) {
  return new Promise(res => {
    if (!src) return res(null);
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => res(null);
    im.src = src;
  });
}

// Flat shirt image: body tinted to any colour or fabric texture, optional checks
// or stripes, contrast panels from a mask, buttons and pocket drawn on top.
export default function ShirtPhoto2D({
  colour, sleeve = 'Half', pocket = 'Pointed', panels = {},
  buttonColour = '#f4f1e8', buttonStyle = 'Round-Medium',
  pattern = 'Plain', patternSize = 'Medium', patternColour = '#ffffff', texture = '',
}) {
  const kind = /full/i.test(sleeve) ? 'full' : 'half';
  const [imgs, setImgs] = useState(null);
  const [url, setUrl] = useState('');

  useEffect(() => {
    let off = false;
    Promise.all([
      load(`/images/2d/shirt-${kind}.webp`),
      load(`/images/2d/shirt-${kind}-mask.png`),
      load(texture),
    ]).then(([a, m, t]) => { if (!off && a) setImgs({ a, m, t }); });
    return () => { off = true; };
  }, [kind, texture]);

  const pc = [panels.collar, panels.sleeves, panels.cuffs, panels.pocket, panels.piping].join('|');

  useEffect(() => {
    if (!imgs) return;
    const { a: img, m: maskImg, t: texImg } = imgs;
    const w = img.naturalWidth, h = img.naturalHeight;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, w, h);
    const p = d.data;

    let region = null;
    if (maskImg) {
      const mc = document.createElement('canvas');
      mc.width = w; mc.height = h;
      const mx = mc.getContext('2d', { willReadFrequently: true });
      mx.drawImage(maskImg, 0, 0, w, h);
      region = mx.getImageData(0, 0, w, h).data;
    }

    let tex = null, tw = 0, th = 0;
    if (texImg) {
      const tc = document.createElement('canvas');
      tc.width = tw = texImg.naturalWidth; tc.height = th = texImg.naturalHeight;
      const tx = tc.getContext('2d', { willReadFrequently: true });
      tx.drawImage(texImg, 0, 0);
      tex = tx.getImageData(0, 0, tw, th).data;
    }

    const bg = new Uint8Array(w * h);
    const stack = [];
    const isW = k => p[k * 4] > 240 && p[k * 4 + 1] > 240 && p[k * 4 + 2] > 240;
    const push = k => { if (!bg[k] && isW(k)) { bg[k] = 1; stack.push(k); } };
    for (let a = 0; a < w; a++) { push(a); push((h - 1) * w + a); }
    for (let b = 0; b < h; b++) { push(b * w); push(b * w + w - 1); }
    while (stack.length) {
      const k = stack.pop();
      const cx = k % w, cy = (k / w) | 0;
      if (cx > 0) push(k - 1);
      if (cx < w - 1) push(k + 1);
      if (cy > 0) push(k - w);
      if (cy < h - 1) push(k + w);
    }

    // mask ids: 0 body, 1 collar, 2 sleeves, 3 cuffs, 4 piping
    const base = okHex(colour) ? colour : '#7fb2e5';
    const own = [false, okHex(panels.collar), okHex(panels.sleeves), okHex(panels.cuffs), okHex(panels.piping)];
    const hexFor = [base, panels.collar, panels.sleeves, panels.cuffs, panels.piping].map(v => (okHex(v) ? v : base));
    const cols = hexFor.map(hexToRgb);
    const darks = cols.map(cl => lumOf(cl) < 0.3);
    const pcol = hexToRgb(okHex(patternColour) ? patternColour : '#ffffff');
    const pdark = lumOf(pcol) < 0.3;
    const per = PERIOD[patternSize] || 20;
    const band = per * 0.3;
    const sx = w / 800;

    for (let k = 0; k < w * h; k++) {
      const o = k * 4;
      if (bg[k]) { p[o + 3] = 0; continue; }
      const id = region ? Math.min(4, region[o]) : 0;
      const lum = (p[o] + p[o + 1] + p[o + 2]) / 765;
      const f = 0.3 + 0.7 * Math.min(1, lum / 0.82);
      const px = k % w, py = (k / w) | 0;
      let col = cols[id] || cols[0];
      let dark = darks[id];
      let useTex = false;

      if (!own[id]) {
        if (tex) {
          const cw = Math.floor(tw * 0.7), ch = Math.floor(th * 0.7);
          const ox = Math.floor(tw * 0.15), oy = Math.floor(th * 0.15);
          const fu = (Math.abs(px - w / 2) / (TILE * sx)) * cw, fv = (py / (TILE * sx)) * ch;
          const u0 = Math.floor(fu), v0 = Math.floor(fv), du = fu - u0, dv = fv - v0;
          const i0 = ox + mir(u0, cw), i1 = ox + mir(u0 + 1, cw), j0 = oy + mir(v0, ch), j1 = oy + mir(v0 + 1, ch);
          const a = (j0 * tw + i0) * 4, b = (j0 * tw + i1) * 4, c2 = (j1 * tw + i0) * 4, d2 = (j1 * tw + i1) * 4;
          col = [0, 1, 2].map(t => tex[a + t] * (1 - du) * (1 - dv) + tex[b + t] * du * (1 - dv) + tex[c2 + t] * (1 - du) * dv + tex[d2 + t] * du * dv);
          useTex = true;
        } else if (pattern === 'Stripes' || pattern === 'Checks') {
          const X = px / sx, Y = py / sx;
          if (pattern === 'Stripes') {
            if ((X % per) < band) { col = pcol; dark = pdark; }
          } else {
            const vb = (X % per) < per * 0.5;
            const hb = (Y % per) < per * 0.5;
            if (vb && hb) { col = pcol; dark = pdark; }
            else if (vb || hb) { col = col.map((cc, t) => Math.round(cc * 0.45 + pcol[t] * 0.55)); }
          }
        }
      }

      if (useTex) {
        const g = 0.4 + 0.6 * Math.min(1, lum / 0.84);
        for (let t = 0; t < 3; t++) p[o + t] = Math.max(0, Math.min(255, col[t] * g));
      } else {
        for (let t = 0; t < 3; t++) {
          const val = dark ? col[t] + (1 - f) * 190 : col[t] * f;
          p[o + t] = Math.max(0, Math.min(255, val));
        }
      }
      p[o + 3] = 255;
    }
    x.putImageData(d, 0, 0);
    setUrl(c.toDataURL('image/png'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imgs, colour, pc, pattern, patternSize, patternColour]);

  if (!url) return null;
  const c0 = hexToRgb(okHex(colour) ? colour : '#7fb2e5');
  const isDark = !texture && pattern === 'Plain' && lumOf(c0) < 0.3;
  const line = isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.55)';
  const [shape, size] = buttonStyle.split('-');
  const r = BTN_R[size] || 12;
  const ys = [0, 1, 2, 3, 4].map(i => 330 + i * 180);
  const noPocket = /^(none|no)/i.test(pocket);
  const pocketFill = okHex(panels.pocket) ? panels.pocket : 'none';

  return (
    <svg x="0" y="10" width="200" height="200" viewBox="0 0 1254 1254">
      <image href={url} x="0" y="0" width="1254" height="1254" />
      {!noPocket && (/two/i.test(pocket) ? [false, true] : [false]).map(m => (
        <g key={String(m)} transform={m ? 'translate(1224,0) scale(-1,1)' : undefined}>
          <path d={pocketPath(pocket)} fill={pocketFill} stroke={line} strokeWidth="5" />
          <line x1="700" y1="458" x2="880" y2="458" stroke={line} strokeWidth="4" />
        </g>
      ))}
      {ys.map(y => shape === 'Square'
        ? <rect key={y} x={612 - r} y={y - r} width={r * 2} height={r * 2} fill={buttonColour} stroke="rgba(0,0,0,0.5)" strokeWidth="3" />
        : <circle key={y} cx="612" cy={y} r={r} fill={buttonColour} stroke="rgba(0,0,0,0.5)" strokeWidth="3" />)}
    </svg>
  );
}