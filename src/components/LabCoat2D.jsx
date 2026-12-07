import Flat2D from './Flat2D';

const SIZE = { Small: 0.8, Medium: 1, Large: 1.25 };
const S = 210 / 1230;
const X0 = (200 - 1016 * S) / 2;
const T = ([x, y]) => [X0 + S * x, 5 + S * y];
const LAPEL_L = [[425,5],[400,35],[375,70],[354,120],[400,137],[372,167],[400,200],[440,260],[465,305],[487,360],[495,400],[480,350],[460,280],[437,200],[431,100],[425,30]];
const LAPEL_R = [[582,5],[600,25],[645,70],[662,130],[620,139],[647,167],[620,200],[580,260],[557,305],[532,360],[522,400],[540,320],[552,250],[570,180],[585,100],[592,40]];
const pts = l => l.map(p => T(p).join(',')).join(' ');
const BTN = { Small: 1.4, Medium: 2, Large: 2.8 };

// pocket boxes in the 200 x 220 preview: [x, y, w, h] (top edge stays fixed)
const HIP_L = [64, 124, 22, 22];
const HIP_R = [115, 124, 22, 22];
const CHEST = [117, 76, 15, 12];

const okHex = h => /^#[0-9a-f]{6}$/i.test(h || '');
const isDark = h => {
  if (!okHex(h)) return false;
  const n = parseInt(h.slice(1), 16);
  return (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255 < 0.4;
};

function Pocket({ box, size, fill }) {
  const k = SIZE[size] || 1;
  const [bx, by, bw, bh] = box;
  const W = bw * k, H = bh * k;
  const x = bx + bw / 2 - W / 2, y = by;
  const r = Math.min(3, W * 0.15);
  const d = `M${x} ${y} L${x + W} ${y} L${x + W} ${y + H - r} Q${x + W} ${y + H} ${x + W - r} ${y + H} L${x + r} ${y + H} Q${x} ${y + H} ${x} ${y + H - r} Z`;
  const stitch = isDark(fill) ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.3)';
  const hem = Math.max(2.2, H * 0.14);
  return (
    <g>
      <path d={d} transform="translate(0.7 0.9)" fill="rgba(0,0,0,0.18)" />
      <path d={d} fill={fill} stroke="rgba(0,0,0,0.4)" strokeWidth="0.5" />
      <path d={d} fill="rgba(0,0,0,0.05)" />
      <line x1={x} y1={y + hem} x2={x + W} y2={y + hem} stroke="rgba(0,0,0,0.3)" strokeWidth="0.4" />
      <path d={`M${x + 1.3} ${y + hem + 0.9} L${x + 1.3} ${y + H - r} Q${x + 1.3} ${y + H - 1.3} ${x + r} ${y + H - 1.3} L${x + W - r} ${y + H - 1.3} Q${x + W - 1.3} ${y + H - 1.3} ${x + W - 1.3} ${y + H - r} L${x + W - 1.3} ${y + hem + 0.9}`}
        fill="none" stroke={stitch} strokeWidth="0.4" strokeDasharray="1.2 0.9" />
    </g>
  );
}

export default function LabCoat2D({
  colour, pattern, patternSize, patternColour,
  pocket = 'Two', pocketSize = 'Medium', pocketColour = '',
    neckColour = '',
  buttons = 'None', buttonSize = 'Medium', buttonColour = '#ffffff',
}) {
  const pFill = pocketColour || colour || '#ffffff';
  const r = BTN[buttonSize] || 2;
  const ys = buttons === 'Three' ? [92, 118, 144] : buttons === 'Four' ? [84, 104, 124, 144] : [];
  return (
    <g>
      <Flat2D name="lab-coat" colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} />
            {neckColour && (
        <>
          <defs>
            <clipPath id="lab-neck">
              <polygon points={pts(LAPEL_L)} />
              <polygon points={pts(LAPEL_R)} />
            </clipPath>
          </defs>
          <g clipPath="url(#lab-neck)">
            <Flat2D name="lab-coat" colour={neckColour} pattern="Plain" patternSize={patternSize} />
          </g>
        </>
      )}
      {pocket !== 'None' && (
        <>
          <Pocket box={HIP_L} size={pocketSize} fill={pFill} />
          <Pocket box={HIP_R} size={pocketSize} fill={pFill} />
        </>
      )}
      {pocket === 'Three' && <Pocket box={CHEST} size={pocketSize} fill={pFill} />}
      {ys.map(y => (
        <circle key={y} cx={89 + (y - 90) * 0.03} cy={y} r={r} fill={buttonColour} stroke="rgba(0,0,0,0.35)" strokeWidth="0.5" />
      ))}
    </g>
  );
}