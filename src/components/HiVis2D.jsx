import Flat2D from './Flat2D';
import { Pocket } from './Pocket2D';

const BAND_H = { Thin: 7, Medium: 12, Wide: 17 };
const STRAP_W = { Thin: 4.5, Medium: 7.5, Wide: 10.5 };
const BAND_C = [114, 157];            // centre of the two bands
const LEFT = [28.5, 96.6];            // tape runs on each front panel
const RIGHT = [101.8, 171.5];
const POCK_L = [42, 170, 24, 22];
const POCK_R = [134, 170, 24, 22];
const ZX = 99.2;

// shoulder slope of the picture, left side (right side is mirrored)
const shoulderY = x => 22.8 - 0.339 * ((x < 100 ? x : 200 - x) - 27.9);

function Tape({ layout, width, colour }) {
  if (layout === 'None') return null;
  const h = BAND_H[width] || 12;
  const sw = STRAP_W[width] || 7.5;
  const edge = 'rgba(0,0,0,0.28)';
  const bands = BAND_C.flatMap(c => [[LEFT, c], [RIGHT, c]]);
  const bandTop = BAND_C[0] - h / 2;
  const bandBottom = BAND_C[0] + h / 2;
  const straps = [56, 144].map(cx => {
    const x1 = cx - sw / 2, x2 = cx + sw / 2;
    return `${x1},${shoulderY(x1)} ${x2},${shoulderY(x2)} ${x2},${bandBottom} ${x1},${bandBottom}`;
  });
  return (
    <g>
      {layout === 'Bands and straps' && straps.map((p, i) => (
        <polygon key={i} points={p} fill={colour} stroke={edge} strokeWidth="0.4" />
      ))}
      {bands.map(([[x1, x2], c], i) => (
        <g key={i}>
          <rect x={x1} y={c - h / 2} width={x2 - x1} height={h} fill={colour} stroke={edge} strokeWidth="0.4" />
          <line x1={x1} y1={c - h / 2 + 1.2} x2={x2} y2={c - h / 2 + 1.2} stroke="rgba(0,0,0,0.22)" strokeWidth="0.3" strokeDasharray="1.2 0.9" />
          <line x1={x1} y1={c + h / 2 - 1.2} x2={x2} y2={c + h / 2 - 1.2} stroke="rgba(0,0,0,0.22)" strokeWidth="0.3" strokeDasharray="1.2 0.9" />
        </g>
      ))}
    </g>
  );
}

function Zip({ style, colour }) {
  if (style === 'None') return null;
  const metal = style === 'Metal';
  return (
    <g>
      <line x1={ZX} y1="77" x2={ZX} y2="203" stroke="rgba(0,0,0,0.25)" strokeWidth={metal ? 2.4 : 3} />
      <line x1={ZX} y1="77" x2={ZX} y2="203" stroke={colour} strokeWidth={metal ? 1.6 : 2.2} strokeDasharray={metal ? '0.8 0.7' : undefined} />
      <rect x={ZX - 1.6} y="75" width="3.2" height="5" rx="0.8" fill={colour} stroke="rgba(0,0,0,0.5)" strokeWidth="0.4" />
    </g>
  );
}

export default function HiVis2D({
  colour, pattern, patternSize, patternColour,
  tape = 'Bands and straps', tapeWidth = 'Medium', tapeColour = '',
  pocket = 'Two', pocketSize = 'Medium', pocketShape = 'Square', pocketColour = '',
  zip = 'None', zipColour = '#222222', trimColour = '',
}) {
  const pFill = pocketColour || colour || '#ffffff';
  return (
    <g>
      <Flat2D name="hi-vis-jacket" trimColour={trimColour} colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} />
      <Tape layout={tape} width={tapeWidth} colour={tapeColour || '#e4e6e8'} />
      <Zip style={zip} colour={zipColour} />
      {pocket !== 'None' && (
        <>
          <Pocket box={POCK_L} size={pocketSize} shape={pocketShape} fill={pFill} />
          <Pocket box={POCK_R} size={pocketSize} shape={pocketShape} fill={pFill} />
        </>
      )}
    </g>
  );
}