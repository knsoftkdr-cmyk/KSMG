// import { useState, useMemo, useEffect, lazy, Suspense } from 'react';
import { useState, useMemo, useEffect, lazy, Suspense, Component } from 'react';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import { fabricSpec, FABRIC_FIELDS, COLLAR_STYLES, SLEEVE_STYLES, POCKET_STYLES } from '../data/fabrics.js';
import { shareUrl, readShareCode } from '../services/share.js';
import { submitEnquiry } from '../services/enquiries.js';
import { INDUSTRIES } from '../data/industries.js';
import usePageMeta from '../hooks/usePageMeta.js';
import { useAuth } from '../services/auth.jsx';
import { listDesigns, saveDesign, deleteDesign, updateDesign, listVersions, uploadLogo, uploadPattern, patternLink } from '../services/designs.js';
import Measurements from '../components/Measurements.jsx';
import { validateDesign } from '../data/validate.js';
import { suggestColours, nearestKey, averageColour } from '../data/colourSuggest.js';
import { materialsFor } from '../data/materials.js';
import { GARMENTS, FABRICS, DECORATIONS as DECORATION, SIZES, checkDesign } from '../data/designEngine.js';
import { estimate, setRates } from '../data/pricing.js';
import { getSetting } from '../services/settings.js';
import { useFeatures } from '../services/features.js';
import GarmentArt from '../components/GarmentArt.jsx';
import ShirtPhoto2D from '../components/ShirtPhoto2D.jsx';
import Figure2D from '../components/Figure2D.jsx';
import Apron2D from '../components/Apron2D.jsx';
import Flat2D from '../components/Flat2D.jsx';
import LabCoat2D from '../components/LabCoat2D.jsx';
import ChefCoat2D from '../components/ChefCoat2D.jsx';
import ScrubTop2D from '../components/ScrubTop2D.jsx';
import SalonWear2D from '../components/SalonWear2D.jsx';
import Coverall2D from '../components/Coverall2D.jsx';
import HiVis2D from '../components/HiVis2D.jsx';
import PoloShirt2D from '../components/PoloShirt2D.jsx';
import Gown2D from '../components/Gown2D.jsx';
import Jersey2D from '../components/Jersey2D.jsx';
import { JERSEY_DESIGNS } from '../data/jerseyDesigns.js';
import { POLO_DESIGNS } from '../data/poloDesigns.js';
import { TRACKSUIT_DESIGNS } from '../data/tracksuitDesigns.js';
import { supabase } from '../services/supabase.js';
import { SHORTS_DESIGNS } from '../data/shortsDesigns.js';
import SportsShorts2D from '../components/SportsShorts2D.jsx';
import Tie2D from '../components/Tie2D.jsx';
import Tracksuit2D from '../components/Tracksuit2D.jsx';
import SizeAdvisor from '../components/SizeAdvisor.jsx';
import { downloadTechPack } from '../services/techpack.js';
const Garment3D = lazy(() => import('../components/Garment3D.jsx'));
const GarmentCarousel = lazy(() => import('../components/GarmentCarousel.jsx'));
const COLOURS = [
  ['Navy', '#0a1330'], ['White', '#ffffff'], ['Sky blue', '#7fb2e5'], ['Grey', '#8b8f98'],
  ['Maroon', '#7a1f2b'], ['Green', '#1f6b4a'], ['Black', '#1a1a1a'], ['Khaki', '#b8a77a'],
];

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
const BUTTON_COLOURS = [['Cream', '#f4f1e8'], ['White', '#ffffff'], ['Black', '#1a1a1a'], ['Navy', '#0a1330'], ['Maroon', '#7a1f2b'], ['Gold', '#c9a227']];
const EMPTY_QTY = { XS: 0, S: 0, M: 0, L: 0, XL: 0, '2XL': 0, '3XL': 0 };
const EMPTY_PQ = { mShirt: EMPTY_QTY, mPant: EMPTY_QTY, fShirt: EMPTY_QTY, fSkirt: EMPTY_QTY };

const LOGO_POS = {
  Shirt: [118, 50], Pair: [118, 50], Trousers: [108, 28], Apron: [85, 80], Skirt: [105, 40], Pinafore: [84, 75],
  Blazer: [120, 60], Jersey: [118, 50], 'Polo shirt': [118, 50], 'Scrub top': [116, 52], 'Nurse dress': [118, 56], 'Housekeeping tunic': [116, 54], 'Lab coat': [118, 60], 'Chef coat': [118, 52],
  'Salon wear': [114, 48], Coverall: [116, 48], 'Hi-vis jacket': [118, 56], Gown: [116, 50], Tie: [100, 60], Tracksuit: [72, 48], 'Sports shorts': [100, 30],
};

const LOGO_START = { dx: 0, dy: 0, size: 32, rot: 0 };
const NO_PANELS = { collar: '', sleeves: '', cuffs: '', pocket: '', piping: '' };
const PANEL_PARTS = [['collar', 'Collar'], ['sleeves', 'Sleeves'], ['cuffs', 'Cuffs / sleeve hem'], ['pocket', 'Pocket'], ['piping', 'Piping and trim']];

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

// Number that rolls smoothly from the old value to the new one
function Roll({ value, money }) {
  const [shown, setShown] = useState(Number(value) || 0);
  useEffect(() => {
    const from = shown, to = Number(value) || 0;
    if (from === to) return undefined;
    let raf, t0;
    const step = t => {
      if (!t0) t0 = t;
      const k = Math.min(1, (t - t0) / 600);
      setShown(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <>{money ? '₹' : ''}{shown.toLocaleString('en-IN')}</>;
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
    const [shirtPattern, setShirtPattern] = useState('Plain'); const [patternSize, setPatternSize] = useState('Medium'); const [patternColour, setPatternColour] = useState('#ffffff');
  const [pantColour, setPantColour] = useState('#0a1330');
  const [shirtTex, setShirtTex] = useState('');
  const [pantTex, setPantTex] = useState('');
  const [tab, setTab] = useState('style');
  const [part, setPart] = useState('shirt');
  // School shirt options (Pair): contrast panels, collar and sleeve style.
  const [panels, setPanels] = useState(NO_PANELS);
  const [collarStyle, setCollarStyle] = useState(COLLAR_STYLES[0]);
  const [sleeve, setSleeve] = useState(SLEEVE_STYLES[0]);
  const [pocket, setPocket] = useState('Pointed');
  const [buttonColour, setButtonColour] = useState('#f4f1e8');
  const [buttonStyle, setButtonStyle] = useState('Round-Medium');
  const [boysBottom, setBoysBottom] = useState('Trousers');
  const [girlsBottom, setGirlsBottom] = useState('Pinafore');
  const [patternFile, setPatternFile] = useState(null);
  const [patBusy, setPatBusy] = useState(false);
  const [patMsg, setPatMsg] = useState('');
  const onPattern = async e => {
    const input = e.target;
    const f = input.files && input.files[0];
    if (!f) return;
    if (f.size > 10 * 1024 * 1024) { setPatMsg('File is too big. Please use a file under 10 MB.'); input.value = ''; return; }
    setPatBusy(true); setPatMsg('');
    try { const r = await uploadPattern(f); setPatternFile(r); setPatMsg('Pattern file uploaded.'); }
    catch (err) { setPatMsg(err?.message === 'Not logged in' ? 'Please log in to upload a pattern file.' : (err?.message || 'Could not upload the file.')); }
    setPatBusy(false); input.value = '';
  };
  const openPattern = async () => {
    try { window.open(await patternLink(patternFile.path), '_blank', 'noopener'); }
    catch { setPatMsg('Could not open the file.'); }
  };
  const [tieOn, setTieOn] = useState(false);
  const [tieColour, setTieColour] = useState('#7a1f2b');
  const [tiePattern, setTiePattern] = useState('Stripes');
  const [tieStripe, setTieStripe] = useState('#e8dcc0');
  const [blazerOn, setBlazerOn] = useState(false);
  const [apronPocket, setApronPocket] = useState('One');
  const [apronPocketShape, setApronPocketShape] = useState('Square');
  const [apronPocketColour, setApronPocketColour] = useState('');
  const [labPocket, setLabPocket] = useState('Two');
  const [housePocket, setHousePocket] = useState('None');
  const [housePocketSize, setHousePocketSize] = useState('Medium');
  const [housePocketShape, setHousePocketShape] = useState('Square');
  const [housePocketColour, setHousePocketColour] = useState('');
  const [nursePocket, setNursePocket] = useState('None');
  const [nursePocketSize, setNursePocketSize] = useState('Medium');
  const [nursePocketShape, setNursePocketShape] = useState('Square');
  const [nursePocketColour, setNursePocketColour] = useState('');
  const [nurseButtons, setNurseButtons] = useState('None');
  const [nurseButtonSize, setNurseButtonSize] = useState('Medium');
  const [nurseButtonShape, setNurseButtonShape] = useState('Round');
  const [nurseButtonColour, setNurseButtonColour] = useState('#ffffff');
  const [labPocketSize, setLabPocketSize] = useState('Medium');
  const [labPocketColour, setLabPocketColour] = useState('');
  const [labPocketShape, setLabPocketShape] = useState('Square');
  const [labButtons, setLabButtons] = useState('None');
  const [labButtonSize, setLabButtonSize] = useState('Medium');
  const [labButtonShape, setLabButtonShape] = useState('Round');
  const [labButtonColour, setLabButtonColour] = useState('#ffffff');
  const [chefPocket, setChefPocket] = useState('Chest');
  const [chefPocketSize, setChefPocketSize] = useState('Medium');
  const [chefPocketShape, setChefPocketShape] = useState('Square');
  const [chefPocketColour, setChefPocketColour] = useState('');
  const [chefButtons, setChefButtons] = useState('Double');
  const [chefButtonSize, setChefButtonSize] = useState('Medium');
  const [chefButtonShape, setChefButtonShape] = useState('Round');
  const [chefButtonColour, setChefButtonColour] = useState('#ffffff');
  const [scrubPocket, setScrubPocket] = useState('Three');
  const [scrubPocketSize, setScrubPocketSize] = useState('Medium');
  const [scrubPocketShape, setScrubPocketShape] = useState('Square');
  const [scrubPocketColour, setScrubPocketColour] = useState('');
  const [scrubNeckColour, setScrubNeckColour] = useState('');
  const [labNeckColour, setLabNeckColour] = useState('');
  const [chefNeckColour, setChefNeckColour] = useState('');
  const [coverNeckColour, setCoverNeckColour] = useState('');
  const [salonNeckColour, setSalonNeckColour] = useState('');
  const [hvTrimColour, setHvTrimColour] = useState('');
  const [tsPantColour, setTsPantColour] = useState('');
  const [tsDesign, setTsDesign] = useState('Plain');
  const [tsColour2, setTsColour2] = useState('#ffffff');
  const [tsColour3, setTsColour3] = useState('#c62828');
  const [shDesign, setShDesign] = useState('Plain');
  const [shColour2, setShColour2] = useState('#ffffff');
  const [shColour3, setShColour3] = useState('#c62828');
  const [salonPocket, setSalonPocket] = useState('Two');
  const [salonPocketSize, setSalonPocketSize] = useState('Medium');
  const [salonPocketShape, setSalonPocketShape] = useState('Square');
  const [salonPocketColour, setSalonPocketColour] = useState('');
  const [salonButtons, setSalonButtons] = useState('Five');
  const [salonButtonSize, setSalonButtonSize] = useState('Medium');
  const [salonButtonShape, setSalonButtonShape] = useState('Round');
  const [salonButtonColour, setSalonButtonColour] = useState('#ffffff');
  const [coverPocket, setCoverPocket] = useState('Four');
  const [coverPocketSize, setCoverPocketSize] = useState('Medium');
  const [coverPocketShape, setCoverPocketShape] = useState('Square');
  const [coverPocketColour, setCoverPocketColour] = useState('');
  const [hvTape, setHvTape] = useState('Bands and straps');
  const [hvTapeWidth, setHvTapeWidth] = useState('Medium');
  const [hvTapeColour, setHvTapeColour] = useState('');
  const [hvPocket, setHvPocket] = useState('Two');
  const [hvPocketSize, setHvPocketSize] = useState('Medium');
  const [hvPocketShape, setHvPocketShape] = useState('Square');
  const [hvPocketColour, setHvPocketColour] = useState('');
  const [gownPocket, setGownPocket] = useState('None');
  const [gownPocketSize, setGownPocketSize] = useState('Medium');
  const [gownPocketShape, setGownPocketShape] = useState('Square');
  const [gownPocketColour, setGownPocketColour] = useState('');
  const [gownNeckColour, setGownNeckColour] = useState('');
  const [poloButtons, setPoloButtons] = useState('Two');
  const [poloButtonSize, setPoloButtonSize] = useState('Medium');
  const [poloButtonShape, setPoloButtonShape] = useState('Round');
  const [poloButtonColour, setPoloButtonColour] = useState('#ffffff');
  const [poloPocket, setPoloPocket] = useState('None');
  const [poloPocketSize, setPoloPocketSize] = useState('Medium');
  const [poloPocketShape, setPoloPocketShape] = useState('Square');
  const [poloPocketColour, setPoloPocketColour] = useState('');
  const [poloCollarColour, setPoloCollarColour] = useState('');
  const [poloCuffColour, setPoloCuffColour] = useState('');
  const [poloDesign, setPoloDesign] = useState('Plain');
  const [poloColour2, setPoloColour2] = useState('#ffffff');
  const [poloColour3, setPoloColour3] = useState('#c62828');
  const [poloView, setPoloView] = useState('Front');
  const [poloSleeve, setPoloSleeve] = useState('Half');
  const [poloTeam, setPoloTeam] = useState('');
  const [poloFont, setPoloFont] = useState('Bold');
  const [poloName, setPoloName] = useState('');
  const [poloNumber, setPoloNumber] = useState('');
  const [poloTextColour, setPoloTextColour] = useState('#ffffff');
  const [jerseyCollarColour, setJerseyCollarColour] = useState('');
  const [jerseyCuffColour, setJerseyCuffColour] = useState('');
  const [jerseyDesign, setJerseyDesign] = useState('Plain');
  const [jerseyColour2, setJerseyColour2] = useState('#ffffff');
  const [jerseyColour3, setJerseyColour3] = useState('#c62828');
  const [jerseyView, setJerseyView] = useState('Front');
  const [jerseyName, setJerseyName] = useState('');
  const [jerseyNumber, setJerseyNumber] = useState('');
  const [jerseyTextColour, setJerseyTextColour] = useState('#ffffff');
  const [jerseyTeam, setJerseyTeam] = useState('');
  const [jerseyFont, setJerseyFont] = useState('Bold');
  const [jerseySleeve, setJerseySleeve] = useState('Half');
  const [tie2dStyle, setTie2dStyle] = useState('Stripes');
  const [tie2dStripe, setTie2dStripe] = useState('#ffffff');
  const [tie2dWidth, setTie2dWidth] = useState('Medium');
  const [tie2dGap, setTie2dGap] = useState('Medium');
  const [blazerColour, setBlazerColour] = useState('#0a1330');
  const [hiddenG, setHiddenG] = useState([]);
  useEffect(() => { getSetting('templates').then(d => { if (d && Array.isArray(d.hidden)) setHiddenG(d.hidden); }).catch(() => {}); }, []);
  const [zipStyle, setZipStyle] = useState('None');
  const [zipColour, setZipColour] = useState('#222222');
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
  const contrastCol = (hex, alt) => {
    const lum = h => { const n = parseInt(String(h || '#ffffff').slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
    return lum(hex) > 0.6 ? (/^#[0-9a-f]{6}$/i.test(alt || '') && lum(alt) < 0.4 ? alt : '#0a1330') : '#ffffff';
  };
  const [aiText, setAiText] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiMsg, setAiMsg] = useState('');
  const askAi = async () => {
    if (!user) return setAiMsg('Please log in to use the AI assistant.');
    if (aiText.trim().length < 5) return setAiMsg('Describe the uniform in a few words.');
    setAiBusy(true); setAiMsg('');
    try {
      const { data, error } = await supabase.functions.invoke('design-ai', { body: { prompt: aiText.trim() } });
      if (error) {
        let m = 'Could not get a design. Please try again.';
        try { const j = await error.context.json(); if (j && j.error) m = j.error; } catch { /* ignore */ }
        setAiMsg(m);
      } else {
        changeGarment(data.garment);
        setFabric(data.fabric);
        if (data.industry && INDUSTRIES.some(i => i.slug === data.industry)) setIndustry(data.industry);
        setColour(data.colour);
        setPattern(data.pattern); setPatternColour(contrastCol(data.colour, data.colour2));
        if (data.garment === 'Jersey') { setJerseyDesign(data.design); setJerseyColour2(data.colour2); setJerseyColour3(data.colour3); }
        if (data.garment === 'Tracksuit') { setTsDesign(data.design); setTsColour2(data.colour2); setTsColour3(data.colour3); }
        if (data.garment === 'Sports shorts') { setShDesign(data.design); setShColour2(data.colour2); setShColour3(data.colour3); }
        setAiMsg((data.summary || 'Design ready.') + ' You can edit everything below.' + (data.left >= 0 ? ` (${data.left} AI designs left today)` : ''));
      }
    } catch { setAiMsg('Could not reach the AI. Please try again.'); }
    setAiBusy(false);
  };
  const [aiSet, setAiSet] = useState([]);
  const onPhoto = e => {
    const input = e.target;
    const f = input.files && input.files[0];
    input.value = '';
    if (!f) return;
    if (!user) return setAiMsg('Please log in to use the AI assistant.');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) return setAiMsg('Please choose a JPG, PNG or WEBP photo.');
    if (f.size > 8 * 1024 * 1024) return setAiMsg('Photo is too big. Please use a photo under 8 MB.');
    setAiBusy(true); setAiMsg(''); setAiSet([]);
    const url = URL.createObjectURL(f);
    const im = new Image();
    im.onload = async () => {
      URL.revokeObjectURL(url);
      try {
        const k = Math.min(1, 1024 / Math.max(im.naturalWidth, im.naturalHeight));
        const c = document.createElement('canvas');
        c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
        const x = c.getContext('2d');
        x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height);
        x.drawImage(im, 0, 0, c.width, c.height);
        const b64 = c.toDataURL('image/jpeg', 0.85).split(',')[1];
        const { data, error } = await supabase.functions.invoke('design-image', { body: { image: b64, mime: 'image/jpeg' } });
        if (error) {
          let m = 'Could not read the photo. Please try again.';
          try { const j = await error.context.json(); if (j && j.error) m = j.error; } catch { /* ignore */ }
          setAiMsg(m);
        } else {
          applyItem(data);
          setAiMsg((data.summary || 'Design ready from your photo.') + ' You can edit everything below.' + (data.left >= 0 ? ` (${data.left} AI designs left today)` : ''));
        }
      } catch { setAiMsg('Could not reach the AI. Please try again.'); }
      setAiBusy(false);
    };
    im.onerror = () => { URL.revokeObjectURL(url); setAiMsg('Could not read the photo.'); setAiBusy(false); };
    im.src = url;
  };
  const applyItem = data => {
    if (data.garment === 'Pair') {
      changeGarment('Pair');
      setFabric(data.fabric);
      if (data.industry && INDUSTRIES.some(i => i.slug === data.industry)) setIndustry(data.industry);
      setShirtColour(data.colour); setShirtTex(''); setShirtPattern(['Plain', 'Checks', 'Stripes'].includes(data.pattern) ? data.pattern : 'Plain'); setPatternColour(contrastCol(data.colour, data.colour2));
      setPantColour(data.colour2); setPantTex('');
      setPicked(true);
      return;
    }
    changeGarment(data.garment);
    setFabric(data.fabric);
    if (data.industry && INDUSTRIES.some(i => i.slug === data.industry)) setIndustry(data.industry);
    setColour(data.colour);
    setPattern(data.pattern); setPatternColour(contrastCol(data.colour, data.colour2));
    if (data.garment === 'Jersey') { setJerseyDesign(data.design); setJerseyColour2(data.colour2); setJerseyColour3(data.colour3); }
    if (data.garment === 'Tracksuit') { setTsDesign(data.design); setTsColour2(data.colour2); setTsColour3(data.colour3); }
    if (data.garment === 'Sports shorts') { setShDesign(data.design); setShColour2(data.colour2); setShColour3(data.colour3); }
  };
  const askCollection = async () => {
    if (!user) return setAiMsg('Please log in to use the AI assistant.');
    if (aiText.trim().length < 5) return setAiMsg('Describe the team or institution in a few words.');
    setAiBusy(true); setAiMsg(''); setAiSet([]);
    try {
      const { data, error } = await supabase.functions.invoke('design-collection', { body: { prompt: aiText.trim() } });
      if (error) {
        let m = 'Could not get a collection. Please try again.';
        try { const j = await error.context.json(); if (j && j.error) m = j.error; } catch { /* ignore */ }
        setAiMsg(m);
      } else {
        setAiSet(data.items);
        applyItem(data.items[0]);
        setAiMsg('Collection ready. Click a garment below to open it.' + (data.left >= 0 ? ` (${data.left} AI designs left today)` : ''));
      }
    } catch { setAiMsg('Could not reach the AI. Please try again.'); }
    setAiBusy(false);
  };
  const [mode, setMode] = useState('2d');
  const features = useFeatures();
  const threeOn = features.on.threeD;
  const no3d = ['Jersey', 'Polo shirt', 'Tracksuit', 'Sports shorts'].includes(garment); // 3D off for now (2D only)
  useEffect(() => { if (!threeOn || no3d) setMode('2d'); }, [threeOn, no3d]);
  // 2D now works for Jersey and Polo shirt
  const [logoPos, setLogoPos] = useState(LOGO_START);
  // Pair view: the girls shirt has its own logo position, set separately.
  const [logoPosGirl, setLogoPosGirl] = useState(LOGO_START);
  const [logoFor, setLogoFor] = useState('boy');
  const [view2d, setView2d] = useState('boy');
  const [picked, setPicked] = useState(false);
  const editGirl = garment === 'Pair' && logoFor === 'girl';
  const editPos = editGirl ? logoPosGirl : logoPos;
  const setEditPos = editGirl ? setLogoPosGirl : setLogoPos;
  const [logoUrl, setLogoUrl] = useState('');
  const [logoOk, setLogoOk] = useState(false);
  const [qtyOther, setQty] = useState(EMPTY_QTY);
  const [pq, setPq] = useState(EMPTY_PQ);
  const [gender, setGender] = useState('male');
  const [meas, setMeas] = useState({});
  const [texBase, setTexBase] = useState({ shirt: '', pant: '' });
  useEffect(() => {
    let off = false;
    const th = u => u.replace('/textures/', '/textures/thumbs/');
    [['shirt', shirtTex], ['pant', pantTex]].forEach(([k, u]) => {
      if (!u) { setTexBase(t => ({ ...t, [k]: '' })); return; }
      averageColour(th(u)).then(c => { if (!off) setTexBase(t => ({ ...t, [k]: c })); });
    });
    return () => { off = true; };
  }, [shirtTex, pantTex]);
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
    const d = { name: dname.trim() || 'Current design', industry, garment, fabric, colour, decoration, pattern, sizes: qty, extra: { ...designExtra(), pairQty: pq, meas } };
    downloadTechPack(d, (INDUSTRIES.find(i => i.slug === industry) || {}).name, { spec, fabricSpec: fspec, logoUrl: logoOk !== 'bad' ? logoUrl : '', previews, mats, meas }).catch(() => setMsg('Could not create the tech pack.'));
  };
  const uid = user?.id;

  // Everything about the design that is not a top-level column.
  const designExtra = () => ({
    shirtColour, shirtTex, pantColour, pantTex,
    patternFile, panels, style: { collar: collarStyle, sleeve, pocket, button: buttonColour, shirtPattern, patternSize, patternColour, buttonStyle, zipStyle, zipColour, boysBottom, girlsBottom, tieOn, tieColour, tiePattern, tieStripe, scrubNeck: scrubNeckColour, gownNeck: gownNeckColour, labNeck: labNeckColour, chefNeck: chefNeckColour, coverNeck: coverNeckColour, salonNeck: salonNeckColour, hvTrim: hvTrimColour, tsPant: tsPantColour, tsDesign, tsColour2, tsColour3, shDesign, shColour2, shColour3 },
  });
  const loadExtra = e => {
    if (e.shirtColour) setShirtColour(e.shirtColour);
    setShirtTex(e.shirtTex || '');
    if (e.pantColour) setPantColour(e.pantColour);
    setPantTex(e.pantTex || '');
    setPanels({ ...NO_PANELS, ...(e.panels || {}) });
    setMeas(e.meas || {}); setPatternFile(e.patternFile || null);
    if (e.logoUrl) { setLogoUrl(e.logoUrl); setLogoOk(true); setLogoPos({ ...LOGO_START, ...(e.logoPos || {}) }); setLogoPosGirl({ ...LOGO_START, ...(e.logoPosGirl || e.logoPos || {}) }); } else { setLogoUrl(''); }
    const st = e.style || {};
    setCollarStyle(COLLAR_STYLES.includes(st.collar) ? st.collar : COLLAR_STYLES[0]);
    setSleeve(SLEEVE_STYLES.includes(st.sleeve) ? st.sleeve : SLEEVE_STYLES[0]);
    setPocket(POCKET_STYLES.includes(st.pocket) ? st.pocket : 'Pointed');
    setButtonColour(/^#[0-9a-f]{6}$/i.test(st.button) ? st.button : '#f4f1e8');
    setShirtPattern(['Plain', 'Checks', 'Stripes'].includes(st.shirtPattern) ? st.shirtPattern : 'Plain');
    setPatternSize(['Small', 'Medium', 'Large'].includes(st.patternSize) ? st.patternSize : 'Medium')
    setPatternColour(/^#[0-9a-f]{6}$/i.test(st.patternColour) ? st.patternColour : '#ffffff');
    setButtonStyle(/^(Round|Square)-(Small|Medium|Large)$/.test(st.buttonStyle) ? st.buttonStyle : 'Round-Medium');
    setZipStyle(['None', 'Metal', 'Plastic'].includes(st.zipStyle) ? st.zipStyle : 'None');
    setBoysBottom(st.boysBottom === 'Shorts' ? 'Shorts' : 'Trousers');
    setGirlsBottom(['Trousers', 'Pinafore'].includes(st.girlsBottom) ? st.girlsBottom : 'Skirt');
    setTieOn(st.tieOn === true);
    setTieColour(/^#[0-9a-fA-F]{6}$/.test(st.tieColour) ? st.tieColour : '#7a1f2b');
    setTiePattern(st.tiePattern === 'Plain' ? 'Plain' : 'Stripes');
    setTieStripe(/^#[0-9a-fA-F]{6}$/.test(st.tieStripe) ? st.tieStripe : '#e8dcc0');
    setZipColour(/^#[0-9a-f]{6}$/i.test(st.zipColour) ? st.zipColour : '#222222');
    setScrubNeckColour(/^#[0-9a-f]{6}$/i.test(st.scrubNeck) ? st.scrubNeck : '');
    setGownNeckColour(/^#[0-9a-f]{6}$/i.test(st.gownNeck) ? st.gownNeck : '');
    setLabNeckColour(/^#[0-9a-f]{6}$/i.test(st.labNeck) ? st.labNeck : '');
    setChefNeckColour(/^#[0-9a-f]{6}$/i.test(st.chefNeck) ? st.chefNeck : '');
    setCoverNeckColour(/^#[0-9a-f]{6}$/i.test(st.coverNeck) ? st.coverNeck : '');
    setSalonNeckColour(/^#[0-9a-f]{6}$/i.test(st.salonNeck) ? st.salonNeck : '');
    setHvTrimColour(/^#[0-9a-f]{6}$/i.test(st.hvTrim) ? st.hvTrim : '');
    setTsPantColour(/^#[0-9a-f]{6}$/i.test(st.tsPant) ? st.tsPant : '');
    setTsDesign(Object.keys(TRACKSUIT_DESIGNS).includes(st.tsDesign) ? st.tsDesign : 'Plain');
    setTsColour2(/^#[0-9a-f]{6}$/i.test(st.tsColour2) ? st.tsColour2 : '#ffffff');
    setTsColour3(/^#[0-9a-f]{6}$/i.test(st.tsColour3) ? st.tsColour3 : '#c62828');
    setShDesign(Object.keys(SHORTS_DESIGNS).includes(st.shDesign) ? st.shDesign : 'Plain');
    setShColour2(/^#[0-9a-f]{6}$/i.test(st.shColour2) ? st.shColour2 : '#ffffff');
    setShColour3(/^#[0-9a-f]{6}$/i.test(st.shColour3) ? st.shColour3 : '#c62828');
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
  const snap = useMemo(() => ({ industry, garment, fabric, colour, decoration, pattern, qty, shirtColour, shirtTex, pantColour, pantTex, panels, collarStyle, sleeve, pocket, buttonColour, shirtPattern, patternSize, patternColour, buttonStyle, zipStyle, zipColour, boysBottom, girlsBottom, tieOn, tieColour, tiePattern, tieStripe, scrubNeckColour, gownNeckColour, labNeckColour, chefNeckColour, coverNeckColour, salonNeckColour, hvTrimColour, tsPantColour, tsDesign, tsColour2, tsColour3, shDesign, shColour2, shColour3 }), [industry, garment, fabric, colour, decoration, pattern, qty, shirtColour, shirtTex, pantColour, pantTex, panels, collarStyle, sleeve, pocket, buttonColour, shirtPattern, patternSize, patternColour, buttonStyle, zipStyle, zipColour, boysBottom, girlsBottom, tieOn, tieColour, tiePattern, tieStripe, scrubNeckColour, gownNeckColour, labNeckColour, chefNeckColour, coverNeckColour, salonNeckColour, hvTrimColour, tsPantColour, tsDesign, tsColour2, tsColour3, shDesign, shColour2, shColour3]);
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
    if (s.pocket) setPocket(s.pocket);
        if (s.buttonColour) setButtonColour(s.buttonColour);
    if (s.shirtPattern) setShirtPattern(s.shirtPattern);
    if (s.patternSize) setPatternSize(s.patternSize);
    if (s.patternColour) setPatternColour(s.patternColour);
    if (s.buttonStyle) setButtonStyle(s.buttonStyle);
    if (s.zipStyle) setZipStyle(s.zipStyle);
    if (s.boysBottom) setBoysBottom(s.boysBottom);
    if (s.girlsBottom) setGirlsBottom(s.girlsBottom);
    if (s.tieOn !== undefined) setTieOn(s.tieOn);
    if (s.tieColour) setTieColour(s.tieColour);
    if (s.tiePattern) setTiePattern(s.tiePattern);
    if (s.tieStripe) setTieStripe(s.tieStripe);
        setScrubNeckColour(s.scrubNeckColour || '');
    setGownNeckColour(s.gownNeckColour || '');
    setLabNeckColour(s.labNeckColour || '');
    setChefNeckColour(s.chefNeckColour || '');
    setCoverNeckColour(s.coverNeckColour || '');
    setSalonNeckColour(s.salonNeckColour || '');
    setHvTrimColour(s.hvTrimColour || '');
    setTsPantColour(s.tsPantColour || '');
    setTsDesign(s.tsDesign || 'Plain');
    setTsColour2(s.tsColour2 || '#ffffff');
    setTsColour3(s.tsColour3 || '#c62828');
    setShDesign(s.shDesign || 'Plain');
    setShColour2(s.shColour2 || '#ffffff');
    setShColour3(s.shColour3 || '#c62828');
  };
  const undo = () => { if (hist.i > 0) { applySnap(hist.list[hist.i - 1]); setHist(h => ({ ...h, i: h.i - 1 })); } };
  const redo = () => { if (hist.i < hist.list.length - 1) { applySnap(hist.list[hist.i + 1]); setHist(h => ({ ...h, i: h.i + 1 })); } };

  const loadDesigns = () => listDesigns().then(setDesigns).catch(() => setMsg('Could not load your saved designs.'));
  useEffect(() => { if (uid) loadDesigns(); else setDesigns([]); }, [uid]);

  const save = async () => {
    const name = dname.trim();
    if (!name) return setMsg('Give your design a name first.');
    if (name.length > 80) return setMsg('Name can have at most 80 characters.');
    const bad = checkDesign({ industry, garment, fabric, colour, decoration, pattern, sizes: qty });
    if (bad.length) return setMsg('Design problem: ' + bad[0]);
    setSaving(true);
    try {
            let logo = logoUrl;
      if (logo && logo.startsWith('blob:')) { logo = await uploadLogo(logo); setLogoUrl(logo); }
      const payload = { name, industry, garment, fabric, colour, decoration, pattern, sizes: qty, extra: { ...designExtra(), pairQty: pq, logoUrl: logo || '', logoPos, logoPosGirl, meas } };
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
  const sumQty = (a, b) => SIZES.reduce((o, s) => ({ ...o, [s]: (Number(a[s]) || 0) + (Number(b[s]) || 0) }), {});
  const addMats = list => {
    const l = list.filter(Boolean);
    if (!l.length) return null;
    return l.reduce((a, b) => ({
      pieces: a.pieces + b.pieces, fabricMetres: a.fabricMetres + b.fabricMetres,
      buttons: a.buttons + b.buttons, zips: a.zips + b.zips, labels: a.labels + b.labels,
    }));
  };
  const mats = garment !== 'Pair' ? materialsFor(garment, qty) : addMats([
    materialsFor('Shirt', sumQty(pq.mShirt, pq.fShirt)),
    materialsFor('Trousers', pq.mPant),
    materialsFor('Skirt', pq.fSkirt),
  ]);
  const matsForDesign = d => {
    if (d.garment !== 'Pair') return materialsFor(d.garment, d.sizes);
    const p = (d.extra || {}).pairQty;
    if (!p) return materialsFor('Shirt', d.sizes);
    return addMats([
      materialsFor('Shirt', sumQty(p.mShirt, p.fShirt)),
      materialsFor('Trousers', p.mPant),
      materialsFor('Skirt', p.fSkirt),
    ]);
  };
  const issues = validateDesign({ total, decoration, logoUrl, fabric });
  const [order, setOrder] = useState([]);
const addToOrder = () => {
  if (total < 1) return setMsg('Enter sizes and quantities first.');
  setOrder(o => [...o, { id: Date.now(), garment, colour, colourName, pattern, fabric, decoration, sizes: { ...qty }, total, hasLogo: !!logoUrl }]);
  setQty(EMPTY_QTY); setPq(EMPTY_PQ);
  setMsg(`${garment} added to your order.`);
};
const removeFromOrder = id => setOrder(o => o.filter(x => x.id !== id));
const addSetToOrder = () => {
  if (total < 1) return setAiMsg('Enter sizes in step 4 first. The same sizes are used for every garment in the set.');
  const nm = c => (COLOURS.find(x => x[1] === c) || ['Custom ' + c])[0];
  setOrder(o => [...o, ...aiSet.map((it, i) => ({ id: Date.now() + i, garment: it.garment, colour: it.colour, colourName: nm(it.colour), pattern: it.pattern, fabric: it.fabric, decoration, sizes: { ...qty }, total, hasLogo: !!logoUrl }))]);
  setAiMsg(`${aiSet.length} garments added to your order. See "My order" on the right.`);
};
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

  // Shirt style lines for the quote text and approvals (school set only).
  const shirtStyleLines = () => {
    if (garment === 'Hi-vis jacket' || garment === 'Coverall') return zipStyle !== 'None' ? [`Zip: ${zipStyle}, ${colourLabel(zipColour)}`] : [];
    if (garment !== 'Pair') return [];
    const pl = PANEL_PARTS.filter(([k]) => panels[k]).map(([k, n]) => `${n} ${colourLabel(panels[k])}`);
    return [
      `Shirt collar: ${collarStyle}`,
      `Shirt sleeves: ${sleeve}`,
      `Shirt pocket: ${pocket}`,
      `Button style: ${buttonStyle.replace('-', ', ')}`,
      ...(shirtPattern !== 'Plain' && !shirtTex ? [`Shirt pattern: ${shirtPattern}, ${patternSize}, ${colourLabel(patternColour)}`] : []),
      `Shirt buttons: ${(BUTTON_COLOURS.find(x => x[1] === buttonColour) || ['', buttonColour])[0] || buttonColour}`,
      `Contrast panels: ${pl.length ? pl.join(', ') : 'none'}`,
      `Boys bottom: ${boysBottom}`,
      `Girls bottom: ${girlsBottom}`,
      ...(tieOn ? [`Boys tie: ${tiePattern}, ${colourLabel(tieColour)}${tiePattern === 'Stripes' ? ', stripe ' + colourLabel(tieStripe) : ''}`] : []),
    ];
  };

  // ---- Share link (#53) ----
  const [params] = useSearchParams();
  const location = useLocation();
  const [shareMsg, setShareMsg] = useState('');
  const link = () => shareUrl({ name: dname.trim(), industry, garment, fabric, colour, decoration, pattern, sizes: qty, extra: designExtra() });
  const copyLink = async () => {
    const url = link();
    try { await navigator.clipboard.writeText(url); setShareMsg('Link copied. Paste it in WhatsApp, email or chat.'); }
    catch { window.prompt('Copy this link:', url); }
  };
  const nativeShare = async () => {
    try { await navigator.share({ title: 'Uniform design from KSMG Design Studio', text: 'Please review this uniform design.', url: link() }); }
    catch { /* cancelled */ }
  };

  // Opening a shared link fills the studio with that design.
  const [shared, setShared] = useState(null);
  useEffect(() => {
    const code = params.get('share');
    if (!code) return;
    const d = readShareCode(code, { garments: GARMENTS, fabrics: FABRICS, decorations: DECORATION, collars: COLLAR_STYLES , pockets: POCKET_STYLES});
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
      `Design: ${shared?.name || 'Shared design'}`,
      `Industry: ${indName}`,
      `Garment: ${garment}`,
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
      `Industry: ${ind ? ind.name : industry}`,
      `Garment: ${garment}`,
      `Colour: ${colourName}`,
      `Pattern: ${pattern}`,
      `Fabric: ${fabric}`,
      ...shirtStyleLines(),
      `Decoration: ${decoration}`,
      `Logo: ${logoUrl ? 'yes (will share the file separately)' : 'none'}`,
      `Sizes: ${sizeText}`,
      `Total quantity: ${total}`,
      price ? `Estimated price (indicative): Rs ${price.unitNet} per piece, about Rs ${price.total} in total` : 'Estimated price: not calculated',
    ].join('\n');
    const orderText = orderLines.map((l, i) => `${i + 1}. ${l.garment} | ${l.colourName} | ${l.pattern} | ${l.fabric} | ${l.decoration} | Logo: ${l.hasLogo ? 'yes' : 'none'} | Sizes: ${SIZES.filter(s => l.sizes[s] > 0).map(s => `${s}: ${l.sizes[s]}`).join(', ')} | Qty: ${l.total}${l.unitNet ? ` | about Rs ${l.unitNet} per piece` : ''}`).join('\n');
    const fullText = order.length > 0
      ? `Order from Design Studio (conceptual preview, for technical review):\nIndustry: ${ind ? ind.name : industry}\n${orderText}\nTotal quantity: ${orderTotal}\nEstimated total (indicative): Rs ${orderSum}`
      : text;
    try { sessionStorage.setItem('ksmg-design', JSON.stringify({ text: fullText, total: order.length > 0 ? orderTotal : total, industry: ind ? ind.name : '' })); } catch { /* ignore */ }
  };

 function onLogo(e) {
    const input = e.target;
    const f = input.files && input.files[0];
    if (!f) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(f.type)) {
      setMsg('Please choose a PNG, JPG or WEBP image.');
      input.value = '';
      return;
    }
    if (f.size > 2 * 1024 * 1024) {
      setMsg('Logo is too big. Please use an image under 2 MB.');
      input.value = '';
      return;
    }
    if (logoUrl) URL.revokeObjectURL(logoUrl);
    setLogoOk(true);
    setLogoUrl(URL.createObjectURL(f));
    setMsg('');
}
  if (features.ready && threeOn && !picked && !params.get('share')) {
    const list = GARMENTS.filter(g => !hiddenG.includes(g));
    return (
      <section className="ds">
        <div className="ds-head">
          <h1>Choose your garment</h1>
          <p className="ds-note">Use the arrows, then click the garment in the middle to start designing it.</p>
        </div>
        <Suspense fallback={<div className="g3d-loading" role="status"><span className="g3d-spin" aria-hidden="true" />Loading garments…</div>}>
          <GarmentCarousel garments={list} start={list.indexOf(garment)} onPick={g => { changeGarment(g); setMode('3d'); setPicked(true); }} />
        </Suspense>
      </section>
    );
  }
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
        {shared && (
          <div className="ds-shared" role="region" aria-label="Shared design review">
            <div className="ds-shared-head">
              <span className="ds-shared-tag">Shared design</span>
              <h2>{shared.name || 'Uniform design for your review'}</h2>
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
        {threeOn && <button type="button" className="btn ghost" onClick={() => setPicked(false)}>Change garment</button>}
        <p className="ds-note"><strong>Conceptual preview only.</strong> This is not a manufacturing-ready pattern. Our team reviews every design before quoting. Fabric options are to be confirmed by the company.</p>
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
              <div className="ds-field">
                <span>Describe your uniform (AI)</span>
                <textarea rows="2" maxLength={300} value={aiText} onChange={e => setAiText(e.target.value)} placeholder="e.g. navy football jersey with white side panels and red trim" />
                <button type="button" className="btn gold" disabled={aiBusy} onClick={askAi}>{aiBusy ? 'Designing...' : 'Create design with AI'}</button>
                <button type="button" className="btn ghost" disabled={aiBusy} onClick={askCollection}>{aiBusy ? 'Designing...' : 'Create a full collection'}</button>
                <label className="btn ghost" style={{ cursor: aiBusy ? 'not-allowed' : 'pointer', textAlign: 'center' }}>
                  {aiBusy ? 'Designing...' : 'Design from a photo'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" disabled={aiBusy} onChange={onPhoto} style={{ display: 'none' }} />
                </label>
                {aiSet.length > 0 && (
                  <div className="ds-swatches" style={{ flexWrap: 'wrap', gap: 8 }}>
                    {aiSet.map(it => (
                      <button key={it.garment} type="button" className={garment === it.garment ? 'btn gold' : 'btn ghost'} onClick={() => applyItem(it)}>
                        <span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: '50%', background: it.colour, border: '1px solid #999', marginRight: 6 }} />{it.garment === 'Pair' ? 'Shirt + trousers' : it.garment}
                      </button>
                    ))}
                  </div>
                )}
                {aiSet.length > 0 && <button type="button" className="btn gold" onClick={addSetToOrder}>Add all to order</button>}
                {aiMsg && <small className="ds-hint" role="status">{aiMsg}</small>}
                <small className="ds-hint">Do not type personal details. AI gives a starting design, you can change anything.</small>
              </div>
              <label>Industry
                <select value={industry} onChange={e => setIndustry(e.target.value)}>
                  {INDUSTRIES.map(i => <option key={i.slug} value={i.slug}>{i.name}</option>)}
                </select>
              </label>
              <label>Garment
                <select value={garment} onChange={e => changeGarment(e.target.value)}>
                  {GARMENTS.filter(g => !hiddenG.includes(g) || g === garment).map(g => <option key={g}>{g}</option>)}
                </select>
              </label>
              <label>Fabric
                <select value={fabric} onChange={e => setFabric(e.target.value)}>
                  {FABRICS.map(f => <option key={f}>{f}</option>)}
                </select>
                <small className="ds-hint">In 3D, the fabric changes how the cloth surface looks: cotton is matte with a visible weave, polyester is smoother with a slight sheen.</small>
              </label>
              {(() => {
                const st = parseFloat(String((fabricOwn && fabricOwn[fabric] && fabricOwn[fabric].stock) || '').replace(/[^0-9.]/g, ''));
                if (Number.isNaN(st)) return null;
                const need = mats ? mats.fabricMetres : 0;
                const label = st <= 0 ? 'Out of stock' : need > st ? 'Not enough stock' : st < need * 2 ? 'Low stock' : 'In stock';
                return <p className="ds-note small" role="status" style={{ background: label === 'In stock' ? '#e3f4e8' : label === 'Low stock' ? '#fff4d6' : '#fbe1e1', borderColor: 'transparent' }}><strong>{label}</strong> ({st} m available{need ? `, this order needs about ${need} m` : ''})</p>;
              })()}
              {fspec ? (
                <div><details className="ds-fabric"><summary>Fabric details (GSM, weave, care)</summary><div>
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
                  </div></details>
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
                                    <label className="ds-inline">Pocket
                    <select value={pocket} onChange={e => setPocket(e.target.value)}>
                      {POCKET_STYLES.map(p => <option key={p}>{p}</option>)}
                    </select>
                  </label>
                                    <details className="ds-fabric">
                    <summary>Buttons (colour, shape, size)</summary>
                    <div className="ds-inline">
                      <span>Colour</span>
                      <div className="ds-swatches ds-swatches-sm">
                        {BUTTON_COLOURS.map(([n, c]) => (
                          <button key={c} type="button" title={n} aria-label={'Buttons ' + n} aria-pressed={buttonColour === c}
                            className={buttonColour === c ? 'sw on' : 'sw'} style={{ background: c }} onClick={() => setButtonColour(c)} />
                        ))}
                        <label className="sw-pick" title="Pick any colour">
                          <span aria-hidden="true">+</span>
                          <input type="color" value={buttonColour} aria-label="Pick any button colour" onChange={e => setButtonColour(e.target.value)} />
                        </label>
                      </div>
                    </div>
                    <div className="ds-inline">
                      <label>Shape
                        <select value={buttonStyle.split('-')[0]} onChange={e => setButtonStyle(e.target.value + '-' + buttonStyle.split('-')[1])}>
                          {['Round', 'Square'].map(s => <option key={s}>{s}</option>)}
                        </select>
                      </label>
                      <label>Size
                        <select value={buttonStyle.split('-')[1]} onChange={e => setButtonStyle(buttonStyle.split('-')[0] + '-' + e.target.value)}>
                          {['Small', 'Medium', 'Large'].map(s => <option key={s}>{s}</option>)}
                        </select>
                      </label>
                    </div>
                  </details>
                  <details className="ds-fabric">
                    <summary>Bottoms, tie and blazer</summary>
                    <label className="ds-inline">Boys trousers
                      <select value={boysBottom} onChange={e => setBoysBottom(e.target.value)}>
                        {['Trousers', 'Shorts'].map(b => <option key={b}>{b}</option>)}
                      </select>
                    </label>
                    <label className="ds-inline">Girls bottom
                      <select value={girlsBottom} onChange={e => setGirlsBottom(e.target.value)}>
                        {['Skirt', 'Trousers', 'Pinafore'].map(b => <option key={b}>{b}</option>)}
                      </select>
                    </label>
                    <label className="ds-inline">Tie
                      <select value={tieOn ? 'Yes' : 'None'} onChange={e => setTieOn(e.target.value === 'Yes')}>
                        {['None', 'Yes'].map(b => <option key={b}>{b}</option>)}
                      </select>
                    </label>
                    {tieOn && (
                      <div className="ds-inline">
                        <label>Pattern
                          <select value={tiePattern} onChange={e => setTiePattern(e.target.value)}>
                            {['Plain', 'Stripes'].map(b => <option key={b}>{b}</option>)}
                          </select>
                        </label>
                        <label>Colour
                          <input type="color" value={tieColour} onChange={e => setTieColour(e.target.value)} />
                        </label>
                        {tiePattern === 'Stripes' && (
                          <label>Stripe
                            <input type="color" value={tieStripe} onChange={e => setTieStripe(e.target.value)} />
                          </label>
                        )}
                      </div>
                    )}
                    <label className="ds-inline">Blazer (2D preview)
                      <select value={blazerOn ? 'Yes' : 'None'} onChange={e => setBlazerOn(e.target.value === 'Yes')}>
                        {['None', 'Yes'].map(b => <option key={b}>{b}</option>)}
                      </select>
                    </label>
                    {blazerOn && (
                      <label className="ds-inline">Blazer colour
                        <input type="color" value={blazerColour} onChange={e => setBlazerColour(e.target.value)} />
                      </label>
                    )}
                  </details>
                  <small className="ds-hint">Sleeve length and pocket show in 3D. The 3D model shows the classic collar; the collar style you pick goes on the tech pack and quotation.</small>
                </div>
              )}
            </>
          )}

          {tab === 'style' && garment === 'Apron' && (
            <label>Apron pocket
              <select value={apronPocket} onChange={e => setApronPocket(e.target.value)}>
                {['None', 'One', 'Two'].map(b => <option key={b}>{b}</option>)}
              </select>
            </label>
          )}

          {tab === 'style' && garment === 'Apron' && apronPocket !== 'None' && (
            <>
              <label>Pocket shape
                <select value={apronPocketShape} onChange={e => setApronPocketShape(e.target.value)}>
                  {['Square', 'Rounded', 'Pointed'].map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              <PanelRow label="Pocket colour" value={apronPocketColour} onChange={setApronPocketColour} />
            </>
          )}

          {tab === 'style' && garment === 'Lab coat' && (
            <>
              <label>Pocket
                <select value={labPocket} onChange={e => setLabPocket(e.target.value)}>
                  {['None', 'Two', 'Three'].map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              {labPocket !== 'None' && (
                <>
                  <label>Pocket size
                    <select value={labPocketSize} onChange={e => setLabPocketSize(e.target.value)}>
                      {['Small', 'Medium', 'Large'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <label>Pocket shape
                    <select value={labPocketShape} onChange={e => setLabPocketShape(e.target.value)}>
                      {['Square', 'Rounded', 'Pointed'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <PanelRow label="Pocket colour" value={labPocketColour} onChange={setLabPocketColour} />
                </>
              )}
              <label>Buttons
                <select value={labButtons} onChange={e => setLabButtons(e.target.value)}>
                  {['None', 'Three', 'Four'].map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              {labButtons !== 'None' && (
                <>
                  <label>Button size
                    <select value={labButtonSize} onChange={e => setLabButtonSize(e.target.value)}>
                      {['Small', 'Medium', 'Large'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <label>Button shape
                    <select value={labButtonShape} onChange={e => setLabButtonShape(e.target.value)}>
                      {['Round', 'Square'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <PanelRow label="Button colour" value={labButtonColour} onChange={setLabButtonColour} />
                </>
              )}
            </>
          )}

          {tab === 'style' && garment === 'Chef coat' && (
            <>
              <label>Pocket
                <select value={chefPocket} onChange={e => setChefPocket(e.target.value)}>
                  {['None', 'Chest', 'Three'].map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              {chefPocket !== 'None' && (
                <>
                  <label>Pocket size
                    <select value={chefPocketSize} onChange={e => setChefPocketSize(e.target.value)}>
                      {['Small', 'Medium', 'Large'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <label>Pocket shape
                    <select value={chefPocketShape} onChange={e => setChefPocketShape(e.target.value)}>
                      {['Square', 'Rounded', 'Pointed'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <PanelRow label="Pocket colour" value={chefPocketColour} onChange={setChefPocketColour} />
                </>
              )}
              <label>Buttons
                <select value={chefButtons} onChange={e => setChefButtons(e.target.value)}>
                  {['None', 'Single', 'Double'].map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              {chefButtons !== 'None' && (
                <>
                  <label>Button size
                    <select value={chefButtonSize} onChange={e => setChefButtonSize(e.target.value)}>
                      {['Small', 'Medium', 'Large'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <label>Button shape
                    <select value={chefButtonShape} onChange={e => setChefButtonShape(e.target.value)}>
                      {['Round', 'Square'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <PanelRow label="Button colour" value={chefButtonColour} onChange={setChefButtonColour} />
                </>
              )}
            </>
          )}

          {tab === 'style' && garment === 'Scrub top' && (
            <>
              <label>Pocket
                <select value={scrubPocket} onChange={e => setScrubPocket(e.target.value)}>
                  {['None', 'Two', 'Three'].map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              {scrubPocket !== 'None' && (
                <>
                  <label>Pocket size
                    <select value={scrubPocketSize} onChange={e => setScrubPocketSize(e.target.value)}>
                      {['Small', 'Medium', 'Large'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <label>Pocket shape
                    <select value={scrubPocketShape} onChange={e => setScrubPocketShape(e.target.value)}>
                      {['Square', 'Rounded', 'Pointed'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <PanelRow label="Pocket colour" value={scrubPocketColour} onChange={setScrubPocketColour} />
                </>
              )}
            </>
          )}

                    {tab === 'style' && garment === 'Scrub top' && (
            <PanelRow label="Neck trim colour" value={scrubNeckColour} onChange={setScrubNeckColour} />
          )}

                    {tab === 'style' && garment === 'Lab coat' && (
            <PanelRow label="Collar and lapel trim colour" value={labNeckColour} onChange={setLabNeckColour} />
          )}
          {tab === 'style' && garment === 'Chef coat' && (
            <PanelRow label="Collar trim colour" value={chefNeckColour} onChange={setChefNeckColour} />
          )}
          {tab === 'style' && garment === 'Coverall' && (
            <PanelRow label="Collar trim colour" value={coverNeckColour} onChange={setCoverNeckColour} />
          )}
          {tab === 'style' && garment === 'Salon wear' && (
            <PanelRow label="Collar trim colour" value={salonNeckColour} onChange={setSalonNeckColour} />
          )}

          {tab === 'style' && garment === 'Salon wear' && (
            <>
              <label>Pocket
                <select value={salonPocket} onChange={e => setSalonPocket(e.target.value)}>
                  {['None', 'Two'].map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              {salonPocket !== 'None' && (
                <>
                  <label>Pocket size
                    <select value={salonPocketSize} onChange={e => setSalonPocketSize(e.target.value)}>
                      {['Small', 'Medium', 'Large'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <label>Pocket shape
                    <select value={salonPocketShape} onChange={e => setSalonPocketShape(e.target.value)}>
                      {['Square', 'Rounded', 'Pointed'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <PanelRow label="Pocket colour" value={salonPocketColour} onChange={setSalonPocketColour} />
                </>
              )}
              <label>Buttons
                <select value={salonButtons} onChange={e => setSalonButtons(e.target.value)}>
                  {['None', 'Four', 'Five'].map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              {salonButtons !== 'None' && (
                <>
                  <label>Button size
                    <select value={salonButtonSize} onChange={e => setSalonButtonSize(e.target.value)}>
                      {['Small', 'Medium', 'Large'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <label>Button shape
                    <select value={salonButtonShape} onChange={e => setSalonButtonShape(e.target.value)}>
                      {['Round', 'Square'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <PanelRow label="Button colour" value={salonButtonColour} onChange={setSalonButtonColour} />
                </>
              )}
            </>
          )}

          {tab === 'style' && garment === 'Coverall' && (
            <>
              <label>Pocket
                <select value={coverPocket} onChange={e => setCoverPocket(e.target.value)}>
                  {['None', 'Two', 'Four'].map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              {coverPocket !== 'None' && (
                <>
                  <label>Pocket size
                    <select value={coverPocketSize} onChange={e => setCoverPocketSize(e.target.value)}>
                      {['Small', 'Medium', 'Large'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <label>Pocket shape
                    <select value={coverPocketShape} onChange={e => setCoverPocketShape(e.target.value)}>
                      {['Square', 'Rounded', 'Pointed'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <PanelRow label="Pocket colour" value={coverPocketColour} onChange={setCoverPocketColour} />
                </>
              )}
              <small className="ds-hint">Zip style and colour are in the Colour tab.</small>
            </>
          )}

                    {tab === 'style' && garment === 'Hi-vis jacket' && (
            <PanelRow label="Trim colour (neck, armholes, front, hem)" value={hvTrimColour} onChange={setHvTrimColour} />
          )}

          {tab === 'style' && garment === 'Hi-vis jacket' && (
            <>
              <label>Reflective tape
                <select value={hvTape} onChange={e => setHvTape(e.target.value)}>
                  {['None', 'Two bands', 'Bands and straps'].map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              {hvTape !== 'None' && (
                <>
                  <label>Tape width
                    <select value={hvTapeWidth} onChange={e => setHvTapeWidth(e.target.value)}>
                      {['Thin', 'Medium', 'Wide'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <PanelRow label="Tape colour" value={hvTapeColour} onChange={setHvTapeColour} />
                </>
              )}
              <label>Pocket
                <select value={hvPocket} onChange={e => setHvPocket(e.target.value)}>
                  {['None', 'Two'].map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              {hvPocket !== 'None' && (
                <>
                  <label>Pocket size
                    <select value={hvPocketSize} onChange={e => setHvPocketSize(e.target.value)}>
                      {['Small', 'Medium', 'Large'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <label>Pocket shape
                    <select value={hvPocketShape} onChange={e => setHvPocketShape(e.target.value)}>
                      {['Square', 'Rounded', 'Pointed'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <PanelRow label="Pocket colour" value={hvPocketColour} onChange={setHvPocketColour} />
                </>
              )}
              <small className="ds-hint">Zip style and colour are in the Colour tab.</small>
            </>
          )}

          {tab === 'style' && garment === 'Housekeeping tunic' && (
            <>
              <label>Pocket
                <select value={housePocket} onChange={e => setHousePocket(e.target.value)}>
                  {['None', 'Two'].map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              {housePocket !== 'None' && (
                <>
                  <label>Pocket size
                    <select value={housePocketSize} onChange={e => setHousePocketSize(e.target.value)}>
                      {['Small', 'Medium', 'Large'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <label>Pocket shape
                    <select value={housePocketShape} onChange={e => setHousePocketShape(e.target.value)}>
                      {['Square', 'Rounded', 'Pointed'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <PanelRow label="Pocket colour" value={housePocketColour} onChange={setHousePocketColour} />
                </>
              )}
            </>
          )}

          {tab === 'style' && garment === 'Nurse dress' && (
            <>
              <label>Pocket
                <select value={nursePocket} onChange={e => setNursePocket(e.target.value)}>
                  {['None', 'Two', 'Three'].map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              {nursePocket !== 'None' && (
                <>
                  <label>Pocket size
                    <select value={nursePocketSize} onChange={e => setNursePocketSize(e.target.value)}>
                      {['Small', 'Medium', 'Large'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <label>Pocket shape
                    <select value={nursePocketShape} onChange={e => setNursePocketShape(e.target.value)}>
                      {['Square', 'Rounded', 'Pointed'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <PanelRow label="Pocket colour" value={nursePocketColour} onChange={setNursePocketColour} />
                </>
              )}
              <label>Buttons
                <select value={nurseButtons} onChange={e => setNurseButtons(e.target.value)}>
                  {['None', 'Six'].map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              {nurseButtons !== 'None' && (
                <>
                  <label>Button size
                    <select value={nurseButtonSize} onChange={e => setNurseButtonSize(e.target.value)}>
                      {['Small', 'Medium', 'Large'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <label>Button shape
                    <select value={nurseButtonShape} onChange={e => setNurseButtonShape(e.target.value)}>
                      {['Round', 'Square'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <PanelRow label="Button colour" value={nurseButtonColour} onChange={setNurseButtonColour} />
                </>
              )}
            </>
          )}

          {tab === 'style' && garment === 'Gown' && (
            <>
              <label>Pocket
                <select value={gownPocket} onChange={e => setGownPocket(e.target.value)}>
                  {['None', 'Chest', 'Two'].map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              {gownPocket !== 'None' && (
                <>
                  <label>Pocket size
                    <select value={gownPocketSize} onChange={e => setGownPocketSize(e.target.value)}>
                      {['Small', 'Medium', 'Large'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <label>Pocket shape
                    <select value={gownPocketShape} onChange={e => setGownPocketShape(e.target.value)}>
                      {['Square', 'Rounded', 'Pointed'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <PanelRow label="Pocket colour" value={gownPocketColour} onChange={setGownPocketColour} />
                </>
              )}
              <PanelRow label="Neck trim colour" value={gownNeckColour} onChange={setGownNeckColour} />
            </>
          )}

          {tab === 'style' && garment === 'Polo shirt' && (
            <>
              <label>Buttons
                <select value={poloButtons} onChange={e => setPoloButtons(e.target.value)}>
                  {['None', 'Two', 'Three'].map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              {poloButtons !== 'None' && (
                <>
                  <label>Button size
                    <select value={poloButtonSize} onChange={e => setPoloButtonSize(e.target.value)}>
                      {['Small', 'Medium', 'Large'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <label>Button shape
                    <select value={poloButtonShape} onChange={e => setPoloButtonShape(e.target.value)}>
                      {['Round', 'Square'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <PanelRow label="Button colour" value={poloButtonColour} onChange={setPoloButtonColour} />
                </>
              )}
              <label>Pocket
                <select value={poloPocket} onChange={e => setPoloPocket(e.target.value)}>
                  {['None', 'One'].map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              {poloPocket !== 'None' && (
                <>
                  <label>Pocket size
                    <select value={poloPocketSize} onChange={e => setPoloPocketSize(e.target.value)}>
                      {['Small', 'Medium', 'Large'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <label>Pocket shape
                    <select value={poloPocketShape} onChange={e => setPoloPocketShape(e.target.value)}>
                      {['Square', 'Rounded', 'Pointed'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <PanelRow label="Pocket colour" value={poloPocketColour} onChange={setPoloPocketColour} />
                </>
              )}
              <label>Design
                <select value={poloDesign} onChange={e => setPoloDesign(e.target.value)}>
                  {Object.keys(POLO_DESIGNS).map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              {poloDesign !== 'Plain' && (
                <>
                  <PanelRow label="Colour 2" value={poloColour2} onChange={setPoloColour2} />
                  <PanelRow label="Colour 3" value={poloColour3} onChange={setPoloColour3} />
                </>
              )}
              <div className="ds-seg" role="group" aria-label="Polo side" style={{ alignSelf: 'start' }}>
                {['Front', 'Back'].map(v => (
                  <button key={v} type="button" aria-pressed={poloView === v} className={poloView === v ? 'on' : ''} onClick={() => setPoloView(v)}>{v}</button>
                ))}
              </div>
              <label>Sleeve
                <select value={poloSleeve} onChange={e => setPoloSleeve(e.target.value)}>
                  <option>Half</option>
                  <option>Full</option>
                </select>
              </label>
              <label>Team name (front)
                <input type="text" maxLength={20} value={poloTeam} onChange={e => setPoloTeam(e.target.value)} placeholder="e.g. SUPER KINGS" />
              </label>
              <label>Font style
                <select value={poloFont} onChange={e => setPoloFont(e.target.value)}>
                  {['Bold', 'Impact', 'Serif', 'Script', 'Rounded', 'Typewriter'].map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              <label>Name (back)
                <input type="text" maxLength={12} value={poloName} onChange={e => setPoloName(e.target.value)} placeholder="e.g. KUMAR" />
              </label>
              <label>Number (back)
                <input type="text" maxLength={2} value={poloNumber} onChange={e => setPoloNumber(e.target.value.replace(/[^0-9]/g, ''))} placeholder="e.g. 10" />
              </label>
              <PanelRow label="Text colour" value={poloTextColour} onChange={setPoloTextColour} />
              <PanelRow label="Collar colour" value={poloCollarColour} onChange={setPoloCollarColour} />
              <PanelRow label="Cuff colour" value={poloCuffColour} onChange={setPoloCuffColour} />
            </>
          )}

          {tab === 'style' && garment === 'Jersey' && (
            <>
              <label>Design
                <select value={jerseyDesign} onChange={e => setJerseyDesign(e.target.value)}>
                  {Object.keys(JERSEY_DESIGNS).map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              <div className="ds-seg" role="group" aria-label="Jersey side" style={{ alignSelf: 'start' }}>
                {['Front', 'Back'].map(v => (
                  <button key={v} type="button" aria-pressed={jerseyView === v} className={jerseyView === v ? 'on' : ''} onClick={() => setJerseyView(v)}>{v}</button>
                ))}
              </div>
              <label>Sleeve
                <select value={jerseySleeve} onChange={e => setJerseySleeve(e.target.value)}>
                  <option>Half</option>
                  <option>Full</option>
                </select>
              </label>
              <label>Team name (front)
                <input type="text" maxLength={20} value={jerseyTeam} onChange={e => setJerseyTeam(e.target.value)} placeholder="e.g. SUPER KINGS" />
              </label>
              <label>Font style
                <select value={jerseyFont} onChange={e => setJerseyFont(e.target.value)}>
                  {['Bold', 'Impact', 'Serif', 'Script', 'Rounded', 'Typewriter'].map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              <label>Name (back)
                <input type="text" maxLength={12} value={jerseyName} onChange={e => setJerseyName(e.target.value)} placeholder="e.g. KUMAR" />
              </label>
              <label>Number (back)
                <input type="text" maxLength={2} value={jerseyNumber} onChange={e => setJerseyNumber(e.target.value.replace(/[^0-9]/g, ''))} placeholder="e.g. 10" />
              </label>
              <PanelRow label="Text colour" value={jerseyTextColour} onChange={setJerseyTextColour} />
              {jerseyDesign !== 'Plain' && (
                <>
                  <PanelRow label="Colour 2" value={jerseyColour2} onChange={setJerseyColour2} />
                  <PanelRow label="Colour 3" value={jerseyColour3} onChange={setJerseyColour3} />
                </>
              )}
              <PanelRow label="Collar colour" value={jerseyCollarColour} onChange={setJerseyCollarColour} />
              <PanelRow label="Sleeve trim colour" value={jerseyCuffColour} onChange={setJerseyCuffColour} />
            </>
          )}
          
          {tab === 'style' && garment === 'Tracksuit' && (
            <>
              <label>Design
                <select value={tsDesign} onChange={e => setTsDesign(e.target.value)}>
                  {Object.keys(TRACKSUIT_DESIGNS).map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              {tsDesign !== 'Plain' && (
                <>
                  <PanelRow label="Colour 2" value={tsColour2} onChange={setTsColour2} />
                  <PanelRow label="Colour 3" value={tsColour3} onChange={setTsColour3} />
                </>
              )}
              <PanelRow label="Pants colour" value={tsPantColour} onChange={setTsPantColour} />
            </>
          )}

          {tab === 'style' && garment === 'Sports shorts' && (
            <>
              <label>Design
                <select value={shDesign} onChange={e => setShDesign(e.target.value)}>
                  {Object.keys(SHORTS_DESIGNS).map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              {shDesign !== 'Plain' && (
                <>
                  <PanelRow label="Colour 2" value={shColour2} onChange={setShColour2} />
                  <PanelRow label="Colour 3" value={shColour3} onChange={setShColour3} />
                </>
              )}
            </>
          )}

          {tab === 'style' && garment === 'Tie' && (
            <>
              <label>Pattern
                <select value={tie2dStyle} onChange={e => setTie2dStyle(e.target.value)}>
                  {['Plain', 'Stripes'].map(b => <option key={b}>{b}</option>)}
                </select>
              </label>
              {tie2dStyle === 'Stripes' && (
                <>
                  <PanelRow label="Stripe colour" value={tie2dStripe} onChange={setTie2dStripe} />
                  <label>Stripe width
                    <select value={tie2dWidth} onChange={e => setTie2dWidth(e.target.value)}>
                      {['Thin', 'Medium', 'Wide'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                  <label>Stripe gap
                    <select value={tie2dGap} onChange={e => setTie2dGap(e.target.value)}>
                      {['Close', 'Medium', 'Wide'].map(b => <option key={b}>{b}</option>)}
                    </select>
                  </label>
                </>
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
                  <select value={pattern} disabled={garment === 'Trousers'} onChange={e => { setPattern(e.target.value); if (e.target.value !== 'Plain') setPatternColour(contrastCol(colour, colour)); }}>
                    {['Plain', 'Checks', 'Stripes'].map(p => <option key={p}>{p}</option>)}
                  </select>
                </label>
              )}
              {(garment === 'Hi-vis jacket' || garment === 'Coverall') && (
  <>
    <label>Zip
      <select value={zipStyle} onChange={e => setZipStyle(e.target.value)}>
        {['None', 'Metal', 'Plastic'].map(s => <option key={s}>{s}</option>)}
      </select>
    </label>
    {zipStyle !== 'None' && (
      <label>Zip colour
        <input type="color" value={zipColour} onChange={e => setZipColour(e.target.value)} />
      </label>
    )}
  </>
)}
              {garment !== 'Pair' && pattern !== 'Plain' && (
  <>
    <label>Pattern size
      <select value={patternSize} onChange={e => setPatternSize(e.target.value)}>
        {['Small', 'Medium', 'Large'].map(s => <option key={s}>{s}</option>)}
      </select>
    </label>
    <label>Pattern colour
      <input type="color" value={patternColour} onChange={e => setPatternColour(e.target.value)} />
    </label>
  </>
)}
              {garment === 'Pair' && (
                <>
                  <div className="ds-seg" role="group" aria-label="Which garment to colour" style={{ alignSelf: 'start' }}>
                    <button type="button" aria-pressed={part === 'shirt'} className={part === 'shirt' ? 'on' : ''} onClick={() => setPart('shirt')}>Shirt</button>
                    <button type="button" aria-pressed={part === 'pant'} className={part === 'pant' ? 'on' : ''} onClick={() => setPart('pant')}>Pant and skirt</button>
                  </div>
                  {(() => {
                    const tb = part === 'shirt' ? texBase.shirt : texBase.pant;
                    const base = tb ? nearestKey(tb) : (part === 'shirt' ? shirtColour : pantColour);
                    return (
                      <div className="ds-field">
                        <span>Suggested {part === 'shirt' ? 'pant and skirt' : 'shirt'} colours</span>
                        <div className="ds-swatches">
                          {suggestColours(base).map(([n, c]) => (
                            <button key={n} type="button" title={n} aria-label={'Suggested ' + n}
                              className="sw" style={{ background: c }}
                              onClick={() => {
                                if (part === 'shirt') { setPantColour(c); setPantTex(''); }
                                else { setShirtColour(c); setShirtTex(''); }
                              }} />
                          ))}
                        </div>
                      </div>
                    );
                  })()}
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
  <span>Shirt pattern</span>
  <select value={shirtPattern} disabled={!!shirtTex} onChange={e => setShirtPattern(e.target.value)}>
    {['Plain', 'Checks', 'Stripes'].map(p => <option key={p}>{p}</option>)}
  </select>
</div>
{shirtPattern !== 'Plain' && !shirtTex && (
  <>
    <label>Pattern size
      <select value={patternSize} onChange={e => setPatternSize(e.target.value)}>
        {['Small', 'Medium', 'Large'].map(s => <option key={s}>{s}</option>)}
      </select>
    </label>
    <label>Pattern colour
      <input type="color" value={patternColour} onChange={e => setPatternColour(e.target.value)} />
    </label>
  </>
)}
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
                        <span>Pant and skirt colour</span>
                        <div className="ds-swatches">
                          {COLOURS.map(([n, c]) => (
                            <button key={n} type="button" title={n} aria-label={'Pant ' + n}
                              className={pantColour === c && !pantTex ? 'sw on' : 'sw'} style={{ background: c }}
                              onClick={() => { setPantColour(c); setPantTex(''); }} />
                          ))}
                          <label className="sw-pick" title="Pick any colour">
                            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M20.71 5.63l-2.34-2.34a1 1 0 0 0-1.41 0l-3.12 3.12-1.93-1.91-1.41 1.41 1.42 1.42L3 16.25V21h4.75l8.92-8.92 1.42 1.42 1.41-1.41-1.92-1.92 3.12-3.12c.4-.4.4-1.03.01-1.42zM6.92 19L5 17.08l8.06-8.06 1.92 1.92L6.92 19z" /></svg>
                            <input type="color" value={pantColour} aria-label="Pick any pant colour" onChange={e => { setPantColour(e.target.value); setPantTex(''); }} />
                          </label>
                        </div>
                      </div>
                      <div className="ds-field">
                        <span>Pant and skirt textures{pantTex ? ': ' + (PANT_TEX.find(t => t[1] === pantTex) || ['', ''])[0] : ''}</span>
                        <div className="ds-strip">
                          {PANT_TEX.map(([n, u]) => (
                            <button key={n} type="button" title={n} aria-label={'Pant texture ' + n} aria-pressed={pantTex === u}
                              className={pantTex === u ? 'sw sw-tex on' : 'sw sw-tex'}
                              onClick={() => setPantTex(u)}>
                              <img src={u.replace('/textures/', '/textures/thumbs/')} alt="" loading="lazy" decoding="async" width="38" height="38" />
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}
            </>
          )}

          {tab === 'logo' && (
            <>
              <label>Logo (only a logo you are authorised to use)
                <input type="file" accept="image/*" onChange={onLogo} />
              </label>
              {logoUrl && (
                <div className="ds-field">
                  <span>Logo position, size and angle{garment === 'Pair' ? (logoFor === 'girl' ? ': girls shirt' : ': boys shirt') : ''}</span>
                  {garment === 'Pair' && (
                    <div className="ds-logo-for">
                      <div className="ds-seg" role="group" aria-label="Which shirt to adjust">
                        <button type="button" aria-pressed={logoFor === 'boy'} className={logoFor === 'boy' ? 'on' : ''} onClick={() => setLogoFor('boy')}>Boys shirt</button>
                        <button type="button" aria-pressed={logoFor === 'girl'} className={logoFor === 'girl' ? 'on' : ''} onClick={() => setLogoFor('girl')}>Girls shirt</button>
                      </div>
                      <button type="button" className="ds-link-btn" onClick={() => logoFor === 'girl' ? setLogoPos(logoPosGirl) : setLogoPosGirl(logoPos)}>
                        Copy to {logoFor === 'girl' ? 'boys' : 'girls'} shirt
                      </button>
                    </div>
                  )}
                  <div className="ds-seg" role="group" aria-label="Chest side" style={{ alignSelf: 'start' }}>
                    <button type="button" onClick={() => setEditPos(p => ({ ...p, dx: 0, dy: 0 }))}>Left chest</button>
                    <button type="button" onClick={() => setEditPos(p => ({ ...p, dx: Math.round(2 * (garment === 'Tracksuit' ? 65 : 100) - 2 * lx - p.size), dy: 0 }))}>Right chest</button>
                  </div>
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
                        <span>Size {editPos.size}</span>
                        <button type="button" title="Bigger" aria-label="Bigger logo" onClick={() => setEditPos(p => ({ ...p, size: Math.min(80, p.size + 4) }))}>+</button>
                      </div>
                      <div className="ds-pill" role="group" aria-label="Logo angle">
                        <button type="button" title="Turn left" aria-label="Turn logo left" onClick={() => setEditPos(p => ({ ...p, rot: Math.max(-45, (p.rot || 0) - 5) }))}>⟲</button>
                        <span>{editPos.rot || 0}°</span>
                        <button type="button" title="Turn right" aria-label="Turn logo right" onClick={() => setEditPos(p => ({ ...p, rot: Math.min(45, (p.rot || 0) + 5) }))}>⟳</button>
                      </div>
                    </div>
                  </div>
                  <small className="ds-hint">In 3D the logo is printed onto the cloth and follows its curves.</small>
                </div>
              )}
              <div className="ds-field">
                <span>Pattern file (DXF or PDF, max 10 MB)</span>
                <input type="file" accept=".dxf,.pdf" disabled={patBusy} onChange={onPattern} />
                {patBusy && <small className="ds-hint">Uploading...</small>}
                {patternFile && <small className="ds-hint">File: {patternFile.name} <button type="button" className="ds-link-btn" onClick={openPattern}>Open</button> <button type="button" className="ds-link-btn" onClick={() => setPatternFile(null)}>Remove</button></small>}
                {patMsg && <small className="ds-hint" role="status">{patMsg}</small>}
              </div>
              <label>Decoration
                <select value={decoration} onChange={e => setDecoration(e.target.value)}>
                  {DECORATION.map(d => <option key={d}>{d}</option>)}
                </select>
                {logoUrl && <small className="ds-hint">Switch to 3D and zoom in to see the finish: raised threads for embroidery, matte ink for screen print, smooth gloss for heat transfer.</small>}
              </label>
            </>
          )}

          {tab === 'sizes' && garment === 'Pair' && (
            <>
              <div className="ds-mode">
                <button type="button" className={gender === 'male' ? 'btn gold' : 'btn ghost'} onClick={() => setGender('male')}>Male</button>
                <button type="button" className={gender === 'female' ? 'btn gold' : 'btn ghost'} onClick={() => setGender('female')}>Female</button>
              </div>
              {[[gender === 'male' ? 'mShirt' : 'fShirt', 'Shirt'], [gender === 'male' ? 'mPant' : 'fSkirt', gender === 'male' ? 'Pant' : 'Skirt']].map(([key, label]) => (
                <div className="ds-field" key={key}>
                  <span>{gender === 'male' ? 'Male' : 'Female'} {label} sizes (pieces: {Object.values(pq[key]).reduce((a, b) => a + (Number(b) || 0), 0)})</span>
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
              <p className="ds-note small"><strong>Total pieces: {total}</strong> (all four lists together)</p>
              <Measurements value={meas} onChange={setMeas} />
              <SizeAdvisor />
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
              <Measurements value={meas} onChange={setMeas} />
              <SizeAdvisor />
            </>
          )}
        </div>

        <div className="ds-preview ds-panel">
          <div className="ds-toolbar">
            <div className="ds-pill" role="group" aria-label="History">
              <button type="button" title="Undo" aria-label="Undo" disabled={hist.i <= 0} onClick={undo}>↶</button>
              <button type="button" title="Redo" aria-label="Redo" disabled={hist.i >= hist.list.length - 1} onClick={redo}>↷</button>
            </div>
            <p className="ds-badge">Conceptual preview</p>
            {garment === 'Pair' && (
              <div className="ds-seg" role="group" aria-label="2D figure">
                <button type="button" aria-pressed={view2d === 'boy'} className={view2d === 'boy' ? 'on' : ''} onClick={() => setView2d('boy')}>Boys</button>
                <button type="button" aria-pressed={view2d === 'girl'} className={view2d === 'girl' ? 'on' : ''} onClick={() => setView2d('girl')}>Girls</button>
              </div>
            )}
            <div className="ds-seg" role="group" aria-label="Preview type">
              <button type="button" aria-pressed={mode === '2d'} className={mode === '2d' ? 'on' : ''} onClick={() => setMode('2d')}>2D</button>
              {threeOn && !no3d && <button type="button" aria-pressed={mode === '3d'} className={mode === '3d' ? 'on' : ''} onClick={() => setMode('3d')}>3D</button>}
            </div>
          </div>
          {threeOn && !no3d && mode === '3d' ? (
          <Boundary onFail={() => setMode('2d')}><Suspense fallback={<div className="g3d-loading" role="status"><span className="g3d-spin" aria-hidden="true" />Loading 3D preview…</div>}>
              <Garment3D garment={garment} colour={colour} design={garment === 'Polo shirt' ? poloDesign : jerseyDesign} design2={garment === 'Polo shirt' ? poloColour2 : jerseyColour2} design3={garment === 'Polo shirt' ? poloColour3 : jerseyColour3} pattern={pattern} fabric={fabric} logoUrl={logoOk !== 'bad' ? logoUrl : ''} logoPos={logoPos} logoPosGirl={logoPosGirl} decoration={decoration} shirtPanels={panels} sleeve={sleeve} shirtColour={shirtColour} shirtPattern={shirtPattern} pantColour={pantColour} shirtTex={shirtTex} pantTex={pantTex} pocket={pocket} buttonColour={buttonColour} buttonStyle={buttonStyle} zipStyle={zipStyle} zipColour={zipColour} patternSize={patternSize} patternColour={patternColour} shorts={boysBottom === 'Shorts'} girlsBottom={girlsBottom} only={view2d} apronPocket={apronPocket} apronPocketShape={apronPocketShape} apronPocketColour={apronPocketColour} parts={{ lab: { pocket: labPocket, pocketSize: labPocketSize, pocketShape: labPocketShape, pocketColour: labPocketColour, buttons: labButtons, buttonSize: labButtonSize, buttonShape: labButtonShape, buttonColour: labButtonColour }, house: { pocket: housePocket, pocketSize: housePocketSize, pocketShape: housePocketShape, pocketColour: housePocketColour }, nurse: { pocket: nursePocket, pocketSize: nursePocketSize, pocketShape: nursePocketShape, pocketColour: nursePocketColour, buttons: nurseButtons, buttonSize: nurseButtonSize, buttonShape: nurseButtonShape, buttonColour: nurseButtonColour }, chef: { pocket: chefPocket, pocketSize: chefPocketSize, pocketShape: chefPocketShape, pocketColour: chefPocketColour, buttons: chefButtons, buttonSize: chefButtonSize, buttonShape: chefButtonShape, buttonColour: chefButtonColour } }} tie={tieOn} tieColour={tieColour} tiePattern={tiePattern} tieStripe={tieStripe} />
                        </Suspense></Boundary>
          ) : (
            <svg key={garment} className="ds-slide" viewBox={garment === 'Pair' ? '0 0 200 320' : '0 0 200 220'} role="img" aria-label={`Conceptual preview of a ${colourName} ${garment}`}>
              {garment === 'Pair'
                ? <Figure2D bottom={view2d === 'boy' ? boysBottom : girlsBottom} bottomColour={pantColour} blazer={{ on: blazerOn, colour: blazerColour }} tie={{ on: tieOn, colour: tieColour, pattern: tiePattern, stripe: tieStripe }} shirt={{ colour: shirtColour, sleeve, pocket, panels, buttonColour, buttonStyle, pattern: shirtPattern, patternSize, patternColour, texture: shirtTex }} />
                : garment === 'Shirt'
                ? <ShirtPhoto2D colour={garment === 'Pair' ? shirtColour : colour} sleeve={garment === 'Pair' ? sleeve : 'Half'} pocket={pocket} panels={garment === 'Pair' ? panels : {}} buttonColour={buttonColour} buttonStyle={buttonStyle} pattern={garment === 'Pair' ? shirtPattern : pattern} patternSize={patternSize} patternColour={patternColour} texture={garment === 'Pair' ? shirtTex : ''} />
                : garment === 'Apron'
                ? <Apron2D pocket={apronPocket} pocketShape={apronPocketShape} pocketColour={apronPocketColour} colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} />
                : garment === 'Gown'
                ? <Gown2D colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} pocket={gownPocket} pocketSize={gownPocketSize} pocketShape={gownPocketShape} pocketColour={gownPocketColour} neckColour={gownNeckColour} />
                : garment === 'Polo shirt'
                ? <PoloShirt2D colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} buttons={poloButtons} buttonSize={poloButtonSize} buttonShape={poloButtonShape} buttonColour={poloButtonColour || '#ffffff'} pocket={poloPocket} pocketSize={poloPocketSize} pocketShape={poloPocketShape} pocketColour={poloPocketColour} collarColour={poloCollarColour} cuffColour={poloCuffColour} design={poloDesign} view={poloView} sleeve={poloSleeve} team={poloTeam} font={poloFont} name={poloName} number={poloNumber} textColour={poloTextColour || '#ffffff'} colour2={poloColour2 || '#ffffff'} colour3={poloColour3 || '#c62828'} />
                : garment === 'Jersey'
                ? <Jersey2D colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} collarColour={jerseyCollarColour} cuffColour={jerseyCuffColour} design={jerseyDesign} view={jerseyView} name={jerseyName} number={jerseyNumber} textColour={jerseyTextColour || '#ffffff'} team={jerseyTeam} font={jerseyFont} sleeve={jerseySleeve} colour2={jerseyColour2 || '#ffffff'} colour3={jerseyColour3 || '#c62828'} />
                : garment === 'Tie'
                ? <Tie2D colour={colour} style={tie2dStyle} stripeColour={tie2dStripe || '#ffffff'} stripeWidth={tie2dWidth} stripeGap={tie2dGap} />
                : garment === 'Tracksuit'
                ? <Tracksuit2D colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} pantColour={tsPantColour} design={tsDesign} colour2={tsColour2 || '#ffffff'} colour3={tsColour3 || '#c62828'} />
                : garment === 'Sports shorts'
                ? <SportsShorts2D colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} design={shDesign} colour2={shColour2 || '#ffffff'} colour3={shColour3 || '#c62828'} />
                : garment === 'Tie-old'
                ? <Flat2D name={{ Gown: 'gown', Tie: 'tie', Jersey: 'jersey', 'Polo shirt': 'polo-shirt' }[garment]} colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} />
                : garment === 'Hi-vis jacket'
                ? <HiVis2D colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} tape={hvTape} tapeWidth={hvTapeWidth} tapeColour={hvTapeColour} pocket={hvPocket} pocketSize={hvPocketSize} pocketShape={hvPocketShape} pocketColour={hvPocketColour} trimColour={hvTrimColour} zip={zipStyle} zipColour={zipColour} />
                : garment === 'Salon wear'
                ? <SalonWear2D colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} pocket={salonPocket} pocketSize={salonPocketSize} pocketShape={salonPocketShape} pocketColour={salonPocketColour} buttons={salonButtons} buttonSize={salonButtonSize} buttonShape={salonButtonShape} buttonColour={salonButtonColour || '#ffffff'} neckColour={salonNeckColour} />
                : garment === 'Coverall'
                ? <Coverall2D colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} pocket={coverPocket} pocketSize={coverPocketSize} pocketShape={coverPocketShape} pocketColour={coverPocketColour} neckColour={coverNeckColour} zip={zipStyle} zipColour={zipColour} />
                : garment === 'Scrub top'
                ? <ScrubTop2D colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} pocket={scrubPocket} neckColour={scrubNeckColour} pocketSize={scrubPocketSize} pocketShape={scrubPocketShape} pocketColour={scrubPocketColour} />
                : garment === 'Chef coat'
                ? <ChefCoat2D colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} pocket={chefPocket} pocketSize={chefPocketSize} pocketShape={chefPocketShape} pocketColour={chefPocketColour} buttons={chefButtons} buttonSize={chefButtonSize} buttonShape={chefButtonShape} buttonColour={chefButtonColour || '#ffffff'} neckColour={chefNeckColour} />
                : garment === 'Lab coat'
                ? <LabCoat2D colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} pocket={labPocket} pocketSize={labPocketSize} pocketColour={labPocketColour} buttons={labButtons} buttonSize={labButtonSize}  buttonColour={labButtonColour || '#ffffff'} neckColour={labNeckColour} />
                : ['Skirt', 'Pinafore', 'Blazer', 'Nurse dress', 'Housekeeping tunic'].includes(garment)
                  ? <Flat2D name={garment.toLowerCase().replace(' ', '-')} pocketColour={garment === 'Nurse dress' ? nursePocketColour : garment === 'Housekeeping tunic' ? housePocketColour : ''} pocketSize={garment === 'Nurse dress' ? nursePocketSize : garment === 'Housekeeping tunic' ? housePocketSize : 'Medium'} pocketShape={garment === 'Nurse dress' ? nursePocketShape : garment === 'Housekeeping tunic' ? housePocketShape : 'Square'} buttonColour={garment === 'Nurse dress' && nurseButtons !== 'None' ? nurseButtonColour : ''} buttonSize={nurseButtonSize} buttonShape={nurseButtonShape} pocketCount={garment === 'Nurse dress' ? nursePocket : 'None'} colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} />
                  : <GarmentArt garment={garment === 'Pair' ? 'Shirt' : garment} colour={colour} stroke={strokeColour} pattern={pattern} />}
              {logoUrl && logoOk !== 'bad' && (
                <image href={logoUrl} x={lx + logoPos.dx} y={ly + logoPos.dy} width={logoPos.size} height={logoPos.size} preserveAspectRatio="xMidYMid meet" onError={() => setLogoOk('bad')}
                  transform={`rotate(${logoPos.rot || 0} ${lx + logoPos.dx + logoPos.size / 2} ${ly + logoPos.dy + logoPos.size / 2})`} />
              )}
            </svg>
          )}

          <div className="ds-total" aria-live="polite">
            <div><span>Total quantity</span><strong><Roll value={total} /></strong></div>
            {price ? (
              <>
                <div><span>Per piece</span><strong><Roll value={price.unitNet} money /></strong>{price.discount > 0 && <small>{Math.round(price.discount * 100)}% bulk discount</small>}</div>
                <div><span>Estimated total</span><strong><Roll value={price.total} money /></strong><small>Indicative only</small></div>
              </>
            ) : (
              <div className="ds-total-hint"><small>Enter sizes in step 4 to see an estimate.</small></div>
            )}
          </div>

          {issues.length > 0 && (
            <div className="ds-note small" role="status">
              <strong>Design check:</strong>
              <ul style={{ margin: '6px 0 0', paddingLeft: 18, textAlign: 'left' }}>
                {issues.map(i => <li key={i.text}>{i.level === 'warn' ? 'Fix: ' : 'Note: '}{i.text}</li>)}
              </ul>
            </div>
          )}
          {mats && (
            <p className="ds-note small">
              <strong>Estimated materials (indicative):</strong> fabric about {mats.fabricMetres} m, buttons {mats.buttons}, zips {mats.zips}, labels {mats.labels}. Placeholder figures until the company confirms.
            </p>
          )}

          <div className="ds-actions">
            <button type="button" className="btn ghost" onClick={addToOrder}>Add this garment to order</button>
            <Link to="/quote?design=1" onClick={rememberDesign} className="btn gold">Request review and quotation</Link>
          </div>
          {msg && !user && <p className="ds-note small" role="status">{msg}</p>}

          <details>
            <summary>Design summary</summary>
            <ul className="ds-summary">
              <li>Garment: {garment} ({colourName})</li>
              <li>Fabric: {fabric}</li>
              <li>Pattern: {pattern}</li>
              {shirtStyleLines().map(l => <li key={l}>{l}</li>)}
              <li>Decoration: {decoration}</li>
              <li>Logo: {logoUrl ? 'added' : 'none'}</li>
            </ul>
          </details>

          <details>
            <summary>Tech pack (PDF)</summary>
            <div className="ds-save">
              {[['gsm', 'Fabric GSM'], ['composition', 'Composition'], ['width', 'Fabric width'], ['finish', 'Finish'], ['chest', 'Chest (inches)'], ['length', 'Length (inches)'], ['sleeve', 'Sleeve (inches)']].map(([k, n]) => (
                <label key={k}>{n}
                  <input type="text" maxLength={60} value={spec[k]} onChange={e => setSpec({ ...spec, [k]: e.target.value })} />
                </label>
              ))}
              <label>Construction notes
                <textarea rows="3" maxLength={500} value={spec.notes} onChange={e => setSpec({ ...spec, notes: e.target.value })} />
              </label>
              <button type="button" className="btn ghost" onClick={makeTechPack}>Download tech pack (this design)</button>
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
                      <strong>{l.garment}</strong> ({l.colourName}, {l.pattern}) x {l.total}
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
                                ['Garment', d => d.garment],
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
                                    <Garment3D garment={d.garment} colour={d.colour} pattern={d.pattern || 'Plain'} fabric={d.fabric} shirtPanels={e.panels} sleeve={(e.style || {}).sleeve || 'Half'} shirtColour={e.shirtColour || '#7fb2e5'} pantColour={e.pantColour || '#0a1330'} shirtTex={e.shirtTex || ''} pantTex={e.pantTex || ''} pocket={(e.style || {}).pocket || 'Pointed'} buttonColour={(e.style || {}).button || '#f4f1e8'} buttonStyle={(e.style || {}).buttonStyle || 'Round-Medium'} zipStyle={(e.style || {}).zipStyle || 'None'} zipColour={(e.style || {}).zipColour || '#222222'} shirtPattern={(e.style || {}).shirtPattern || 'Plain'} patternSize={(e.style || {}).patternSize || 'Medium'} patternColour={(e.style || {}).patternColour || '#ffffff'} shorts={(e.style || {}).boysBottom === 'Shorts'} girlsBottom={(e.style || {}).girlsBottom || 'Skirt'} />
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
                          <span><strong>{d.name}</strong><br /><small>{d.garment} | {d.industry}</small></span>
                          <span className="rfq-actions">
                            <button type="button" className="btn ghost" onClick={() => openDesign(d)}>Open</button>
                            <button type="button" className="btn ghost" onClick={() => setCmp(c => c.find(x => x.id === d.id) ? c.filter(x => x.id !== d.id) : [...c, d].slice(-2))}>{cmp.find(x => x.id === d.id) ? 'Selected' : 'Compare'}</button>
                            <button type="button" className="btn ghost" onClick={() => downloadTechPack(d, (INDUSTRIES.find(i => i.slug === d.industry) || {}).name, { fabricSpec: fabricSpec(d.fabric, fabricOwn), mats: matsForDesign(d) }).catch(() => setMsg('Could not create the tech pack.'))}>Tech pack</button>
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
                3D models: "Shirt" by <a href="https://sketchfab.com/eigenscene" target="_blank" rel="noopener noreferrer">eigenscene</a>, "Shirt" (full sleeve version, adapted) by <a href="https://sketchfab.com/ap-school" target="_blank" rel="noopener noreferrer">ap-school</a>, "Pants 1" by <a href="https://sketchfab.com/neutralize" target="_blank" rel="noopener noreferrer">neutralize</a>, "Tshirt" (simplified, used as the jersey) by <a href="https://sketchfab.com/Tabbuso" target="_blank" rel="noopener noreferrer">Tabbuso</a>, "tshirt" (compressed, used as the polo shirt) by <a href="https://sketchfab.com/aliabbas.827" target="_blank" rel="noopener noreferrer">aliabbas.827</a>, "Labcoat" by <a href="https://sketchfab.com/Mhanimations" target="_blank" rel="noopener noreferrer">Mhanimations</a>, "Scrubs Clothing" (top only, adapted) by <a href="https://sketchfab.com/whitewashstudio" target="_blank" rel="noopener noreferrer">Marc Sawyer</a>, "Apron" by <a href="https://sketchfab.com/kurmanin" target="_blank" rel="noopener noreferrer">Alexander Kurmanin</a>, "Pink Gingham Circle Skirt" (adapted) by <a href="https://sketchfab.com/digitaldressmaker" target="_blank" rel="noopener noreferrer">Digital Dressmaker</a>, "Double-Breasted Formal Blazer" (adapted) by <a href="https://sketchfab.com/sathwik.sai24" target="_blank" rel="noopener noreferrer">SathwikBannu</a> "The White Coat Chef" (coat only, adapted) by <a href="https://sketchfab.com/restore50" target="_blank" rel="noopener noreferrer">restore50</a> and "high_visibilty_vest_1" (adapted) by <a href="https://sketchfab.com/ap-school" target="_blank" rel="noopener noreferrer">ap-school</a>, licensed under <a href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.
              </p>
            </details>
          )}
        </div>
      </div>
    </section>
  );
}