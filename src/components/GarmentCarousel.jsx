import { Suspense, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { StudioLights } from './studio3d.jsx';
import { CarouselItem } from './Garment3D.jsx';

const GAP = 3.2;
const NAMES = { Pair: 'School shirt and pant / skirt' };

function Slot({ garment, i, index, onPick, setIndex }) {
  const g = useRef();
  const ready = useRef(false);
  const d = i - index;
  useFrame((_, dt) => {
    if (!g.current) return;
    const tx = d * GAP;
    const ts = d === 0 ? 1.3 : 0.7;
    if (!ready.current) {
      g.current.position.set(tx, d === 0 ? 0 : -0.2, 0);
      g.current.scale.setScalar(ts);
      ready.current = true;
      return;
    }
    const k = 1 - Math.exp(-dt * 7);
    g.current.position.x += (tx - g.current.position.x) * k;
    g.current.position.y += ((d === 0 ? 0 : -0.2) - g.current.position.y) * k;
    const s = g.current.scale.x + (ts - g.current.scale.x) * k;
    g.current.scale.setScalar(s);
  });
  return (
    <group
      ref={g}
      onClick={e => { e.stopPropagation(); if (d === 0) onPick(garment); else setIndex(i); }}
      onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = ''; }}
    >
      <CarouselItem garment={garment} />
    </group>
  );
}

const blurSide = side => ({
  position: 'absolute', top: 0, bottom: 0, [side]: 0, width: '36%', pointerEvents: 'none',
  backdropFilter: 'blur(7px)', WebkitBackdropFilter: 'blur(7px)',
  background: side === 'left'
    ? 'linear-gradient(to right, rgba(235,238,245,.55), rgba(235,238,245,0))'
    : 'linear-gradient(to left, rgba(235,238,245,.55), rgba(235,238,245,0))',
  WebkitMaskImage: `linear-gradient(to ${side === 'left' ? 'right' : 'left'}, #000 60%, transparent 100%)`,
  maskImage: `linear-gradient(to ${side === 'left' ? 'right' : 'left'}, #000 60%, transparent 100%)`,
});

const arrow = side => ({
  position: 'absolute', top: '50%', [side]: 12, transform: 'translateY(-50%)', zIndex: 3,
  width: 44, height: 44, borderRadius: '50%', border: '1px solid rgba(10,19,48,.2)',
  background: 'rgba(255,255,255,.9)', color: '#0a1330', fontSize: 24, lineHeight: 1, cursor: 'pointer',
});

export default function GarmentCarousel({ garments, start = 0, onPick }) {
  const [index, setIndex] = useState(Math.max(0, start));
  const last = garments.length - 1;
  const name = garments[index];
  return (
    <div>
      <div style={{ position: 'relative', height: 440, borderRadius: 16, overflow: 'hidden', background: 'radial-gradient(120% 90% at 50% 8%, #ffffff 0%, #e8ebf2 60%, #cfd5e2 100%)', border: '1px solid rgba(10,19,48,.12)' }}>
        <Canvas camera={{ position: [0, 0.2, 7], fov: 40 }} dpr={[1, 2]}>
          <StudioLights />
          <Suspense fallback={null}>
            {garments.map((gm, i) => (Math.abs(i - index) <= 2
              ? <Slot key={gm} garment={gm} i={i} index={index} onPick={onPick} setIndex={setIndex} />
              : null))}
          </Suspense>
        </Canvas>
        <div style={blurSide('left')} />
        <div style={blurSide('right')} />
        <button type="button" aria-label="Previous garment" disabled={index === 0} style={{ ...arrow('left'), opacity: index === 0 ? 0.35 : 1 }} onClick={() => setIndex(index - 1)}>‹</button>
        <button type="button" aria-label="Next garment" disabled={index === last} style={{ ...arrow('right'), opacity: index === last ? 0.35 : 1 }} onClick={() => setIndex(index + 1)}>›</button>
      </div>
      <div style={{ textAlign: 'center', marginTop: 14 }}>
        <h2 style={{ margin: '0 0 10px' }}>{NAMES[name] || name}</h2>
        <button type="button" className="btn gold" onClick={() => onPick(name)}>Design this</button>
      </div>
    </div>
  );
}