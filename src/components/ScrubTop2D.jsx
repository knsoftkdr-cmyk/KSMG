import Flat2D from './Flat2D';

const SIZE = { Small: 0.8, Medium: 1, Large: 1.25 };

// neck band measured on the picture (1157 x 1229 pixels) and converted below
const S = 210 / 1229;
const X0 = (200 - 1157 * S) / 2;
const T = ([x, y]) => [X0 + S * x, 5 + S * y];
const NECK = [[447, 0], [405, 42], [580, 343], [748, 42], [705, 0], [579, 250]];
const NECK_PTS = NECK.map(p => T(p).join(',')).join(' ');

// boxes in the 200 x 220 preview: [x, y, w, h]  (top edge stays fixed)
const CHEST = [122, 80, 17, 18];
const HIP_L = [56, 152, 21, 24];
const HIP_R = [123, 152, 21, 24];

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
  const dark = isDark(fill);
  const stitch = dark ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.3)';
  return (
    <g>
      <path d={d} transform="translate(0.7 0.9)" fill="rgba(0,0,0,0.18)" />
      <path d={d} fill={fill} stroke="rgba(0,0,0,0.4)" strokeWidth="0.5" />
      <path d={d} fill="none" stroke={dark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.2)'} strokeWidth="0.7" />
      <line x1={x} y1={y + 3.2} x2={x + W} y2={y + 3.2} stroke={stitch} strokeWidth="0.5" />
      <path d={d} transform={`translate(${cx} ${cy}) scale(0.84) translate(${-cx} ${-cy})`}
        fill="none" stroke={stitch} strokeWidth="0.4" strokeDasharray="1.2 0.9" />
    </g>
  );
}

export default function ScrubTop2D({
  colour, pattern, patternSize, patternColour,
  pocket = 'Three', pocketSize = 'Medium', pocketShape = 'Square', pocketColour = '',
  neckColour = '',
}) {
  const pFill = pocketColour || colour || '#ffffff';
  return (
    <g>
      <Flat2D name="scrub-top" colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} />
      {neckColour && (
        <>
          <defs>
            <clipPath id="scrub-neck">
              <polygon points={NECK_PTS} />
            </clipPath>
          </defs>
          <g clipPath="url(#scrub-neck)">
            <Flat2D name="scrub-top" colour={neckColour} pattern="Plain" patternSize={patternSize} />
          </g>
        </>
      )}
      {pocket !== 'None' && (
        <>
          <Pocket box={HIP_L} size={pocketSize} shape={pocketShape} fill={pFill} />
          <Pocket box={HIP_R} size={pocketSize} shape={pocketShape} fill={pFill} />
        </>
      )}
      {pocket === 'Three' && <Pocket box={CHEST} size={pocketSize} shape={pocketShape} fill={pFill} />}
    </g>
  );
}