import Flat2D from './Flat2D';
import { TRACKSUIT_DESIGNS } from '../data/tracksuitDesigns.js';

// picture pixels to the 200 x 220 drawing (same maths as Jersey2D)
function conv(w, h) {
  const S = 210 / h;
  const X0 = (200 - w * S) / 2;
  return list => list.map(([x, y]) => (X0 + S * x) + ',' + (5 + S * y)).join(' ');
}
const JP = conv(1064, 1230);
const PP = conv(503, 1230);

function Zones({ zones, pts, pic, id, colour2, colour3, patternSize }) {
  return zones.map((z, i) => (
    <g key={i}>
      <defs>
        <clipPath id={`${id}-${i}`}>
          <polygon points={pts(z.p)} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-${i})`}>
        <Flat2D name={pic} colour={z.c === 3 ? colour3 : colour2} pattern="Plain" patternSize={patternSize} />
      </g>
    </g>
  ));
}

export default function Tracksuit2D({ colour, pattern, patternSize, patternColour, pantColour, design = 'Plain', colour2 = '#ffffff', colour3 = '#c62828' }) {
  const d = TRACKSUIT_DESIGNS[design] || TRACKSUIT_DESIGNS.Plain;
  return (
    <g>
      <g transform="translate(5 31.5) scale(0.6)">
        <Flat2D name="tracksuit-jacket" colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} />
        <Zones zones={d.jacket} pts={JP} pic="tracksuit-jacket" id="ts-j" colour2={colour2} colour3={colour3} patternSize={patternSize} />
      </g>
      <g transform="translate(86.4 30.9) scale(0.72)">
        <Flat2D name="tracksuit-pants" colour={pantColour || colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} />
        <Zones zones={d.pants} pts={PP} pic="tracksuit-pants" id="ts-p" colour2={colour2} colour3={colour3} patternSize={patternSize} />
      </g>
    </g>
  );
}