import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows, useGLTF, Float } from '@react-three/drei';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BODY, garmentSvg } from '../data/garmentArt.js';
import { StudioLights, FabricRig, LogoDecal } from './studio3d.jsx';
import { JERSEY_DESIGNS } from '../data/jerseyDesigns.js';
import { POLO_DESIGNS } from '../data/poloDesigns.js';

const S = 0.011;
const DEPTH = 30;
const BEV = 7;
const bulge = x => 0.55 + 0.9 * (1 - Math.min(1, Math.abs(x - 100) / 90) ** 2);

function Garment({ garment, colour, pattern }) {
  const [tex, setTex] = useState(null);

  const geo = useMemo(() => {
    const d = BODY[garment] || BODY.Shirt;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg"><path fill="#000" d="${d}"/></svg>`;
    const data = new SVGLoader().parse(svg);
    const shapes = SVGLoader.createShapes(data.paths[0]);
    let g = new THREE.ExtrudeGeometry(shapes, { depth: DEPTH, bevelEnabled: true, bevelThickness: BEV, bevelSize: 6, bevelSegments: 6, curveSegments: 10 });
    g.translate(-100, -110, -DEPTH / 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) * bulge(pos.getX(i) + 100));
    g.deleteAttribute('normal');
    g.deleteAttribute('uv');
    g = mergeVertices(g);
    g.computeVertexNormals();
    const gp = g.attributes.position;
    const uv = new Float32Array(gp.count * 2);
    for (let i = 0; i < gp.count; i++) {
      const x = gp.getX(i), y = gp.getY(i), z = gp.getZ(i);
      const zr = z / bulge(x + 100);
      const u = (x + 100) / 200;
      const v = 1 - (y + 110) / 220;
      const front = zr < -(DEPTH / 2 + BEV) + 4;
      uv[i * 2] = front ? u * 0.5 : 0.5 + u * 0.5;
      uv[i * 2 + 1] = v;
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.scale(S, S, S);
    return g;
  }, [garment]);

  useEffect(() => {
    let dead = false;
    let t = null;
    const stroke = colour.toLowerCase() === '#ffffff' ? '#999999' : 'rgba(0,0,0,0.35)';
    let inner = '';
    try { inner = garmentSvg(garment, { colour, stroke, pattern, id: 'g3d' }); } catch { inner = ''; }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220" width="1000" height="1100">${inner}</svg>`;
    const lum = (() => { const c = new THREE.Color(colour); return 0.299 * c.r + 0.587 * c.g + 0.114 * c.b; })();
    const overlay = lum > 0.45 ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.22)';
    const img = new Image();
    img.onload = () => {
      if (dead) return;
      const c = document.createElement('canvas');
      c.width = 2000; c.height = 1100;
      const x = c.getContext('2d');
      x.fillStyle = colour; x.fillRect(0, 0, 2000, 1100);
      x.drawImage(img, 0, 0, 1000, 1100);
      try { x.getImageData(0, 0, 1, 1); } catch (e) { console.warn('3D texture blocked', e); x.fillStyle = colour; x.fillRect(0, 0, 1000, 1100); }
      x.fillStyle = colour; x.fillRect(1000, 0, 1000, 1100);
      x.fillStyle = overlay;
      if (pattern === 'Stripes' || pattern === 'Checks') for (let i = 0; i < 1000; i += 80) x.fillRect(1000 + i, 0, 40, 1100);
      if (pattern === 'Checks') for (let j = 0; j < 1100; j += 80) x.fillRect(1000, j, 1000, 40);

      t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      setTex(t);
    };
    img.onerror = e => console.warn('3D svg image failed', e);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    return () => { dead = true; if (t) t.dispose(); };
  }, [garment, colour, pattern]);

  return (
    <mesh geometry={geo} rotation={[Math.PI, 0, 0]}>
      <meshStandardMaterial key={tex ? 'with-map' : 'no-map'} color={tex ? '#ffffff' : colour} map={tex} roughness={0.85} />
    </mesh>
  );
}

function ShirtModel({ colour, pattern }) {
  const { scene } = useGLTF('/models/shirt/scene.gltf');
  const { model, k, c } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.userData.orig = o.material.map; } });
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    return { model: m, k: 2.6 / Math.max(size.x, size.y, size.z), c };
  }, [scene]);
  useEffect(() => {
    let stripeTex = null;
    if (pattern === 'Stripes' || pattern === 'Checks') {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 256;
      const x = cv.getContext('2d');
      x.fillStyle = colour; x.fillRect(0, 0, 256, 256);
      x.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 256; i += 32) x.fillRect(i, 0, 12, 256);
      if (pattern === 'Checks') for (let j = 0; j < 256; j += 32) x.fillRect(0, j, 256, 12);
      stripeTex = new THREE.CanvasTexture(cv);
      stripeTex.colorSpace = THREE.SRGBColorSpace;
      stripeTex.wrapS = stripeTex.wrapT = THREE.RepeatWrapping;
      stripeTex.repeat.set(14, 14);
    }
    model.traverse(o => {
      if (o.isMesh && o.material.name.includes('Material4782')) {
        const m = o.material;
        if (pattern === 'Checks' || pattern === 'Stripes') { m.map = stripeTex; m.color.set('#ffffff'); }
        else { m.map = null; m.color.set(colour); }
        m.needsUpdate = true;
      }
    });
    return () => { if (stripeTex) stripeTex.dispose(); };
  }, [model, colour, pattern]);
  return (
    <group scale={k}>
      <primitive object={model} position={[-c.x, -c.y, -c.z]} />
    </group>
  );
}

function PantsModel({ colour, pattern }) {
  const { scene } = useGLTF('/models/pants/scene.gltf');
  const { model, k, c } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse(o => { if (o.isMesh) o.material = o.material.clone(); });
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    return { model: m, k: 2.6 / Math.max(size.x, size.y, size.z), c };
  }, [scene]);
  useEffect(() => {
    let tex = null;
    if (pattern === 'Stripes' || pattern === 'Checks') {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 256;
      const x = cv.getContext('2d');
      x.fillStyle = colour; x.fillRect(0, 0, 256, 256);
      x.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 256; i += 32) x.fillRect(i, 0, 12, 256);
      if (pattern === 'Checks') for (let j = 0; j < 256; j += 32) x.fillRect(0, j, 256, 12);
      tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(0.5, 0.5);
    }
    model.traverse(o => {
      if (o.isMesh) {
        o.material.map = tex;
        o.material.color.set(tex ? '#ffffff' : colour);
        o.material.needsUpdate = true;
      }
    });
    return () => { if (tex) tex.dispose(); };
  }, [model, colour, pattern]);
  return (
    <group scale={k}>
      <primitive object={model} position={[-c.x, -c.y, -c.z]} />
    </group>
  );
}

// ---- Pockets and buttons on the lab coat and chef coat (3D) ----
// Places are shares of the model: x from the middle (0 = centre), y from the bottom (0) to the top (1).
const PSIZE = { Small: 0.8, Medium: 1, Large: 1.1 };
const BSIZE = { Small: 0.65, Medium: 1, Large: 1.45 };
const hexOk = h => /^#[0-9a-f]{6}$/i.test(h || '');

function labSpec(p) {
  const pk = p.pocket || 'None';
  const bt = p.buttons || 'None';
  return {
    pockets: pk === 'None' ? [] : pk === 'Three' ? [[-0.105, 0.38], [0.105, 0.38], [0.11, 0.68, 0.8]] : [[-0.105, 0.38], [0.105, 0.38]],
    pw: 0.125, ph: 0.095, pSize: PSIZE[p.pocketSize] || 1, pShape: p.pocketShape || 'Square',
    buttons: (bt === 'Three' ? [0.62, 0.5, 0.38] : bt === 'Four' ? [0.66, 0.56, 0.46, 0.36] : []).map(y => [-0.02, y]),
    bR: 0.014 * (BSIZE[p.buttonSize] || 1), bShape: p.buttonShape || 'Round',
  };
}
function chefSpec(p) {
  const pk = p.pocket || 'None';
  const bt = p.buttons || 'None';
  const cols = bt === 'Double' ? [-0.11, 0.04] : bt === 'Single' ? [-0.04] : [];
  const rows = [0.8, 0.64, 0.48, 0.32, 0.16];
  return {
    pockets: pk === 'None' ? [] : pk === 'Three' ? [[0.14, 0.7], [-0.2, 0.28], [0.2, 0.28]] : [[0.14, 0.7]],
    pw: 0.13, ph: 0.14, pSize: PSIZE[p.pocketSize] || 1, pShape: p.pocketShape || 'Square',
    buttons: cols.flatMap(x => rows.map(y => [x, y])),
    bR: 0.014 * (BSIZE[p.buttonSize] || 1), bShape: p.buttonShape || 'Round',
  };
}

function addCoatParts(m, box, o) {
  if (!o.pockets.length && !o.buttons.length) return;
  m.updateMatrixWorld(true);
  const size = box.getSize(new THREE.Vector3());
  const H = size.y;
  const ray = new THREE.Raycaster();
  const dir = new THREE.Vector3(0, 0, -1);
  const zAt = (x, y) => {
    ray.set(new THREE.Vector3(x, y, box.max.z + 1), dir);
    const hit = ray.intersectObject(m, true).find(r => !r.object.userData.part);
    return hit ? hit.point.z : null;
  };
  const gx = f => box.min.x + size.x * (0.5 + f);
  const gy = f => box.min.y + H * f;
  const pw0 = H * o.pw * o.pSize, ph0 = H * o.ph * o.pSize;
  o.pockets.forEach(([fx, fy, sc = 1]) => {
    const pw = pw0 * sc, ph = ph0 * sc;
    const cx = gx(fx), cy = gy(fy);
    const zs = [[0, 0], [-pw / 2, -ph / 2], [pw / 2, -ph / 2], [-pw / 2, ph / 2], [pw / 2, ph / 2]].map(([dx, dy]) => zAt(cx + dx, cy + dy)).filter(v => v !== null);
    const z = (zs.length ? Math.max(...zs) : box.max.z) + H * 0.012;
    const pk = new THREE.Mesh(
      new THREE.ExtrudeGeometry(apronPocketShape(o.pShape, pw, ph), { depth: H * 0.006, bevelEnabled: false }),
      new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
    );
    pk.position.set(cx, cy, z);
    pk.userData.part = 'pocket';
    m.add(pk);
  });
  const r = H * o.bR;
  o.buttons.forEach(([fx, fy]) => {
    const x = gx(fx), y = gy(fy);
    const z = zAt(x, y);
    if (z === null) return;
    const g = o.bShape === 'Square' ? new THREE.BoxGeometry(r * 1.8, r * 1.8, H * 0.006) : new THREE.CylinderGeometry(r, r, H * 0.006, 20).rotateX(Math.PI / 2);
    const b = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    b.position.set(x, y, z + H * 0.004);
    b.userData.part = 'button';
    m.add(b);
  });
}

function CoatWithParts({ url, colour, pattern, repeat, spec, pocketColour, buttonColour }) {
  const { scene } = useGLTF(url);
  const key = JSON.stringify(spec);
  const { model, k, c } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse(o => { if (o.isMesh) o.material = o.material.clone(); });
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    addCoatParts(m, box, spec);
    return { model: m, k: 2.6 / Math.max(size.x, size.y, size.z), c };
  }, [scene, key]);
  useEffect(() => {
    let tex = null;
    if (pattern === 'Stripes' || pattern === 'Checks') {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 256;
      const x = cv.getContext('2d');
      x.fillStyle = colour; x.fillRect(0, 0, 256, 256);
      x.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 256; i += 32) x.fillRect(i, 0, 12, 256);
      if (pattern === 'Checks') for (let j = 0; j < 256; j += 32) x.fillRect(0, j, 256, 12);
      tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeat, repeat);
    }
    model.traverse(o => {
      if (!o.isMesh) return;
      const part = o.userData.part;
      if (part === 'pocket') {
        o.material.map = null;
        o.material.color.set(hexOk(pocketColour) ? pocketColour : colour);
        if (!hexOk(pocketColour)) o.material.color.multiplyScalar(0.93);
      } else if (part === 'button') {
        o.material.map = null;
        o.material.color.set(hexOk(buttonColour) ? buttonColour : '#ffffff');
      } else {
        o.material.map = tex;
        o.material.color.set(tex ? '#ffffff' : colour);
      }
      o.material.needsUpdate = true;
    });
    return () => { if (tex) tex.dispose(); };
  }, [model, colour, pattern, repeat, pocketColour, buttonColour]);
  return (
    <group scale={k}>
      <primitive object={model} position={[-c.x, -c.y, -c.z]} />
    </group>
  );
}

function LabCoatModel({ colour, pattern, parts = null }) {
  const p = parts || {};
  return <CoatWithParts url="/models/labcoat/labcoat2.glb" colour={colour} pattern={pattern} repeat={4} spec={labSpec(p)} pocketColour={p.pocketColour} buttonColour={p.buttonColour} />;
}
function ChefCoatModel({ colour, pattern, parts = null }) {
  const p = parts || {};
  return <CoatWithParts url="/models/chefcoat/chefcoat2.glb" colour={colour} pattern={pattern} repeat={6} spec={chefSpec(p)} pocketColour={p.pocketColour} buttonColour={p.buttonColour} />;
}

function houseSpec(p) {
  const pk = p.pocket || 'None';
  return {
    pockets: pk === 'None' ? [] : [[-0.2, 0.2], [0.2, 0.2]],
    pw: 0.17, ph: 0.16, pSize: PSIZE[p.pocketSize] || 1, pShape: p.pocketShape || 'Square',
    buttons: [], bR: 0.011, bShape: 'Round',
  };
}
function HousekeepingModel({ colour, pattern, parts = null }) {
  const p = parts || {};
  return <CoatWithParts url="/models/housekeeping/housekeeping_new.glb" colour={colour} pattern="Plain" repeat={8} spec={houseSpec(p)} pocketColour={p.pocketColour} buttonColour="#ffffff" />;
}
function nurseSpec(p) {
  const pk = p.pocket || 'None';
  const bt = p.buttons || 'None';
  return {
    pockets: pk === 'None' ? [] : pk === 'Three' ? [[0.17, 0.77, 0.85], [-0.14, 0.47], [0.145, 0.47]] : [[-0.2, 0.47], [0.205, 0.47]],
    pw: 0.105, ph: 0.14, pSize: PSIZE[p.pocketSize] || 1, pShape: p.pocketShape || 'Square',
    buttons: bt === 'None' ? [] : [0.79, 0.69, 0.59, 0.49, 0.39, 0.29].map(y => [0, y]),
    bR: 0.011 * (BSIZE[p.buttonSize] || 1), bShape: p.buttonShape || 'Round',
  };
}
function NurseDressModel({ colour, pattern, parts = null }) {
  const p = parts || {};
  return <CoatWithParts url="/models/nurse/nurse_new.glb" colour={colour} pattern="Plain" repeat={8} spec={nurseSpec(p)} pocketColour={p.pocketColour} buttonColour={p.buttonColour} />;
}

function LabCoatModelOld({ colour, pattern }) {
  const { scene } = useGLTF('/models/labcoat/labcoat2.glb');
  const { model, k, c } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.userData.orig = o.material.map; } });
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    return { model: m, k: 2.6 / Math.max(size.x, size.y, size.z), c };
  }, [scene]);
  useEffect(() => {
    let tex = null;
    if (pattern === 'Stripes' || pattern === 'Checks') {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 256;
      const x = cv.getContext('2d');
      x.fillStyle = colour; x.fillRect(0, 0, 256, 256);
      x.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 256; i += 32) x.fillRect(i, 0, 12, 256);
      if (pattern === 'Checks') for (let j = 0; j < 256; j += 32) x.fillRect(0, j, 256, 12);
      tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(4, 4);
    }
    model.traverse(o => {
      if (o.isMesh) {
        o.material.map = tex;
        o.material.color.set(tex ? '#ffffff' : colour);
        o.material.needsUpdate = true;
      }
    });
    return () => { if (tex) tex.dispose(); };
  }, [model, colour, pattern]);
  return (
    <group scale={k}>
      <primitive object={model} position={[-c.x, -c.y, -c.z]} />
    </group>
  );
}

function ScrubTopModel({ colour, pattern }) {
  const { scene } = useGLTF('/models/scrubtop/scrubtop.glb');
  const { model, k, c } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse(o => { if (o.isMesh) o.material = o.material.clone(); });
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    return { model: m, k: 2.6 / Math.max(size.x, size.y, size.z), c };
  }, [scene]);
  useEffect(() => {
    let tex = null;
    if (pattern === 'Stripes' || pattern === 'Checks') {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 256;
      const x = cv.getContext('2d');
      x.fillStyle = colour; x.fillRect(0, 0, 256, 256);
      x.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 256; i += 32) x.fillRect(i, 0, 12, 256);
      if (pattern === 'Checks') for (let j = 0; j < 256; j += 32) x.fillRect(0, j, 256, 12);
      tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(8, 8);
    }
    model.traverse(o => {
      if (o.isMesh) {
        o.material.map = tex;
        o.material.color.set(tex ? '#ffffff' : colour);
        o.material.needsUpdate = true;
      }
    });
    return () => { if (tex) tex.dispose(); };
  }, [model, colour, pattern]);
  return (
    <group scale={k}>
      <primitive object={model} position={[-c.x, -c.y, -c.z]} />
    </group>
  );
}

// Apron pocket: size and place as a share of the model (tune these if it looks off).
const APRON_POCKET = { y: 0.34, one: 0.53, two: 0.26, h: 0.187 };
function apronPocketShape(kind, pw, ph) {
  const sh = new THREE.Shape();
  const x0 = -pw / 2, x1 = pw / 2, y1 = ph / 2, y0 = -ph / 2;
  if (kind === 'Rounded') {
    const r = Math.min(pw * 0.22, ph * 0.4);
    sh.moveTo(x0, y1); sh.lineTo(x1, y1); sh.lineTo(x1, y0 + r);
    sh.quadraticCurveTo(x1, y0, x1 - r, y0); sh.lineTo(x0 + r, y0);
    sh.quadraticCurveTo(x0, y0, x0, y0 + r);
  } else if (kind === 'Pointed') {
    const m = ph * 0.2;
    sh.moveTo(x0, y1); sh.lineTo(x1, y1); sh.lineTo(x1, y0 + m); sh.lineTo(0, y0); sh.lineTo(x0, y0 + m);
  } else {
    sh.moveTo(x0, y1); sh.lineTo(x1, y1); sh.lineTo(x1, y0); sh.lineTo(x0, y0);
  }
  sh.closePath();
  return sh;
}
function ApronModel2({ colour, pattern, pocket = 'One', pocketShape = 'Square', pocketColour = '' }) {
  const { scene } = useGLTF('/models/apron/scene.gltf');
  const { model, k, c } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse(o => { if (o.isMesh) o.material = o.material.clone(); });
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    if (pocket !== 'None') {
      m.updateMatrixWorld(true);
      const ray = new THREE.Raycaster();
      const dir = new THREE.Vector3(0, 0, -1);
      const w = size.x, h = size.y;
      const two = pocket === 'Two';
      const pw = w * (two ? APRON_POCKET.two : APRON_POCKET.one);
      const ph = h * (two ? 0.15 : APRON_POCKET.h);
      const cy = box.min.y + h * APRON_POCKET.y;
      const xs = two ? [c.x - w * 0.187, c.x + w * 0.187] : [c.x];
      xs.forEach(cx => {
        const zs = [[0, 0], [-pw / 2, -ph / 2], [pw / 2, -ph / 2], [-pw / 2, ph / 2], [pw / 2, ph / 2]].map(([dx, dy]) => {
          ray.set(new THREE.Vector3(cx + dx, cy + dy, box.max.z + 1), dir);
          const hh = ray.intersectObject(m, true).find(r => !r.object.userData.part);
          return hh ? hh.point.z : null;
        }).filter(v => v !== null);
        ray.set(new THREE.Vector3(cx, cy, box.max.z + 1), dir);
        const hit = ray.intersectObject(m, true).find(r => !r.object.userData.part);
        const z = (zs.length ? Math.max(...zs) : box.max.z) + h * 0.012;
        const pk = new THREE.Mesh(
          new THREE.ExtrudeGeometry(apronPocketShape(pocketShape, pw, ph), { depth: h * 0.006, bevelEnabled: false }),
          new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
        );
        pk.position.set(cx, cy, z);
        pk.castShadow = false;
        pk.receiveShadow = false;
        pk.userData.part = 'pocket';
        m.add(pk);
      });
    }
    return { model: m, k: 2.6 / Math.max(size.x, size.y, size.z), c };
  }, [scene, pocket, pocketShape]);
  useEffect(() => {
    let tex = null;
    if (pattern === 'Stripes' || pattern === 'Checks') {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 256;
      const x = cv.getContext('2d');
      x.fillStyle = colour; x.fillRect(0, 0, 256, 256);
      x.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 256; i += 32) x.fillRect(i, 0, 12, 256);
      if (pattern === 'Checks') for (let j = 0; j < 256; j += 32) x.fillRect(0, j, 256, 12);
      tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(6, 6);
    }
    model.traverse(o => {
      if (!o.isMesh) return;
      if (o.userData.part === 'pocket' && /^#[0-9a-f]{6}$/i.test(pocketColour)) {
        o.material.map = null;
        o.material.color.set(pocketColour);
      } else {
        o.material.map = tex;
        o.material.color.set(tex ? '#ffffff' : colour);
      }
      o.material.needsUpdate = true;
    });
    return () => { if (tex) tex.dispose(); };
  }, [model, colour, pattern, pocketColour]);
  return (
    <group scale={k}>
      <primitive object={model} position={[-c.x, -c.y, -c.z]} />
    </group>
  );
}
function ApronModel({ colour, pattern }) {
  const { scene } = useGLTF('/models/apron/scene.gltf');
  const { model, k, c } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse(o => { if (o.isMesh) o.material = o.material.clone(); });
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    return { model: m, k: 2.6 / Math.max(size.x, size.y, size.z), c };
  }, [scene]);
  useEffect(() => {
    let tex = null;
    if (pattern === 'Stripes' || pattern === 'Checks') {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 256;
      const x = cv.getContext('2d');
      x.fillStyle = colour; x.fillRect(0, 0, 256, 256);
      x.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 256; i += 32) x.fillRect(i, 0, 12, 256);
      if (pattern === 'Checks') for (let j = 0; j < 256; j += 32) x.fillRect(0, j, 256, 12);
      tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(6, 6);
    }
    model.traverse(o => {
      if (o.isMesh) {
        o.material.map = tex;
        o.material.color.set(tex ? '#ffffff' : colour);
        o.material.needsUpdate = true;
      }
    });
    return () => { if (tex) tex.dispose(); };
  }, [model, colour, pattern]);
  return (
    <group scale={k}>
      <primitive object={model} position={[-c.x, -c.y, -c.z]} />
    </group>
  );
}

function SkirtModel({ colour, pattern }) {
  const { scene } = useGLTF('/models/skirt/skirt.glb');
  const { model, k, c } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse(o => { if (o.isMesh) o.material = o.material.clone(); });
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    return { model: m, k: 2.6 / Math.max(size.x, size.y, size.z), c };
  }, [scene]);
  useEffect(() => {
    let tex = null;
    if (pattern === 'Stripes' || pattern === 'Checks') {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 256;
      const x = cv.getContext('2d');
      x.fillStyle = colour; x.fillRect(0, 0, 256, 256);
      x.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 256; i += 32) x.fillRect(i, 0, 12, 256);
      if (pattern === 'Checks') for (let j = 0; j < 256; j += 32) x.fillRect(0, j, 256, 12);
      tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(1, 1);
    }
    model.traverse(o => {
      if (o.isMesh) {
        o.material.map = tex;
        o.material.color.set(tex ? '#ffffff' : colour);
        o.material.needsUpdate = true;
      }
    });
    return () => { if (tex) tex.dispose(); };
  }, [model, colour, pattern]);
  return (
    <group scale={k}>
      <primitive object={model} position={[-c.x, -c.y, -c.z]} />
    </group>
  );
}

function PinaforeModel({ colour, pattern }) {
  const { scene } = useGLTF('/models/pinafore/pinafore_v3.glb');
  scene.traverse(o => {
    if (o.isMesh && o.material && !o.material.normalMap) {
      o.material.normalMap = wrinkleMap();
      o.material.normalScale = new THREE.Vector2(0.35, 0.35);
      o.material.needsUpdate = true;
    }
  });
  const { model, k, c } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse(o => { if (o.isMesh) o.material = o.material.clone(); });
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    return { model: m, k: 2.6 / Math.max(size.x, size.y, size.z), c };
  }, [scene]);
  useEffect(() => {
    let tex = null;
    if (pattern === 'Stripes' || pattern === 'Checks') {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 256;
      const x = cv.getContext('2d');
      x.fillStyle = colour; x.fillRect(0, 0, 256, 256);
      x.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 256; i += 32) x.fillRect(i, 0, 12, 256);
      if (pattern === 'Checks') for (let j = 0; j < 256; j += 32) x.fillRect(0, j, 256, 12);
      tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3, 3);
    }
    model.traverse(o => {
      if (o.isMesh) {
        o.material.map = tex;
        o.material.color.set(tex ? '#ffffff' : colour);
        o.material.needsUpdate = true;
      }
    });
    return () => { if (tex) tex.dispose(); };
  }, [model, colour, pattern]);
  return (
    <group scale={k}>
      <primitive object={model} position={[-c.x, -c.y, -c.z]} />
    </group>
  );
}

function BlazerModel({ colour, pattern }) {
  const { scene } = useGLTF('/models/blazer/blazer.glb');
  const { model, k, c } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse(o => { if (o.isMesh) o.material = o.material.clone(); });
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    return { model: m, k: 2.6 / Math.max(size.x, size.y, size.z), c };
  }, [scene]);
  useEffect(() => {
    let tex = null;
    if (pattern === 'Stripes' || pattern === 'Checks') {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 256;
      const x = cv.getContext('2d');
      x.fillStyle = colour; x.fillRect(0, 0, 256, 256);
      x.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 256; i += 32) x.fillRect(i, 0, 12, 256);
      if (pattern === 'Checks') for (let j = 0; j < 256; j += 32) x.fillRect(0, j, 256, 12);
      tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(6, 6);
    }
    model.traverse(o => {
      if (o.isMesh && o.material.name !== 'buttons') {
        o.material.map = tex;
        o.material.color.set(tex ? '#ffffff' : colour);
        o.material.needsUpdate = true;
      }
    });
    return () => { if (tex) tex.dispose(); };
  }, [model, colour, pattern]);
  return (
    <group scale={k}>
      <primitive object={model} position={[-c.x, -c.y, -c.z]} />
    </group>
  );
}

function ChefCoatModelOld({ colour, pattern }) {
  const { scene } = useGLTF('/models/chefcoat/chefcoat2.glb');
  const { model, k, c } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse(o => { if (o.isMesh) o.material = o.material.clone(); });
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    return { model: m, k: 2.6 / Math.max(size.x, size.y, size.z), c };
  }, [scene]);
  useEffect(() => {
    let tex = null;
    if (pattern === 'Stripes' || pattern === 'Checks') {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 256;
      const x = cv.getContext('2d');
      x.fillStyle = colour; x.fillRect(0, 0, 256, 256);
      x.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 256; i += 32) x.fillRect(i, 0, 12, 256);
      if (pattern === 'Checks') for (let j = 0; j < 256; j += 32) x.fillRect(0, j, 256, 12);
      tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(6, 6);
    }
    model.traverse(o => {
      if (o.isMesh) {
        o.material.map = tex;
        o.material.color.set(tex ? '#ffffff' : colour);
        o.material.needsUpdate = true;
      }
    });
    return () => { if (tex) tex.dispose(); };
  }, [model, colour, pattern]);
  return (
    <group scale={k}>
      <primitive object={model} position={[-c.x, -c.y, -c.z]} />
    </group>
  );
}

function SimpleGlbModel({ url, colour, pattern, repeat = 8, buttonName = '', zones = null, zc2 = '#ffffff', zc3 = '#c62828', pw = 1110, ph = 1222 }) {
  const { scene } = useGLTF(url);
  const { model, k, c } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse(o => { if (o.isMesh) o.material = o.material.clone(); });
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    return { model: m, k: 2.6 / Math.max(size.x, size.y, size.z), c };
  }, [scene]);
  useEffect(() => {
    let tex = null;
    if (pattern === 'Stripes' || pattern === 'Checks') {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 256;
      const x = cv.getContext('2d');
      x.fillStyle = colour; x.fillRect(0, 0, 256, 256);
      x.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 256; i += 32) x.fillRect(i, 0, 12, 256);
      if (pattern === 'Checks') for (let j = 0; j < 256; j += 32) x.fillRect(0, j, 256, 12);
      tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeat, repeat);
    }
    model.traverse(o => {
      if (!o.isMesh) return;
      if (buttonName && o.material.name === buttonName) {
        o.material.map = null;
        o.material.color.set('#f4f1e8');
        o.material.needsUpdate = true;
        return;
      }
      o.material.map = tex;
      o.material.color.set(tex ? '#ffffff' : colour);
      o.material.needsUpdate = true;
    });
    return () => { if (tex) tex.dispose(); };
  }, [model, colour, pattern, repeat, buttonName]);
  useEffect(() => {
    let body = null;
    model.traverse(o => {
      if (o.isMesh && (!body || o.geometry.attributes.position.count > body.geometry.attributes.position.count)) body = o;
    });
    if (!body) return;
    const mat = body.material;
    const list = zones || [];
    if (!list.length) { mat.onBeforeCompile = () => {}; mat.customProgramCacheKey = () => 'zones-off'; mat.needsUpdate = true; return; }
    const cv = document.createElement('canvas');
    cv.width = Math.round(pw / 2); cv.height = Math.round(ph / 2);
    const cx = cv.getContext('2d');
    list.forEach(z => {
      cx.fillStyle = z.c === 3 ? '#00ff00' : '#ff0000';
      cx.beginPath();
      z.p.forEach(([a, b], i) => (i ? cx.lineTo(a / 2, b / 2) : cx.moveTo(a / 2, b / 2)));
      cx.closePath(); cx.fill();
    });
    const mask = new THREE.CanvasTexture(cv);
    body.geometry.computeBoundingBox();
    const bb = body.geometry.boundingBox;
    const sz = bb.getSize(new THREE.Vector3());
    mat.onBeforeCompile = sh => {
      sh.uniforms.uZMask = { value: mask };
      sh.uniforms.uZMin = { value: bb.min.clone() };
      sh.uniforms.uZSize = { value: sz };
      sh.uniforms.uZ2 = { value: new THREE.Color(zc2) };
      sh.uniforms.uZ3 = { value: new THREE.Color(zc3) };
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vZP;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvZP = position;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vZP;\nuniform sampler2D uZMask;\nuniform vec3 uZMin;\nuniform vec3 uZSize;\nuniform vec3 uZ2;\nuniform vec3 uZ3;')
        .replace('#include <color_fragment>', '#include <color_fragment>\nvec2 zuv = vec2((vZP.x - uZMin.x) / uZSize.x, 1.0 - (vZP.y - uZMin.y) / uZSize.y);\nvec4 zt = texture2D(uZMask, zuv);\ndiffuseColor.rgb = mix(diffuseColor.rgb, uZ2, zt.r * zt.a);\ndiffuseColor.rgb = mix(diffuseColor.rgb, uZ3, zt.g * zt.a);');
    };
    mat.customProgramCacheKey = () => 'zones-' + zc2 + zc3 + list.length + pw;
    mat.needsUpdate = true;
    return () => { mask.dispose(); };
  }, [model, zones, zc2, zc3, pw, ph]);
  useEffect(() => {
    model.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = false;
      o.receiveShadow = false;
      o.userData.shadowSet = true;
      const m = o.material;
      if (m.vertexColors) m.vertexColors = false;
      m.aoMap = null; m.lightMap = null; m.emissiveMap = null;
      m.needsUpdate = true;
    });
  }, [model]);
  return (
    <group scale={k}>
      <primitive object={model} position={[-c.x, -c.y, -c.z]} />
    </group>
  );
}

let ZIP_STYLE = 'None';
let ZIP_COL = '#222222';
function makeZip(root, style, col, yFrom, yTo) {
  if (style === 'None') return [];
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const cen = box.getCenter(new THREE.Vector3());
  const h = size.y, w = size.x;
  const y0 = box.min.y + h * yFrom, y1 = box.min.y + h * yTo;
  const ray = new THREE.Raycaster();
  const dir = new THREE.Vector3(0, 0, -1);
  const hit = (x, y) => {
    ray.set(new THREE.Vector3(x, y, box.max.z + 1), dir);
    const hs = ray.intersectObject(root, true);
    return hs.length ? hs[0].point.z : null;
  };
  const mat = (c, metal) => new THREE.MeshStandardMaterial({ color: c, metalness: metal ? 0.9 : 0, roughness: metal ? 0.3 : 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const tape = mat(col, false);
  const teeth = mat(style === 'Metal' ? '#c9ced6' : col, style === 'Metal');
  const zw = w * 0.022, n = 24, seg = (y1 - y0) / n;
  const out = [];
  let top = null;
  for (let i = 0; i < n; i++) {
    const y = y0 + seg * (i + 0.5);
    const z = hit(cen.x, y), zs = hit(cen.x + w * 0.1, y);
    if (z === null || zs === null || z < zs - h * 0.02) { if (top) break; continue; }
    const a = new THREE.Mesh(new THREE.BoxGeometry(zw, seg * 1.03, 0.004), tape);
    a.position.set(cen.x, y, z + 0.002);
    const b = new THREE.Mesh(new THREE.BoxGeometry(zw * 0.35, seg * 1.03, 0.006), teeth);
    b.position.set(cen.x, y, z + 0.004);
    out.push(a, b);
    top = { y, z };
  }
  if (top) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(zw * 1.5, h * 0.035, 0.008), mat(style === 'Metal' ? '#c9ced6' : col, style === 'Metal'));
    p.position.set(cen.x, top.y, top.z + 0.008);
    out.push(p);
  }
  return out;
}

function HiVisModel({ colour }) {
  const { scene } = useGLTF('/models/hivis/hivis.glb');
  const zipStyle = ZIP_STYLE, zipCol = ZIP_COL, zr = [0.08, 0.9];
  const { model, k, c } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.userData.orig = o.material.map; } });
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    makeZip(m, zipStyle, zipCol, zr[0], zr[1]).forEach(z => m.add(z));
    return { model: m, k: 2.6 / Math.max(size.x, size.y, size.z), c };
  }, [scene, zipStyle, zipCol]);
  useEffect(() => {
    let tex = null;
    const col = new THREE.Color(colour);
        const hx = parseInt(colour.replace('#', ''), 16); const R = (hx >> 16) & 255, G = (hx >> 8) & 255, B = hx & 255;
    model.traverse(o => {
      if (!o.isMesh) return;
      const orig = o.material.userData.orig;
      const img = orig && orig.image;
      if (!img || !img.width) return;
      try {
        const cv = document.createElement('canvas');
        cv.width = img.width; cv.height = img.height;
        const x = cv.getContext('2d', { willReadFrequently: true });
        x.drawImage(img, 0, 0);
        const d = x.getImageData(0, 0, cv.width, cv.height);
        const p = d.data;
        for (let i = 0; i < p.length; i += 4) {
          const mx = Math.max(p[i], p[i + 1], p[i + 2]);
          const mn = Math.min(p[i], p[i + 1], p[i + 2]);
          const s = mx === 0 ? 0 : (mx - mn) / mx;
          if (s > 0.45) {
            const v = mx / 255; // fabric only; silver stripes stay as they are
            p[i] = R * v; p[i + 1] = G * v; p[i + 2] = B * v;
          }
        }
        x.putImageData(d, 0, 0);
        tex = new THREE.CanvasTexture(cv);
        tex.flipY = false;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        o.material.map = tex;
        o.material.color.set('#ffffff');
        o.material.needsUpdate = true;
      } catch (e) { console.warn('hivis recolour failed', e); }
    });
    return () => { if (tex) tex.dispose(); };
  }, [model, colour]);
  return (
    <group scale={k}>
      <primitive object={model} position={[-c.x, -c.y, -c.z]} />
    </group>
  );
}

function CoverallModel2({ colour }) {
  const { scene } = useGLTF('/models/coverall/coverall.glb');
  const zipStyle = ZIP_STYLE, zipCol = ZIP_COL, zr = [0.42, 0.88];
  const { model, k, c } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse(o => {
      if (!o.isMesh) return;
      o.material = o.material.clone();
      o.material.side = THREE.DoubleSide;
      o.material.metalness = 0;
      o.material.roughness = 0.85;
    });
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    makeZip(m, zipStyle, zipCol, zr[0], zr[1]).forEach(z => m.add(z));
    return { model: m, k: 2.6 / Math.max(size.x, size.y, size.z), c };
  }, [scene, zipStyle, zipCol]);
  useEffect(() => {
    model.traverse(o => {
      if (!o.isMesh || o.userData.part) return;
      o.castShadow = false; o.receiveShadow = false; o.userData.shadowSet = true;
      o.material.color.set(colour);
      o.material.needsUpdate = true;
    });
  }, [model, colour]);
  return (
    <group scale={k}>
      <primitive object={model} position={[-c.x, -c.y, -c.z]} />
    </group>
  );
}

function CoverallModel({ colour }) {
  const { scene } = useGLTF('/models/coverall/coverall.glb');
  const zipStyle = ZIP_STYLE, zipCol = ZIP_COL, zr = [0.42, 0.88];
  const { model, k, c } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse(o => {
      if (!o.isMesh) return;
      o.material = o.material.clone();
      o.material.userData.orig = o.material.map;
      o.material.side = THREE.DoubleSide;
      o.material.metalness = 0;
      o.material.roughness = 0.85;
      if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
    });
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    makeZip(m, zipStyle, zipCol, zr[0], zr[1]).forEach(z => m.add(z));
    return { model: m, k: 2.6 / Math.max(size.x, size.y, size.z), c };
  }, [scene, zipStyle, zipCol]);
  useEffect(() => {
    let tex = null;
    const hx = parseInt(colour.replace('#', ''), 16);
    const R = (hx >> 16) & 255, G = (hx >> 8) & 255, B = hx & 255;
    model.traverse(o => {
      if (!o.isMesh) return;
      const orig = o.material.userData.orig;
      const img = orig && orig.image;
      if (!img || !img.width) return;
      try {
        const cv = document.createElement('canvas');
        cv.width = img.width; cv.height = img.height;
        const x = cv.getContext('2d', { willReadFrequently: true });
        x.drawImage(img, 0, 0);
        const d = x.getImageData(0, 0, cv.width, cv.height);
        const p = d.data;
        for (let i = 0; i < p.length; i += 4) {
          const mx = Math.max(p[i], p[i + 1], p[i + 2]);
          const mn = Math.min(p[i], p[i + 1], p[i + 2]);
          const s = mx === 0 ? 0 : (mx - mn) / mx;
          if (s > 0.45) {
          const v = Math.max(0.6, Math.min(1.5, mx / 100));
            p[i] = Math.min(255, R * v); p[i + 1] = Math.min(255, G * v); p[i + 2] = Math.min(255, B * v);
          } else if (mx <= 120) {
            p[i] = R * 0.6; p[i + 1] = G * 0.6; p[i + 2] = B * 0.6;
          } else {
            p[i] = 255; p[i + 1] = 255; p[i + 2] = 255;
          }
        }
        x.putImageData(d, 0, 0);
        tex = new THREE.CanvasTexture(cv);
        tex.flipY = false;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        o.material.map = tex;
        o.material.color.set('#ffffff');
        o.material.emissiveMap = tex;
        o.material.emissive.set('#ffffff');
        o.material.emissiveIntensity = 0.4;
        o.material.needsUpdate = true;
      } catch (e) { console.warn('coverall recolour failed', e); }
    });
    return () => { if (tex) tex.dispose(); };
  }, [model, colour]);
  return (
    <group scale={k}>
      <primitive object={model} position={[-c.x, -c.y, -c.z]} />
    </group>
  );
}


// Soft fabric wrinkles (normal map made in code, tiles without seams).
let WRINKLE = null;
function wrinkleMap() {
  if (WRINKLE) return WRINKLE;
  const n = 256, T = Math.PI * 2;
  const h = new Float32Array(n * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x / n, v = y / n;
      h[y * n + x] =
        Math.sin(T * (3 * u + 0.4 * Math.sin(T * 2 * v))) * 0.5 +
        Math.sin(T * (4 * v + 0.3 * Math.sin(T * 3 * u))) * 0.3 +
        Math.sin(T * (5 * (u + v))) * 0.2;
    }
  }
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(n, n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const dx = h[y * n + ((x + 1) % n)] - h[y * n + ((x - 1 + n) % n)];
      const dy = h[((y + 1) % n) * n + x] - h[((y - 1 + n) % n) * n + x];
      let nx = -dx * 1.2, ny = -dy * 1.2, nz = 1;
      const l = Math.hypot(nx, ny, nz);
      nx /= l; ny /= l; nz /= l;
      const i = (y * n + x) * 4;
      img.data[i] = (nx * 0.5 + 0.5) * 255;
      img.data[i + 1] = (ny * 0.5 + 0.5) * 255;
      img.data[i + 2] = (nz * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  WRINKLE = t;
  return t;
}

// ---- School shirt panels (collar / sleeves / cuffs) -------------------------
// The school shirt models are one mesh, normalised to about -0.5..0.5 in
// height. These limits (in the model's own space) mark where each part is.
const SHIRT_PANEL_GLSL = `
  float ksSide = abs(vObjPos.x);
  float ksSleeve = mix(step(0.265, ksSide) * step(0.03, vObjPos.y), step(0.27, ksSide), step(1.5, uCuffOn));
  float ksCuff = mix(ksSleeve * step(vObjPos.y, 0.128 - 0.25 * (ksSide - 0.27)) * uCuffOn, ksSleeve * step(vObjPos.y, -0.33), step(1.5, uCuffOn));
  float ksCollar = step(0.43, vObjPos.y) * step(ksSide, 0.15)
    + step(0.37, vObjPos.y) * step(ksSide, 0.11) * step(0.035, vObjPos.z);
  if (uPanelOn.x > 0.5 && ((ksCollar > 0.5 && uCuffOn < 1.5) || (step(0.38, vObjPos.y) * step(ksSide, 0.17) > 0.5 && uCuffOn > 1.5))) diffuseColor.rgb = uCollar;
  else if (uPanelOn.z > 0.5 && ksCuff > 0.5) diffuseColor.rgb = uCuff;
  else if (uPanelOn.y > 0.5 && ksSleeve > 0.5) diffuseColor.rgb = uSleeve;
  float ksLine = mix(0.128 - 0.25 * (ksSide - 0.27), -0.33, step(1.5, uCuffOn));
  float ksPipe = ksSleeve * step(ksLine, vObjPos.y) * step(vObjPos.y, ksLine + 0.014) + (1.0 - step(1.5, uCuffOn)) * ksCollar * step(0.37, vObjPos.y) * step(vObjPos.y, 0.386) * step(0.035, vObjPos.z) + step(1.5, uCuffOn) * step(0.38, vObjPos.y) * step(ksSide, 0.17) * step(vObjPos.y, 0.4);
  float ksHem = step(abs(vObjPos.x), 0.26) * step(vObjPos.y, -0.40) * step(-0.46, vObjPos.y);
  if (uPipeOn > 0.5 && (ksPipe > 0.5 || ksHem > 0.5)) diffuseColor.rgb = uPipe;
`;
const TRI_TILE = 0.12; // fabric swatch size on the garment: smaller = finer checks

function panelUniforms(mat) {
  if (!mat.userData.ks) {
    mat.userData.ks = {
      uPanelOn: { value: new THREE.Vector3() },
      uCollar: { value: new THREE.Color() },
      uSleeve: { value: new THREE.Color() },
      uCuff: { value: new THREE.Color() },
      uCuffOn: { value: 1 },
      uPipe: { value: new THREE.Color() },
      uPipeOn: { value: 0 },
    };
  }
  return mat.userData.ks;
}

// tri: map the fabric swatch in world space (no stretching on any model).
// panel: recolour collar / sleeves / cuffs of the school shirt.
function installShader(mat, { tri, panel, cut = null, triScale = 1 / TRI_TILE }) {
  const ks = panel ? panelUniforms(mat) : null;
  mat.onBeforeCompile = shader => {
    if (tri) {
      shader.uniforms.uTriScale = { value: triScale };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vTriPos;\nvarying vec3 vTriNrm;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTriPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvTriNrm = normalize(mat3(modelMatrix) * normal);');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vTriPos;\nvarying vec3 vTriNrm;\nuniform float uTriScale;')
        .replace('#include <map_fragment>', `
#ifdef USE_MAP
  vec3 an = abs(normalize(vTriNrm));
  vec2 tuv = (an.z >= an.x) ? vTriPos.xy : vTriPos.zy;
  vec4 sampledDiffuseColor = texture2D(map, tuv * uTriScale);
  diffuseColor *= sampledDiffuseColor;
#endif
`);
    }
    if (cut !== null) {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vCutY;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCutY = position.y;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vCutY;')
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vCutY < ' + cut.toFixed(4) + ') discard;');
    }
    if (panel) {
      Object.assign(shader.uniforms, ks);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vObjPos;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObjPos = position;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vObjPos;\nuniform vec3 uPanelOn;\nuniform vec3 uCollar;\nuniform vec3 uSleeve;\nuniform vec3 uCuff;\nuniform float uCuffOn;\nuniform vec3 uPipe;\nuniform float uPipeOn;')
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + SHIRT_PANEL_GLSL);
    }
  };
  mat.customProgramCacheKey = () => `ks-${tri ? triScale.toFixed(2) : 0}-${panel ? 1 : 0}-${cut === null ? 'x' : cut.toFixed(3)}`;
}

// Long sleeves for the half-sleeve school shirt: a tapered sleeve from the
// short-sleeve opening down to the wrist, finished with a cuff.
// Values are in the shirt model's own space (see SHIRT_PANEL_GLSL).
// Measured from both school shirt models (model space, about -0.5..0.5 high): the
// shoulder seam meets the sleeve near x 0.26, y 0.40; the armhole runs down to y 0.03
// and spans z -0.13..0.05. With long sleeves the model's own short sleeve is hidden
// (uHideSleeve) and this sleeve starts at the shoulder seam, so there is no step or
// bulge where the short sleeve used to end.
const SLEEVE_PATH = [[0.245, 0.325, -0.046], [0.286, 0.29, -0.046], [0.314, 0.17, -0.046], [0.336, 0.01, -0.044], [0.354, -0.16, -0.040], [0.364, -0.32, -0.036]];
// Radius along the path (0 = shoulder, 1 = wrist): rounded shoulder cap, upper arm, taper to the wrist.
const SLEEVE_RADIUS = [[0, 0.05], [0.08, 0.062], [0.2, 0.069], [0.45, 0.065], [0.75, 0.058], [1, 0.054]];
// Front-to-back depth relative to the radius: deep enough at the top to close the armhole.
const SLEEVE_DEPTH = [[0, 1.3], [0.25, 1.15], [0.6, 0.98], [1, 0.92]];
const lerpTable = (tbl, t) => {
  for (let i = 1; i < tbl.length; i++) {
    if (t <= tbl[i][0]) { const [t0, a] = tbl[i - 1], [t1, b] = tbl[i]; return a + (b - a) * ((t - t0) / (t1 - t0)); }
  }
  return tbl[tbl.length - 1][1];
};

function sleeveGeometry(side) {
  const curve = new THREE.CatmullRomCurve3(SLEEVE_PATH.map(([x, y, z]) => new THREE.Vector3(x * side, y, z)));
  const T = 48, R = 32;
  const geo = new THREE.TubeGeometry(curve, T, 1, R, false);
  // TubeGeometry has one radius; rescale each ring around the path for the taper.
  // The cross-section is a little flatter front to back, like a real sleeve.
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i <= T; i++) {
    const t = i / T;
    const c = curve.getPointAt(t);
    const r = lerpTable(SLEEVE_RADIUS, t);
    const dz = lerpTable(SLEEVE_DEPTH, t);
    for (let j = 0; j <= R; j++) {
      const k = i * (R + 1) + j;
      v.fromBufferAttribute(pos, k).sub(c);
      v.x *= r; v.y *= r; v.z *= r * dz;
      pos.setXYZ(k, c.x + v.x, c.y + v.y, c.z + v.z);
    }
  }
  geo.computeVertexNormals();
  return { geo, curve };
}

function addFullSleeves(mesh) {
  const made = [];
  [1, -1].forEach(side => {
    const { geo, curve } = sleeveGeometry(side);
    const sleeve = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide }));
    sleeve.userData.part = 'sleeve';
    // Buttoned cuff band at the wrist, following the sleeve's direction there.
    const end = curve.getPointAt(1);
    const dir = curve.getTangentAt(1);
    const cuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0565, 0.055, 0.07, 32, 1, false),
      new THREE.MeshStandardMaterial({ roughness: 0.9 })
    );
    cuff.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
    cuff.scale.set(1, 1, 0.94);
    cuff.position.copy(end).addScaledVector(dir, -0.03);
    cuff.userData.part = 'cuff';
    mesh.add(sleeve, cuff);
    made.push(sleeve, cuff);
  });
  return made;
}

// Chest pocket options for the school shirt. Garment3D sets POCKET_NOW before drawing.
let POCKET_NOW = 'Pointed';
function pocketShape(kind) {
  const pw = 0.1, ph = 0.115;
  const sh = new THREE.Shape();
  if (kind === 'square') {
    sh.moveTo(-pw / 2, ph / 2);
    sh.lineTo(pw / 2, ph / 2);
    sh.lineTo(pw / 2, -ph / 2);
    sh.lineTo(-pw / 2, -ph / 2);
  } else if (kind === 'rounded') {
    const r = 0.025;
    sh.moveTo(-pw / 2, ph / 2);
    sh.lineTo(pw / 2, ph / 2);
    sh.lineTo(pw / 2, -ph / 2 + r);
    sh.quadraticCurveTo(pw / 2, -ph / 2, pw / 2 - r, -ph / 2);
    sh.lineTo(-pw / 2 + r, -ph / 2);
    sh.quadraticCurveTo(-pw / 2, -ph / 2, -pw / 2, -ph / 2 + r);
  } else {
    sh.moveTo(-pw / 2, ph / 2);
    sh.lineTo(pw / 2, ph / 2);
    sh.lineTo(pw / 2, -ph / 2 + 0.03);
    sh.lineTo(0, -ph / 2);
    sh.lineTo(-pw / 2, -ph / 2 + 0.03);
  }
  sh.closePath();
  return sh;
}
function makePockets(option) {
  if (!option || option === 'None') return [];
  const two = option.startsWith('Two');
  const kind = option.replace('Two ', '').toLowerCase();
  const xs = two ? [0.15, -0.15] : [0.15];
  return xs.map(x => {
    const pk = new THREE.Mesh(
      new THREE.ExtrudeGeometry(pocketShape(kind), { depth: 0.004, bevelEnabled: false }),
      new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
    );
    pk.position.set(x, 0.17, 0.136);
    pk.rotation.x = -0.12;
    pk.userData.part = 'pocket';
    const pp = new THREE.Mesh(
      new THREE.ExtrudeGeometry(pocketShape(kind), { depth: 0.004, bevelEnabled: false }),
      new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
    );
    pp.scale.set(1.14, 1.12, 1);
    pp.position.z = -0.001;
    pp.userData.part = 'pocketpipe';
    pp.visible = false;
    pk.add(pp);
    return pk;
  });
}

let BUTTON_NOW = '#f4f1e8';
let BUTTON_STYLE = 'Round-Medium';
function makeButtons(col, root, style = 'Round-Medium', underTie = false) {
    const ys = [0.2, 0.1, 0, -0.1, -0.2].filter(y => !underTie);
  const [shape, sz] = style.split('-');
  const r = sz === 'Small' ? 0.008 : sz === 'Large' ? 0.015 : 0.011;
  root.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  const dir = new THREE.Vector3(0, 0, -1);
  return ys.map(y => {
    let z = 0.14;
    ray.set(root.localToWorld(new THREE.Vector3(0, y, 1)), dir);
    const hit = ray.intersectObject(root, true).find(h => !h.object.userData.part);
    if (hit) z = root.worldToLocal(hit.point.clone()).z + 0.006;
    const b = new THREE.Mesh(
            shape === 'Square' ? new THREE.BoxGeometry(r * 1.8, 0.006, r * 1.8) : new THREE.CylinderGeometry(r, r, 0.006, 20),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
    );
    b.rotation.x = Math.PI / 2;
    b.position.set(0, y, z);
    b.userData.part = 'button';
    return b;
  });
}
// panels: { collar, sleeves, cuffs } colours ('' = same as the shirt). Shirts only.
// sleeve: 'Half' | 'Full'. Shirts only.
function SetPart({ url, colour, pattern = 'Plain', patternSize = 'Medium', patternColour = '#ffffff', repeat = 3, height, y, wide = 1, pocket = false, texUrl = '', panels = null, sleeve = 'Half', shorts = false, underTie = false }) {
  const { scene } = useGLTF(sleeve === 'Full' && !!panels ? '/models/school-shirt/shirt-tucked-full.glb' : url);
  const full = !!panels && sleeve === 'Full';
  const pocketKind = pocket ? POCKET_NOW : '';
  const buttonNow = pocket ? BUTTON_NOW : '';
  const buttonStyle = pocket ? BUTTON_STYLE : '';
  const { model, k } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse(o => { if (o.isMesh) o.material = o.material.clone(); });
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    m.position.set(-c.x, -c.y, -c.z);
    
    if (pocket) makePockets(pocketKind).forEach(p => m.add(p));
    if (pocket) makeButtons(buttonNow, m, buttonStyle, underTie).forEach(b => m.add(b));
   
    if (full) {
      let body = null;
      m.traverse(o => { if (o.isMesh && !body) body = o; });
      
    }
    return { model: m, k: height / size.y };
    }, [scene, height, pocket, pocketKind, buttonNow, buttonStyle, full, underTie]);
  const cutY = useMemo(() => { if (!shorts) return null; let lo = Infinity, hi = -Infinity; model.traverse(o => { if (o.isMesh) { o.geometry.computeBoundingBox(); lo = Math.min(lo, o.geometry.boundingBox.min.y); hi = Math.max(hi, o.geometry.boundingBox.max.y); } }); return lo + (hi - lo) * 0.54; }, [model, shorts]);

  const pc = panels || {};
  const hasPanels = !!panels;
  useEffect(() => {
    let tex = null;
    let dead = false;
    const apply = t => {
      model.traverse(o => {
        if (!o.isMesh) return;
        const mat = o.material;
        const part = o.userData.part;
        if (part === 'button') return;
        if (part === 'pocketpipe') {
          o.visible = !!pc.piping;
          if (pc.piping) { mat.map = null; mat.color.set(pc.piping); installShader(mat, { tri: false, panel: false }); }
          mat.needsUpdate = true;
          return;
        }
        // Extra sleeve pieces take the sleeve (or cuff) panel colour when one is set.
        const own = part === 'cuff' ? (pc.cuffs || pc.sleeves) : part === 'sleeve' ? pc.sleeves : part === 'pocket' ? pc.pocket : '';
        if (own) {
          mat.map = null;
          mat.color.set(own);
          installShader(mat, { tri: false, panel: false });
        } else {
          mat.map = t;
          mat.color.set(t ? '#ffffff' : colour);
          const isBody = !part && hasPanels;
          if (cutY !== null) mat.side = THREE.DoubleSide;
          installShader(mat, { tri: !!t, panel: isBody, cut: cutY, triScale: texUrl ? 1 / TRI_TILE : 3.6 * (patternSize === 'Small' ? 1.6 : patternSize === 'Large' ? 0.6 : 1) });
          if (isBody) {
            const ks = panelUniforms(mat);
            ks.uPanelOn.value.set(pc.collar ? 1 : 0, pc.sleeves ? 1 : 0, pc.cuffs ? 1 : 0);
            ks.uCollar.value.set(pc.collar || '#ffffff');
            ks.uSleeve.value.set(pc.sleeves || '#ffffff');
            ks.uCuff.value.set(pc.cuffs || '#ffffff');
            // With long sleeves the cuff sits at the wrist, not at the short-sleeve hem.
            ks.uCuffOn.value = full ? 2 : 1;
            ks.uPipeOn.value = pc.piping ? 1 : 0;
            ks.uPipe.value.set(pc.piping || '#ffffff');
          }
        }
        mat.needsUpdate = true;
      });
    };
    if (texUrl) {
      new THREE.TextureLoader().load(texUrl, t => {
        if (dead) { t.dispose(); return; }
        t.colorSpace = THREE.SRGBColorSpace;
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(repeat, repeat);
        t.anisotropy = 8;
        t.flipY = false;
        tex = t;
        apply(t);
      });
    } else {
      if (pattern === 'Stripes' || pattern === 'Checks') {
        const cv = document.createElement('canvas');
        cv.width = 256; cv.height = 256;
        const x = cv.getContext('2d');
        x.fillStyle = colour; x.fillRect(0, 0, 256, 256);
        const sk = patternSize === 'Small' ? 1.6 : patternSize === 'Large' ? 0.6 : 1;
        x.fillStyle = patternColour;
        x.globalAlpha = 0.85;
        for (let i = 0; i < 256; i += 32) x.fillRect(i, 0, 12, 256);
        if (pattern === 'Checks') for (let j = 0; j < 256; j += 32) x.fillRect(0, j, 256, 12);
        tex = new THREE.CanvasTexture(cv);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeat * sk, repeat * sk);
      }
      apply(tex);
    }
    return () => { dead = true; if (tex) tex.dispose(); };
  }, [model, colour, pattern, patternSize, patternColour, repeat, texUrl, hasPanels, pc.collar, pc.sleeves, pc.cuffs, pc.pocket, pc.piping, full, cutY]);
  return (
    <group position={[0, y, 0]} scale={[k * wide, k, k * wide]}>
      <primitive object={model} />
    </group>
  );
}
function GirlShirtGlb({ url, colour, height = 0.65, y = 0.225, wide = 1 }) {
  const { scene } = useGLTF(url);
  const { model, k } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.side = THREE.DoubleSide; } });
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    m.position.set(-c.x, -c.y, -c.z);
    return { model: m, k: height / size.y };
  }, [scene, height]);
  useEffect(() => {
    model.traverse(o => { if (o.isMesh) { o.material.color.set(colour); o.material.needsUpdate = true; } });
  }, [model, colour]);
  return (
    <group position={[0, y, 0]} scale={[k * wide, k, k * wide]}>
      <primitive object={model} />
    </group>
  );
}
function SchoolShirtModel({ colour, pattern = 'Plain', patternSize = 'Medium', patternColour = '#ffffff', texUrl = '', panels = null, sleeve = 'Half' }) {
  return (
    <group scale={2.6}>
      <SetPart url="/models/school-shirt/shirt-school.glb" colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} height={1} y={0} texUrl={texUrl} panels={panels || {}} sleeve={sleeve} />
    </group>
  );
}
const TIE_FIT = { h: 0.46, y: 0.27, z: 0.13, w: 1.0 };
function TieOnSet({ colour, pattern = 'Plain', stripe = '#ffffff', sleeve = 'Half' }) {
  const { scene } = useGLTF('/models/tie/tie.glb');
  const { model, k } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse(o => { if (o.isMesh) o.material = o.material.clone(); });
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    m.position.set(-c.x, -c.y, -c.z);
    return { model: m, k: TIE_FIT.h / size.y };
  }, [scene]);
  useEffect(() => {
    const sz = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
    const fq = 1.3 / Math.max(sz.x, sz.y, sz.z);
    model.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.userData.shadowSet = true; } });
    model.traverse(o => {
      if (!o.isMesh) return;
      o.material.color.set(colour);
      if (pattern === 'Stripes') {
        o.material.onBeforeCompile = sh => {
          sh.uniforms.uStripe = { value: new THREE.Color(stripe) };
          sh.uniforms.uFq = { value: fq };
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTP = position;');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP;\nuniform vec3 uStripe;\nuniform float uFq;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat tq = (vTP.x + vTP.y * 2.0) * uFq; float tp = fract(tq); float tw = fwidth(tq) * 1.5 + 0.001; diffuseColor.rgb = mix(diffuseColor.rgb, uStripe, smoothstep(0.0, tw, tp) * (1.0 - smoothstep(0.12, 0.12 + tw, tp)));');
        };
        o.material.customProgramCacheKey = () => 'tie-stripes';
      }
      o.material.needsUpdate = true;
    });
  }, [model, colour]);
  return (
    <group position={[0, sleeve === 'Full' ? TIE_FIT.y - 0.03 : TIE_FIT.y, sleeve === 'Full' ? TIE_FIT.z - 0.01 : TIE_FIT.z]} rotation={[-0.05, 0, 0]} scale={[k * (sleeve === 'Full' ? 0.7 : TIE_FIT.w), k, k]}>
      <primitive object={model} />
    </group>
  );
}
function SchoolSet({ tie = false, tieColour = '#7a1f2b', tiePattern = 'Stripes', tieStripe = '#e8dcc0', shirtColour, pantColour, shirtPattern = 'Plain', patternSize = 'Medium', patternColour = '#ffffff', pantPattern = 'Plain', shirtWide = 1, pantY = -0.45, shirtTex = '', pantTex = '', panels = null, sleeve = 'Half', shorts = false }) {
  return (
    <group scale={1.75} position={[0, 0.306, 0]}>
      <SetPart url="/models/school-shirt/shirt-tucked.glb" colour={shirtColour} pattern={shirtPattern} patternSize={patternSize} patternColour={patternColour} pocket repeat={4} height={0.65} y={0.225} wide={shirtWide} texUrl={shirtTex} panels={panels} sleeve={sleeve} underTie={tie} />
      <SetPart url="/models/school-pant/pant-school.glb" colour={pantColour} pattern={pantPattern} repeat={3} height={0.90} y={pantY} wide={1.08} texUrl={pantTex} shorts={shorts} />
      {tie && <TieOnSet key={tiePattern + tieStripe} sleeve={sleeve} colour={tieColour} pattern={tiePattern} stripe={tieStripe} />}
    </group>
  );
}

function BlazerSchoolModel({ colour, height = 1.15, y = 0.725, wide = 1.58 }) {
  const { scene } = useGLTF('/models/blazer_school/blazer_school.glb');
  const { model, k } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse(o => { if (o.isMesh) o.material = o.material.clone(); });
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    m.position.set(-c.x, -c.y, -c.z);
    
    return { model: m, k: height / size.y };
  }, [scene, height]);
  useEffect(() => {
    model.traverse(o => {
      if (o.isMesh) {
        o.material.color.set(colour);
        o.material.needsUpdate = true;
      }
    });
  }, [model, colour]);
  const lining = useMemo(() => model.clone(true), [model]);
  return (
    
    <group position={[0, y, 0]} scale={[k * wide, k, k * wide]}>
      <primitive object={model} />
      <group scale={0.96}><primitive object={lining} /></group>
    </group>
  );
}

function BlazerSet({ blazerColour, shirtColour, shirtPattern, pantColour = '#5a5f6b' }) {
  const FIT_W = 1.4; // blazer width vs shirt (peddadi chesthe broad)
  const LEN = 0.85;   // blazer length (peddadi chesthe longer)
  const shirt = useGLTF('/models/school-shirt/shirt-tucked.glb');
  const blazer = useGLTF('/models/blazer_school/blazer_school.glb');
  const fit = useMemo(() => {
    const sb = new THREE.Box3().setFromObject(shirt.scene).getSize(new THREE.Vector3());
    const bb = new THREE.Box3().setFromObject(blazer.scene).getSize(new THREE.Vector3());
    const shirtWidth = sb.x * (0.65 / sb.y) * 0.88 * 1.75;
    const shirtTop = 0.306 + 1.75 * (0.225 + 0.325);
    const s = (shirtWidth * FIT_W) / bb.x;
    const height = bb.y * s * LEN;
    return { height, y: shirtTop + 0.02 - height / 2, wide: 1 / LEN };
  }, [shirt, blazer]);
  return (
    <>
      <SchoolSet shirtColour={shirtColour} shirtPattern={shirtPattern} pantColour={pantColour} shirtWide={0.60} pantY={-0.48}/>
      <group userData={{ patTarget: true }}><BlazerSchoolModel colour={blazerColour} height={fit.height} y={fit.y} wide={fit.wide} /></group>
    </>
  );
}

function GownModel({ colour }) {
  const { scene } = useGLTF('/models/gown/gown_clean.glb');
  const { model, k } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse(o => { if (o.isMesh) o.material = o.material.clone(); });
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    m.position.set(-c.x, -c.y, -c.z);
    m.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.userData.shadowSet = true; } });
    return { model: m, k: 2.6 / size.y };
  }, [scene]);
  useEffect(() => {
    model.traverse(o => {
      if (o.isMesh) {
        o.material.color.set(colour);
        o.material.needsUpdate = true;
      }
    });
  }, [model, colour]);
  return (
    <group scale={k}>
      <primitive object={model} />
    </group>
  );
}

// Adds soft wrinkles to every cloth material once it has loaded.
function WrinkleAll() {
  const scene = useThree(s => s.scene);
  const n = useRef(0);
  useFrame(() => {
    n.current++;
    if (n.current % 30) return;
    scene.traverse(o => {
      const m = o.material;
      if (!o.isMesh || !m || Array.isArray(m) || !m.isMeshStandardMaterial || m.transparent || o.userData.part || m.userData.wr) return;
      m.userData.wr = 1;
      if (!m.normalMap) {
        m.normalMap = wrinkleMap();
        m.normalScale = new THREE.Vector2(0.35, 0.35);
        m.needsUpdate = true;
      }
    });
  });
  return null;
}

// Checks / Stripes on any garment (same world-space mapping as the school shirt).
const PATTERN_GARMENTS = ['Blazer', 'Lab coat', 'Chef coat', 'Scrub top', 'Salon wear', 'Nurse dress', 'Housekeeping tunic', 'Apron', 'Skirt', 'Pinafore'];
function PatternAll({ on, pattern, colour, patternSize = 'Medium', patternColour = '#ffffff' }) {
  const scene = useThree(s => s.scene);
  const n = useRef(0);
  const cache = useRef({ key: '', tex: null });
  useFrame(() => {
    n.current++;
    if (n.current % 8) return;
    const wants = !!on && (pattern === 'Checks' || pattern === 'Stripes');
    const key = [pattern, colour, patternColour].join('|');
    if (wants && cache.current.key !== key) {
      if (cache.current.tex) cache.current.tex.dispose();
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 256;
      const x = cv.getContext('2d');
      x.fillStyle = colour; x.fillRect(0, 0, 256, 256);
      x.fillStyle = patternColour;
      x.globalAlpha = 0.85;
      for (let i = 0; i < 256; i += 32) x.fillRect(i, 0, 12, 256);
      if (pattern === 'Checks') for (let j = 0; j < 256; j += 32) x.fillRect(0, j, 256, 12);
      const t = new THREE.CanvasTexture(cv);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
      cache.current = { key, tex: t };
    }
    const tex = wants ? cache.current.tex : null;
    const tri = 3.6 * (patternSize === 'Small' ? 1.6 : patternSize === 'Large' ? 0.6 : 1);
    const sig = key + '|' + tri;
    scene.traverse(o => {
      const m = o.material;
      if (!o.isMesh || !m || Array.isArray(m) || !m.isMeshStandardMaterial || m.transparent || o.userData.part) return;
      let p = o, ok = false;
      while (p) { if (p.userData && p.userData.patTarget) { ok = true; break; } p = p.parent; }
      if (!ok) return;
      if (wants) {
        if (m.userData.patSig !== sig || m.map !== tex) {
          if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
          m.map = tex;
          m.color.set('#ffffff');
          installShader(m, { tri: true, panel: false, triScale: tri });
          m.userData.patOn = true;
          m.userData.patSig = sig;
          m.needsUpdate = true;
        }
      } else if (m.userData.patOn) {
        m.map = null;
        m.color.set(colour);
        installShader(m, { tri: false, panel: false });
        m.userData.patOn = false;
        m.userData.patSig = '';
        m.needsUpdate = true;
      }
    });
  });
  return null;
}
function CameraRig({ view, controls, dist = 6 }) {
  const { camera } = useThree();
  useEffect(() => {
    const pos = view === 'back' ? [0, 0.3, -dist] : view === 'side' ? [dist, 0.3, 0] : view === 'close' ? [0, 0.45, dist * 0.45] : [0, 0.3, dist];
    camera.position.set(...pos);
    camera.lookAt(0, 0, 0);
    if (controls.current) controls.current.update();
  }, [view, camera, controls, dist]);
  return null;
}

// Keeps the camera and its target inside the studio room (no roof or floor view).
function KeepInRoom({ controls }) {
  const { camera } = useThree();
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const lo = new THREE.Vector3(-1.2, -0.5, -1);
    const hi = new THREE.Vector3(1.2, 0.8, 1);
    const fix = () => {
      const t = c.target.clone().clamp(lo, hi);
      const d = t.clone().sub(c.target);
      if (d.lengthSq() > 1e-8) { c.target.copy(t); camera.position.add(d); }
      camera.position.y = Math.min(3.2, Math.max(-0.8, camera.position.y));
    };
    c.addEventListener('change', fix);
    return () => c.removeEventListener('change', fix);
  }, [controls, camera]);
  return null;
}

const VIEWS = [['front', 'Front'], ['back', 'Back'], ['side', 'Side'], ['close', 'Close-up']];

// Front / Back / Side switch that sits on top of the 3D preview.
function ViewSwitch({ view, setView }) {
  return (
    <div className="g3d-views" role="group" aria-label="Camera view">
      {VIEWS.map(([v, n]) => (
        <button key={v} type="button" aria-pressed={view === v} aria-label={`${n} view`}
          className={view === v ? 'on' : ''} onClick={() => setView(v)}>{n}</button>
      ))}
    </div>
  );
}

// Grey studio room: floor, walls, ceiling and light panels.
function StudioRoom() {
  const panel = { color: '#ffffff', toneMapped: false };
  return (
    <group>
      <mesh position={[0, 3.7, 0]}>
        <boxGeometry args={[24, 10, 24]} />
        <meshStandardMaterial color="#b4b6ba" roughness={1} side={THREE.BackSide} />
      </mesh>
      <mesh position={[-3.2, 8.65, -1]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[3.6, 3.6]} /><meshBasicMaterial {...panel} side={THREE.DoubleSide} /></mesh>
      <mesh position={[3.2, 8.65, -1]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[3.6, 3.6]} /><meshBasicMaterial {...panel} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 8.65, 3.5]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[3.6, 3.6]} /><meshBasicMaterial {...panel} side={THREE.DoubleSide} /></mesh>
    </group>
  );
}

// Smaller grey studio room so the ceiling light panels show at the top.
function StudioRoom2() {
  const panel = { color: '#ffffff', toneMapped: false, side: THREE.DoubleSide };
  const ys = 2.58;
  return (
    <group>
      <mesh position={[0, 0.665, -2]}>
        <boxGeometry args={[60, 3.85, 20]} />
        <meshBasicMaterial attach="material-0" color="#b9bbbf" side={THREE.BackSide} />
        <meshBasicMaterial attach="material-1" color="#b9bbbf" side={THREE.BackSide} />
        <meshBasicMaterial attach="material-2" color="#8f9195" side={THREE.BackSide} />
        <meshBasicMaterial attach="material-3" color="#d6d7da" side={THREE.BackSide} />
        <meshBasicMaterial attach="material-4" color="#c4c6ca" side={THREE.BackSide} />
        <meshBasicMaterial attach="material-5" color="#c4c6ca" side={THREE.BackSide} />
      </mesh>
      <mesh position={[-1.9, ys, -1.5]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[2.2, 2.2]} /><meshBasicMaterial {...panel} /></mesh>
      <mesh position={[1.9, ys, -1.5]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[2.2, 2.2]} /><meshBasicMaterial {...panel} /></mesh>
      <mesh position={[0, ys, -5]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[2.2, 2.2]} /><meshBasicMaterial {...panel} /></mesh>
    </group>
  );
}

// Tall, big grey studio room with ceiling light panels (far back, so they show at the top).
function StudioRoom3() {
  const glow = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }, []);
  const panel = { color: '#ffffff', toneMapped: false, side: THREE.DoubleSide };
  const gl = { map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide, opacity: 0.35 };
  const spots = [[-3.5, -6], [3.5, -6], [0, -9]];
  return (
    <group>
      <mesh position={[0, 1.57, -5]}>
        <boxGeometry args={[60, 5.66, 30]} />
        <meshBasicMaterial attach="material-0" color="#b9bbbf" side={THREE.BackSide} />
        <meshBasicMaterial attach="material-1" color="#b9bbbf" side={THREE.BackSide} />
        <meshBasicMaterial attach="material-2" color="#8f9195" side={THREE.BackSide} />
        <meshBasicMaterial attach="material-3" color="#d6d7da" side={THREE.BackSide} />
        <meshBasicMaterial attach="material-4" color="#c4c6ca" side={THREE.BackSide} />
        <meshBasicMaterial attach="material-5" color="#c4c6ca" side={THREE.BackSide} />
      </mesh>
      {spots.map(([x, z]) => (
        <group key={x + '_' + z}>
          <mesh position={[x, 4.38, z]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[3.6, 3.6]} /><meshBasicMaterial {...panel} /></mesh>
          <mesh position={[x, 4.34, z]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[8, 8]} /><meshBasicMaterial {...gl} /></mesh>
        </group>
      ))}
    </group>
  );
}

// Dark soft oval shadow on the floor under the floating garment.
function ShadowBlob() {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(0,0,0,0.95)');
    g.addColorStop(0.45, 'rgba(0,0,0,0.6)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(tex2(c));
  }, []);
  return (
    <mesh position={[0, -1.24, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.05, 0.6, 1]}>
      <planeGeometry args={[2, 2]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}
const tex2 = c => c;

// Soft light glow: halos under the ceiling panels and a light pool on the floor.
function Glows() {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }, []);
  const m = { map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide };
  return (
    <group>
      
      <mesh position={[-1.9, 2.55, -1.5]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[5, 5]} /><meshBasicMaterial {...m} opacity={0.35} /></mesh>
      <mesh position={[1.9, 2.55, -1.5]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[5, 5]} /><meshBasicMaterial {...m} opacity={0.35} /></mesh>
      <mesh position={[0, 2.55, -5]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[5, 5]} /><meshBasicMaterial {...m} opacity={0.35} /></mesh>
    </group>
  );
}

// Scene pieces shared by every preview: ground shadow and the fabric look.
function StageExtras({ fabric, shadows }) {
  return (
    <>
      <StudioRoom3 />
      <ShadowBlob />
      <FabricRig fabric={fabric} shadows={shadows} />
    </>
  );
}

function TieModel({ colour }) {
  const { scene } = useGLTF('/models/tie/tie.glb');
  const { model, k } = useMemo(() => {
    const m = scene.clone(true);
    m.traverse(o => { if (o.isMesh) o.material = o.material.clone(); });
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    m.position.set(-c.x, -c.y, -c.z);
    m.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.userData.shadowSet = true; } });
    return { model: m, k: 2.6 / Math.max(size.x, size.y, size.z) };
  }, [scene]);
  useEffect(() => {
    model.traverse(o => {
      if (o.isMesh) {
        o.material.color.set(colour);
        o.material.needsUpdate = true;
      }
    });
  }, [model, colour]);
  return (
    <group scale={k}>
      <primitive object={model} />
    </group>
  );
}

export default function Garment3D({ parts = null, garment = 'Shirt', colour, pattern = 'Plain', fabric = 'Cotton', logoUrl = '', logoPos = { dx: 0, dy: 0, size: 32, rot: 0 }, logoPosGirl = null, decoration = 'None', shirtPanels = null, sleeve = 'Half', shirtColour = '#ffffff', shirtPattern = 'Plain', pantColour = '#5a5f6b', shirtTex = '', pantTex = '', pocket = 'Pointed', buttonColour = '#f4f1e8', buttonStyle = 'Round-Medium', zipStyle = 'None', zipColour = '#222222', patternSize = 'Medium', patternColour = '#ffffff', shorts = false, girlsBottom = 'Pinafore', only = '', apronPocket = 'One', apronPocketShape = 'Square', apronPocketColour = '', design = 'Plain', design2 = '#ffffff', design3 = '#c62828', tie = false, tieColour = '#7a1f2b', tiePattern = 'Stripes', tieStripe = '#e8dcc0', skirtColour = '', skirtTex = null }) {
  const [view, setView] = useState('front');
  const [move, setMove] = useState(false);
  const controls = useRef();
  const logo = (extra = {}) => logoUrl
    ? <LogoDecal key={garment + logoUrl} url={logoUrl} decoration={decoration} pos={{ ...logoPos, ...extra }} />
    : null;
  // The school shirt sits smaller in the set previews, so the logo is shifted and scaled to its chest.
  const onSetShirt = p => ({ dx: p.dx - 14, dy: p.dy - 40, size: p.size * 0.7, rot: p.rot || 0 });
  const small = onSetShirt(logoPos);
  POCKET_NOW = pocket;
  BUTTON_NOW = buttonColour;
  BUTTON_STYLE = buttonStyle;
  ZIP_STYLE = zipStyle;
  ZIP_COL = zipColour;
  const girl = onSetShirt(logoPosGirl || logoPos);

  if (garment === 'Pair' || garment === 'Blazer') {
    return (
      <div className="g3d-wrap">
        <div className="g3d-stage">
          <div className="g3d-pair">
            {garment === 'Pair' ? (
              <>
                <MiniCanvas view={view} fabric={fabric} label="Boys: shirt and trousers" hide={only === 'girl'}>
                  <SchoolSet shirtColour={shirtColour} shirtPattern={shirtPattern} patternSize={patternSize} patternColour={patternColour} shirtTex={shirtTex} pantColour={pantColour} pantTex={pantTex} panels={shirtPanels || {}} sleeve={sleeve} shorts={shorts} tie={tie} tieColour={tieColour} tiePattern={tiePattern} tieStripe={tieStripe} />
                  {logo(small)}
                </MiniCanvas>
                <MiniCanvas view={view} fabric={fabric} label={girlsBottom === 'Trousers' ? 'Girls: shirt and trousers' : girlsBottom === 'Pinafore' ? 'Girls: shirt and pinafore' : 'Girls: shirt and skirt'} hide={only === 'boy'}>
                  <group scale={1.75} position={[0, 0.306, 0]}>
                    <GirlShirtGlb url="/models/girl-shirt/test-a.glb" colour={shirtColour} height={0.78} y={0.12} wide={0.75} />
                    {girlsBottom === 'Pinafore' ? <SetPart url="/models/pinafore/pinafore_v3.glb" colour={pantColour} repeat={3} height={1.0} y={-0.06} wide={1.2} texUrl={pantTex} /> : girlsBottom === 'Trousers' ? <SetPart url="/models/school-pant/pant-school.glb" colour={pantColour} repeat={3} height={0.90} y={-0.45} wide={1.08} texUrl={pantTex} /> : <group position={[0.015, 0, 0]}><SetPart url="/models/skirt/skirt.glb" colour={skirtColour || pantColour} repeat={3} height={0.72} y={-0.15} wide={1.20} texUrl={skirtTex === null ? pantTex : skirtTex} /></group>}
                  </group>
                  {logo(girl)}
                </MiniCanvas>
              </>
            ) : (
              <>
                <MiniCanvas view={view} fabric={fabric} label="Blazer only" pat={{ on: true, pattern, colour, patternSize, patternColour }}>
                  <group userData={{ patTarget: true }}><BlazerSchoolModel colour={colour} height={1.9} y={0} wide={1} /></group>
                  {logo()}
                </MiniCanvas>
                <MiniCanvas view={view} fabric={fabric} label="With shirt and trousers" pat={{ on: true, pattern, colour, patternSize, patternColour }}>
                  <BlazerSet blazerColour={colour} shirtColour={shirtColour} shirtPattern={shirtPattern} pantColour={pantColour} />
                  {logo(small)}
                </MiniCanvas>
              </>
            )}
          </div>
          <ViewSwitch view={view} setView={setView} />
        </div>
        <p className="g3d-hint">Drag to rotate · scroll or pinch to zoom · tap Move to slide the garment. Each preview moves on its own.</p>
      </div>
    );
  }

  return (
    <div className="g3d-wrap">
      <div className="g3d-stage">
        <div className="g3d" role="img" aria-label={`3D preview of ${garment}. Use the Front, Back and Side buttons to change the view.`}>
          <button type="button" className={move ? 'g3d-chip on' : 'g3d-chip'} aria-pressed={move}
            title={move ? 'Dragging moves the garment' : 'Dragging rotates the garment'} onClick={() => setMove(m => !m)}>
            {move ? 'Move' : 'Rotate'}
          </button>
          <div aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none', borderRadius: 'inherit', background: 'radial-gradient(ellipse 70% 75% at 50% 52%, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.35) 70%, rgba(0,0,0,0.75) 100%)' }} />
          <Canvas shadows gl={{ preserveDrawingBuffer: true, antialias: true }} camera={{ position: [0, 0.3, 5.4], fov: 40 }} dpr={[1, 2]}>
            <StudioLights />
            
            <Suspense fallback={null}><Float speed={1.4} rotationIntensity={0.08} floatIntensity={0.5} floatingRange={[0, 0.12]}><group position={[0, 0.3, 0]} scale={0.8} userData={{ patTarget: true }}>
              {garment === 'Shirt'
                ? <SchoolShirtModel colour={colour} pattern={pattern} patternSize={patternSize} patternColour={patternColour} texUrl={shirtTex} panels={shirtPanels} sleeve={sleeve} />
                : /trouser|pant/i.test(garment)
                  ? <SchoolSet shirtColour={shirtColour} shirtPattern={shirtPattern} patternSize={patternSize} patternColour={patternColour} shirtTex={shirtTex} pantColour={colour} pantTex={pantTex} panels={shirtPanels || {}} sleeve={sleeve} />
                  : garment === 'Lab coat'
                    ? <LabCoatModel colour={colour} pattern={pattern} parts={parts && parts.lab} />
                    : garment === 'Housekeeping tunic'
                      ? <HousekeepingModel colour={colour} pattern={pattern} parts={parts && parts.house} />
                      : garment === 'Nurse dress'
                      ? <NurseDressModel colour={colour} pattern={pattern} parts={parts && parts.nurse} />
                      : (garment === 'Scrub top' || garment === 'Salon wear')
                      ? <ScrubTopModel colour={colour} pattern={pattern} />
                      : garment === 'Apron'
                        ? <ApronModel2 colour={colour} pattern={pattern} pocket={apronPocket} pocketShape={apronPocketShape} pocketColour={apronPocketColour} />
                        : garment === 'Skirt'
                          ? <SkirtModel colour={colour} pattern={pattern} />
                          : garment === 'Pinafore'
                            ? <PinaforeModel colour={colour} pattern={pattern} />
                            : garment === 'Chef coat'
                              ? <ChefCoatModel colour={colour} pattern={pattern} parts={parts && parts.chef} />
                              : garment === 'Hi-vis jacket'
                                ? <HiVisModel colour={colour} />
                                : garment === 'Jersey'
                                  ? <SimpleGlbModel url="/models/jersey/jersey.glb" colour={colour} pattern={pattern} repeat={8} zones={JERSEY_DESIGNS[design]} zc2={design2} zc3={design3} pw={1110} ph={1222} />
                                  : garment === 'Polo shirt'
                                    ? <SimpleGlbModel url="/models/polo/polo.glb" colour={colour} pattern={pattern} repeat={8} buttonName="Button" zones={POLO_DESIGNS[design]} zc2={design2} zc3={design3} pw={1034} ph={1230} />
                                : garment === 'Gown'
                                  ? <GownModel colour={colour} />
                                  : garment === 'Tie'
                                    ? <TieModel colour={colour} />
                                  : garment === 'Coverall'
                                    ? <CoverallModel2 colour={colour} />
                                    : <Garment garment={garment} colour={colour} pattern={pattern} />}
              {logo()}
            </group></Float></Suspense>
            <StageExtras fabric={fabric} /><WrinkleAll />
            <OrbitControls ref={controls} enablePan screenSpacePanning minPolarAngle={1.38} maxPolarAngle={1.72} zoomToCursor enableDamping dampingFactor={0.12} minDistance={1.5} maxDistance={10}
              mouseButtons={{ LEFT: move ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN }}
              touches={{ ONE: move ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }} />
            <PatternAll on={PATTERN_GARMENTS.includes(garment)} pattern={pattern} colour={colour} patternSize={patternSize} patternColour={patternColour} /><CameraRig view={view} controls={controls} dist={5.4} />
            <KeepInRoom controls={controls} />
          </Canvas>
        </div>
        <ViewSwitch view={view} setView={setView} />
      </div>
      <p className="g3d-hint">Drag to rotate · scroll or pinch to zoom · right-click drag to move.</p>
    </div>
  );
}

function MiniCanvas({ view, fabric, label, hide = false, pat = null, children }) {
  const controls = useRef();
  const [move, setMove] = useState(false);
  if (hide) return null;
  return (
    <div className="g3d g3d-half" role="img" aria-label={`3D preview: ${label}`}>
      {label && <span className="g3d-label">{label}</span>}
      <button type="button" className={move ? 'g3d-chip on' : 'g3d-chip'} aria-pressed={move}
        title={move ? 'Dragging moves the garment' : 'Dragging rotates the garment'} onClick={() => setMove(m => !m)}>
        {move ? 'Move' : 'Rotate'}
      </button>
      <Canvas gl={{ preserveDrawingBuffer: true, antialias: true }} camera={{ position: [0, 0.3, 6], fov: 40 }} dpr={[1, 2]}>
        <StudioLights />
        <Suspense fallback={null}><Float speed={1.4} rotationIntensity={0.08} floatIntensity={0.5} floatingRange={[0, 0.12]}><group position={[0, 0.4, 0]}>{children}</group></Float></Suspense>
        <StageExtras fabric={fabric} /><WrinkleAll />
        <OrbitControls
          ref={controls}
          enablePan
          screenSpacePanning
          enableDamping
          dampingFactor={0.12}
          minDistance={1.5}
          maxDistance={10}
          minPolarAngle={1.38} maxPolarAngle={1.72} mouseButtons={{ LEFT: move ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN }}
          touches={{ ONE: move ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }}
        />
        {pat && <PatternAll {...pat} />}<CameraRig view={view} controls={controls} />
        <KeepInRoom controls={controls} />
      </Canvas>
    </div>
  );
}


// One garment for the 3D garment picker (default colours).
export function CarouselItem({ garment }) {
  const navy = '#0a1330';
  if (garment === 'Pair') return <SchoolSet shirtColour="#7fb2e5" pantColour={navy} />;
  if (garment === 'Apron') return <ApronModel colour="#0f766e" pattern="Plain" />;
  if (garment === 'Skirt') return <SkirtModel colour="#1f6b4a" pattern="Plain" />;
  if (garment === 'Pinafore') return <PinaforeModel colour="#5a5f6b" pattern="Plain" />;
  if (garment === 'Blazer') return <BlazerSchoolModel colour={navy} height={1.9} y={0} wide={1} />;
  if (garment === 'Scrub top' || garment === 'Salon wear') return <ScrubTopModel colour="#2a8f8a" pattern="Plain" />;
  if (garment === 'Nurse dress') return <SimpleGlbModel url="/models/nurse/nurse_new.glb" colour="#ffffff" pattern="Plain" repeat={8} />;
  if (garment === 'Housekeeping tunic') return <HousekeepingModel colour="#ffffff" pattern="Plain" />;
  if (garment === 'Lab coat') return <LabCoatModel colour="#ffffff" pattern="Plain" />;
  if (garment === 'Chef coat') return <ChefCoatModel colour="#ffffff" pattern="Plain" />;
  if (garment === 'Coverall') return <CoverallModel2 colour="#1f4e8c" />;
  if (garment === 'Hi-vis jacket') return <HiVisModel colour="#e8c300" />;
  if (garment === 'Gown') return <GownModel colour="#7a1f2b" />;
  if (garment === 'Tie') return <TieModel colour="#7a1f2b" />;
  if (garment === 'Jersey') return <SimpleGlbModel url="/models/jersey/jersey.glb" colour="#c62828" pattern="Plain" repeat={8} />;
  if (garment === 'Polo shirt') return <SimpleGlbModel url="/models/polo/polo.glb" colour="#1f4e8c" pattern="Plain" repeat={8} buttonName="Button" />;
  return null;
}