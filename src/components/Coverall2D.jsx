import Flat2D from './Flat2D';
import { Pocket } from './Pocket2D';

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
}) {
  const pFill = pocketColour || colour || '#ffffff';
  return (
    <g>
      <Flat2D name="coverall" colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} />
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