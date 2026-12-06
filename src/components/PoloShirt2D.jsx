import Flat2D from './Flat2D';
import { Pocket, Button, BTN_R } from './Pocket2D';
import { POLO_DESIGNS } from '../data/poloDesigns.js';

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
const BACK_COLLAR = [[330, 0], [705, 0], [705, 74], [517, 78], [330, 74]];
const BACK_COLLAR_FULL = [[360, 80], [680, 80], [680, 153], [517, 157], [360, 153]];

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

function PoloBase({
  colour, pattern, patternSize, patternColour,
  buttons = 'Two', buttonSize = 'Medium', buttonShape = 'Round', buttonColour = '#ffffff',
  pocket = 'None', pocketSize = 'Medium', pocketShape = 'Square', pocketColour = '',
  collarColour = '', cuffColour = '', design = 'Plain', colour2 = '#ffffff', colour3 = '#c62828', pic = 'polo-shirt',
}) {
  const pFill = pocketColour || colour || '#ffffff';
  const r = BTN_R[buttonSize] || 2.1;
  const [px, py, pw, ph] = POCKET;
  const [bx, by] = T([px, py]);
  return (
    <g>
      <Flat2D name={pic} colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} />
      {(POLO_DESIGNS[design] || []).map((z, i) => (
        <g key={i}>
          <defs>
            <clipPath id={`polo-zone-${i}`}>
              <polygon points={pts(z.p)} />
            </clipPath>
          </defs>
          <g clipPath={`url(#polo-zone-${i})`}>
            <Flat2D name={pic} colour={z.c === 3 ? colour3 : colour2} pattern="Plain" patternSize={patternSize} />
          </g>
        </g>
      ))}
      <Trim id="polo-collar" polys={[COLLAR_L, mirror(COLLAR_L)]} colour={collarColour} name={pic} patternSize={patternSize} />
      <Trim id="polo-cuff" polys={[CUFF_L, CUFF_R]} colour={cuffColour} name={pic} patternSize={patternSize} />
      {pocket !== 'None' && <Pocket box={[bx, by, pw * S, ph * S]} size={pocketSize} shape={pocketShape} fill={pFill} />}
      {(BTN_Y[buttons] || []).map(y => {
        const [x, yy] = T([505, y]);
        return <Button key={y} x={x} y={yy} r={r} shape={buttonShape} fill={buttonColour} />;
      })}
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

export default function PoloShirt2D(props) {
  const { view = 'Front', sleeve = 'Half', name = '', number = '', team = '', font = 'Bold', textColour = '#ffffff' } = props;
  const back = view === 'Back';
  const full = sleeve === 'Full';
  const pic = (back ? 'polo-shirt' : 'polo-shirt') + (full ? '-full' : '') + (back ? (full ? '-back' : '-back') : '');
  const ff = FONTS[font] || FONTS.Bold;
  const nm = String(name).trim().toUpperCase();
  const num = String(number).trim();
  const tm = String(team).trim().toUpperCase();
  const [cx, ty] = T([517, 620]);
  const [, ny] = T([517, 400]);
  const [, nu] = T([517, 700]);
  const nameSize = Math.min(14, 120 / Math.max(nm.length, 1));
  const teamSize = Math.min(14, 110 / Math.max(tm.length, 1));
  return (
    <g>
      <PoloBase
        {...props}
        pic={pic}
        buttons={back || full ? 'None' : props.buttons}
        pocket={back || full ? 'None' : props.pocket}
        collarColour={back || full ? '' : props.collarColour}
        cuffColour={full ? '' : props.cuffColour}
      />
      {back && props.collarColour && (
        <Trim id="polo-bcollar" polys={[full ? BACK_COLLAR_FULL : BACK_COLLAR]} colour={props.collarColour} name={pic} patternSize={props.patternSize} />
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