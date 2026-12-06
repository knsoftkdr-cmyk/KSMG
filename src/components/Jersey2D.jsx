import Flat2D from './Flat2D';
import { JERSEY_DESIGNS } from '../data/jerseyDesigns.js';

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

function JerseyBase({
  colour, pattern, patternSize, patternColour,
  collarColour = '', cuffColour = '', design = 'Plain', pic = 'jersey', colour2 = '#ffffff', colour3 = '#c62828',
}) {
  return (
    <g>
      <Flat2D name={pic} colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} />
      {(JERSEY_DESIGNS[design] || []).map((z, i) => (
        <g key={i}>
          <defs>
            <clipPath id={`jersey-zone-${i}`}>
              <polygon points={pts(z.p)} />
            </clipPath>
          </defs>
          <g clipPath={`url(#jersey-zone-${i})`}>
            <Flat2D name={pic} colour={z.c === 3 ? colour3 : colour2} pattern="Plain" patternSize={patternSize} />
          </g>
        </g>
      ))}
      <defs>
        <clipPath id="jersey-neck">
          <polygon points={pts(both(OUT_L))} />
        </clipPath>
      </defs>
      <g clipPath="url(#jersey-neck)">
        <Flat2D name={pic} colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} />
      </g>
      {collarColour && (
        <>
          <defs>
            <clipPath id="jersey-collar">
              <path d={RING} clipRule="evenodd" transform={`translate(${X0} 5) scale(${S})`} />
            </clipPath>
          </defs>
          <g clipPath="url(#jersey-collar)">
            <Flat2D name={pic} colour={collarColour} pattern="Plain" patternSize={patternSize} />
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
            <Flat2D name={pic} colour={cuffColour} pattern="Plain" patternSize={patternSize} />
          </g>
        </>
      )}
    </g>
  );
}

const FONTS = {
  Bold: 'Arial Black, Arial, sans-serif',
  Impact: 'Impact, Haettenschweiler, sans-serif',
  Serif: 'Georgia, Times New Roman, serif',
  Script: 'Brush Script MT, Segoe Script, cursive',
  Rounded: 'Trebuchet MS, Verdana, sans-serif',
  Typewriter: 'Courier New, monospace',
};

export default function Jersey2D(props) {
  const { view = 'Front', name = '', number = '', textColour = '#ffffff', team = '', font = 'Bold' } = props;
  const ff = FONTS[font] || FONTS.Bold;
  const tm = String(team).trim().toUpperCase();
  const [, ty] = T([555, 520]);
  const teamSize = Math.min(16, 130 / Math.max(tm.length, 1));
  const back = view === 'Back';
  const full = props.sleeve === 'Full';
  const nm = name.trim().toUpperCase();
  const num = String(number).trim();
  const [cx, ny] = T([555, 410]);
  const [, nu] = T([555, 700]);
  const nameSize = Math.min(14, 120 / Math.max(nm.length, 1));
  return (
    <g>
      <JerseyBase {...props} collarColour={back ? '' : props.collarColour} cuffColour={full ? '' : props.cuffColour} pic={back ? (full ? 'jersey-full-back' : 'jersey-back') : (full ? 'jersey-full' : 'jersey')} />
      {back && props.collarColour && (
        <>
          <defs>
            <clipPath id="jersey-bcollar">
              <polygon points={pts([[420, 0], [670, 0], [670, 40], [420, 40]])} />
            </clipPath>
          </defs>
          <g clipPath="url(#jersey-bcollar)">
            <Flat2D name={full ? 'jersey-full-back' : 'jersey-back'} colour={props.collarColour} pattern="Plain" patternSize={props.patternSize} />
          </g>
        </>
      )}
      
      {!back && tm && (
        <text x={cx} y={ty} textAnchor="middle" fontSize={teamSize} fontWeight="800" fontFamily={ff} fill={textColour}>{tm}</text>
      )}
      {back && nm && (
        <text x={cx} y={ny} textAnchor="middle" fontSize={nameSize} fontWeight="800" fontFamily={ff} fill={textColour}>{nm}</text>
      )}
      {back && num && (
        <text x={cx} y={nu} textAnchor="middle" fontSize="46" fontWeight="800" fontFamily={ff} fill={textColour}>{num}</text>
      )}
    </g>
  );
}