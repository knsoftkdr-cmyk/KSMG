import Flat2D from './Flat2D';
import { SHORTS_DESIGNS } from '../data/shortsDesigns.js';

// picture pixels (1169 x 1230) to the 200 x 220 drawing
const S = 210 / 1230;
const X0 = (200 - 1169 * S) / 2;
const pts = list => list.map(([x, y]) => (X0 + S * x) + ',' + (5 + S * y)).join(' ');

export default function SportsShorts2D({ colour, pattern, patternSize, patternColour, design = 'Plain', colour2 = '#ffffff', colour3 = '#c62828' }) {
  const zones = SHORTS_DESIGNS[design] || SHORTS_DESIGNS.Plain;
  return (
    <g>
      <Flat2D name="sports-shorts" colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} />
      {zones.map((z, i) => (
        <g key={i}>
          <defs>
            <clipPath id={`ss-${i}`}>
              <polygon points={pts(z.p)} />
            </clipPath>
          </defs>
          <g clipPath={`url(#ss-${i})`}>
            <Flat2D name="sports-shorts" colour={z.c === 3 ? colour3 : colour2} pattern="Plain" patternSize={patternSize} />
          </g>
        </g>
      ))}
    </g>
  );
}