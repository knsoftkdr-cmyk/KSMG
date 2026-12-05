import Flat2D from './Flat2D';
import { Pocket, Button, BTN_R } from './Pocket2D';

// positions are measured on the picture (1034 x 1230 pixels) and converted below
const S = 210 / 1230;
const X0 = (200 - 1034 * S) / 2;
const T = ([x, y]) => [X0 + S * x, 5 + S * y];
const pts = list => list.map(p => T(p).join(',')).join(' ');
const mirror = list => list.map(([x, y]) => [1014 - x, y]);

const COLLAR_L = [[340, 70], [395, 5], [440, 40], [470, 110], [490, 160], [450, 155], [375, 192]];
const CUFF_L = [[0, 468], [8, 471], [20, 479], [40, 488], [60, 494], [80, 503], [100, 511], [120, 517], [140, 524], [160, 529], [180, 534], [199, 537], [199, 600], [0, 600]];
const CUFF_R = CUFF_L.map(([x, y]) => [1032 - x, y]);
const BTN_Y = { Two: [215, 300], Three: [210, 265, 320] };
const POCKET = [585, 330, 125, 150]; // x, y, w, h in picture pixels

function Trim({ id, polys, colour, name, patternSize }) {
  if (!colour) return null;
  return (
    <>
      <defs>
        <clipPath id={id}>{polys.map((p, i) => <polygon key={i} points={pts(p)} />)}</clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <Flat2D name={name} colour={colour} pattern="Plain" patternSize={patternSize} />
      </g>
    </>
  );
}

export default function PoloShirt2D({
  colour, pattern, patternSize, patternColour,
  buttons = 'Two', buttonSize = 'Medium', buttonShape = 'Round', buttonColour = '#ffffff',
  pocket = 'None', pocketSize = 'Medium', pocketShape = 'Square', pocketColour = '',
  collarColour = '', cuffColour = '',
}) {
  const pFill = pocketColour || colour || '#ffffff';
  const r = BTN_R[buttonSize] || 2.1;
  const [px, py, pw, ph] = POCKET;
  const [bx, by] = T([px, py]);
  return (
    <g>
      <Flat2D name="polo-shirt" colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} />
      <Trim id="polo-collar" polys={[COLLAR_L, mirror(COLLAR_L)]} colour={collarColour} name="polo-shirt" patternSize={patternSize} />
      <Trim id="polo-cuff" polys={[CUFF_L, CUFF_R]} colour={cuffColour} name="polo-shirt" patternSize={patternSize} />
      {pocket !== 'None' && <Pocket box={[bx, by, pw * S, ph * S]} size={pocketSize} shape={pocketShape} fill={pFill} />}
      {(BTN_Y[buttons] || []).map(y => {
        const [x, yy] = T([505, y]);
        return <Button key={y} x={x} y={yy} r={r} shape={buttonShape} fill={buttonColour} />;
      })}
    </g>
  );
}