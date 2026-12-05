import Flat2D from './Flat2D';

// positions are measured on the picture (1110 x 1222 pixels) and converted below
const S = 210 / 1222;
const X0 = (200 - 1110 * S) / 2;
const T = ([x, y]) => [X0 + S * x, 5 + S * y];
const pts = list => list.map(p => T(p).join(',')).join(' ');
const mirror = list => list.map(([x, y]) => [1110 - x, y]);
const poly = list => 'M' + list.map(p => p.join(' ')).join(' L') + ' Z';
const both = left => [...left, ...mirror(left).reverse().slice(1)];

const OUT_L = [[388, 0], [395, 35], [402, 60], [413, 80], [437, 100], [452, 120], [480, 140], [510, 149], [555, 152]];
const IN_L = [[429, 0], [433, 25], [440, 42], [452, 62], [468, 80], [495, 100], [525, 109], [555, 112]];
const RING = poly(both(OUT_L)) + ' ' + poly(both(IN_L));
const CUFF_L = [[0, 430], [10, 432], [40, 447], [70, 462], [100, 480], [130, 494], [160, 504], [200, 514], [228, 515], [228, 600], [0, 600]];

export default function Jersey2D({
  colour, pattern, patternSize, patternColour,
  collarColour = '', cuffColour = '',
}) {
  return (
    <g>
      <Flat2D name="jersey" colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} />
      {collarColour && (
        <>
          <defs>
            <clipPath id="jersey-collar">
              <path d={RING} clipRule="evenodd" transform={`translate(${X0} 5) scale(${S})`} />
            </clipPath>
          </defs>
          <g clipPath="url(#jersey-collar)">
            <Flat2D name="jersey" colour={collarColour} pattern="Plain" patternSize={patternSize} />
          </g>
        </>
      )}
      {cuffColour && (
        <>
          <defs>
            <clipPath id="jersey-cuff">
              <polygon points={pts(CUFF_L)} />
              <polygon points={pts(mirror(CUFF_L))} />
            </clipPath>
          </defs>
          <g clipPath="url(#jersey-cuff)">
            <Flat2D name="jersey" colour={cuffColour} pattern="Plain" patternSize={patternSize} />
          </g>
        </>
      )}
    </g>
  );
}