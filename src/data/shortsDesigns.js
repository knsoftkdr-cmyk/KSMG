// Sports shorts design zones. Picture is 1169 x 1230.
// c: 2 = Colour 2, 3 = Colour 3. Shapes can go outside, they are cut to the shorts.
const m = list => list.map(([x, y]) => [1169 - x, y]);

const WAIST = [[0, 0], [1169, 0], [1169, 200], [0, 200]];
const WAIST_LINE = [[0, 200], [1169, 200], [1169, 218], [0, 218]];
const HEM = [[0, 1140], [1169, 1140], [1169, 1230], [0, 1230]];
const HEM_LINE = [[0, 1118], [1169, 1118], [1169, 1140], [0, 1140]];
const STRIPE = [[150, 180], [215, 180], [50, 1230], [-15, 1230]];
const STRIPE_LINE = [[215, 180], [237, 180], [72, 1230], [50, 1230]];
const PANEL = [[0, 180], [300, 180], [150, 1230], [-15, 1230]];

export const SHORTS_DESIGNS = {
  Plain: [],
  'Side stripes': [
    { c: 2, p: STRIPE }, { c: 2, p: m(STRIPE) },
    { c: 3, p: STRIPE_LINE }, { c: 3, p: m(STRIPE_LINE) },
  ],
  'Waist and hem': [
    { c: 2, p: WAIST }, { c: 3, p: WAIST_LINE },
    { c: 2, p: HEM }, { c: 3, p: HEM_LINE },
  ],
  'Side panels': [
    { c: 2, p: PANEL }, { c: 2, p: m(PANEL) },
    { c: 3, p: STRIPE_LINE }, { c: 3, p: m(STRIPE_LINE) },
  ],
  'Waistband': [
    { c: 2, p: WAIST }, { c: 3, p: WAIST_LINE },
  ],
  'Hem band': [
    { c: 2, p: HEM }, { c: 3, p: HEM_LINE },
  ],
  'Half and half': [
    { c: 2, p: [[585, 0], [1169, 0], [1169, 1230], [585, 1230]] },
  ],
};