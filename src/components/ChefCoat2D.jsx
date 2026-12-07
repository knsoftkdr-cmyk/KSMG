import Flat2D from './Flat2D';

const SIZE = { Small: 0.8, Medium: 1, Large: 1.25 };
const S = 210 / 1226;
const X0 = (200 - 1232 * S) / 2;
const T = ([x, y]) => [X0 + S * x, 5 + S * y];
const COLLAR_OUT = [[520,5],[505,30],[498,60],[495,92],[515,117],[550,140],[585,152],[598,153],[636,153],[680,142],[720,115],[740,85],[740,65],[728,20],[720,5]];
const COLLAR_IN = [[520,18],[535,65],[570,95],[592,112],[596,150],[638,150],[640,102],[670,85],[705,65],[722,35],[718,10]];
const ringD = [COLLAR_OUT, COLLAR_IN].map(l => 'M' + l.map(p => T(p).join(',')).join(' L') + ' Z').join(' ');
const BTN = { Small: 1.6, Medium: 2.3, Large: 3.2 };

// boxes in the picture frame: [x, y, w, h]  (top edge stays fixed)
const CHEST = [121, 82, 17, 20];
const HIP_L = [55, 148, 20, 24];
const HIP_R = [119, 148, 20, 24];
const ROWS = [68, 97, 126, 155, 184];
const COLS = { Single: [85], Double: [85, 115] };

const okHex = h => /^#[0-9a-f]{6}$/i.test(h || '');
const isDark = h => {
  if (!okHex(h)) return false;
  const n = parseInt(h.slice(1), 16);
  return (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255 < 0.4;
};

function shapePath(x, y, W, H, shape) {
  if (shape === 'Pointed') {
    return `M${x} ${y} L${x + W} ${y} L${x + W} ${y + H * 0.72} L${x + W / 2} ${y + H} L${x} ${y + H * 0.72} Z`;
  }
  const r = shape === 'Rounded' ? Math.min(5, W * 0.3) : 0.8;
  return `M${x} ${y} L${x + W} ${y} L${x + W} ${y + H - r} Q${x + W} ${y + H} ${x + W - r} ${y + H} L${x + r} ${y + H} Q${x} ${y + H} ${x} ${y + H - r} Z`;
}

function Pocket({ box, size, shape, fill }) {
  const k = SIZE[size] || 1;
  const [bx, by, bw, bh] = box;
  const W = bw * k, H = bh * k;
  const x = bx + bw / 2 - W / 2, y = by;
  const d = shapePath(x, y, W, H, shape);
  const cx = x + W / 2, cy = y + H / 2;
  const stitch = isDark(fill) ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.3)';
  return (
    <g>
      <path d={d} transform="translate(0.7 0.9)" fill="rgba(0,0,0,0.18)" />
      <path d={d} fill={fill} stroke="rgba(0,0,0,0.4)" strokeWidth="0.5" />
      <path d={d} fill="none" stroke={isDark(fill) ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.2)'} strokeWidth="0.7" />
      <line x1={x} y1={y + 3.2} x2={x + W} y2={y + 3.2} stroke={stitch} strokeWidth="0.5" />
      <path d={d} transform={`translate(${cx} ${cy}) scale(0.84) translate(${-cx} ${-cy})`}
        fill="none" stroke={stitch} strokeWidth="0.4" strokeDasharray="1.2 0.9" />
    </g>
  );
}

function Button({ x, y, r, shape, fill }) {
  return shape === 'Square'
    ? <rect x={x - r} y={y - r} width={r * 2} height={r * 2} rx="0.4" fill={fill} stroke="rgba(0,0,0,0.4)" strokeWidth="0.5" />
    : <circle cx={x} cy={y} r={r} fill={fill} stroke="rgba(0,0,0,0.4)" strokeWidth="0.5" />;
}

export default function ChefCoat2D({
  colour, pattern, patternSize, patternColour,
  pocket = 'Chest', pocketSize = 'Medium', pocketShape = 'Square', pocketColour = '',
  buttons = 'Double', buttonSize = 'Medium', buttonShape = 'Round', buttonColour = '#ffffff',
    neckColour = '',
}) {
  const pFill = pocketColour || colour || '#ffffff';
  const r = BTN[buttonSize] || 2.3;
  const cols = COLS[buttons] || [];
  return (
    <g transform="translate(8 8) scale(0.92)">
      <Flat2D name="chef-coat" colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} />
            {neckColour && (
        <>
          <defs>
            <clipPath id="chef-neck"><path d={ringD} clipRule="evenodd" /></clipPath>
          </defs>
          <g clipPath="url(#chef-neck)">
            <Flat2D name="chef-coat" colour={neckColour} pattern="Plain" patternSize={patternSize} />
          </g>
        </>
      )}
      {pocket === 'Three' && (
        <>
          <Pocket box={HIP_L} size={pocketSize} shape={pocketShape} fill={pFill} />
          <Pocket box={HIP_R} size={pocketSize} shape={pocketShape} fill={pFill} />
        </>
      )}
      {pocket !== 'None' && <Pocket box={CHEST} size={pocketSize} shape={pocketShape} fill={pFill} />}
      {cols.map(cx => ROWS.map(y => (
        <Button key={cx + '-' + y} x={cx} y={y} r={r} shape={buttonShape} fill={buttonColour} />
      )))}
    </g>
  );
}