// Share a Design Studio design as a link. The design choices are packed into
// the URL itself, so nothing is stored on the server and no login is needed
// to open it. The logo is NOT included (it stays on the designer's device).

const HEX = /^#[0-9a-f]{6}$/i;
const TEX = /^\/images\/textures\/[a-z0-9-]+\.jpg$/;
const SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];

const str = (v, max = 80) => (typeof v === 'string' ? v.slice(0, max) : '');
const hex = v => (typeof v === 'string' && HEX.test(v) ? v.toLowerCase() : '');
const tex = v => (typeof v === 'string' && TEX.test(v) ? v : '');
const qty = v => {
  const o = {};
  SIZES.forEach(s => { const n = Math.floor(Number(v && v[s]) || 0); o[s] = Math.min(1000000, Math.max(0, n)); });
  return o;
};

function toBase64Url(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromBase64Url(code) {
  const b64 = code.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '==='.slice((b64.length + 3) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
}

// Keep only known fields with safe values. Anything else is dropped.
export function cleanDesign(d, allowed = {}) {
  if (!d || typeof d !== 'object') return null;
  const e = d.extra && typeof d.extra === 'object' ? d.extra : {};
  const p = e.panels && typeof e.panels === 'object' ? e.panels : {};
  const st = e.style && typeof e.style === 'object' ? e.style : {};
  const pick = (v, list, dflt) => (list && list.includes(v) ? v : dflt);
  return {
    name: str(d.name),
    industry: str(d.industry, 60),
    garment: pick(d.garment, allowed.garments, 'Pair'),
    fabric: pick(d.fabric, allowed.fabrics, allowed.fabrics ? allowed.fabrics[0] : ''),
    colour: hex(d.colour) || '#0a1330',
    decoration: pick(d.decoration, allowed.decorations, 'None'),
    pattern: pick(d.pattern, ['Plain', 'Checks', 'Stripes'], 'Plain'),
    sizes: qty(d.sizes),
    rev: Math.min(999, Math.max(1, Math.floor(Number(d.rev)) || 1)),
    extra: {
      shirtColour: hex(e.shirtColour) || '#7fb2e5',
      skirtColour: hex(e.skirtColour), skirtTex: tex(e.skirtTex),
      pantFabric: pick(e.pantFabric, allowed.fabrics, ''), skirtFabric: pick(e.skirtFabric, allowed.fabrics, ''),
      ageGroup: pick(e.ageGroup, ['students', 'adults'], 'students'),
      zone: str(e.zone, 40), skipBranding: !!e.skipBranding,
      proofVersion: Math.min(999, Math.max(0, Math.floor(Number(e.proofVersion)) || 0)), proofApproved: !!e.proofApproved,
      shirtTex: tex(e.shirtTex),
      pantColour: hex(e.pantColour) || '#0a1330',
      pantTex: tex(e.pantTex),
      panels: { collar: hex(p.collar), sleeves: hex(p.sleeves), cuffs: hex(p.cuffs), pocket: hex(p.pocket), piping: hex(p.piping) },
      style: {
        collar: pick(st.collar, allowed.collars, allowed.collars ? allowed.collars[0] : ''),
        sleeve: pick(st.sleeve, ['Half', 'Full'], 'Half'),
        pocket: pick(st.pocket, allowed.pockets, 'Pointed'), button: hex(st.button) || '#f4f1e8',
        shirtPattern: pick(st.shirtPattern, ['Plain', 'Checks', 'Stripes'], 'Plain'),
        patternSize: pick(st.patternSize, ['Small', 'Medium', 'Large'], 'Medium'),
        patternColour: hex(st.patternColour) || '#ffffff',
        buttonStyle: /^(Round|Square)-(Small|Medium|Large)$/.test(st.buttonStyle) ? st.buttonStyle : 'Round-Medium',
        zipStyle: pick(st.zipStyle, ['None', 'Metal', 'Plastic'], 'None'),
        zipColour: hex(st.zipColour) || '#222222',
        boysBottom: pick(st.boysBottom, ['Trousers', 'Shorts'], 'Trousers'),
        tieOn: st.tieOn === true,
        tieColour: hex(st.tieColour) || '#7a1f2b',
        tiePattern: pick(st.tiePattern, ['Plain', 'Stripes'], 'Stripes'),
        tieStripe: hex(st.tieStripe) || '#e8dcc0',
        girlsBottom: pick(st.girlsBottom, ['Skirt', 'Trousers', 'Pinafore'], 'Skirt'),
        girlsBottom: pick(st.girlsBottom, ['Skirt', 'Trousers', 'Pinafore'], 'Skirt'),
      },
    },
  };
}

export function shareCode(design) {
  return toBase64Url(JSON.stringify(design));
}

export function readShareCode(code, allowed) {
  if (!code || code.length > 4000) return null;
  try { return cleanDesign(JSON.parse(fromBase64Url(code)), allowed); } catch { return null; }
}

export function shareUrl(design, origin = window.location.origin) {
  return `${origin}/design-studio?share=${shareCode(design)}`;
}
