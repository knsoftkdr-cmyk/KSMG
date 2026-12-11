// import { useState, useMemo, useEffect, lazy, Suspense } from 'react';
import { useState, useMemo, useEffect, useRef, lazy, Suspense, Component } from 'react';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import { fabricSpec, FABRIC_FIELDS, COLLAR_STYLES, SLEEVE_STYLES } from '../data/fabrics.js';
import { shareUrl, readShareCode } from '../services/share.js';
import { submitEnquiry } from '../services/enquiries.js';
import { notifyCustomer } from '../services/notify.js';
import { INDUSTRIES, industryName } from '../data/industries.js';
import usePageMeta from '../hooks/usePageMeta.js';
import { useAuth } from '../services/auth.jsx';
import { listDesigns, saveDesign, deleteDesign, updateDesign, listVersions } from '../services/designs.js';
import { estimate, setRates } from '../data/pricing.js';
import { getSetting } from '../services/settings.js';
import { useFeatures } from '../services/features.js';
import GarmentArt, { PairArt } from '../components/GarmentArt.jsx';
import { PAIR_VIEWBOX, SHIRT_AT } from '../data/pairArt.js';
import SizeAdvisor from '../components/SizeAdvisor.jsx';
import { downloadTechPack } from '../services/techpack.js';
import { gLabel, SET_PIECES, TEMPLATES, LOGO_ZONES, FRONT_ZONES, LOGO_PRESETS, toMm, AGE_GROUPS, sideLabel, texInfo } from '../data/studioData.js';
import { artworkSig, proofStatus, makeArtworkProofPdf } from '../services/artworkProof.js';
import { loadCatalogue, lookTitle, collectionName, fabricCode } from '../services/catalogue.js';
import SizeImport from '../components/SizeImport.jsx';
import SizeCharts from '../components/SizeCharts.jsx';
import { getAll as getAllProducts } from '../services/db.js';
const Garment3D = lazy(() => import('../components/Garment3D.jsx'));
const GARMENTS = ['Pair', 'Apron', 'Skirt', 'Pinafore', 'Blazer', 'Scrub top', 'Lab coat', 'Chef coat', 'Salon wear', 'Coverall', 'Hi-vis jacket', 'Gown'];
const FABRICS = ['Cotton', 'Poly-cotton blend', 'Polyester', 'To be advised by sales team'];
const COLOURS = [
  ['Navy', '#0a1330'], ['White', '#ffffff'], ['Sky blue', '#7fb2e5'], ['Grey', '#8b8f98'],
  ['Maroon', '#7a1f2b'], ['Green', '#1f6b4a'], ['Black', '#1a1a1a'], ['Khaki', '#b8a77a'],
];

const DECORATION = ['None', 'Embroidery', 'Screen print', 'Heat transfer'];
const SHIRT_TEX = [
  ['Oxford 001', '/images/textures/oxford-001.jpg'],
  ['Oxford 002', '/images/textures/oxford-002.jpg'],
  ['Oxford 003', '/images/textures/oxford-003.jpg'],
  ['Oxford 004', '/images/textures/oxford-004.jpg'],
  ['Oxford 005', '/images/textures/oxford-005.jpg'],
  ['Modesto 001', '/images/textures/modesto-001.jpg'],
  ['Modesto 002', '/images/textures/modesto-002.jpg'],
  ['Modesto 003', '/images/textures/modesto-003.jpg'],
  ['Blue Check', '/images/textures/blue-check.jpg'],
  ['Volume 901', '/images/textures/volume-901.jpg'],
  ['Blue Green Plaid', '/images/textures/blue-green-plaid.jpg'],
  ['Navy Plaid', '/images/textures/navy-plaid.jpg'],
  ['Red Plaid', '/images/textures/red-plaid.jpg'],
  ['Teal Check', '/images/textures/teal-check.jpg'],
  ['Volume 9006', '/images/textures/volume-9006.jpg'],
  ['Volume 9007', '/images/textures/volume-9007.jpg'],
  ['Volume 9008', '/images/textures/volume-9008.jpg'],
  ['Volume 9009', '/images/textures/volume-9009.jpg'],
  ['Tartan Red Green', '/images/textures/tartan-red-green.jpg'],
  ['Cashmoney 544', '/images/textures/cashmoney-544.jpg'],
  ['Blue Stripe', '/images/textures/blue-stripe.jpg'],
  ['Lilac Stripe', '/images/textures/lilac-stripe.jpg'],
  ['Cromax 25001', '/images/textures/cromax-25001.jpg'],
  ['Chicago 19208', '/images/textures/chicago-19208.jpg'],
  ['Chicago 19204', '/images/textures/chicago-19204.jpg'],
  ['Chicago 19207', '/images/textures/chicago-19207.jpg'],
    ['Red Gingham', '/images/textures/red-gingham.jpg'],
  ['Atlanta 12005', '/images/textures/atlanta-12005.jpg'],
  ['I-Boston 13009', '/images/textures/i-boston-13009.jpg'],
  ['Hawaii 15002', '/images/textures/hawaii-15002.jpg'],
];
const PANT_TEX = [
  ['Square Box 201', '/images/textures/square-box-201.jpg'],
  ['Swiss Denim 104', '/images/textures/swiss-denim-104.jpg'],
  ['Majestica 002', '/images/textures/majestica-002.jpg'],
  ['Swiss Denim 106', '/images/textures/swiss-denim-106.jpg'],
  ['Belinda Raymond Blue', '/images/textures/belinda-raymond-blue.jpg'],
  ['Scottish 005', '/images/textures/scottish-005.jpg'],
  ['Marcus 003', '/images/textures/marcus-003.jpg'],
  ['Brown Twill', '/images/textures/brown-twill.jpg'],
  ['Black Dot', '/images/textures/black-dot.jpg'],
  ['Navy Plain', '/images/textures/navy-plain.jpg'],
  ['Scottish 013', '/images/textures/scottish-013.jpg'],
  ['Hacker 008', '/images/textures/hacker-008.jpg'],
  ['Kings Crown 907', '/images/textures/kings-crown-907.jpg'],
  ['Black Twill', '/images/textures/black-twill.jpg'],
  ['Kings Crown 908', '/images/textures/kings-crown-908.jpg'],
  ['Cody 005', '/images/textures/cody-005.jpg'],
  ['Day of Joy', '/images/textures/day-of-joy.jpg'],
  ['Dark Teal', '/images/textures/dark-teal.jpg'],
  ['Scottish 002', '/images/textures/scottish-002.jpg'],
  ['Navy Plain 2', '/images/textures/navy-plain-2.jpg'],
  ['Black Pinstripe', '/images/textures/black-pinstripe.jpg'],
  ['Dark Herringbone', '/images/textures/dark-herringbone.jpg'],
  ['Hacker 003', '/images/textures/hacker-003.jpg'],
  ['Scottish 016', '/images/textures/scottish-016.jpg'],
  ['Square Box 203', '/images/textures/square-box-203.jpg'],
  ['Belinda R Blue', '/images/textures/belinda-r-blue.jpg'],
];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];
const DRAFT_KEY = 'ksmg-studio-draft';
const STEPS = ['style', 'colour', 'logo', 'sizes'];
const STEP_NAMES = ['Style', 'Colour', 'Logo', 'Sizes'];
const EMPTY_QTY = { XS: 0, S: 0, M: 0, L: 0, XL: 0, '2XL': 0, '3XL': 0 };
const EMPTY_PQ = { mShirt: EMPTY_QTY, mPant: EMPTY_QTY, fShirt: EMPTY_QTY, fSkirt: EMPTY_QTY };

const LOGO_POS = {
  Shirt: [118, 50], Pair: [106, 58], Trousers: [108, 28], Apron: [85, 80], Skirt: [105, 40], Pinafore: [84, 75],
  Blazer: [120, 60], 'Scrub top': [116, 52], 'Lab coat': [118, 60], 'Chef coat': [118, 52],
  'Salon wear': [114, 48], Coverall: [116, 48], 'Hi-vis jacket': [118, 56], Gown: [116, 50],
};

const LOGO_START = { dx: 0, dy: 0, size: 32, rot: 0 };
const NO_PANELS = { collar: '', sleeves: '', cuffs: '' };
const PANEL_PARTS = [['collar', 'Collar'], ['sleeves', 'Sleeves'], ['cuffs', 'Cuffs / sleeve hem']];

// One row of colour choices for a contrast panel ('' = same as the shirt).
function PanelRow({ label, value, onChange }) {
  return (
    <div className="ds-panel-row">
      <span>{label}</span>
      <div className="ds-swatches ds-swatches-sm">
        <button type="button" className={!value ? 'sw sw-same on' : 'sw sw-same'} aria-pressed={!value}
          title="Same as shirt" aria-label={`${label}: same as shirt`} onClick={() => onChange('')}>=</button>
        {COLOURS.map(([n, c]) => (
          <button key={n} type="button" title={n} aria-label={`${label} ${n}`} aria-pressed={value === c}
            className={value === c ? 'sw on' : 'sw'} style={{ background: c }} onClick={() => onChange(c)} />
        ))}
        <label className="sw-pick" title="Pick any colour">
          <span aria-hidden="true">+</span>
          <input type="color" value={value || '#ffffff'} aria-label={`${label}: pick any colour`} onChange={e => onChange(e.target.value)} />
        </label>
      </div>
    </div>
  );
}

function Chip({ colour, tex }) {
  const st = { display: 'inline-block', width: 24, height: 24, borderRadius: '50%', border: '1px solid #999', verticalAlign: 'middle' };
  return tex
    ? <img src={tex.replace('/textures/', '/textures/thumbs/')} alt="" width="24" height="24" style={{ ...st, objectFit: 'cover' }} />
    : <span style={{ ...st, background: colour }} />;
}

class Boundary extends Component {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  componentDidCatch(e) { console.error('3D failed', e); if (this.props.onFail) this.props.onFail(); }
  render() { return this.state.bad ? null : this.props.children; }
}
export default function DesignStudio() {
  usePageMeta('Custom Design Studio', 'Create a conceptual uniform design with your colours and logo, then request a technical review and quotation.');
  const [industry, setIndustry] = useState(INDUSTRIES[0].slug);
  const [garment, setGarment] = useState('Pair');
  const [fabric, setFabric] = useState(FABRICS[0]);
  const [colour, setColour] = useState(COLOURS[0][1]);
  const [decoration, setDecoration] = useState('None');
  const [pattern, setPattern] = useState('Plain');
  const [shirtColour, setShirtColour] = useState('#7fb2e5');
    const [shirtPattern, setShirtPattern] = useState('Plain');
  const [pantColour, setPantColour] = useState('#0a1330');
  const [shirtTex, setShirtTex] = useState('');
  const [pantTex, setPantTex] = useState('');
  // Skirt can differ from the trousers: '' / null means "same as trousers".
  const [skirtColour, setSkirtColour] = useState('');
  const [skirtTex, setSkirtTex] = useState(null);
  const [pantFabric, setPantFabric] = useState('');
  const [skirtFabric, setSkirtFabric] = useState('');
  const [ageGroup, setAgeGroup] = useState('students');
  const [zone, setZone] = useState(LOGO_ZONES[0]);
  const [skipBranding, setSkipBranding] = useState(false);
  const [logoName, setLogoName] = useState('');
  const [proofs, setProofs] = useState([]);
  const [fabCmp, setFabCmp] = useState([]);
  const [reviewed, setReviewed] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [draftRev, setDraftRev] = useState(1);
  const [draftMsg, setDraftMsg] = useState('');
  const [draft, setDraft] = useState(() => { try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch { return null; } });
  const dragRef = useRef(null);
  const [fromLook, setFromLook] = useState(null);
  const [tab, setTab] = useState('style');
  const [part, setPart] = useState('shirt');
  // School shirt options (Pair): contrast panels, collar and sleeve style.
  const [panels, setPanels] = useState(NO_PANELS);
  const [collarStyle, setCollarStyle] = useState(COLLAR_STYLES[0]);
  const [sleeve, setSleeve] = useState(SLEEVE_STYLES[0]);
  const setPanel = (k, v) => setPanels(p => ({ ...p, [k]: v }));
  const panelsOn = Object.values(panels).some(Boolean);
  // Fabric details: typical values, or KSMG's own from the 'fabrics' setting.
  const [fabricOwn, setFabricOwn] = useState(null);
  useEffect(() => { getSetting('fabrics').then(r => { if (r) setFabricOwn(r); }).catch(() => {}); }, []);
  const fspec = fabricSpec(fabric, fabricOwn);
  useEffect(() => {
    if (garment === 'Shirt') { setShirtColour(colour); setShirtPattern(pattern); }
    else if (garment === 'Trousers') { setPantColour(colour); }
  }, [garment, colour, pattern]);
  const changeGarment = g => {
    if (g === 'Shirt') { setColour(shirtColour); setPattern(shirtPattern); }
    else if (g === 'Trousers') { setColour(pantColour); setPattern('Plain'); }
    else { setPattern('Plain'); }
    if (g === 'Pair') setMode('3d');
    setGarment(g);
  };
  const [mode, setMode] = useState('2d');
  const features = useFeatures();
  const threeOn = features.on.threeD;
  useEffect(() => { if (!threeOn) setMode('2d'); }, [threeOn]);
  const [logoPos, setLogoPos] = useState(LOGO_START);
  // Pair view: the girls shirt has its own logo position, set separately.
  const [logoPosGirl, setLogoPosGirl] = useState(LOGO_START);
  const [logoFor, setLogoFor] = useState('boy');
  const editGirl = garment === 'Pair' && logoFor === 'girl';
  const editPos = editGirl ? logoPosGirl : logoPos;
  const setEditPos = editGirl ? setLogoPosGirl : setLogoPos;
  const [logoUrl, setLogoUrl] = useState('');
  const [logoOk, setLogoOk] = useState(false);
  const [qtyOther, setQty] = useState(EMPTY_QTY);
  const [pq, setPq] = useState(EMPTY_PQ);
  const [gender, setGender] = useState('male');
  const qty = useMemo(() => garment === 'Pair' ? SIZES.reduce((o, s) => ({ ...o, [s]: Object.values(pq).reduce((a, g) => a + (Number(g[s]) || 0), 0) }), {}) : qtyOther, [garment, pq, qtyOther]);
  const { user } = useAuth();
  const [designs, setDesigns] = useState([]);
  const [dname, setDname] = useState('');
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [cmp, setCmp] = useState([]);
  const [cmp3d, setCmp3d] = useState(false);
  const [spec, setSpec] = useState({ gsm: '', composition: '', width: '', finish: '', chest: '', length: '', sleeve: '', notes: '' });
  // 3D preview as a small JPEG on white (keeps the PDF light and the shape correct).
  const snapshot = c => {
    try {
      const k = Math.min(1, 700 / Math.max(c.width, c.height));
      const out = document.createElement('canvas');
      out.width = Math.round(c.width * k); out.height = Math.round(c.height * k);
      const x = out.getContext('2d');
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, out.width, out.height);
      x.drawImage(c, 0, 0, out.width, out.height);
      return { src: out.toDataURL('image/jpeg', 0.85), w: out.width, h: out.height };
    } catch { return null; }
  };
  const makeTechPack = () => {
    const previews = threeOn && mode === '3d'
      ? [...document.querySelectorAll('.g3d canvas')].slice(0, 2).map(snapshot).filter(Boolean)
      : [];
    const d = { name: dname.trim() || 'Current design', industry, garment, fabric, colour, decoration, pattern, sizes: qty, extra: { ...designExtra(), pairQty: pq } };
    downloadTechPack(d, (INDUSTRIES.find(i => i.slug === industry) || {}).name, { spec, fabricSpec: fspec, logoUrl: logoOk !== 'bad' ? logoUrl : '', previews, meta: specMeta() }).catch(() => setMsg('Could not create the tech pack.'));
  };
  const uid = user?.id;

  // Everything about the design that is not a top-level column.
  const designExtra = () => ({
    shirtColour, shirtTex, pantColour, pantTex,
    panels, style: { collar: collarStyle, sleeve },
    skirtColour, skirtTex, pantFabric, skirtFabric, ageGroup, zone, skipBranding, proofs: proofs.slice(-10),
  });
  const loadExtra = e => {
    if (e.shirtColour) setShirtColour(e.shirtColour);
    setShirtTex(e.shirtTex || '');
    if (e.pantColour) setPantColour(e.pantColour);
    setPantTex(e.pantTex || '');
    setSkirtColour(e.skirtColour || '');
    setSkirtTex(e.skirtTex ? e.skirtTex : (e.skirtColour ? '' : null));
    setPantFabric(FABRICS.includes(e.pantFabric) ? e.pantFabric : '');
    setSkirtFabric(FABRICS.includes(e.skirtFabric) ? e.skirtFabric : '');
    setAgeGroup(e.ageGroup === 'adults' ? 'adults' : 'students');
    setZone(LOGO_ZONES.includes(e.zone) ? e.zone : LOGO_ZONES[0]);
    setSkipBranding(!!e.skipBranding);
    setProofs(Array.isArray(e.proofs) ? e.proofs.slice(-10) : []);
    setPanels({ ...NO_PANELS, ...(e.panels || {}) });
    const st = e.style || {};
    setCollarStyle(COLLAR_STYLES.includes(st.collar) ? st.collar : COLLAR_STYLES[0]);
    setSleeve(SLEEVE_STYLES.includes(st.sleeve) ? st.sleeve : SLEEVE_STYLES[0]);
  };

  // Pricing rates from Supabase
  const [, setRatesTick] = useState(0);
  useEffect(() => {
    getSetting('pricing').then(r => { if (r) { setRates(r); setRatesTick(t => t + 1); } }).catch(() => {});
  }, []);

  // Version history
  const [editId, setEditId] = useState(null);
  const [versions, setVersions] = useState([]);
  const loadVersions = id => listVersions(id).then(setVersions).catch(() => setVersions([]));
  const newDesign = () => { setEditId(null); setDname(''); setVersions([]); setMsg(''); };
  const restoreVersion = v => {
    const s = v.snapshot;
    setIndustry(s.industry); setGarment(GARMENTS.includes(s.garment) ? s.garment : 'Pair');
    setFabric(s.fabric); setColour(s.colour); setDecoration(s.decoration); setPattern(s.pattern || 'Plain');
    setQty({ ...EMPTY_QTY, ...s.sizes });
    const e = s.extra || {};
    setPq(e.pairQty || { ...EMPTY_PQ, mShirt: { ...EMPTY_QTY, ...s.sizes } });
    loadExtra(e);
    setMsg(`Loaded version ${v.version}. Click Update design to keep it.`);
  };

  // Undo / redo
  const [hist, setHist] = useState({ list: [], i: -1 });
  const snap = useMemo(() => ({ industry, garment, fabric, colour, decoration, pattern, qty, shirtColour, shirtTex, pantColour, pantTex, panels, collarStyle, sleeve }), [industry, garment, fabric, colour, decoration, pattern, qty, shirtColour, shirtTex, pantColour, pantTex, panels, collarStyle, sleeve]);
  useEffect(() => {
    const t = setTimeout(() => setHist(h => {
      if (h.i >= 0 && JSON.stringify(h.list[h.i]) === JSON.stringify(snap)) return h;
      const list = [...h.list.slice(0, h.i + 1), snap].slice(-50);
      return { list, i: list.length - 1 };
    }), 400);
    return () => clearTimeout(t);
  }, [snap]);
  const applySnap = s => {
    setIndustry(s.industry); setGarment(s.garment); setFabric(s.fabric); setColour(s.colour);
    setDecoration(s.decoration); setPattern(s.pattern); setQty(s.qty);
    if (s.shirtColour) setShirtColour(s.shirtColour);
    setShirtTex(s.shirtTex || '');
    if (s.pantColour) setPantColour(s.pantColour);
    setPantTex(s.pantTex || '');
    setPanels(s.panels || NO_PANELS);
    if (s.collarStyle) setCollarStyle(s.collarStyle);
    if (s.sleeve) setSleeve(s.sleeve);
  };
  const undo = () => { if (hist.i > 0) { applySnap(hist.list[hist.i - 1]); setHist(h => ({ ...h, i: h.i - 1 })); } };
  useEffect(() => { setReviewed(false); }, [snap, logoUrl, zone, skipBranding, pantFabric, skirtFabric, skirtColour, skirtTex]);
  const redo = () => { if (hist.i < hist.list.length - 1) { applySnap(hist.list[hist.i + 1]); setHist(h => ({ ...h, i: h.i + 1 })); } };

  const loadDesigns = () => listDesigns().then(setDesigns).catch(() => setMsg('Could not load your saved designs.'));
  useEffect(() => { if (uid) loadDesigns(); else setDesigns([]); }, [uid]);

  const save = async () => {
    const name = dname.trim();
    if (!name) return setMsg('Give your design a name first.');
    if (name.length > 80) return setMsg('Name can have at most 80 characters.');
    setSaving(true);
    try {
            const payload = { name, industry, garment, fabric, colour, decoration, pattern, sizes: qty, extra: { ...designExtra(), pairQty: pq } };
      if (editId) {
        await updateDesign(editId, payload);
        setMsg('Design updated. The old version is kept in history.');
        await loadVersions(editId);
      } else {
        await saveDesign(payload);
        setDname(''); setMsg('Design saved.');
      }
      await loadDesigns();
    } catch (e) {
      setMsg(/row-level|policy/i.test(e?.message || '') ? 'You can save at most 20 designs. Delete one first.' : 'Could not save the design.');
    }
    setSaving(false);
  };

const openDesign = d => {
  setIndustry(d.industry);
  setGarment(GARMENTS.includes(d.garment) ? d.garment : 'Pair');
  setFabric(d.fabric);
  setColour(d.colour);
  setDecoration(d.decoration);
  setPattern(d.pattern || 'Plain');
  setQty({ ...EMPTY_QTY, ...d.sizes });
  const e = d.extra || {};
  setPq(e.pairQty || { ...EMPTY_PQ, mShirt: { ...EMPTY_QTY, ...d.sizes } });
  loadExtra(e);
  setEditId(d.id);
  setDname(d.name);
  loadVersions(d.id);
  setMsg(`Opened "${d.name}".`);
  window.scrollTo({ top: 0, behavior: 'smooth' });
};
  const removeDesign = async d => {
    if (!window.confirm(`Delete "${d.name}"?`)) return;
    try {
      await deleteDesign(d.id);
      if (editId === d.id) newDesign();
      setMsg('Design deleted.');
      await loadDesigns();
    } catch { setMsg('Could not delete the design.'); }
  };

  const total = useMemo(() => Object.values(qty).reduce((a, b) => a + (Number(b) || 0), 0), [qty]);
  const colourName = (COLOURS.find(c => c[1] === colour) || ['Custom ' + colour])[0];
  const price = estimate({ garment: garment === 'Pair' ? 'Shirt' : garment, fabric, decoration, pattern, total });
  const [order, setOrder] = useState([]);
const addToOrder = () => {
  if (total < 1) return setMsg('Enter sizes and quantities first.');
  setOrder(o => [...o, { id: Date.now(), garment, colour, colourName, pattern, fabric, decoration, sizes: { ...qty }, total, hasLogo: !!logoUrl }]);
  setQty(EMPTY_QTY); setPq(EMPTY_PQ);
  setMsg(`${gLabel(garment)} added to your order.`);
};
const removeFromOrder = id => setOrder(o => o.filter(x => x.id !== id));
const orderTotal = order.reduce((a, l) => a + l.total, 0);
const orderLines = order.map(l => {
  const p = estimate({ garment: l.garment, fabric: l.fabric, decoration: l.decoration, pattern: l.pattern, total: orderTotal });
  return { ...l, unitNet: p ? p.unitNet : 0, discount: p ? p.discount : 0, lineTotal: p ? p.unitNet * l.total : 0 };
});
const orderSum = orderLines.reduce((a, l) => a + l.lineTotal, 0);
  const strokeColour = colour === '#ffffff' ? '#999' : 'rgba(0,0,0,0.35)';
  const [lx, ly] = LOGO_POS[garment];
  const indName = (INDUSTRIES.find(i => i.slug === industry) || {}).name || industry;
  const colourLabel = c => (COLOURS.find(x => x[1] === c) || ['', c])[0] || c;

  // ---- Studio v2: revision, artwork proof, bottoms, progress ----
  const rev = editId ? versions.length + 1 : draftRev;
  const artSig = artworkSig({ hasLogo: !!logoUrl, logoName, zone, decoration, skipped: skipBranding, pos: logoPos, posGirl: garment === 'Pair' ? logoPosGirl : null });
  const pst = proofStatus(proofs, artSig);
  const isSkirt = part === 'skirt';
  const bColour = isSkirt ? (skirtColour || pantColour) : pantColour;
  const bTex = isSkirt ? (skirtTex === null ? pantTex : skirtTex) : pantTex;
  const setBColour = v => (isSkirt ? setSkirtColour(v) : setPantColour(v));
  const setBTex = v => (isSkirt ? setSkirtTex(v) : setPantTex(v));
  const stepIdx = STEPS.indexOf(tab);
  const fabricLine = garment === 'Pair' ? `shirt ${fabric}, trousers ${pantFabric || fabric}, skirt ${skirtFabric || pantFabric || fabric}` : fabric;
  const brandLine = skipBranding ? 'Branding skipped (no logo or decoration)' : logoUrl ? `${zone}, about ${toMm(logoPos.size)} mm, ${decoration}` : 'No logo added';
  const primary = (() => {
    if (stepIdx >= 0 && stepIdx < 3) return { label: `Next: ${STEP_NAMES[stepIdx + 1]}`, act: () => setTab(STEPS[stepIdx + 1]) };
    if (total < 1) return { label: 'Enter sizes to continue', act: () => { setTab('sizes'); document.querySelector('.ds-sizes input')?.focus(); } };
    if (!reviewed) return { label: 'Review design summary', act: () => { setReviewed(true); setSummaryOpen(true); } };
    return null;
  })();
  const curSel = () => {
    const pick = (tex, list, hex, who) => {
      if (tex) { const n = (list.find(t => t[1] === tex) || ['', ''])[0]; const i = texInfo(n); return { who, label: `${who}: ${n}`, name: i.name, code: i.code, pattern: i.pattern, tex, colour: '' }; }
      return { who, label: `${who}: ${colourLabel(hex)}`, name: colourLabel(hex), code: '-', pattern: garment === 'Pair' ? 'Plain colour' : pattern, tex: '', colour: hex };
    };
    if (garment !== 'Pair') return pick('', [], colour, gLabel(garment));
    return part === 'shirt' ? pick(shirtTex, SHIRT_TEX, shirtColour, 'Shirt') : pick(bTex, PANT_TEX, bColour, isSkirt ? 'Skirt' : 'Trousers');
  };
  const addCompare = c => setFabCmp(l => [...l.filter(x => x.label !== c.label), c].slice(-3));
  const swatchLink = () => {
    const items = fabCmp.length ? fabCmp : [curSel()];
    return `/quote?samples=1&swatch=${encodeURIComponent(items.map(c => `${c.label}${c.code !== '-' ? ` (code ${c.code})` : ''}`).join('; '))}`;
  };
  const specMeta = () => ({
    rev, approval: skipBranding ? 'No artwork (branding skipped)' : pst.text,
    placement: skipBranding || !logoUrl ? 'No logo' : zone, size: logoUrl && !skipBranding ? `${toMm(logoPos.size)} mm x ${toMm(logoPos.size)} mm` : '-',
    fabrics: garment === 'Pair' ? [['Shirt fabric', fabric], ['Trousers fabric', pantFabric || fabric], ['Skirt fabric', skirtFabric || pantFabric || fabric]] : [['Fabric', fabric]],
  });

  // Shirt style lines for the quote text and approvals (school set only).
  const shirtStyleLines = () => {
    if (garment !== 'Pair') return [];
    const pl = PANEL_PARTS.filter(([k]) => panels[k]).map(([k, n]) => `${n} ${colourLabel(panels[k])}`);
    return [
      `Shirt collar: ${collarStyle}`,
      `Shirt sleeves: ${sleeve}`,
      `Contrast panels: ${pl.length ? pl.join(', ') : 'none'}`,
    ];
  };

  // ---- Share link (#53) ----
  const [params] = useSearchParams();
  const location = useLocation();
  const [shareMsg, setShareMsg] = useState('');
  const link = () => shareUrl({ name: dname.trim(), industry, garment, fabric, colour, decoration, pattern, sizes: qty, rev, extra: { ...designExtra(), proofVersion: proofs.length, proofApproved: pst.kind === 'approved' } });
  const copyLink = async () => {
    const url = link();
    try { await navigator.clipboard.writeText(url); setShareMsg('Link copied. Paste it in WhatsApp, email or chat.'); }
    catch { window.prompt('Copy this link:', url); }
  };
  const nativeShare = async () => {
    try { await navigator.share({ title: 'Uniform design from KSMG Design Studio', text: 'Please review this uniform design.', url: link() }); }
    catch { /* cancelled */ }
  };

  // Coming from a product page or the compare page (?product=<id>): carry its SKU and compatible options.
  const [fromProduct, setFromProduct] = useState(null);
  useEffect(() => {
    const pid = params.get('product');
    if (!pid || params.get('share')) return;
    getAllProducts('products').then(all => {
      const p = all.find(x => x.id === pid);
      if (!p) return;
      setFromProduct(p);
      if (INDUSTRIES.some(i => i.slug === p.industry)) setIndustry(p.industry);
      const gl = `${p.name || ''} ${p.category || ''}`.toLowerCase();
      const g = GARMENTS.find(x => x !== 'Pair' && gl.includes(x.toLowerCase().split(' ')[0]));
      if (g) setGarment(g);
      const fl = (p.fabric || '').toLowerCase();
      const f = fl.includes('poly') && fl.includes('cotton') ? FABRICS[1] : fl.includes('cotton') ? FABRICS[0] : fl.includes('poly') ? FABRICS[2] : '';
      if (f) setFabric(f);
      setDecoration(p.embroidery ? 'Embroidery' : p.print ? 'Screen print' : 'None');
      setDname(old => old || `Based on SKU ${p.sku || p.name}`);
    }).catch(() => {});
    // Run once for the link the page was opened with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Deep links: ?template=<id>, ?step=<style|colour|logo|sizes>, ?look=<catalogue id> (carries the catalogue design into the quote).
  useEffect(() => {
    if (params.get('share')) return;
    const t = TEMPLATES.find(x => x.id === params.get('template'));
    if (t) applyTemplate(t);
    if (STEPS.includes(params.get('step'))) setTab(params.get('step'));
    const lid = params.get('look');
    if (!lid) return;
    loadCatalogue().then(data => {
      const l = data.looks.find(x => x.id === lid);
      if (!l) return;
      const roles = (l.f || []).map(f => f.role);
      setFromLook({ id: l.id, title: lookTitle(l, data), collection: collectionName(data, l.c), fabrics: (l.f || []).map(f => `${f.role}: ${fabricCode(f)}${f.d ? ` (${f.d})` : ''}`) });
      const sec = (l.s || [])[0];
      if (INDUSTRIES.some(i => i.slug === sec)) setIndustry(sec);
      if (roles.includes('Shirt') && roles.some(r => /trousers|skirt/i.test(r))) setGarment('Pair');
      else if (roles.includes('Shirt')) setGarment('Shirt');
      setDname(old => old || `Based on catalogue ${l.id}`);
    }).catch(() => {});
    // Run once for the link the page was opened with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Opening a shared link fills the studio with that design.
  const [shared, setShared] = useState(null);
  useEffect(() => {
    const code = params.get('share');
    if (!code) return;
    const d = readShareCode(code, { garments: GARMENTS, fabrics: FABRICS, decorations: DECORATION, collars: COLLAR_STYLES });
    if (!d) { setMsg('This share link is not valid or is incomplete.'); return; }
    setIndustry(INDUSTRIES.some(i => i.slug === d.industry) ? d.industry : INDUSTRIES[0].slug);
    setGarment(d.garment); setFabric(d.fabric); setColour(d.colour);
    setDecoration(d.decoration); setPattern(d.pattern);
    setQty({ ...EMPTY_QTY, ...d.sizes });
    setPq({ ...EMPTY_PQ, mShirt: { ...EMPTY_QTY, ...d.sizes } });
    loadExtra(d.extra);
    setMode('3d');
    setShared(d);
    // Run once for the link the page was opened with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- Customer approval (#54): sent to the KSMG team as a request ----
  const [ap, setAp] = useState({ name: '', org: '', note: '' });
  const [apBusy, setApBusy] = useState(false);
  const [apDone, setApDone] = useState(null);
  const [apErr, setApErr] = useState('');
  const sendApproval = async answer => {
    if (ap.name.trim().length < 2) return setApErr('Please enter your name.');
    if (answer === 'changes' && ap.note.trim().length < 3) return setApErr('Please write what should change.');
    if (ap.note.length > 2000) return setApErr('Notes can have at most 2000 characters.');
    setApErr(''); setApBusy(true);
    const lines = [
      answer === 'approve' ? 'DESIGN APPROVED by the customer.' : 'CHANGES REQUESTED by the customer.',
      ap.note.trim() ? `Customer notes: ${ap.note.trim()}` : '',
      '',
      `Design: ${shared?.name || 'Shared design'} (Rev ${shared?.rev || 1})`,
      `Industry: ${indName}`,
      `Garment: ${gLabel(garment)}`,
      `Fabric: ${fabric}`,
      ...shirtStyleLines(),
      `Decoration: ${decoration}`,
      `Total quantity: ${total}`,
      `Design link: ${window.location.href}`,
    ].filter((l, i) => l || i === 2);
    try {
      const id = await submitEnquiry({
        name: ap.name.trim(), organisation: ap.org.trim(), industry: indName, email: user.email, phone: '',
        quantity: total > 0 ? String(total) : '', location: '', neededBy: '', message: lines.join('\n'),
      }, `Design approval: ${answer === 'approve' ? 'approved' : 'changes requested'}`);
      notifyCustomer('request_received', { rfqId: id }); // confirmation email; failure must not block the page
      setApDone({ id, answer });
    } catch {
      setApErr('Could not send. Please try again.');
    }
    setApBusy(false);
  };

  const rememberDesign = () => {
    const ind = INDUSTRIES.find(i => i.slug === industry);
    const sizeText = SIZES.filter(s => qty[s] > 0).map(s => `${s}: ${qty[s]}`).join(', ') || 'not entered yet';
    const text = [
      'Design from Design Studio (conceptual preview, for technical review):',
      fromLook ? `Based on catalogue design ${fromLook.id}: ${fromLook.title} (${fromLook.collection}). Fabric codes: ${fromLook.fabrics.join('; ') || 'to be confirmed'}` : null,
      fromProduct ? `Based on product: ${fromProduct.name}${fromProduct.sku ? ` (SKU ${fromProduct.sku})` : ''}` : null,
      `Industry: ${ind ? ind.name : industry}`,
      `Garment: ${gLabel(garment)}`,
      `Colour: ${colourName}`,
      `Revision: Rev ${rev}`,
      `Pattern: ${pattern}`,
      `Fabric: ${fabricLine}`,
      ...shirtStyleLines(),
      `Branding: ${brandLine}`,
      !skipBranding && logoUrl ? `Artwork proof: ${pst.text}` : null,
      `Decoration: ${decoration}`,
      `Logo: ${logoUrl ? 'yes (will share the file separately)' : 'none'}`,
      `Sizes: ${sizeText}`,
      `Total quantity: ${total}`,
      price ? `Estimated price (indicative): Rs ${price.unitNet} per piece, about Rs ${price.total} in total` : 'Estimated price: not calculated',
    ].filter(Boolean).join('\n');
    const orderText = orderLines.map((l, i) => `${i + 1}. ${gLabel(l.garment)} | ${l.colourName} | ${l.pattern} | ${l.fabric} | ${l.decoration} | Logo: ${l.hasLogo ? 'yes' : 'none'} | Sizes: ${SIZES.filter(s => l.sizes[s] > 0).map(s => `${s}: ${l.sizes[s]}`).join(', ')} | Qty: ${l.total}${l.unitNet ? ` | about Rs ${l.unitNet} per piece` : ''}`).join('\n');
    const fullText = order.length > 0
      ? `Order from Design Studio (conceptual preview, for technical review):\nIndustry: ${ind ? ind.name : industry}\n${orderText}\nTotal quantity: ${orderTotal}\nEstimated total (indicative): Rs ${orderSum}`
      : text;
    try { sessionStorage.setItem('ksmg-design', JSON.stringify({ text: fullText, total: order.length > 0 ? orderTotal : total, industry: ind ? ind.name : '' })); } catch { /* ignore */ }
  };

  const applyTemplate = t => {
    const x = t.set;
    if (x.industry) setIndustry(x.industry);
    setGarment(x.garment); setFabric(x.fabric); setPattern('Plain'); setPart('shirt');
    if (x.garment === 'Pair') {
      setShirtColour(x.shirtColour); setPantColour(x.pantColour); setShirtTex(''); setPantTex(''); setSkirtColour(''); setSkirtTex(null);
      setPanels({ ...NO_PANELS, ...(x.panels || {}) }); setSleeve(x.sleeve); setMode(threeOn ? '3d' : '2d');
    } else { setColour(x.colour); }
    setMsg(`Template applied: ${t.group}, ${t.name}. Adjust anything you like.`);
  };
  const duplicateDesign = async d => {
    try { await saveDesign({ ...d, name: `${d.name} (copy)`.slice(0, 80) }); setMsg(`Duplicated "${d.name}". Open the copy to make a variant.`); await loadDesigns(); }
    catch (e) { setMsg(/row-level|policy/i.test(e?.message || '') ? 'You can save at most 20 designs. Delete one first.' : 'Could not duplicate the design.'); }
  };
  const saveVariant = async () => {
    const name = `${dname.trim() || 'Design'} (variant)`.slice(0, 80);
    try { await saveDesign({ name, industry, garment, fabric, colour, decoration, pattern, sizes: qty, extra: { ...designExtra(), pairQty: pq } }); setMsg(`Saved "${name}" as a new design. The one you are editing is unchanged.`); await loadDesigns(); }
    catch (e) { setMsg(/row-level|policy/i.test(e?.message || '') ? 'You can save at most 20 designs. Delete one first.' : 'Could not save the variant.'); }
  };
  const saveDraft = () => {
    const d = { at: Date.now(), name: dname, industry, garment, fabric, colour, decoration, pattern, qtyOther, pq, extra: designExtra(), rev: draftRev + 1 };
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); setDraft(d); setDraftRev(draftRev + 1); setDraftMsg('Draft saved on this device. The logo file is not kept; add it again when you return.'); }
    catch { setDraftMsg('Could not save the draft on this device.'); }
  };
  const resumeDraft = () => {
    const d = draft; if (!d) return;
    setIndustry(d.industry); setGarment(GARMENTS.includes(d.garment) ? d.garment : 'Pair'); setFabric(d.fabric); setColour(d.colour);
    setDecoration(d.decoration); setPattern(d.pattern || 'Plain'); setQty({ ...EMPTY_QTY, ...d.qtyOther }); setPq(d.pq || EMPTY_PQ);
    loadExtra(d.extra || {}); setDname(d.name || ''); setDraftRev(d.rev || 1); setDraftMsg('Draft loaded.'); setDraft(null);
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
  };
  const discardDraft = () => { try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ } setDraft(null); };
  const sampleSet = () => {
    if (garment === 'Pair') setPq(o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Object.fromEntries(SIZES.map(sz => [sz, (Number(v[sz]) || 0) + 1]))])));
    else setQty(o => Object.fromEntries(SIZES.map(sz => [sz, (Number(o[sz]) || 0) + 1])));
    setMsg('Added one sample piece of every size for fitting.');
  };
  const snapshotPreview = () => (threeOn && mode === '3d' ? [...document.querySelectorAll('.g3d canvas')].slice(0, 1).map(snapshot).filter(Boolean)[0] : null);
  const makeProof = async () => {
    const v = proofs.length + 1;
    setProofs(l => [...l, { v, at: Date.now(), sig: artSig, approvedAt: null }].slice(-10));
    try {
      await makeArtworkProofPdf({ name: dname.trim() || 'Current design', rev, version: v, garment: gLabel(garment), decoration: skipBranding ? 'None' : decoration, zone, sizeMm: toMm(logoPos.size), rot: logoPos.rot || 0,
        logoUrl, logoName, preview: snapshotPreview(), skipped: skipBranding, approvedAt: null });
      setMsg(`Artwork proof v${v} created. Check it, then approve it here.`);
    } catch { setMsg('Could not create the artwork proof.'); }
  };
  const approveProof = () => {
    if (!window.confirm(`Approve artwork proof v${proofs.length}? If you change the logo, placement, size or decoration later, you will need to approve a new proof.`)) return;
    setProofs(l => l.map((x, i) => (i === l.length - 1 ? { ...x, approvedAt: Date.now() } : x)));
  };
  // Drag the logo on the 2D picture.
  const onLogoDown = (e, side) => { e.preventDefault(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ } dragRef.current = { side, el: e.currentTarget.parentNode }; };
  const onLogoMove = e => {
    const d = dragRef.current; if (!d) return;
    const svg = d.el.ownerSVGElement || d.el; const m = d.el.getScreenCTM && d.el.getScreenCTM(); if (!m) return;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const q = pt.matrixTransform(m.inverse());
    const upd = o => ({ ...o, dx: Math.round(q.x - lx - o.size / 2), dy: Math.round(q.y - ly - o.size / 2) });
    if (d.side === 'girl') setLogoPosGirl(upd); else setLogoPos(upd);
  };
  const onLogoUp = () => { dragRef.current = null; };
  const logoDrag = side => ({ onPointerDown: e => onLogoDown(e, side), onPointerMove: onLogoMove, onPointerUp: onLogoUp, onPointerCancel: onLogoUp, style: { cursor: 'grab', touchAction: 'none' } });
  const [logoDrop, setLogoDrop] = useState(false);

  function acceptLogo(f, input) {
    if (!f) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(f.type)) { setMsg('Please choose a PNG, JPG or WEBP image.'); if (input) input.value = ''; return; }
    if (f.size > 2 * 1024 * 1024) { setMsg('Logo is too big. Please use an image under 2 MB.'); if (input) input.value = ''; return; }
    if (logoUrl) URL.revokeObjectURL(logoUrl);
    setLogoOk(true); setLogoUrl(URL.createObjectURL(f)); setLogoName(f.name); setSkipBranding(false); setMsg('');
  }
  function onLogo(e) { acceptLogo(e.target.files && e.target.files[0], e.target); }
   if (features.ready && !features.on.classic) {
    return (
      <section className="wrap narrow">
        <h1>Custom Design Studio</h1>
        <p>The Design Studio is not available right now. You can still <Link to="/catalogue">browse the catalogue</Link> or <Link to="/quote">request a quote</Link>.</p>
      </section>
    );
  }
  return (
    <section className="ds">
      <div className="ds-head">
        <div className="ds-head-row">
          <h1>Custom Design Studio</h1>
          <nav className="ds-links" aria-label="Design references">
            <Link to="/catalogue">Catalogue</Link>
            <Link to="/brochure">Brochure</Link>
          </nav>
        </div>
        {fromLook && !shared && (
          <div className="ds-from" role="note">
            <strong>Started from catalogue design {fromLook.id}: {fromLook.title}.</strong> Its fabric codes ({fromLook.fabrics.join('; ') || 'to be confirmed'}) are carried to your quote and sample request. <Link to="/catalogue">Back to the catalogue</Link>
          </div>
        )}
        {fromProduct && !shared && (
          <div className="ds-from" role="note">
            <strong>Started from {fromProduct.name}{fromProduct.sku ? ` (SKU ${fromProduct.sku})` : ''}.</strong>{' '}
            Compatible options carried over: {[fromProduct.industry && industryName(fromProduct.industry), fromProduct.fabric, fromProduct.embroidery && 'embroidery', fromProduct.print && 'printing', fromProduct.logo && 'logo placement'].filter(Boolean).join(', ')}.
            {' '}<Link to={`/products/${fromProduct.id}`}>Back to product</Link>
          </div>
        )}
        {shared && (
          <div className="ds-shared" role="region" aria-label="Shared design review">
            <div className="ds-shared-head">
              <span className="ds-shared-tag">Shared design</span>
              <h2>{shared.name || 'Uniform design for your review'}</h2>
              <p className="ds-hint">Revision {shared.rev || 1}{shared.extra && shared.extra.proofVersion ? `. Artwork proof v${shared.extra.proofVersion}: ${shared.extra.proofApproved ? 'approved' : 'awaiting approval'}` : ''}.</p>
              <p>Look at the design below (turn it in 3D, check colours and sizes). Then approve it or tell us what to change. Your answer goes straight to the KSMG team.</p>
            </div>
            {apDone ? (
              <p className="ds-shared-done" role="status">
                {apDone.answer === 'approve' ? 'Thank you, your approval is sent.' : 'Thank you, your change request is sent.'} Reference: <strong>{apDone.id}</strong>. <Link to="/my-requests">Track it in My requests</Link>.
              </p>
            ) : user ? (
              <div className="ds-shared-form">
                <label>Your name<input value={ap.name} maxLength={100} onChange={e => setAp({ ...ap, name: e.target.value })} /></label>
                <label>School / organisation<input value={ap.org} maxLength={150} onChange={e => setAp({ ...ap, org: e.target.value })} /></label>
                <label className="wide">Notes (needed if you ask for changes)
                  <textarea rows="2" maxLength={2000} value={ap.note} onChange={e => setAp({ ...ap, note: e.target.value })} placeholder="e.g. Make the collar navy, logo a little smaller" />
                </label>
                {apErr && <p className="err wide" role="alert">{apErr}</p>}
                <div className="ds-shared-actions wide">
                  <button type="button" className="btn gold" disabled={apBusy} onClick={() => sendApproval('approve')}>{apBusy ? 'Sending...' : 'Approve design'}</button>
                  <button type="button" className="btn ghost" disabled={apBusy} onClick={() => sendApproval('changes')}>Request changes</button>
                </div>
              </div>
            ) : (
              <p className="ds-shared-login">
                <Link to="/login" state={{ from: location.pathname + location.search }} className="btn gold">Log in to approve or request changes</Link>
              </p>
            )}
          </div>
        )}
        {draft && !draftMsg && !shared && !params.get('product') && (
          <div className="ds-from" role="note">
            You have a saved draft from {new Date(draft.at).toLocaleString()}.{' '}
            <button type="button" className="btn gold" onClick={resumeDraft}>Resume draft</button>{' '}
            <button type="button" className="btn ghost" onClick={discardDraft}>Discard</button>
          </div>
        )}
      </div>

      <div className="ds-grid">
       <div className="ds-form ds-panel">
          <div className="ds-steps" role="tablist" aria-label="Design steps">
            {[['style', 'Style'], ['colour', 'Colour'], ['logo', 'Logo'], ['sizes', 'Sizes']].map(([k, n], i) => (
              <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
                <span className="ds-step-no" aria-hidden="true">{i + 1}</span>{n}
              </button>
            ))}
          </div>

          {tab === 'style' && (
            <>
              <div className="ds-field ds-templates">
                <span>Start from a template</span>
                <div className="ds-chips">
                  {TEMPLATES.map(t => <button key={t.id} type="button" className="ds-chip" title={t.note} onClick={() => applyTemplate(t)}>{t.group}: {t.name}</button>)}
                </div>
              </div>
              <label>Industry
                <select value={industry} onChange={e => setIndustry(e.target.value)}>
                  {INDUSTRIES.map(i => <option key={i.slug} value={i.slug}>{i.name}</option>)}
                </select>
              </label>
              <label>Garment
                <select value={garment} onChange={e => changeGarment(e.target.value)}>
                  {GARMENTS.map(g => <option key={g} value={g}>{gLabel(g)}</option>)}
                </select>
              </label>
              {garment === 'Pair' && <p className="ds-hint ds-pieces"><strong>Uniform set includes:</strong> {SET_PIECES}</p>}
              <label>{garment === 'Pair' ? 'Shirt fabric' : 'Fabric'}
                <select value={fabric} onChange={e => setFabric(e.target.value)}>
                  {FABRICS.map(f => <option key={f}>{f}</option>)}
                </select>
                <small className="ds-hint">In 3D, the fabric changes how the cloth surface looks: cotton is matte with a visible weave, polyester is smoother with a slight sheen.</small>
              </label>
              {garment === 'Pair' && (
                <>
                  <label>Trousers fabric
                    <select value={pantFabric} onChange={e => setPantFabric(e.target.value)}>
                      <option value="">Same as shirt</option>
                      {FABRICS.map(f => <option key={f}>{f}</option>)}
                    </select>
                  </label>
                  <label>Skirt fabric
                    <select value={skirtFabric} onChange={e => setSkirtFabric(e.target.value)}>
                      <option value="">Same as trousers</option>
                      {FABRICS.map(f => <option key={f}>{f}</option>)}
                    </select>
                    <small className="ds-hint">The 3D surface look follows the shirt fabric. Each garment's fabric goes on the quote and the specification.</small>
                  </label>
                </>
              )}
              {fspec ? (
                <div className="ds-fabric" aria-live="polite">
                  <div className="ds-fabric-head">
                    <strong>{fabric}</strong>
                    <span className={fspec.confirmed ? 'ds-tag ok' : 'ds-tag'}>{fspec.confirmed ? 'KSMG specification' : 'Typical values'}</span>
                  </div>
                  {fspec.good && <p className="ds-fabric-good">{fspec.good}</p>}
                  <dl>
                    {FABRIC_FIELDS.filter(([k]) => fspec[k]).map(([k, n]) => (
                      <div key={k}><dt>{n}</dt><dd>{fspec[k]}</dd></div>
                    ))}
                  </dl>
                  {!fspec.confirmed && <small className="ds-hint">Final GSM, composition and finish are confirmed by our team with the quotation.</small>}
                </div>
              ) : (
                <p className="ds-hint">Our sales team will suggest the right fabric for your use.</p>
              )}
              {garment === 'Pair' && (
                <div className="ds-field">
                  <span>Shirt style</span>
                  <label className="ds-inline">Collar
                    <select value={collarStyle} onChange={e => setCollarStyle(e.target.value)}>
                      {COLLAR_STYLES.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </label>
                  <div className="ds-inline">
                    <span>Sleeves</span>
                    <div className="ds-seg" role="group" aria-label="Sleeve length">
                      {SLEEVE_STYLES.map(v => (
                        <button key={v} type="button" aria-pressed={sleeve === v} className={sleeve === v ? 'on' : ''} onClick={() => setSleeve(v)}>{v}</button>
                      ))}
                    </div>
                  </div>
                  <small className="ds-hint">Sleeve length and the collar, sleeve and cuff colours show in 2D and 3D. The pictures show the classic collar; the collar style you pick goes on the tech pack and quotation.</small>
                </div>
              )}
            </>
          )}

          {tab === 'colour' && (
            <>
              {garment !== 'Pair' && (
                <div className="ds-field">
                  <span>Colour: {colourName}</span>
                  <div className="ds-swatches">
                    {COLOURS.map(([n, c]) => (
                      <button key={n} type="button" title={n} aria-label={n}
                        className={colour === c ? 'sw on' : 'sw'} aria-pressed={colour === c} style={{ background: c }}
                        onClick={() => setColour(c)} />
                    ))}
                    <label className="sw-pick" title="Pick any colour">
                      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M20.71 5.63l-2.34-2.34a1 1 0 0 0-1.41 0l-3.12 3.12-1.93-1.91-1.41 1.41 1.42 1.42L3 16.25V21h4.75l8.92-8.92 1.42 1.42 1.41-1.41-1.92-1.92 3.12-3.12c.4-.4.4-1.03.01-1.42zM6.92 19L5 17.08l8.06-8.06 1.92 1.92L6.92 19z" /></svg>
                      <input type="color" value={colour} aria-label="Pick any colour" onChange={e => setColour(e.target.value)} />
                    </label>
                  </div>
                </div>
              )}
              {garment !== 'Pair' && (
                <label>Pattern
                  <select value={pattern} disabled={garment === 'Trousers'} onChange={e => setPattern(e.target.value)}>
                    {['Plain', 'Checks', 'Stripes'].map(p => <option key={p}>{p}</option>)}
                  </select>
                </label>
              )}
              {garment === 'Pair' && (
                <>
                  <div className="ds-seg" role="group" aria-label="Which garment to colour" style={{ alignSelf: 'start' }}>
                    <button type="button" aria-pressed={part === 'shirt'} className={part === 'shirt' ? 'on' : ''} onClick={() => setPart('shirt')}>Shirt</button>
                    <button type="button" aria-pressed={part === 'pant'} className={part === 'pant' ? 'on' : ''} onClick={() => setPart('pant')}>Trousers</button>
                    <button type="button" aria-pressed={part === 'skirt'} className={part === 'skirt' ? 'on' : ''} onClick={() => setPart('skirt')}>Skirt</button>
                  </div>
                  {part === 'shirt' ? (
                    <>
                      <div className="ds-field">
                        <span>Shirt colour</span>
                        <div className="ds-swatches">
                          {COLOURS.map(([n, c]) => (
                            <button key={n} type="button" title={n} aria-label={'Shirt ' + n}
                              className={shirtColour === c && !shirtTex ? 'sw on' : 'sw'} style={{ background: c }}
                              onClick={() => { setShirtColour(c); setShirtTex(''); }} />
                          ))}
                          <label className="sw-pick" title="Pick any colour">
                            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M20.71 5.63l-2.34-2.34a1 1 0 0 0-1.41 0l-3.12 3.12-1.93-1.91-1.41 1.41 1.42 1.42L3 16.25V21h4.75l8.92-8.92 1.42 1.42 1.41-1.41-1.92-1.92 3.12-3.12c.4-.4.4-1.03.01-1.42zM6.92 19L5 17.08l8.06-8.06 1.92 1.92L6.92 19z" /></svg>
                            <input type="color" value={shirtColour} aria-label="Pick any shirt colour" onChange={e => { setShirtColour(e.target.value); setShirtTex(''); }} />
                          </label>
                        </div>
                      </div>
                      <div className="ds-field">
                        <span>Shirt textures{shirtTex ? ': ' + (SHIRT_TEX.find(t => t[1] === shirtTex) || ['', ''])[0] : ''}</span>
                        <div className="ds-strip">
                          {SHIRT_TEX.map(([n, u]) => (
                            <button key={n} type="button" title={n} aria-label={'Shirt texture ' + n} aria-pressed={shirtTex === u}
                              className={shirtTex === u ? 'sw sw-tex on' : 'sw sw-tex'}
                              onClick={() => setShirtTex(u)}>
                              <img src={u.replace('/textures/', '/textures/thumbs/')} alt="" loading="lazy" decoding="async" width="38" height="38" />
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="ds-field">
                        <span>Contrast panels {panelsOn && <button type="button" className="ds-link-btn" onClick={() => setPanels(NO_PANELS)}>Clear all</button>}</span>
                        {PANEL_PARTS.map(([k, n]) => <PanelRow key={k} label={n} value={panels[k]} onChange={v => setPanel(k, v)} />)}
                        <small className="ds-hint">"=" keeps the shirt colour or fabric. Panels show in the 3D preview.</small>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="ds-field">
                        <span>{isSkirt ? 'Skirt' : 'Trousers'} colour {isSkirt && <button type="button" className="ds-link-btn" onClick={() => { setSkirtColour(''); setSkirtTex(null); }}>Same as trousers</button>}</span>
                        <div className="ds-swatches">
                          {COLOURS.map(([n, c]) => (
                            <button key={n} type="button" title={n} aria-label={'Pant ' + n}
                              className={bColour === c && !bTex ? 'sw on' : 'sw'} style={{ background: c }}
                              onClick={() => { setBColour(c); setBTex(''); }} />
                          ))}
                          <label className="sw-pick" title="Pick any colour">
                            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M20.71 5.63l-2.34-2.34a1 1 0 0 0-1.41 0l-3.12 3.12-1.93-1.91-1.41 1.41 1.42 1.42L3 16.25V21h4.75l8.92-8.92 1.42 1.42 1.41-1.41-1.92-1.92 3.12-3.12c.4-.4.4-1.03.01-1.42zM6.92 19L5 17.08l8.06-8.06 1.92 1.92L6.92 19z" /></svg>
                            <input type="color" value={bColour} aria-label="Pick any pant colour" onChange={e => { setBColour(e.target.value); setBTex(''); }} />
                          </label>
                        </div>
                      </div>
                      <div className="ds-field">
                        <span>{isSkirt ? 'Skirt' : 'Trousers'} textures{bTex ? ': ' + (PANT_TEX.find(t => t[1] === bTex) || ['', ''])[0] : ''}</span>
                        <div className="ds-strip">
                          {PANT_TEX.map(([n, u]) => (
                            <button key={n} type="button" title={n} aria-label={'Pant texture ' + n} aria-pressed={bTex === u}
                              className={bTex === u ? 'sw sw-tex on' : 'sw sw-tex'}
                              onClick={() => setBTex(u)}>
                              <img src={u.replace('/textures/', '/textures/thumbs/')} alt="" loading="lazy" decoding="async" width="38" height="38" />
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}
              {(() => {
                const cur = curSel();
                const box = c => c.tex ? <img src={c.tex.replace('/textures/', '/textures/thumbs/')} alt="" width="64" height="64" /> : <span style={{ background: c.colour }} />;
                return (
                  <div className="ds-field ds-fabinfo">
                    <span>Selected: {cur.label}</span>
                    <dl className="ds-fabdl"><div><dt>Name</dt><dd>{cur.name}</dd></div><div><dt>Code</dt><dd>{cur.code}</dd></div><div><dt>Pattern</dt><dd>{cur.pattern}</dd></div></dl>
                    <div className="ds-actions" style={{ justifyContent: 'flex-start' }}>
                      <button type="button" className="btn ghost" onClick={() => addCompare(cur)}>Add to compare</button>
                      <Link className="btn ghost" to={swatchLink()}>Request physical swatch</Link>
                    </div>
                    {fabCmp.length > 0 && (
                      <div className="ds-cmpfab" aria-label="Fabrics and colours side by side">
                        {fabCmp.map(c => (
                          <figure key={c.label}>
                            <div className="ds-cmpbox">{box(c)}</div>
                            <figcaption><strong>{c.who}</strong><br />{c.name}<br />Code {c.code}<br />{c.pattern}<br />
                              <button type="button" className="ds-link-btn" onClick={() => setFabCmp(l => l.filter(x => x.label !== c.label))}>Remove</button></figcaption>
                          </figure>
                        ))}
                      </div>
                    )}
                    <small className="ds-hint">Swatches are photos of our actual fabrics. Shades can differ slightly on screen, so ask for a physical swatch before you decide.</small>
                  </div>
                );
              })()}
            </>
          )}

          {tab === 'logo' && (
            <>
              <div className="ds-field">
                <span>Logo (only a logo you are authorised to use)</span>
                <div className={logoDrop ? 'ds-drop on' : 'ds-drop'} onDragOver={e => { e.preventDefault(); setLogoDrop(true); }} onDragLeave={() => setLogoDrop(false)}
                  onDrop={e => { e.preventDefault(); setLogoDrop(false); acceptLogo(e.dataTransfer.files && e.dataTransfer.files[0], null); }}>
                  <span>Drag and drop your logo here, or </span>
                  <label className="ds-link-btn">choose a file<input type="file" accept="image/*" hidden onChange={onLogo} /></label>
                  {logoName && logoUrl && <small className="ds-hint">Using: {logoName}</small>}
                </div>
                {!skipBranding
                  ? <button type="button" className="ds-link-btn" onClick={() => { if (logoUrl) URL.revokeObjectURL(logoUrl); setLogoUrl(''); setLogoName(''); setDecoration('None'); setSkipBranding(true); }}>Skip branding (no logo)</button>
                  : <p className="ds-hint">Branding is skipped: no logo or decoration. <button type="button" className="ds-link-btn" onClick={() => setSkipBranding(false)}>Add branding again</button></p>}
              </div>
              {logoUrl && (
                <div className="ds-field">
                  <span>Logo position, size and angle{garment === 'Pair' ? `: ${sideLabel(logoFor === 'girl' ? 'female' : 'male', ageGroup).toLowerCase()} shirt` : ''}</span>
                  {garment === 'Pair' && (
                    <div className="ds-logo-for">
                      <div className="ds-seg" role="group" aria-label="Which shirt to adjust">
                        <button type="button" aria-pressed={logoFor === 'boy'} className={logoFor === 'boy' ? 'on' : ''} onClick={() => setLogoFor('boy')}>{sideLabel('male', ageGroup)} shirt</button>
                        <button type="button" aria-pressed={logoFor === 'girl'} className={logoFor === 'girl' ? 'on' : ''} onClick={() => setLogoFor('girl')}>{sideLabel('female', ageGroup)} shirt</button>
                      </div>
                      <button type="button" className="ds-link-btn" onClick={() => logoFor === 'girl' ? setLogoPos(logoPosGirl) : setLogoPosGirl(logoPos)}>
                        Copy to {sideLabel(logoFor === 'girl' ? 'male' : 'female', ageGroup).toLowerCase()} shirt
                      </button>
                    </div>
                  )}
                  <div className="ds-logo-ctrl">
                    <div className="ds-pad" role="group" aria-label="Move logo">
                      <button type="button" className="up" title="Up" aria-label="Move up" onClick={() => setEditPos(p => ({ ...p, dy: Math.max(-60, p.dy - 4) }))}>↑</button>
                      <button type="button" className="left" title="Left" aria-label="Move left" onClick={() => setEditPos(p => ({ ...p, dx: Math.max(-60, p.dx - 4) }))}>←</button>
                      <button type="button" className="mid" title="Reset" aria-label="Reset logo" onClick={() => setEditPos(LOGO_START)}>↺</button>
                      <button type="button" className="right" title="Right" aria-label="Move right" onClick={() => setEditPos(p => ({ ...p, dx: Math.min(60, p.dx + 4) }))}>→</button>
                      <button type="button" className="down" title="Down" aria-label="Move down" onClick={() => setEditPos(p => ({ ...p, dy: Math.min(100, p.dy + 4) }))}>↓</button>
                    </div>
                    <div className="ds-logo-side">
                      <div className="ds-pill" role="group" aria-label="Logo size">
                        <button type="button" title="Smaller" aria-label="Smaller logo" onClick={() => setEditPos(p => ({ ...p, size: Math.max(12, p.size - 4) }))}>−</button>
                        <span>Size {editPos.size} (about {toMm(editPos.size)} mm)</span>
                        <button type="button" title="Bigger" aria-label="Bigger logo" onClick={() => setEditPos(p => ({ ...p, size: Math.min(80, p.size + 4) }))}>+</button>
                      </div>
                      <div className="ds-pill" role="group" aria-label="Logo angle">
                        <button type="button" title="Turn left" aria-label="Turn logo left" onClick={() => setEditPos(p => ({ ...p, rot: Math.max(-45, (p.rot || 0) - 5) }))}>⟲</button>
                        <span>{editPos.rot || 0}°</span>
                        <button type="button" title="Turn right" aria-label="Turn logo right" onClick={() => setEditPos(p => ({ ...p, rot: Math.min(45, (p.rot || 0) + 5) }))}>⟳</button>
                      </div>
                    </div>
                  </div>
                  <small className="ds-hint">In 3D the logo is printed onto the cloth and follows its curves. In 2D you can also drag the logo on the picture. Millimetre sizes are approximate and confirmed in the proof.</small>
                </div>
              )}
              {logoUrl && !skipBranding && (
                <div className="ds-field">
                  <span>Placement</span>
                  <label className="ds-inline">Where
                    <select value={zone} onChange={e => { setZone(e.target.value); if (LOGO_PRESETS[e.target.value]) setEditPos(p => ({ ...p, ...LOGO_PRESETS[e.target.value] })); }}>
                      {LOGO_ZONES.map(z => <option key={z}>{z}</option>)}
                    </select>
                  </label>
                  <div className="ds-chips">
                    {FRONT_ZONES.map(z => <button key={z} type="button" className={zone === z ? 'ds-chip on' : 'ds-chip'} onClick={() => { setZone(z); setEditPos(p => ({ ...p, ...LOGO_PRESETS[z] })); }}>{z.replace('Front: ', '')}</button>)}
                  </div>
                  {!FRONT_ZONES.includes(zone) && <small className="ds-hint">The picture shows front placements only. {zone} is recorded in the artwork proof, the quote and the specification.</small>}
                </div>
              )}
              <label>Decoration
                <select value={decoration} onChange={e => setDecoration(e.target.value)}>
                  {DECORATION.map(d => <option key={d}>{d}</option>)}
                </select>
                {logoUrl && <small className="ds-hint">Switch to 3D and zoom in to see the finish: raised threads for embroidery, matte ink for screen print, smooth gloss for heat transfer.</small>}
              </label>
              {(logoUrl || skipBranding) && (
                <div className="ds-field ds-proof">
                  <span>Artwork proof</span>
                  <p className={`ds-proof-status ${pst.kind}`} role="status">{pst.text}</p>
                  <div className="ds-actions" style={{ justifyContent: 'flex-start' }}>
                    <button type="button" className="btn ghost" onClick={makeProof}>{proofs.length ? `Create proof v${proofs.length + 1} (PDF)` : 'Create artwork proof (PDF)'}</button>
                    {pst.kind === 'pending' && <button type="button" className="btn gold" onClick={approveProof}>Approve this artwork</button>}
                  </div>
                  {proofs.length > 0 && <ul className="ds-list">{proofs.map(x => <li key={x.v}><span>Proof v{x.v}<br /><small>{new Date(x.at).toLocaleString()} | {x.approvedAt ? 'Approved' : 'Not approved'}</small></span></li>)}</ul>}
                  <small className="ds-hint">The proof lists the decoration method, placement and size. Change the logo, placement, size or method and the approval no longer applies.</small>
                </div>
              )}
            </>
          )}

          {tab === 'sizes' && garment === 'Pair' && (
            <>
              <div className="ds-seg" role="group" aria-label="Who is this for">
                {AGE_GROUPS.map(([k, n]) => <button key={k} type="button" aria-pressed={ageGroup === k} className={ageGroup === k ? 'on' : ''} onClick={() => setAgeGroup(k)}>{n}</button>)}
              </div>
              <div className="ds-mode">
                <button type="button" className={gender === 'male' ? 'btn gold' : 'btn ghost'} onClick={() => setGender('male')}>{sideLabel('male', ageGroup)}</button>
                <button type="button" className={gender === 'female' ? 'btn gold' : 'btn ghost'} onClick={() => setGender('female')}>{sideLabel('female', ageGroup)}</button>
              </div>
              {[[gender === 'male' ? 'mShirt' : 'fShirt', 'Shirt'], [gender === 'male' ? 'mPant' : 'fSkirt', gender === 'male' ? 'Trousers' : 'Skirt']].map(([key, label]) => (
                <div className="ds-field" key={key}>
                  <span>{sideLabel(gender, ageGroup)} {label} sizes (pieces: {Object.values(pq[key]).reduce((a, b) => a + (Number(b) || 0), 0)})</span>
                  <div className="ds-sizes">
                    {SIZES.map(s => (
                      <label key={s}>{s}
                        <input type="number" min="0" value={pq[key][s]}
                          onChange={e => setPq({ ...pq, [key]: { ...pq[key], [s]: Math.max(0, Number(e.target.value) || 0) } })} />
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              {(() => {
                const t = k => Object.values(pq[k]).reduce((a, b) => a + (Number(b) || 0), 0);
                const bs = Math.min(t('mShirt'), t('mPant')); const gs = Math.min(t('fShirt'), t('fSkirt'));
                return (
                  <div className="ds-counts">
                    <table className="size-table"><thead><tr><th>Piece</th><th>Pieces</th></tr></thead><tbody>
                      <tr><td>{sideLabel('male', ageGroup)} shirts</td><td>{t('mShirt')}</td></tr>
                      <tr><td>{sideLabel('male', ageGroup)} trousers</td><td>{t('mPant')}</td></tr>
                      <tr><td>{sideLabel('female', ageGroup)} shirts</td><td>{t('fShirt')}</td></tr>
                      <tr><td>{sideLabel('female', ageGroup)} skirts</td><td>{t('fSkirt')}</td></tr>
                    </tbody></table>
                    <p className="ds-note small"><strong>Complete sets: {bs + gs}</strong> ({sideLabel('male', ageGroup)} {bs}, {sideLabel('female', ageGroup)} {gs}). <strong>Total pieces: {total}</strong>.</p>
                    {(t('mShirt') !== t('mPant') || t('fShirt') !== t('fSkirt')) && <p className="ds-hint">Shirt and bottom counts differ, so some pieces are not part of a complete set.</p>}
                  </div>
                );
              })()}
              {industry === 'schools' && <button type="button" className="btn ghost" onClick={sampleSet}>Add a sample size set (1 piece of every size, for fitting)</button>}
              <SizeCharts ageGroup={ageGroup} garment="Pair" open={industry === 'schools'} />
              <SizeImport pair onApply={q => { setPq(q); setMsg('Sizes imported.'); }} />
              <details><summary>Optional: estimate a size from a photo</summary><SizeAdvisor /></details>
            </>
          )}
          {tab === 'sizes' && garment !== 'Pair' && (
            <>
              <div className="ds-field">
                <span>Sizes and quantities (total: {total})</span>
                <div className="ds-sizes">
                  {SIZES.map(s => (
                    <label key={s}>{s}
                      <input type="number" min="0" value={qty[s]}
                        onChange={e => setQty({ ...qty, [s]: Math.max(0, Number(e.target.value) || 0) })} />
                    </label>
                  ))}
                </div>
              </div>
              <p className="ds-hint">Pieces: {garment === 'Pair' ? total : total}</p>
              {industry === 'schools' && <button type="button" className="btn ghost" onClick={sampleSet}>Add a sample size set (1 piece of every size, for fitting)</button>}
              <SizeCharts ageGroup={ageGroup} garment={garment} open={industry === 'schools'} />
              <SizeImport pair={false} onApply={q => { setQty(q); setMsg('Sizes imported.'); }} />
              <details><summary>Optional: estimate a size from a photo</summary><SizeAdvisor /></details>
            </>
          )}

          <div className="ds-nav">
            <button type="button" className="btn ghost" disabled={stepIdx <= 0} onClick={() => setTab(STEPS[stepIdx - 1])}>Back</button>
            <button type="button" className="btn ghost" onClick={saveDraft}>Save draft</button>
            <button type="button" className="btn gold" disabled={stepIdx >= 3} onClick={() => setTab(STEPS[stepIdx + 1])}>{stepIdx >= 3 ? 'Last step' : `Next: ${STEP_NAMES[stepIdx + 1]}`}</button>
          </div>
          {draftMsg && <p className="ds-note small" role="status">{draftMsg}</p>}
        </div>

        <div className="ds-preview ds-panel">
          <div className="ds-toolbar">
            <div className="ds-pill" role="group" aria-label="History">
              <button type="button" title="Undo" aria-label="Undo" disabled={hist.i <= 0} onClick={undo}>↶</button>
              <button type="button" title="Redo" aria-label="Redo" disabled={hist.i >= hist.list.length - 1} onClick={redo}>↷</button>
            </div>
            <p className="ds-badge">Conceptual preview</p>
            <div className="ds-seg" role="group" aria-label="Preview type">
              <button type="button" aria-pressed={mode === '2d'} className={mode === '2d' ? 'on' : ''} onClick={() => setMode('2d')}>2D</button>
              {threeOn && <button type="button" aria-pressed={mode === '3d'} className={mode === '3d' ? 'on' : ''} onClick={() => setMode('3d')}>3D</button>}
            </div>
          </div>
          <p className="ds-note small ds-concept"><strong>Conceptual preview only.</strong> Not a manufacturing-ready pattern.</p>
          {threeOn && mode === '3d' ? (
          <Boundary onFail={() => setMode('2d')}><Suspense fallback={<div className="g3d-loading" role="status"><span className="g3d-spin" aria-hidden="true" />Loading 3D preview…</div>}>
              <Garment3D skirtColour={skirtColour} skirtTex={skirtTex} garment={garment} colour={colour} pattern={pattern} fabric={fabric} logoUrl={logoOk !== 'bad' ? logoUrl : ''} logoPos={logoPos} logoPosGirl={logoPosGirl} decoration={decoration} shirtPanels={panels} sleeve={sleeve} shirtColour={shirtColour} shirtPattern={shirtPattern} pantColour={pantColour} shirtTex={shirtTex} pantTex={pantTex} />
                        </Suspense></Boundary>
          ) : garment === 'Pair' ? (
            <svg viewBox={PAIR_VIEWBOX} role="img" className="ds-pair-svg"
              aria-label={`Conceptual preview of the school set: ${sleeve.toLowerCase()} sleeve shirt with trousers for boys and a skirt for girls`}>
              <PairArt skirtColour={skirtColour} skirtTex={skirtTex} shirtColour={shirtColour} shirtPattern={shirtPattern} shirtTex={shirtTex} pantColour={pantColour} pantTex={pantTex} sleeve={sleeve} panels={panels} />
              {logoUrl && logoOk !== 'bad' && [['boy', logoPos], ['girl', logoPosGirl || logoPos]].map(([side, p]) => (
                <g key={side} transform={`translate(${SHIRT_AT[side].x} ${SHIRT_AT[side].y}) scale(${SHIRT_AT[side].s})`}>
                  <image {...logoDrag(side)} href={logoUrl} x={lx + p.dx} y={ly + p.dy} width={p.size} height={p.size} preserveAspectRatio="xMidYMid meet" onError={() => setLogoOk('bad')}
                    transform={`rotate(${p.rot || 0} ${lx + p.dx + p.size / 2} ${ly + p.dy + p.size / 2})`} />
                </g>
              ))}
            </svg>
          ) : (
            <svg viewBox="0 0 200 220" role="img" aria-label={`Conceptual preview of a ${colourName} ${garment}`}>
              <GarmentArt garment={garment} colour={colour} stroke={strokeColour} pattern={pattern} />
              {logoUrl && logoOk !== 'bad' && (
                <image {...logoDrag('boy')} href={logoUrl} x={lx + logoPos.dx} y={ly + logoPos.dy} width={logoPos.size} height={logoPos.size} preserveAspectRatio="xMidYMid meet" onError={() => setLogoOk('bad')}
                  transform={`rotate(${logoPos.rot || 0} ${lx + logoPos.dx + logoPos.size / 2} ${ly + logoPos.dy + logoPos.size / 2})`} />
              )}
            </svg>
          )}

          <div className="ds-total" aria-live="polite">
            <div><span>Total quantity</span><strong>{total}</strong></div>
            {price ? (
              <>
                <div><span>Per piece</span><strong>₹{price.unitNet.toLocaleString('en-IN')}</strong>{price.discount > 0 && <small>{Math.round(price.discount * 100)}% bulk discount</small>}</div>
                <div><span>Estimated total</span><strong>₹{price.total.toLocaleString('en-IN')}</strong><small>Indicative only</small></div>
              </>
            ) : (
              <div className="ds-total-hint"><small>Enter sizes in step 4 to see an estimate.</small></div>
            )}
          </div>

          <div className="ds-actions">
            <button type="button" className="btn ghost" onClick={addToOrder}>Add this garment to order</button>
            {primary
              ? <button type="button" className="btn gold" onClick={primary.act}>{primary.label}</button>
              : <Link to="/quote?design=1" onClick={rememberDesign} className="btn gold">Request review and quotation</Link>}
            {!primary && <Link to="/quote?design=1&samples=1" onClick={rememberDesign} className="btn ghost">Request a sample</Link>}
          </div>
          <ol className="ds-progress" aria-label="Progress">
            {['Style', 'Colour', 'Logo', 'Sizes', 'Review', 'Quote'].map((n, i) => {
              const at = stepIdx < 3 ? stepIdx : (total < 1 ? 3 : (reviewed ? 5 : 4));
              return <li key={n} className={i < at ? 'done' : i === at ? 'now' : ''}>{n}</li>;
            })}
          </ol>
          <p className="ds-note small">Requesting a quotation sends this design to our team. We confirm fabric and colour, and send a physical sample for your approval, before production starts.</p>
          {!skipBranding && logoUrl && pst.kind !== 'approved' && <p className="ds-hint" role="note">Artwork: {pst.text} You can still request a quotation; approval is needed before production.</p>}
          {msg && !user && <p className="ds-note small" role="status">{msg}</p>}

          <details open={summaryOpen} onToggle={e => setSummaryOpen(e.currentTarget.open)}>
            <summary>Design summary</summary>
            <ul className="ds-summary">
              <li>Revision: Rev {rev}</li>
              <li>Garment: {gLabel(garment)} ({colourName})</li>
              <li>Fabric: {fabricLine}</li>
              <li>Pattern: {pattern}</li>
              {shirtStyleLines().map(l => <li key={l}>{l}</li>)}
              <li>Decoration: {decoration}</li>
              <li>Branding: {brandLine}</li>
              <li>Pieces: {total}{garment === 'Pair' ? ` (${Object.values(pq.mShirt).reduce((a, b) => a + b, 0) + Object.values(pq.fShirt).reduce((a, b) => a + b, 0)} shirts, ${Object.values(pq.mPant).reduce((a, b) => a + b, 0)} trousers, ${Object.values(pq.fSkirt).reduce((a, b) => a + b, 0)} skirts)` : ''}</li>
            </ul>
          </details>

          <details>
            <summary>Design specification (PDF)</summary>
            <div className="ds-save">
              {[['gsm', 'Fabric GSM'], ['composition', 'Composition'], ['width', 'Fabric width'], ['finish', 'Finish'], ['chest', 'Chest (inches)'], ['length', 'Length (inches)'], ['sleeve', 'Sleeve (inches)']].map(([k, n]) => (
                <label key={k}>{n}
                  <input type="text" maxLength={60} value={spec[k]} onChange={e => setSpec({ ...spec, [k]: e.target.value })} />
                </label>
              ))}
              <label>Construction notes
                <textarea rows="3" maxLength={500} value={spec.notes} onChange={e => setSpec({ ...spec, notes: e.target.value })} />
              </label>
              <button type="button" className="btn ghost" onClick={makeTechPack}>Download design specification (this design)</button>
              <p className="ds-note small">Switch to 3D first to include the 3D preview. Logo is included if you uploaded one. Empty fields are left out.</p>
            </div>
          </details>

          {order.length > 0 && (
            <details open>
              <summary>My order ({orderTotal} pieces)</summary>
              <ul className="ds-list">
                {orderLines.map(l => (
                  <li key={l.id}>
                    <span>
                      <strong>{gLabel(l.garment)}</strong> ({l.colourName}, {l.pattern}) x {l.total}
                      <br /><small>{SIZES.filter(s => l.sizes[s] > 0).map(s => `${s}: ${l.sizes[s]}`).join(', ')}</small>
                      {l.unitNet > 0 && <><br /><small>₹{l.unitNet.toLocaleString('en-IN')} per piece{l.discount > 0 ? ` (${Math.round(l.discount * 100)}% bulk discount)` : ''}</small></>}
                    </span>
                    <button type="button" className="btn ghost" onClick={() => removeFromOrder(l.id)}>Remove</button>
                  </li>
                ))}
              </ul>
              <p className="ds-note small">Order total about ₹{orderSum.toLocaleString('en-IN')}. Indicative only.</p>
            </details>
          )}

          <details>
            <summary>Share for approval</summary>
            <div className="ds-save">
              <p className="ds-hint">Send this link to your principal, manager or client. They can see the design in 3D and approve it or ask for changes. The logo is not included in the link; share the logo file separately.</p>
              <div className="ds-actions" style={{ justifyContent: 'flex-start' }}>
                <button type="button" className="btn gold" onClick={copyLink}>Copy share link</button>
                {typeof navigator !== 'undefined' && navigator.share && <button type="button" className="btn ghost" onClick={nativeShare}>Share…</button>}
              </div>
              {shareMsg && <p className="ds-hint" role="status">{shareMsg}</p>}
            </div>
          </details>

          <details>
            <summary>Save design{designs.length > 0 ? ` (${designs.length} saved)` : ''}</summary>
            {user ? (
              <div className="ds-save">
                <label>Design name
                  <input type="text" value={dname} maxLength={80} onChange={e => setDname(e.target.value)} placeholder="e.g. School shirt, blue" />
                </label>
                <button type="button" className="btn ghost" disabled={saving} onClick={save}>{saving ? 'Saving...' : editId ? 'Update design' : 'Save design'}</button>
                {editId && <button type="button" className="btn ghost" onClick={newDesign}>Start a new design</button>}
                {dname.trim() && <button type="button" className="btn ghost" disabled={saving} onClick={saveVariant}>Save as a new variant</button>}
                {msg && <p className="ds-note small" role="status">{msg}</p>}
                {editId && versions.length > 0 && (
                  <>
                    <h3>Version history ({versions.length})</h3>
                    <ul className="ds-list">
                      {versions.map(v => (
                        <li key={v.id}>
                          <span><strong>Version {v.version}</strong><br /><small>{v.snapshot.garment} | {new Date(v.createdAt).toLocaleString()}</small></span>
                          <button type="button" className="btn ghost" onClick={() => restoreVersion(v)}>Restore</button>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {designs.length > 0 && (
                  <>
                    <button type="button" className="btn ghost" onClick={() => setCmp(c => [...c.filter(x => x.id !== 'current'), { id: 'current', name: 'Current (on screen)', industry, garment, fabric, colour, decoration, pattern, sizes: qty, extra: designExtra() }].slice(-2))}>Add current design to compare</button>
                    {cmp.length === 2 && (
                      <>
                        <h3>Compare designs</h3>
                        <div style={{ overflowX: 'auto' }}>
                          <table style={{ width: '100%', fontSize: 13, borderCollapse: 'collapse' }}>
                            <tbody>
                              {[
                                ['Name', d => d.name],
                                ['Garment', d => gLabel(d.garment)],
                                ['Fabric', d => d.fabric],
                                ['Pattern', d => d.pattern],
                                ['Decoration', d => d.decoration],
                                ['Total qty', d => Object.values(d.sizes || {}).reduce((a, b) => a + (Number(b) || 0), 0)],
                                ['Colour', d => d.garment === 'Pair' ? '-' : <Chip colour={d.colour} />],
                                ['Shirt', d => d.garment === 'Pair' ? <Chip colour={(d.extra || {}).shirtColour} tex={(d.extra || {}).shirtTex} /> : '-'],
                                ['Pant / skirt', d => d.garment === 'Pair' ? <Chip colour={(d.extra || {}).pantColour} tex={(d.extra || {}).pantTex} /> : '-'],
                              ].map(([label, fn]) => (
                                <tr key={label}>
                                  <th style={{ textAlign: 'left', padding: 4 }}>{label}</th>
                                  {cmp.map(d => <td key={d.id} style={{ padding: 4 }}>{fn(d)}</td>)}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <button type="button" className="btn ghost" onClick={() => setCmp3d(v => !v)}>{cmp3d ? 'Hide 3D previews' : 'Show 3D previews'}</button>
                        {cmp3d && (
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
                            {cmp.map(d => {
                              const e = d.extra || {};
                              return (
                                <div key={d.id}>
                                  <strong>{d.name}</strong>
                                  <Boundary><Suspense fallback={<p className="ds-note small">Loading 3D...</p>}>
                                    <Garment3D garment={d.garment} colour={d.colour} pattern={d.pattern || 'Plain'} fabric={d.fabric} shirtPanels={e.panels} sleeve={(e.style || {}).sleeve || 'Half'} shirtColour={e.shirtColour || '#7fb2e5'} pantColour={e.pantColour || '#0a1330'} shirtTex={e.shirtTex || ''} pantTex={e.pantTex || ''} />
                                  </Suspense></Boundary>
                                </div>
                              );
                            })}
                          </div>
                        )}
                        <button type="button" className="btn ghost" onClick={() => setCmp([])}>Clear comparison</button>
                      </>
                    )}
                    <h3>My saved designs ({designs.length})</h3>
                    <ul className="ds-list">
                      {designs.map(d => (
                        <li key={d.id}>
                          <span><strong>{d.name}</strong><br /><small>{gLabel(d.garment)} | {d.industry}</small></span>
                          <span className="rfq-actions">
                            <button type="button" className="btn ghost" onClick={() => openDesign(d)}>Open</button>
                            <button type="button" className="btn ghost" onClick={() => duplicateDesign(d)}>Duplicate</button>
                            <button type="button" className="btn ghost" onClick={() => setCmp(c => c.find(x => x.id === d.id) ? c.filter(x => x.id !== d.id) : [...c, d].slice(-2))}>{cmp.find(x => x.id === d.id) ? 'Selected' : 'Compare'}</button>
                            <button type="button" className="btn ghost" onClick={() => downloadTechPack(d, (INDUSTRIES.find(i => i.slug === d.industry) || {}).name, { fabricSpec: fabricSpec(d.fabric, fabricOwn) }).catch(() => setMsg('Could not create the tech pack.'))}>Tech pack</button>
                            <button type="button" className="btn ghost" onClick={() => removeDesign(d)}>Delete</button>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            ) : (
              <p className="ds-note small"><Link to="/login">Log in</Link> to save your designs and open them later.</p>
            )}
          </details>

          {mode === '3d' && (
            <details>
              <summary>3D model credits</summary>
              <p className="ds-note small">
                3D models: "Shirt" by <a href="https://sketchfab.com/eigenscene" target="_blank" rel="noopener noreferrer">eigenscene</a>, "Pants 1" by <a href="https://sketchfab.com/neutralize" target="_blank" rel="noopener noreferrer">neutralize</a>, "Labcoat" by <a href="https://sketchfab.com/Mhanimations" target="_blank" rel="noopener noreferrer">Mhanimations</a>, "Scrubs Clothing" (top only, adapted) by <a href="https://sketchfab.com/whitewashstudio" target="_blank" rel="noopener noreferrer">Marc Sawyer</a>, "Apron" by <a href="https://sketchfab.com/kurmanin" target="_blank" rel="noopener noreferrer">Alexander Kurmanin</a>, "Pink Gingham Circle Skirt" (adapted) by <a href="https://sketchfab.com/digitaldressmaker" target="_blank" rel="noopener noreferrer">Digital Dressmaker</a>, "Pinafore dress for kids" (adapted) by <a href="https://sketchfab.com/mariia89" target="_blank" rel="noopener noreferrer">Mariia Moskvina</a>, "Double-Breasted Formal Blazer" (adapted) by <a href="https://sketchfab.com/sathwik.sai24" target="_blank" rel="noopener noreferrer">SathwikBannu</a> "The White Coat Chef" (coat only, adapted) by <a href="https://sketchfab.com/restore50" target="_blank" rel="noopener noreferrer">restore50</a> and "high_visibilty_vest_1" (adapted) by <a href="https://sketchfab.com/ap-school" target="_blank" rel="noopener noreferrer">ap-school</a>, licensed under <a href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.
              </p>
            </details>
          )}
        </div>
      </div>
    </section>
  );
}