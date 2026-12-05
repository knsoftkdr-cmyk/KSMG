import Flat2D from './Flat2D';
import { Pocket, Button, BTN_R } from './Pocket2D';

const HIP_L = [69, 128, 17, 22];
const HIP_R = [121, 128, 15, 22];
const ROWS = { Four: [58, 89, 120, 150], Five: [53, 77, 101, 125, 149] };
// buttons sit just left of the slanted front edge
const bx = y => 115.8 - (y - 53) * 0.025;

export default function SalonWear2D({
  colour, pattern, patternSize, patternColour,
  pocket = 'Two', pocketSize = 'Medium', pocketShape = 'Square', pocketColour = '',
  buttons = 'Five', buttonSize = 'Medium', buttonShape = 'Round', buttonColour = '#ffffff',
}) {
  const pFill = pocketColour || colour || '#ffffff';
  const r = BTN_R[buttonSize] || 2.1;
  const rows = ROWS[buttons] || [];
  return (
    <g>
      <Flat2D name="salon-wear" colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} />
      {pocket !== 'None' && (
        <>
          <Pocket box={HIP_L} size={pocketSize} shape={pocketShape} fill={pFill} />
          <Pocket box={HIP_R} size={pocketSize} shape={pocketShape} fill={pFill} />
        </>
      )}
      {rows.map(y => <Button key={y} x={bx(y)} y={y} r={r} shape={buttonShape} fill={buttonColour} />)}
    </g>
  );
}