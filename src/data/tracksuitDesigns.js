// Tracksuit design zones. Jacket picture 1064 x 1230, pants picture 503 x 1230.
// c: 2 = Colour 2, 3 = Colour 3. Shapes can go outside, they are cut to the garment.
const mJ = list => list.map(([x, y]) => [1064 - x, y]);
const mP = list => list.map(([x, y]) => [503 - x, y]);

const LS = [[0, 150], [190, 215], [245, 610], [215, 640], [215, 1230], [0, 1230]];
const HEM = [[0, 1075], [1064, 1075], [1064, 1230], [0, 1230]];
const HEM_LINE1 = [[0, 1100], [1064, 1100], [1064, 1116], [0, 1116]];
const HEM_LINE2 = [[0, 1138], [1064, 1138], [1064, 1154], [0, 1154]];
const SIDE_J = [[230, 615], [290, 615], [290, 1075], [230, 1075]];
const SIDE_P = [[0, 90], [32, 90], [52, 1155], [0, 1155]];
const SIDE_P2 = [[32, 90], [40, 90], [60, 1155], [52, 1155]];
const WAIST = [[0, 0], [503, 0], [503, 85], [0, 85]];
const CUFF_P = [[0, 1150], [503, 1150], [503, 1230], [0, 1230]];
const CUFF_P_LINE = [[0, 1135], [503, 1135], [503, 1150], [0, 1150]];

export const TRACKSUIT_DESIGNS = {
  Plain: { jacket: [], pants: [] },
  'Colour block': {
    jacket: [
      { c: 2, p: [[0, 0], [1064, 0], [1064, 620], [0, 620]] },
      { c: 2, p: LS }, { c: 2, p: mJ(LS) },
      { c: 2, p: HEM },
      { c: 3, p: HEM_LINE1 }, { c: 3, p: HEM_LINE2 },
    ],
    pants: [],
  },
  Sleeves: {
    jacket: [{ c: 2, p: LS }, { c: 2, p: mJ(LS) }],
    pants: [],
  },
  'Chest band': {
    jacket: [
      { c: 2, p: [[0, 360], [1064, 360], [1064, 500], [0, 500]] },
      { c: 3, p: [[0, 335], [1064, 335], [1064, 360], [0, 360]] },
      { c: 3, p: [[0, 500], [1064, 500], [1064, 525], [0, 525]] },
    ],
    pants: [],
  },
  Yoke: {
    jacket: [
      { c: 2, p: [[0, 0], [1064, 0], [1064, 330], [0, 330]] },
      { c: 3, p: [[0, 330], [1064, 330], [1064, 352], [0, 352]] },
    ],
    pants: [],
  },
  'Half and half': {
    jacket: [{ c: 2, p: [[532, 0], [1064, 0], [1064, 1230], [532, 1230]] }],
    pants: [{ c: 2, p: [[251, 0], [503, 0], [503, 1230], [251, 1230]] }],
  },
  'Hem and cuffs': {
    jacket: [{ c: 2, p: HEM }, { c: 3, p: HEM_LINE1 }, { c: 3, p: HEM_LINE2 }],
    pants: [{ c: 2, p: WAIST }, { c: 2, p: CUFF_P }, { c: 3, p: CUFF_P_LINE }],
  },
  'Side stripes': {
    jacket: [{ c: 2, p: SIDE_J }, { c: 2, p: mJ(SIDE_J) }],
    pants: [
      { c: 2, p: SIDE_P }, { c: 2, p: mP(SIDE_P) },
      { c: 3, p: SIDE_P2 }, { c: 3, p: mP(SIDE_P2) },
    ],
  },
};