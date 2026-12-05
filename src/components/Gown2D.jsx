import Flat2D from './Flat2D';
import { Pocket } from './Pocket2D';

// positions are measured on the picture (874 x 1233 pixels) and converted below
const S = 210 / 1233;
const X0 = (200 - 874 * S) / 2;
const T = ([x, y]) => [X0 + S * x, 5 + S * y];

const ring = `M${437 - 118} 12 A118 55 0 1 0 ${437 + 118} 12 A118 55 0 1 0 ${437 - 118} 12 Z M${437 - 95} 5 A95 42 0 1 0 ${437 + 95} 5 A95 42 0 1 0 ${437 - 95} 5 Z`;

const CHEST = [500, 300, 110, 120];     // x, y, w, h in picture pixels
const HIP_L = [250, 640, 130, 150];
const HIP_R = [494, 640, 130, 150];
const box = ([x, y, w, h]) => { const [bx, by] = T([x, y]); return [bx, by, w * S, h * S]; };

export default function Gown2D({
  colour, pattern, patternSize, patternColour,
  pocket = 'None', pocketSize = 'Medium', pocketShape = 'Square', pocketColour = '',
  neckColour = '',
}) {
  const pFill = pocketColour || colour || '#ffffff';
  return (
    <g>
      <Flat2D name="gown" colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} />
      {neckColour && (
        <>
          <defs>
            <clipPath id="gown-neck">
              <path d={ring} clipRule="evenodd" transform={`translate(${X0} 5) scale(${S})`} />
            </clipPath>
          </defs>
          <g clipPath="url(#gown-neck)">
            <Flat2D name="gown" colour={neckColour} pattern="Plain" patternSize={patternSize} />
          </g>
        </>
      )}
      {pocket === 'Chest' && <Pocket box={box(CHEST)} size={pocketSize} shape={pocketShape} fill={pFill} />}
      {pocket === 'Two' && (
        <>
          <Pocket box={box(HIP_L)} size={pocketSize} shape={pocketShape} fill={pFill} />
          <Pocket box={box(HIP_R)} size={pocketSize} shape={pocketShape} fill={pFill} />
        </>
      )}
    </g>
  );
}