import Flat2D from './Flat2D';

const WIDTH = { Thin: 1.2, Medium: 2.4, Wide: 4 };
const GAP = { Close: 5, Medium: 8, Wide: 13 };
const LEAN = 40; // how much each stripe leans from top to bottom

export default function Tie2D({
  colour, style = 'Stripes', stripeColour = '#ffffff', stripeWidth = 'Medium', stripeGap = 'Medium',
}) {
  const w = WIDTH[stripeWidth] || 2.4;
  const sp = w + (GAP[stripeGap] || 8);
  const bands = [];
  for (let a = 10; a < 140; a += sp) bands.push(a);
  return (
    <g>
      <Flat2D name="tie" colour={colour} pattern="Plain" />
      {style === 'Stripes' && (
        <>
          <defs>
            <clipPath id="tie-stripes">
              {bands.map(a => (
                <polygon key={a} points={`${a},5 ${a + w},5 ${a + w + LEAN},215 ${a + LEAN},215`} />
              ))}
            </clipPath>
          </defs>
          <g clipPath="url(#tie-stripes)">
            <Flat2D name="tie" colour={stripeColour || '#ffffff'} pattern="Plain" />
          </g>
        </>
      )}
    </g>
  );
}