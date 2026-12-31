import * as THREE from 'three';
import type { ProductFinish } from '../../types/store';

interface ExplodePart {
  object: THREE.Object3D;
  restPos: THREE.Vector3;
  restRot: THREE.Euler;
  explodePos: THREE.Vector3;
  explodeRot: THREE.Euler;
  start: number;
  end: number;
  currentLocalT: number;
}

export interface ExplodableHeadphoneRig {
  group: THREE.Group;
  applyFinish: (finish: ProductFinish) => void;
  updateMaterials: (delta: number) => void;
  setExplodeProgress: (progress: number, delta?: number) => void;
  dispose: () => void;
}

function createMicroMeshTexture(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = '#1b1d24';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#d0d0d0';
  bCtx.fillRect(0, 0, size, size);

  const step = 8;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const offset = (y / step) % 2 === 0 ? 0 : step / 2;
      const px = x + offset;
      ctx.fillStyle = '#090a0d';
      ctx.beginPath();
      ctx.arc(px, y, 2.0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 0.6;
      ctx.stroke();

      bCtx.fillStyle = '#242424';
      bCtx.beginPath();
      bCtx.arc(px, y, 2.0, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

function createLeatherGrainTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 192;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 2600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 1.3;
    const shade = 106 + Math.floor(rand() * 44);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createBrushedMetalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 192;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#909090';
  ctx.fillRect(0, 0, size, size);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let y = 0; y < size; y++) {
    const v = 128 + Math.floor((rand() - 0.5) * 40);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, size, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createCopperCoilTexture(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 64;
  const h = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;

  for (let y = 0; y < h; y++) {
    const wave = Math.sin((y / h) * Math.PI * 52) * 0.5 + 0.5;
    const r = Math.floor(156 + wave * 64);
    const g = Math.floor(92 + wave * 48);
    const b = Math.floor(54 + wave * 28);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, y, w, 1);

    const bv = Math.floor(50 + wave * 195);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(0, y, w, 1);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

function createPcbTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#141918';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#33423f';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const r0 = 32;
    const r1 = 92 + (i % 3) * 14;
    ctx.beginPath();
    ctx.moveTo(size / 2 + Math.cos(a) * r0, size / 2 + Math.sin(a) * r0);
    ctx.lineTo(size / 2 + Math.cos(a) * r1, size / 2 + Math.sin(a) * r1);
    ctx.stroke();
  }

  ctx.strokeStyle = '#3f524e';
  ctx.lineWidth = 1.2;
  for (const rad of [46, 72, 102]) {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, rad, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#c9a66b';
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const rad = i % 2 === 0 ? 104 : 84;
    ctx.beginPath();
    ctx.arc(size / 2 + Math.cos(a) * rad, size / 2 + Math.sin(a) * rad, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// Quintic smootherstep: zero 1st AND 2nd derivative at both endpoints (no acceleration snaps)
function smootherStep(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function createExplodableHeadphoneModel(
  initialFinish: ProductFinish,
  maxAnisotropy = 4,
): ExplodableHeadphoneRig {
  const root = new THREE.Group();
  root.name = 'nexora_aura_one_explodable';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const explodeParts: ExplodePart[] = [];
  const guideLines: THREE.Line[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const registerExplode = (
    object: THREE.Object3D,
    dx: number,
    dy: number,
    dz: number,
    rx = 0,
    ry = 0,
    rz = 0,
    start = 0,
    end = 1,
  ) => {
    const restPos = object.position.clone();
    const restRot = object.rotation.clone();
    explodeParts.push({
      object,
      restPos,
      restRot,
      explodePos: new THREE.Vector3(restPos.x + dx, restPos.y + dy, restPos.z + dz),
      explodeRot: new THREE.Euler(restRot.x + rx, restRot.y + ry, restRot.z + rz),
      start,
      end,
      currentLocalT: 0,
    });
  };

  const meshTex = createMicroMeshTexture(maxAnisotropy);
  const leatherBump = createLeatherGrainTexture(maxAnisotropy);
  const brushedBump = createBrushedMetalTexture(maxAnisotropy);
  const copperTex = createCopperCoilTexture(maxAnisotropy);
  const pcbMap = createPcbTexture(maxAnisotropy);
  textures.push(
    meshTex.map,
    meshTex.bumpMap,
    leatherBump,
    brushedBump,
    copperTex.map,
    copperTex.bumpMap,
    pcbMap,
  );

  // Finish morph targets
  const targetShellColor = new THREE.Color(initialFinish.shellColor);
  const targetCushionColor = new THREE.Color(initialFinish.cushionColor);
  const targetAccentColor = new THREE.Color(initialFinish.accentColor);
  let targetMetalness = initialFinish.metalness;
  let targetRoughness = initialFinish.roughness;

  // Exterior materials
  const shellMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialFinish.shellColor),
      metalness: initialFinish.metalness,
      roughness: initialFinish.roughness,
      clearcoat: 0.42,
      clearcoatRoughness: 0.28,
      bumpMap: brushedBump,
      bumpScale: 0.0025,
    }),
  );

  const titaniumMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#777f8c'),
      metalness: 0.94,
      roughness: 0.22,
      anisotropy: 0.72,
      anisotropyRotation: Math.PI / 2,
      bumpMap: brushedBump,
      bumpScale: 0.003,
    }),
  );

  const chromeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#a8b0bc'),
      metalness: 0.98,
      roughness: 0.14,
    }),
  );

  const cushionMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialFinish.cushionColor),
      metalness: 0.02,
      roughness: 0.85,
      sheen: 0.42,
      sheenRoughness: 0.68,
      sheenColor: new THREE.Color('#475060'),
      bumpMap: leatherBump,
      bumpScale: 0.006,
    }),
  );

  const meshMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#232630'),
      map: meshTex.map,
      bumpMap: meshTex.bumpMap,
      bumpScale: 0.012,
      metalness: 0.68,
      roughness: 0.42,
    }),
  );

  const scrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0c0d11'),
      metalness: 0.05,
      roughness: 0.92,
      side: THREE.DoubleSide,
    }),
  );

  const accentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialFinish.accentColor),
      emissive: new THREE.Color(initialFinish.accentColor),
      emissiveIntensity: 0.35,
      metalness: 0.82,
      roughness: 0.22,
    }),
  );

  // Internal engineering materials (shared across both ears)
  const magnetMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#484e59'),
      metalness: 0.9,
      roughness: 0.28,
      bumpMap: brushedBump,
      bumpScale: 0.002,
    }),
  );

  const copperMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#c88250'),
      map: copperTex.map,
      bumpMap: copperTex.bumpMap,
      bumpScale: 0.014,
      metalness: 0.94,
      roughness: 0.24,
    }),
  );

  const diaphragmMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#9ea7b4'),
      metalness: 0.86,
      roughness: 0.19,
      clearcoat: 0.3,
      clearcoatRoughness: 0.2,
    }),
  );

  const coneMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#8e98a6'),
      metalness: 0.85,
      roughness: 0.22,
      side: THREE.DoubleSide,
    }),
  );

  const flangeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#252830'),
      metalness: 0.72,
      roughness: 0.34,
      side: THREE.DoubleSide,
    }),
  );

  const surroundMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#181a1f'),
      metalness: 0.08,
      roughness: 0.78,
    }),
  );

  const pcbMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: pcbMap,
      metalness: 0.28,
      roughness: 0.48,
    }),
  );

  const goldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#c8a86d'),
      metalness: 0.94,
      roughness: 0.2,
    }),
  );

  const chipMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#17191d'),
      metalness: 0.25,
      roughness: 0.35,
    }),
  );

  const batteryMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#7f8690'),
      metalness: 0.88,
      roughness: 0.32,
      bumpMap: brushedBump,
      bumpScale: 0.0025,
    }),
  );

  const guideLineMat = trackMat(
    new THREE.LineDashedMaterial({
      color: new THREE.Color('#94a3b8'),
      transparent: true,
      opacity: 0,
      dashSize: 0.075,
      gapSize: 0.06,
      depthWrite: false,
    }),
  );

  // ------------------------------------------------------------------
  // Shared Symmetric Geometries (halves GPU buffer count across ears)
  // ------------------------------------------------------------------
  const collarGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.145, 0.34, 20));
  collarGeo.scale(0.85, 1, 1.55);

  const collarTrimGeo = trackGeo(new THREE.TorusGeometry(0.165, 0.012, 10, 24));
  collarTrimGeo.scale(0.85, 1.55, 1);

  const cushionGeo = trackGeo(new THREE.TorusGeometry(0.56, 0.245, 20, 48));
  cushionGeo.rotateY(Math.PI / 2);
  cushionGeo.scale(0.92, 1.24, 0.96);

  const driverRingGeo = trackGeo(new THREE.TorusGeometry(0.28, 0.016, 8, 32));
  driverRingGeo.rotateY(Math.PI / 2);

  const baffleRingGeo = trackGeo(new THREE.TorusGeometry(0.53, 0.065, 14, 40));
  baffleRingGeo.rotateY(Math.PI / 2);
  baffleRingGeo.scale(0.85, 1.18, 0.95);

  const baffleRimGeo = trackGeo(new THREE.TorusGeometry(0.585, 0.012, 8, 40));
  baffleRimGeo.rotateY(Math.PI / 2);
  baffleRimGeo.scale(1, 1.18, 0.95);

  const portGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.08, 10));
  portGeo.rotateZ(Math.PI / 2);

  const basketGeo = trackGeo(new THREE.CylinderGeometry(0.46, 0.43, 0.06, 36, 1, true));
  basketGeo.rotateZ(Math.PI / 2);

  const flangeGeo = trackGeo(new THREE.RingGeometry(0.36, 0.47, 36));
  flangeGeo.rotateY(Math.PI / 2);

  const surroundGeo = trackGeo(new THREE.TorusGeometry(0.33, 0.036, 14, 38));
  surroundGeo.rotateY(Math.PI / 2);

  const boltGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.026, 6));
  boltGeo.rotateZ(Math.PI / 2);

  const coilGeo = trackGeo(new THREE.CylinderGeometry(0.175, 0.175, 0.135, 32, 1, true));
  coilGeo.rotateZ(Math.PI / 2);

  const coilFormerGeo = trackGeo(new THREE.CylinderGeometry(0.165, 0.165, 0.155, 28));
  coilFormerGeo.rotateZ(Math.PI / 2);

  const coilRingGeo = trackGeo(new THREE.TorusGeometry(0.176, 0.012, 8, 32));
  coilRingGeo.rotateY(Math.PI / 2);

  const magOuterGeo = trackGeo(new THREE.TorusGeometry(0.24, 0.065, 16, 36));
  magOuterGeo.rotateY(Math.PI / 2);

  const magPlateGeo = trackGeo(new THREE.CylinderGeometry(0.305, 0.305, 0.04, 36));
  magPlateGeo.rotateZ(Math.PI / 2);

  const pcbGeo = trackGeo(new THREE.CylinderGeometry(0.49, 0.49, 0.024, 36));
  pcbGeo.rotateZ(Math.PI / 2);
  pcbGeo.scale(1, 1.16, 0.92);

  const dacGeo = trackGeo(new THREE.BoxGeometry(0.032, 0.17, 0.17));
  const oscGeo = trackGeo(new THREE.BoxGeometry(0.026, 0.09, 0.06));
  const capGeo = trackGeo(new THREE.BoxGeometry(0.024, 0.055, 0.036));

  const pcbRimGeo = trackGeo(new THREE.TorusGeometry(0.46, 0.008, 8, 36));
  pcbRimGeo.rotateY(Math.PI / 2);
  pcbRimGeo.scale(1, 1.16, 0.92);

  const pinGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.068, 0.08, 16));

  const accentRingGeo = trackGeo(new THREE.TorusGeometry(0.755, 0.011, 10, 56));
  accentRingGeo.rotateY(Math.PI / 2);
  accentRingGeo.scale(1, 1.18, 0.96);

  const outerRingGeo = trackGeo(new THREE.TorusGeometry(0.57, 0.024, 14, 52));
  outerRingGeo.rotateY(Math.PI / 2);
  outerRingGeo.scale(1, 1.18, 0.96);

  const plateGeo = trackGeo(new THREE.CylinderGeometry(0.56, 0.58, 0.055, 40));
  plateGeo.rotateZ(Math.PI / 2);
  plateGeo.scale(1, 1.18, 0.96);

  const shellProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.005, 0.5),
    new THREE.Vector2(0.46, 0.49),
    new THREE.Vector2(0.68, 0.42),
    new THREE.Vector2(0.79, 0.28),
    new THREE.Vector2(0.82, 0.1),
    new THREE.Vector2(0.8, -0.1),
    new THREE.Vector2(0.74, -0.18),
    new THREE.Vector2(0.005, -0.18),
  ];

  // ------------------------------------------------------------------
  // 1. Headband Assembly (Smooth staggered vertical fan)
  // ------------------------------------------------------------------
  const headbandGroup = new THREE.Group();
  headbandGroup.name = 'headband_assembly';

  const makeArchCurve = (
    radiusX: number,
    radiusY: number,
    startAngle: number,
    endAngle: number,
    zOffset = 0,
  ) => {
    const pts: THREE.Vector3[] = [];
    const steps = 34;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = startAngle + (endAngle - startAngle) * t;
      pts.push(new THREE.Vector3(Math.cos(a) * radiusX, Math.sin(a) * radiusY, zOffset));
    }
    return new THREE.CatmullRomCurve3(pts);
  };

  const outerArchCurve = makeArchCurve(1.42, 1.48, Math.PI * 0.14, Math.PI * 0.86);
  const outerArchGeo = trackGeo(new THREE.TubeGeometry(outerArchCurve, 52, 0.175, 18, false));
  outerArchGeo.scale(1, 1, 1.65);
  const outerArch = new THREE.Mesh(outerArchGeo, shellMat);
  outerArch.position.y = 0.24;
  outerArch.castShadow = true;
  outerArch.receiveShadow = true;
  headbandGroup.add(outerArch);
  registerExplode(outerArch, 0, 0.62, 0, 0, 0, 0, 0.08, 0.88);

  for (const zOff of [-0.17, 0.17]) {
    const railCurve = makeArchCurve(1.52, 1.58, Math.PI * 0.16, Math.PI * 0.84, zOff);
    const railGeo = trackGeo(new THREE.TubeGeometry(railCurve, 44, 0.028, 10, false));
    const rail = new THREE.Mesh(railGeo, titaniumMat);
    rail.position.y = 0.26;
    rail.castShadow = true;
    headbandGroup.add(rail);
    registerExplode(rail, 0, 0.92, zOff * 0.72, 0, 0, 0, 0.04, 0.84);
  }

  const crestCurve = makeArchCurve(1.55, 1.61, Math.PI * 0.28, Math.PI * 0.72, 0);
  const crestGeo = trackGeo(new THREE.TubeGeometry(crestCurve, 34, 0.014, 8, false));
  const crest = new THREE.Mesh(crestGeo, accentMat);
  crest.position.y = 0.28;
  headbandGroup.add(crest);
  registerExplode(crest, 0, 1.18, 0, 0, 0, 0, 0.0, 0.8);

  const padCurve = makeArchCurve(1.26, 1.32, Math.PI * 0.24, Math.PI * 0.76);
  const padGeo = trackGeo(new THREE.TubeGeometry(padCurve, 40, 0.135, 16, false));
  padGeo.scale(1, 1, 1.55);
  const headPad = new THREE.Mesh(padGeo, cushionMat);
  headPad.position.y = 0.21;
  headPad.castShadow = true;
  headPad.receiveShadow = true;
  headbandGroup.add(headPad);
  registerExplode(headPad, 0, 0.28, 0, 0, 0, 0, 0.14, 0.94);

  root.add(headbandGroup);

  // ------------------------------------------------------------------
  // 2. Left & Right Ear Cup + Acoustic Engine (Zero-overlap spacing!)
  // ------------------------------------------------------------------
  const buildEarAssembly = (side: -1 | 1) => {
    const sideGroup = new THREE.Group();
    sideGroup.name = side === -1 ? 'left_ear_assembly' : 'right_ear_assembly';

    // Slider housing collar
    const collarGroup = new THREE.Group();
    const collar = new THREE.Mesh(collarGeo, titaniumMat);
    collar.position.set(side * 1.29, 0.78, 0);
    collar.rotation.z = side * 0.26;
    collar.castShadow = true;
    collarGroup.add(collar);

    const collarTrim = new THREE.Mesh(collarTrimGeo, chromeMat);
    collarTrim.rotation.x = Math.PI / 2;
    collarTrim.rotation.y = side * -0.26;
    collarTrim.position.set(side * 1.32, 0.62, 0);
    collarGroup.add(collarTrim);
    sideGroup.add(collarGroup);
    registerExplode(collarGroup, side * 0.34, 0.48, -0.08, 0, 0, 0, 0.06, 0.86);

    // Telescoping dark titanium arm
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 1.31, 0.64, 0),
      new THREE.Vector3(side * 1.36, 0.28, 0),
      new THREE.Vector3(side * 1.34, -0.1, 0),
    ]);
    const armGeo = trackGeo(new THREE.TubeGeometry(armCurve, 20, 0.056, 12, false));
    armGeo.scale(1, 1, 1.5);
    const arm = new THREE.Mesh(armGeo, titaniumMat);
    arm.castShadow = true;
    sideGroup.add(arm);
    registerExplode(arm, side * 0.56, 0.28, -0.14, 0, 0, side * -0.04, 0.08, 0.88);

    // Sculpted C-Yoke Fork
    const yokeZCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 1.28, -0.05, -0.78),
      new THREE.Vector3(side * 1.38, -0.02, -0.45),
      new THREE.Vector3(side * 1.39, 0.06, 0),
      new THREE.Vector3(side * 1.38, -0.02, 0.45),
      new THREE.Vector3(side * 1.28, -0.05, 0.78),
    ]);
    const yokeGeo = trackGeo(new THREE.TubeGeometry(yokeZCurve, 28, 0.044, 12, false));
    const yoke = new THREE.Mesh(yokeGeo, titaniumMat);
    yoke.position.y = -0.14;
    yoke.castShadow = true;
    sideGroup.add(yoke);
    registerExplode(yoke, side * 0.74, 0.08, -0.22, 0, 0, side * -0.06, 0.1, 0.9);

    // Earcup axial stack — monotonic outer-to-inner peel with ~0.30 uniform clearance
    const cupGroup = new THREE.Group();
    cupGroup.position.set(side * 1.05, -0.42, 0);
    cupGroup.rotation.z = side * -0.14;
    cupGroup.rotation.y = side * -0.08;

    const guideGeo = trackGeo(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(side * -0.46, 0, 0),
        new THREE.Vector3(side * 3.28, 0, 0),
      ]),
    );
    const guideLine = new THREE.Line(guideGeo, guideLineMat);
    guideLine.computeLineDistances();
    guideLine.visible = false;
    cupGroup.add(guideLine);
    guideLines.push(guideLine);

    // Layer 1 (Innermost): Memory-Foam Oval Ear Cushion (-0.22 -> -0.46)
    const cushion = new THREE.Mesh(cushionGeo, cushionMat);
    cushion.position.x = side * -0.22;
    cushion.castShadow = true;
    cushion.receiveShadow = true;
    cupGroup.add(cushion);
    registerExplode(cushion, side * -0.24, 0, 0, 0, 0, 0, 0.2, 0.98);

    // Layer 2: Inner Acoustic Scrim & Trim Ring (-0.135 -> -0.155)
    const scrimGroup = new THREE.Group();
    scrimGroup.position.x = side * -0.135;

    const scrimGeo = trackGeo(new THREE.CircleGeometry(0.54, 32));
    scrimGeo.rotateY(side === 1 ? -Math.PI / 2 : Math.PI / 2);
    scrimGeo.scale(1, 1.22, 0.94);
    scrimGroup.add(new THREE.Mesh(scrimGeo, scrimMat));

    const driverRing = new THREE.Mesh(driverRingGeo, titaniumMat);
    driverRing.position.x = side * 0.008;
    scrimGroup.add(driverRing);

    cupGroup.add(scrimGroup);
    registerExplode(scrimGroup, side * -0.02, 0, 0, 0, 0, 0, 0.18, 0.96);

    // Layer 3: Ported Acoustic Baffle Chamber Ring (-0.04 -> +0.15)
    const baffleGroup = new THREE.Group();
    baffleGroup.position.x = side * -0.04;
    baffleGroup.add(new THREE.Mesh(baffleRingGeo, surroundMat));
    baffleGroup.add(new THREE.Mesh(baffleRimGeo, titaniumMat));

    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const port = new THREE.Mesh(portGeo, chromeMat);
      port.position.set(0, Math.sin(a) * 0.62, Math.cos(a) * 0.5);
      baffleGroup.add(port);
    }

    cupGroup.add(baffleGroup);
    registerExplode(baffleGroup, side * 0.19, 0, 0, 0, 0, 0, 0.16, 0.94);

    // Layer 4: 45mm Beryllium-Coated Dynamic Driver & Basket (+0.04 -> +0.46)
    const driverGroup = new THREE.Group();
    driverGroup.position.x = side * 0.04;
    driverGroup.add(new THREE.Mesh(basketGeo, titaniumMat));

    const flange = new THREE.Mesh(flangeGeo, flangeMat);
    flange.position.x = side * -0.028;
    driverGroup.add(flange);

    const surround = new THREE.Mesh(surroundGeo, surroundMat);
    surround.position.x = side * -0.02;
    driverGroup.add(surround);

    const coneGeo = trackGeo(new THREE.ConeGeometry(0.31, 0.14, 36, 1, true));
    coneGeo.rotateZ(side === 1 ? -Math.PI / 2 : Math.PI / 2);
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.x = side * 0.03;
    driverGroup.add(cone);

    const domeGeo = trackGeo(
      new THREE.SphereGeometry(0.115, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    );
    domeGeo.rotateZ(side === 1 ? Math.PI / 2 : -Math.PI / 2);
    const dome = new THREE.Mesh(domeGeo, diaphragmMat);
    dome.position.x = side * -0.02;
    driverGroup.add(dome);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const bolt = new THREE.Mesh(boltGeo, chromeMat);
      bolt.position.set(side * -0.032, Math.sin(a) * 0.425, Math.cos(a) * 0.425);
      driverGroup.add(bolt);
    }

    cupGroup.add(driverGroup);
    registerExplode(driverGroup, side * 0.42, 0, 0, 0, 0, 0, 0.14, 0.92);

    // Layer 5: Metallic Copper Voice Coil (+0.11 -> +0.77)
    const coilGroup = new THREE.Group();
    coilGroup.position.x = side * 0.11;
    coilGroup.add(new THREE.Mesh(coilGeo, copperMat));
    coilGroup.add(new THREE.Mesh(coilFormerGeo, surroundMat));

    const coilRingFront = new THREE.Mesh(coilRingGeo, copperMat);
    coilRingFront.position.x = side * -0.065;
    coilGroup.add(coilRingFront);

    const coilRingBack = new THREE.Mesh(coilRingGeo, copperMat);
    coilRingBack.position.x = side * 0.065;
    coilGroup.add(coilRingBack);

    cupGroup.add(coilGroup);
    registerExplode(coilGroup, side * 0.66, 0, 0, 0, 0, 0, 0.12, 0.9);

    // Layer 6: Neodymium N52 Ring Magnet Assembly (+0.17 -> +1.09)
    const magnetGroup = new THREE.Group();
    magnetGroup.position.x = side * 0.17;
    magnetGroup.add(new THREE.Mesh(magOuterGeo, magnetMat));

    const magPlate = new THREE.Mesh(magPlateGeo, chromeMat);
    magPlate.position.x = side * 0.048;
    magnetGroup.add(magPlate);

    cupGroup.add(magnetGroup);
    registerExplode(magnetGroup, side * 0.92, 0, 0, 0, 0, 0, 0.1, 0.88);

    // Layer 7: Circular Audio PCB Motherboard (+0.23 -> +1.41)
    const pcbGroup = new THREE.Group();
    pcbGroup.position.x = side * 0.23;
    pcbGroup.add(new THREE.Mesh(pcbGeo, pcbMat));

    const dac = new THREE.Mesh(dacGeo, chipMat);
    dac.position.set(side * -0.024, 0.06, 0);
    pcbGroup.add(dac);

    const osc = new THREE.Mesh(oscGeo, goldMat);
    osc.position.set(side * -0.022, -0.18, 0.12);
    pcbGroup.add(osc);

    const capPositions: [number, number][] = [
      [-0.22, -0.12],
      [0.26, 0.14],
      [0.24, -0.15],
      [-0.08, 0.3],
      [0.08, -0.3],
    ];
    for (const [cy, cz] of capPositions) {
      const cap = new THREE.Mesh(capGeo, cy > 0 ? goldMat : chromeMat);
      cap.position.set(side * -0.022, cy, cz);
      pcbGroup.add(cap);
    }

    const pcbRim = new THREE.Mesh(pcbRimGeo, goldMat);
    pcbRim.position.x = side * -0.012;
    pcbGroup.add(pcbRim);

    cupGroup.add(pcbGroup);
    registerExplode(pcbGroup, side * 1.18, 0, 0, 0, 0, 0, 0.08, 0.86);

    // Layer 8: Li-Po Battery Cell (Left) / ANC DSP Shield (Right) (+0.285 -> +1.725)
    const powerGroup = new THREE.Group();
    powerGroup.position.x = side * 0.285;

    if (side === -1) {
      const cellGeo = trackGeo(new THREE.BoxGeometry(0.055, 0.62, 0.42));
      powerGroup.add(new THREE.Mesh(cellGeo, batteryMat));

      const bandGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.14, 0.43));
      const band = new THREE.Mesh(bandGeo, surroundMat);
      band.position.y = -0.14;
      powerGroup.add(band);

      const tabGeo = trackGeo(new THREE.BoxGeometry(0.025, 0.065, 0.055));
      for (const tz of [-0.08, 0.08]) {
        const tab = new THREE.Mesh(tabGeo, goldMat);
        tab.position.set(0, 0.34, tz);
        powerGroup.add(tab);
      }
    } else {
      const dspBaseGeo = trackGeo(new THREE.BoxGeometry(0.048, 0.52, 0.4));
      powerGroup.add(new THREE.Mesh(dspBaseGeo, chipMat));

      const shieldGeo = trackGeo(new THREE.BoxGeometry(0.036, 0.38, 0.28));
      const shield = new THREE.Mesh(shieldGeo, chromeMat);
      shield.position.set(-0.024, 0.02, 0);
      powerGroup.add(shield);

      const flexStripGeo = trackGeo(new THREE.BoxGeometry(0.018, 0.14, 0.1));
      const flexStrip = new THREE.Mesh(flexStripGeo, copperMat);
      flexStrip.position.set(-0.02, -0.25, -0.05);
      powerGroup.add(flexStrip);
    }

    cupGroup.add(powerGroup);
    registerExplode(powerGroup, side * 1.44, 0, 0, 0, 0, 0, 0.06, 0.84);

    // Layer 9: Sculpted Ear Cup Shell (+0 -> +2.24; inner cavity sits cleanly at +2.06!)
    const shellGroup = new THREE.Group();

    for (const zSign of [-1, 1]) {
      const pin = new THREE.Mesh(pinGeo, chromeMat);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(side * 0.21, 0.22, zSign * 0.72);
      shellGroup.add(pin);
    }

    const shellGeo = trackGeo(new THREE.LatheGeometry(shellProfile, 40));
    shellGeo.rotateZ(side === 1 ? -Math.PI / 2 : Math.PI / 2);
    shellGeo.scale(1.0, 1.18, 0.96);
    const cupShell = new THREE.Mesh(shellGeo, shellMat);
    cupShell.castShadow = true;
    cupShell.receiveShadow = true;
    shellGroup.add(cupShell);

    const accentRing = new THREE.Mesh(accentRingGeo, accentMat);
    accentRing.position.x = side * 0.31;
    shellGroup.add(accentRing);

    if (side === 1) {
      const crownGroup = new THREE.Group();
      crownGroup.position.set(0.28, 0.38, -0.58);
      crownGroup.rotation.set(0.65, 0.35, -0.3);

      const crownBaseGeo = trackGeo(new THREE.CylinderGeometry(0.115, 0.125, 0.06, 20));
      crownGroup.add(new THREE.Mesh(crownBaseGeo, shellMat));

      const crownDialGeo = trackGeo(new THREE.CylinderGeometry(0.095, 0.095, 0.1, 20));
      const crownDial = new THREE.Mesh(crownDialGeo, chromeMat);
      crownDial.position.y = 0.055;
      crownGroup.add(crownDial);

      const crownCapGeo = trackGeo(new THREE.CylinderGeometry(0.072, 0.072, 0.016, 20));
      const crownCap = new THREE.Mesh(crownCapGeo, accentMat);
      crownCap.position.y = 0.106;
      crownGroup.add(crownCap);

      shellGroup.add(crownGroup);

      const ancGeo = trackGeo(new THREE.BoxGeometry(0.07, 0.22, 0.045));
      const ancBtn = new THREE.Mesh(ancGeo, titaniumMat);
      ancBtn.position.set(0.26, -0.18, -0.71);
      ancBtn.rotation.y = -0.32;
      shellGroup.add(ancBtn);

      const portGeo = trackGeo(new THREE.BoxGeometry(0.09, 0.03, 0.16));
      const portMesh = new THREE.Mesh(portGeo, scrimMat);
      portMesh.position.set(0.16, -0.94, 0.0);
      shellGroup.add(portMesh);
    }

    cupGroup.add(shellGroup);
    registerExplode(shellGroup, side * 2.24, 0, 0, 0, 0, 0, 0.04, 0.82);

    // Layer 10: Machined Titanium Chamfer Ring (+0.49 -> +3.03)
    const outerRing = new THREE.Mesh(outerRingGeo, titaniumMat);
    outerRing.position.x = side * 0.49;
    cupGroup.add(outerRing);
    registerExplode(outerRing, side * 2.54, 0, 0, 0, 0, 0, 0.02, 0.8);

    // Layer 11 (Outermost): Acoustic Micro-Mesh Plate (+0.485 -> +3.265)
    const plate = new THREE.Mesh(plateGeo, meshMat);
    plate.position.x = side * 0.485;
    cupGroup.add(plate);
    registerExplode(plate, side * 2.78, 0, 0, 0, 0, 0, 0.0, 0.78);

    sideGroup.add(cupGroup);
    return sideGroup;
  };

  root.add(buildEarAssembly(-1));
  root.add(buildEarAssembly(1));

  root.position.y = 0.06;

  let lastAppliedProgress = -1;

  const setExplodeProgress = (rawProgress: number, delta = 0.016) => {
    const p = Math.max(0, Math.min(1, rawProgress));
    const dt = Math.min(delta, 0.05);
    const microLerp = 1 - Math.exp(-22 * dt);

    // Skip expensive transform writes when fully settled at unchanged progress
    if (Math.abs(p - lastAppliedProgress) < 0.00005 && (p === 0 || p === 1)) {
      let settled = true;
      for (let i = 0; i < explodeParts.length; i++) {
        const part = explodeParts[i];
        const target = p === 0 ? 0 : 1;
        if (Math.abs(part.currentLocalT - target) > 0.0004) {
          settled = false;
          break;
        }
      }
      if (settled) return;
    }

    lastAppliedProgress = p;

    for (let i = 0; i < explodeParts.length; i++) {
      const part = explodeParts[i];
      const local = (p - part.start) / (part.end - part.start);
      const targetT = smootherStep(local);
      part.currentLocalT =
        dt > 0 ? THREE.MathUtils.lerp(part.currentLocalT, targetT, microLerp) : targetT;
      if (Math.abs(part.currentLocalT - targetT) < 0.0003) {
        part.currentLocalT = targetT;
      }
      const t = part.currentLocalT;

      part.object.position.lerpVectors(part.restPos, part.explodePos, t);
      part.object.rotation.set(
        THREE.MathUtils.lerp(part.restRot.x, part.explodeRot.x, t),
        THREE.MathUtils.lerp(part.restRot.y, part.explodeRot.y, t),
        THREE.MathUtils.lerp(part.restRot.z, part.explodeRot.z, t),
      );
    }

    const lineFade = smootherStep((p - 0.14) / 0.34);
    guideLineMat.opacity = lineFade * 0.22;
    const showLines = lineFade > 0.005;
    for (let i = 0; i < guideLines.length; i++) {
      guideLines[i].visible = showLines;
    }
  };

  setExplodeProgress(0, 0);

  const applyFinish = (finish: ProductFinish) => {
    targetShellColor.set(finish.shellColor);
    targetCushionColor.set(finish.cushionColor);
    targetAccentColor.set(finish.accentColor);
    targetMetalness = finish.metalness;
    targetRoughness = finish.roughness;
  };

  const updateMaterials = (delta: number) => {
    const dt = Math.min(delta, 0.08);
    const factor = 1 - Math.exp(-8.5 * dt);
    shellMat.color.lerp(targetShellColor, factor);
    cushionMat.color.lerp(targetCushionColor, factor);
    accentMat.color.lerp(targetAccentColor, factor);
    accentMat.emissive.lerp(targetAccentColor, factor);
    shellMat.metalness = THREE.MathUtils.lerp(shellMat.metalness, targetMetalness, factor);
    shellMat.roughness = THREE.MathUtils.lerp(shellMat.roughness, targetRoughness, factor);
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return { group: root, applyFinish, updateMaterials, setExplodeProgress, dispose };
}
