import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { StudioLights } from './studio3d.jsx';
import { CarouselItem } from './Garment3D.jsx';

let AUDIO_CTX = null;
function whooshOld() {
  try {
    AUDIO_CTX = AUDIO_CTX || new (window.AudioContext || window.webkitAudioContext)();
    const ctx = AUDIO_CTX;
    const t = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.35);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 0.8;
    f.frequency.setValueAtTime(400, t);
    f.frequency.exponentialRampToValueAtTime(2200, t + 0.3);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(0.12, t + 0.1);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    src.connect(f);
    f.connect(g);
    g.connect(ctx.destination);
    src.start(t);
  } catch { /* no sound */ }
}

function whoosh() {
  try {
    AUDIO_CTX = AUDIO_CTX || new (window.AudioContext || window.webkitAudioContext)();
    const ctx = AUDIO_CTX;
    const t = ctx.currentTime;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1400;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.06, t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    lp.connect(g);
    g.connect(ctx.destination);
    [392, 587].forEach((fr, i) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = fr;
      const og = ctx.createGain();
      og.gain.value = i === 0 ? 1 : 0.5;
      o.connect(og);
      og.connect(lp);
      o.start(t);
      o.stop(t + 0.5);
    });
  } catch { /* no sound */ }
}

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
    ? 'linear-gradient(to right, rgba(60,66,82,.5), rgba(60,66,82,0))'
    : 'linear-gradient(to left, rgba(60,66,82,.5), rgba(60,66,82,0))',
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
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    whoosh();
  }, [index]);
  const name = garments[index];
  return (
    <div>
      <div style={{ position: 'relative', height: 440, borderRadius: 16, overflow: 'hidden', background: 'radial-gradient(ellipse 75% 85% at 50% 42%, #f4f6fa 0%, #c3c8d4 55%, #5d6477 100%)', border: '1px solid rgba(10,19,48,.12)' }}>
        <Canvas camera={{ position: [0, 0.2, 7], fov: 40 }} dpr={[1, 2]}>
          <StudioLights />
          <directionalLight position={[3, 5, 4]} intensity={1.1} />
          <directionalLight position={[-4, 2, -3]} intensity={0.6} color="#bcd0ff" />
          <ContactShadows position={[0, -1.75, 0]} opacity={0.5} scale={16} blur={2.2} far={3.5} />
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