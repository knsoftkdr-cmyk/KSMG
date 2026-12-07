import Flat2D from './Flat2D';
import { Pocket } from './Pocket2D';
const S = 210 / 1238;
const X0 = (200 - 675 * S) / 2;
const T = ([x, y]) => [X0 + S * x, 5 + S * y];
const COL_L = [[283,5],[255,40],[254,95],[300,75],[302,60],[290,25]];
const COL_R = [[396,5],[420,47],[420,95],[375,75],[372,62],[390,25]];
const pts = l => l.map(p => T(p).join(',')).join(' ');

const CHEST_L = [81, 44, 12, 13];
const CHEST_R = [109, 44, 12, 13];
const HIP_L = [79, 88, 14, 17];
const HIP_R = [108, 88, 14, 17];
const ZX = 101.3;

function Zip({ style, colour }) {
  if (style === 'None') return null;
  const metal = style === 'Metal';
  return (
    <g>
      <line x1={ZX} y1="26" x2={ZX} y2="103" stroke="rgba(0,0,0,0.25)" strokeWidth={metal ? 2.4 : 3} />
      <line x1={ZX} y1="26" x2={ZX} y2="103" stroke={colour} strokeWidth={metal ? 1.6 : 2.2} strokeDasharray={metal ? '0.8 0.7' : undefined} />
      <rect x={ZX - 1.6} y="24.5" width="3.2" height="5" rx="0.8" fill={colour} stroke="rgba(0,0,0,0.5)" strokeWidth="0.4" />
    </g>
  );
}

export default function Coverall2D({
  colour, pattern, patternSize, patternColour,
  pocket = 'Four', pocketSize = 'Medium', pocketShape = 'Square', pocketColour = '',
  zip = 'None', zipColour = '#222222',
    neckColour = '',
}) {
  const pFill = pocketColour || colour || '#ffffff';
  return (
    <g>
      <Flat2D name="coverall" colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} />
            {neckColour && (
        <>
          <defs>
            <clipPath id="cov-neck">
              <polygon points={pts(COL_L)} />
              <polygon points={pts(COL_R)} />
            </clipPath>
          </defs>
          <g clipPath="url(#cov-neck)">
            <Flat2D name="coverall" colour={neckColour} pattern="Plain" patternSize={patternSize} />
          </g>
        </>
      )}
      <Zip style={zip} colour={zipColour} />
      {pocket !== 'None' && (
        <>
          <Pocket box={CHEST_L} size={pocketSize} shape={pocketShape} fill={pFill} />
          <Pocket box={CHEST_R} size={pocketSize} shape={pocketShape} fill={pFill} />
        </>
      )}
      {pocket === 'Four' && (
        <>
          <Pocket box={HIP_L} size={pocketSize} shape={pocketShape} fill={pFill} />
          <Pocket box={HIP_R} size={pocketSize} shape={pocketShape} fill={pFill} />
        </>
      )}
    </g>
  );
}