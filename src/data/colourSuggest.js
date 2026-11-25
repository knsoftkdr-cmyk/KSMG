// Simple colour pairing rules (no AI). Colours match the Design Studio swatches.
const PAIRS = {
  '#0a1330': [['White', '#ffffff'], ['Sky blue', '#7fb2e5'], ['Grey', '#8b8f98'], ['Khaki', '#b8a77a']],
  '#ffffff': [['Navy', '#0a1330'], ['Black', '#1a1a1a'], ['Grey', '#8b8f98'], ['Khaki', '#b8a77a']],
  '#7fb2e5': [['Navy', '#0a1330'], ['Grey', '#8b8f98'], ['Khaki', '#b8a77a'], ['Black', '#1a1a1a']],
  '#8b8f98': [['Navy', '#0a1330'], ['Black', '#1a1a1a'], ['White', '#ffffff'], ['Maroon', '#7a1f2b']],
  '#7a1f2b': [['Grey', '#8b8f98'], ['Black', '#1a1a1a'], ['Khaki', '#b8a77a'], ['Navy', '#0a1330']],
  '#1f6b4a': [['Khaki', '#b8a77a'], ['Black', '#1a1a1a'], ['Grey', '#8b8f98'], ['Navy', '#0a1330']],
  '#1a1a1a': [['White', '#ffffff'], ['Grey', '#8b8f98'], ['Khaki', '#b8a77a'], ['Sky blue', '#7fb2e5']],
  '#b8a77a': [['Navy', '#0a1330'], ['Black', '#1a1a1a'], ['Maroon', '#7a1f2b'], ['Green', '#1f6b4a']],
};

const LIGHT = [['Navy', '#0a1330'], ['Black', '#1a1a1a'], ['Grey', '#8b8f98'], ['Maroon', '#7a1f2b']];
const DARK = [['White', '#ffffff'], ['Sky blue', '#7fb2e5'], ['Grey', '#8b8f98'], ['Khaki', '#b8a77a']];

// brightness 0 (dark) to 255 (light)
function brightness(hex) {
  const h = (hex || '').replace('#', '');
  if (h.length !== 6) return 128;
  const n = parseInt(h, 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

// Returns up to 4 [name, hex] suggestions that go well with the given colour
export function suggestColours(hex) {
  const key = (hex || '').toLowerCase();
  if (PAIRS[key]) return PAIRS[key];
  return brightness(key) > 140 ? LIGHT : DARK;
}

// Find the closest swatch colour that has pairing rules
export function nearestKey(hex) {
  const toRgb = h => { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const [r, g, b] = toRgb(hex);
  let best = '#0a1330';
  let bd = Infinity;
  Object.keys(PAIRS).forEach(k => {
    const [r2, g2, b2] = toRgb(k);
    const d = (r - r2) ** 2 + (g - g2) ** 2 + (b - b2) ** 2;
    if (d < bd) { bd = d; best = k; }
  });
  return best;
}

// Average colour of an image (used for fabric textures)
export function averageColour(url) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 16; c.height = 16;
        const x = c.getContext('2d');
        x.drawImage(img, 0, 0, 16, 16);
        const d = x.getImageData(0, 0, 16, 16).data;
        let r = 0, g = 0, b = 0, n = 0;
        for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
        const h = v => Math.round(v / n).toString(16).padStart(2, '0');
        resolve('#' + h(r) + h(g) + h(b));
      } catch { resolve(''); }
    };
    img.onerror = () => resolve('');
    img.src = url;
  });
}