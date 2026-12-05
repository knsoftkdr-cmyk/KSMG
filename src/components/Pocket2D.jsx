export const SIZE = { Small: 0.8, Medium: 1, Large: 1.25 };
export const BTN_R = { Small: 1.5, Medium: 2.1, Large: 3 };

const okHex = h => /^#[0-9a-f]{6}$/i.test(h || '');
export const isDark = h => {
  if (!okHex(h)) return false;
  const n = parseInt(h.slice(1), 16);
  return (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255 < 0.4;
};

function shapePath(x, y, W, H, shape) {
  if (shape === 'Pointed') {
    return `M${x} ${y} L${x + W} ${y} L${x + W} ${y + H * 0.72} L${x + W / 2} ${y + H} L${x} ${y + H * 0.72} Z`;
  }
  const r = shape === 'Rounded' ? Math.min(5, W * 0.3) : 0.8;
  return `M${x} ${y} L${x + W} ${y} L${x + W} ${y + H - r} Q${x + W} ${y + H} ${x + W - r} ${y + H} L${x + r} ${y + H} Q${x} ${y + H} ${x} ${y + H - r} Z`;
}

// box = [x, y, w, h]; top edge stays fixed, size grows from the middle sideways and downwards
export function Pocket({ box, size, shape, fill }) {
  const k = SIZE[size] || 1;
  const [bx, by, bw, bh] = box;
  const W = bw * k, H = bh * k;
  const x = bx + bw / 2 - W / 2, y = by;
  const d = shapePath(x, y, W, H, shape);
  const cx = x + W / 2, cy = y + H / 2;
  const dark = isDark(fill);
  const stitch = dark ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.3)';
  return (
    <g>
      <path d={d} transform="translate(0.7 0.9)" fill="rgba(0,0,0,0.18)" />
      <path d={d} fill={fill} stroke="rgba(0,0,0,0.4)" strokeWidth="0.5" />
      <path d={d} fill="none" stroke={dark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.2)'} strokeWidth="0.7" />
      <line x1={x} y1={y + 3.2} x2={x + W} y2={y + 3.2} stroke={stitch} strokeWidth="0.5" />
      <path d={d} transform={`translate(${cx} ${cy}) scale(0.84) translate(${-cx} ${-cy})`}
        fill="none" stroke={stitch} strokeWidth="0.4" strokeDasharray="1.2 0.9" />
    </g>
  );
}

export function Button({ x, y, r, shape, fill }) {
  return shape === 'Square'
    ? <rect x={x - r} y={y - r} width={r * 2} height={r * 2} rx="0.4" fill={fill} stroke="rgba(0,0,0,0.4)" strokeWidth="0.5" />
    : <circle cx={x} cy={y} r={r} fill={fill} stroke="rgba(0,0,0,0.4)" strokeWidth="0.5" />;
}