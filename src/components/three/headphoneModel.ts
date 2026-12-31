import * as THREE from 'three';
import type { ProductFinish } from '../../types/store';

export interface ProceduralProductRig {
  group: THREE.Group;
  applyFinish: (finish: ProductFinish, maxAnisotropy?: number) => void;
  updateAccentTargets: (delta: number) => void;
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
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Subtle deterministic organic grain for memory-foam leatherette
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 1.4;
    const shade = 105 + Math.floor(rand() * 48);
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
  const size = 256;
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
    const v = 128 + Math.floor((rand() - 0.5) * 44);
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

export function createHeadphoneModel(
  initialFinish: ProductFinish,
  maxAnisotropy = 4,
): ProceduralProductRig {
  const root = new THREE.Group();
  root.name = 'nexora_aura_one_headphone';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const meshTex = createMicroMeshTexture(maxAnisotropy);
  const leatherBump = createLeatherGrainTexture(maxAnisotropy);
  const brushedBump = createBrushedMetalTexture(maxAnisotropy);
  textures.push(meshTex.map, meshTex.bumpMap, leatherBump, brushedBump);

  // Target colors for smooth material finish morphing
  const targetShellColor = new THREE.Color(initialFinish.shellColor);
  const targetCushionColor = new THREE.Color(initialFinish.cushionColor);
  const targetAccentColor = new THREE.Color(initialFinish.accentColor);
  let targetMetalness = initialFinish.metalness;
  let targetRoughness = initialFinish.roughness;

  // Primary Anodized Shell Material
  const shellMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialFinish.shellColor),
      metalness: initialFinish.metalness,
      roughness: initialFinish.roughness,
      clearcoat: 0.45,
      clearcoatRoughness: 0.25,
      bumpMap: brushedBump,
      bumpScale: 0.0025,
    }),
  );

  // Secondary Brushed Titanium (yokes, sliders, crown, hinge caps)
  const titaniumMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#6b7280'),
      metalness: 0.94,
      roughness: 0.22,
      anisotropy: 0.75,
      anisotropyRotation: Math.PI / 2,
      bumpMap: brushedBump,
      bumpScale: 0.003,
    }),
  );

  // Dark Machined Chrome Accent Trim
  const chromeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#9ca3af'),
      metalness: 0.98,
      roughness: 0.14,
    }),
  );

  // Plush Memory-Foam Leatherette (high roughness delta vs metallic shells)
  const cushionMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialFinish.cushionColor),
      metalness: 0.02,
      roughness: 0.84,
      sheen: 0.45,
      sheenRoughness: 0.68,
      sheenColor: new THREE.Color('#3b4254'),
      bumpMap: leatherBump,
      bumpScale: 0.006,
    }),
  );

  // Acoustic Micro-Mesh Plate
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

  // Inner Driver Scrim
  const scrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0c0d11'),
      metalness: 0.05,
      roughness: 0.92,
    }),
  );

  // Whisper-thin Brushed Silver / Steel Accent Ring
  const accentLedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialFinish.accentColor),
      emissive: new THREE.Color(initialFinish.accentColor),
      emissiveIntensity: 0.65,
      metalness: 0.75,
      roughness: 0.22,
    }),
  );

  // ------------------------------------------------------------------
  // 1. Sculpted Headband Arch (Outer Band + Twin Titanium Rails + Pad)
  // ------------------------------------------------------------------
  const headbandGroup = new THREE.Group();
  headbandGroup.name = 'headband_assembly';

  const makeArchCurve = (radiusX: number, radiusY: number, startAngle: number, endAngle: number, zOffset = 0) => {
    const pts: THREE.Vector3[] = [];
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = startAngle + (endAngle - startAngle) * t;
      pts.push(new THREE.Vector3(Math.cos(a) * radiusX, Math.sin(a) * radiusY, zOffset));
    }
    return new THREE.CatmullRomCurve3(pts);
  };

  // Outer sculpted shell arch (slightly flattened oval cross-section)
  const outerArchCurve = makeArchCurve(1.42, 1.48, Math.PI * 0.14, Math.PI * 0.86);
  const outerArchGeo = trackGeo(new THREE.TubeGeometry(outerArchCurve, 64, 0.175, 24, false));
  outerArchGeo.scale(1, 1, 1.65);
  const outerArch = new THREE.Mesh(outerArchGeo, shellMat);
  outerArch.position.y = 0.24;
  outerArch.castShadow = true;
  outerArch.receiveShadow = true;
  headbandGroup.add(outerArch);

  // Twin parallel brushed titanium upper spine rails
  for (const zOff of [-0.17, 0.17]) {
    const railCurve = makeArchCurve(1.52, 1.58, Math.PI * 0.16, Math.PI * 0.84, zOff);
    const railGeo = trackGeo(new THREE.TubeGeometry(railCurve, 56, 0.028, 12, false));
    const rail = new THREE.Mesh(railGeo, titaniumMat);
    rail.position.y = 0.26;
    rail.castShadow = true;
    headbandGroup.add(rail);
  }

  // Hairline metallic center crest strip on top of headband
  const crestCurve = makeArchCurve(1.55, 1.61, Math.PI * 0.28, Math.PI * 0.72, 0);
  const crestGeo = trackGeo(new THREE.TubeGeometry(crestCurve, 40, 0.014, 8, false));
  const crest = new THREE.Mesh(crestGeo, accentLedMat);
  crest.position.y = 0.28;
  headbandGroup.add(crest);

  // Inner plush memory-foam headband suspension pad
  const padCurve = makeArchCurve(1.26, 1.32, Math.PI * 0.24, Math.PI * 0.76);
  const padGeo = trackGeo(new THREE.TubeGeometry(padCurve, 48, 0.135, 20, false));
  padGeo.scale(1, 1, 1.55);
  const headPad = new THREE.Mesh(padGeo, cushionMat);
  headPad.position.y = 0.21;
  headPad.castShadow = true;
  headPad.receiveShadow = true;
  headbandGroup.add(headPad);

  root.add(headbandGroup);

  // ------------------------------------------------------------------
  // 2. Left & Right Ear Cup Assemblies
  // ------------------------------------------------------------------
  const buildEarAssembly = (side: -1 | 1) => {
    const sideGroup = new THREE.Group();
    sideGroup.name = side === -1 ? 'left_ear_assembly' : 'right_ear_assembly';

    // Slider housing collar where headband meets titanium telescoping arm
    const collarGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.145, 0.34, 24));
    collarGeo.scale(0.85, 1, 1.55);
    const collar = new THREE.Mesh(collarGeo, titaniumMat);
    collar.position.set(side * 1.29, 0.78, 0);
    collar.rotation.z = side * 0.26;
    collar.castShadow = true;
    sideGroup.add(collar);

    // Subtle anodized bezel ring on collar
    const collarTrimGeo = trackGeo(new THREE.TorusGeometry(0.165, 0.012, 12, 28));
    collarTrimGeo.scale(0.85, 1.55, 1);
    const collarTrim = new THREE.Mesh(collarTrimGeo, chromeMat);
    collarTrim.rotation.x = Math.PI / 2;
    collarTrim.rotation.y = side * -0.26;
    collarTrim.position.set(side * 1.32, 0.62, 0);
    sideGroup.add(collarTrim);

    // Telescoping dark titanium arm
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 1.31, 0.64, 0),
      new THREE.Vector3(side * 1.36, 0.28, 0),
      new THREE.Vector3(side * 1.34, -0.1, 0),
    ]);
    const armGeo = trackGeo(new THREE.TubeGeometry(armCurve, 24, 0.056, 16, false));
    armGeo.scale(1, 1, 1.5);
    const arm = new THREE.Mesh(armGeo, titaniumMat);
    arm.castShadow = true;
    sideGroup.add(arm);

    // Sculpted C-Yoke Fork connecting arm to earcup outer pivots
    const yokeZCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 1.28, -0.05, -0.78),
      new THREE.Vector3(side * 1.38, -0.02, -0.45),
      new THREE.Vector3(side * 1.39, 0.06, 0),
      new THREE.Vector3(side * 1.38, -0.02, 0.45),
      new THREE.Vector3(side * 1.28, -0.05, 0.78),
    ]);
    const yokeGeo = trackGeo(new THREE.TubeGeometry(yokeZCurve, 36, 0.044, 14, false));
    const yoke = new THREE.Mesh(yokeGeo, titaniumMat);
    yoke.position.y = -0.14;
    yoke.castShadow = true;
    sideGroup.add(yoke);

    // Earcup pivot group (angled ergonomically inward)
    const cupGroup = new THREE.Group();
    cupGroup.position.set(side * 1.05, -0.42, 0);
    cupGroup.rotation.z = side * -0.14;
    cupGroup.rotation.y = side * -0.08;

    // Pivot joint caps on front & rear of cup
    for (const zSign of [-1, 1]) {
      const pinGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.068, 0.08, 20));
      const pin = new THREE.Mesh(pinGeo, chromeMat);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(side * 0.21, 0.22, zSign * 0.72);
      cupGroup.add(pin);
    }

    // Outer Sculpted Ear Cup Shell via LatheGeometry (rich curved industrial chamfer)
    const profile: THREE.Vector2[] = [
      new THREE.Vector2(0.005, 0.5),
      new THREE.Vector2(0.46, 0.49),
      new THREE.Vector2(0.68, 0.42),
      new THREE.Vector2(0.79, 0.28),
      new THREE.Vector2(0.82, 0.1),
      new THREE.Vector2(0.8, -0.1),
      new THREE.Vector2(0.74, -0.18),
      new THREE.Vector2(0.005, -0.18),
    ];
    const shellGeo = trackGeo(new THREE.LatheGeometry(profile, 48));
    // Orient lathe along X axis so flat cushion faces inward
    shellGeo.rotateZ(side === 1 ? -Math.PI / 2 : Math.PI / 2);
    shellGeo.scale(1.0, 1.18, 0.96);
    const cupShell = new THREE.Mesh(shellGeo, shellMat);
    cupShell.castShadow = true;
    cupShell.receiveShadow = true;
    cupGroup.add(cupShell);

    // Outer Acoustic Micro-Mesh Plate inset on the cup exterior
    const plateGeo = trackGeo(new THREE.CylinderGeometry(0.56, 0.58, 0.055, 48));
    plateGeo.rotateZ(Math.PI / 2);
    plateGeo.scale(1, 1.18, 0.96);
    const plate = new THREE.Mesh(plateGeo, meshMat);
    plate.position.x = side * 0.485;
    cupGroup.add(plate);

    // Machined Chamfer Ring framing the outer acoustic plate
    const outerRingGeo = trackGeo(new THREE.TorusGeometry(0.57, 0.024, 16, 64));
    outerRingGeo.rotateY(Math.PI / 2);
    outerRingGeo.scale(1, 1.18, 0.96);
    const outerRing = new THREE.Mesh(outerRingGeo, titaniumMat);
    outerRing.position.x = side * 0.49;
    cupGroup.add(outerRing);

    // Hairline Electric Blue / Violet LED Ring nestled cleanly in the chamfer
    const ledRingGeo = trackGeo(new THREE.TorusGeometry(0.755, 0.011, 12, 72));
    ledRingGeo.rotateY(Math.PI / 2);
    ledRingGeo.scale(1, 1.18, 0.96);
    const ledRing = new THREE.Mesh(ledRingGeo, accentLedMat);
    ledRing.position.x = side * 0.31;
    cupGroup.add(ledRing);

    // Plush Memory-Foam Oval Ear Cushion
    const cushionGeo = trackGeo(new THREE.TorusGeometry(0.56, 0.245, 28, 64));
    cushionGeo.rotateY(Math.PI / 2);
    cushionGeo.scale(0.92, 1.24, 0.96);
    const cushion = new THREE.Mesh(cushionGeo, cushionMat);
    cushion.position.x = side * -0.22;
    cushion.castShadow = true;
    cushion.receiveShadow = true;
    cupGroup.add(cushion);

    // Inner Acoustic Driver Scrim
    const scrimGeo = trackGeo(new THREE.CircleGeometry(0.54, 36));
    scrimGeo.rotateY(side === 1 ? -Math.PI / 2 : Math.PI / 2);
    scrimGeo.scale(1, 1.22, 0.94);
    const scrim = new THREE.Mesh(scrimGeo, scrimMat);
    scrim.position.x = side * -0.14;
    cupGroup.add(scrim);

    // Inner metallic driver acoustic ring subtly visible inside ear cup
    const driverRingGeo = trackGeo(new THREE.TorusGeometry(0.28, 0.016, 10, 36));
    driverRingGeo.rotateY(Math.PI / 2);
    const driverRing = new THREE.Mesh(driverRingGeo, titaniumMat);
    driverRing.position.x = side * -0.13;
    cupGroup.add(driverRing);

    // Right Earcup Controls: Knurled Rotary Crown + ANC Tactile Bar + USB-C Port
    if (side === 1) {
      const crownGroup = new THREE.Group();
      crownGroup.position.set(0.28, 0.38, -0.58);
      crownGroup.rotation.set(0.65, 0.35, -0.3);

      const crownBaseGeo = trackGeo(new THREE.CylinderGeometry(0.115, 0.125, 0.06, 24));
      const crownBase = new THREE.Mesh(crownBaseGeo, shellMat);
      crownGroup.add(crownBase);

      const crownDialGeo = trackGeo(new THREE.CylinderGeometry(0.095, 0.095, 0.1, 24));
      const crownDial = new THREE.Mesh(crownDialGeo, chromeMat);
      crownDial.position.y = 0.055;
      crownGroup.add(crownDial);

      const crownCapGeo = trackGeo(new THREE.CylinderGeometry(0.072, 0.072, 0.016, 24));
      const crownCap = new THREE.Mesh(crownCapGeo, accentLedMat);
      crownCap.position.y = 0.106;
      crownGroup.add(crownCap);

      cupGroup.add(crownGroup);

      // Sleek rectangular ANC button on rear rim
      const ancGeo = trackGeo(new THREE.BoxGeometry(0.07, 0.22, 0.045));
      const ancBtn = new THREE.Mesh(ancGeo, titaniumMat);
      ancBtn.position.set(0.26, -0.18, -0.71);
      ancBtn.rotation.y = -0.32;
      cupGroup.add(ancBtn);

      // USB-C port recess at bottom edge
      const portGeo = trackGeo(new THREE.BoxGeometry(0.09, 0.03, 0.16));
      const portMesh = new THREE.Mesh(portGeo, scrimMat);
      portMesh.position.set(0.16, -0.94, 0.0);
      cupGroup.add(portMesh);
    }

    sideGroup.add(cupGroup);
    return sideGroup;
  };

  root.add(buildEarAssembly(-1));
  root.add(buildEarAssembly(1));

  // Center pivot visually around (0, 0, 0)
  root.position.y = 0.05;
  // Hero three-quarter presentation angle
  root.rotation.set(0.08, -0.44, 0.04);

  const applyFinish = (finish: ProductFinish) => {
    targetShellColor.set(finish.shellColor);
    targetCushionColor.set(finish.cushionColor);
    targetAccentColor.set(finish.accentColor);
    targetMetalness = finish.metalness;
    targetRoughness = finish.roughness;
  };

  const updateAccentTargets = (delta: number) => {
    const dt = Math.min(delta, 0.1);
    const factor = 1 - Math.exp(-8 * dt);
    shellMat.color.lerp(targetShellColor, factor);
    cushionMat.color.lerp(targetCushionColor, factor);
    accentLedMat.color.lerp(targetAccentColor, factor);
    accentLedMat.emissive.lerp(targetAccentColor, factor);
    shellMat.metalness = THREE.MathUtils.lerp(shellMat.metalness, targetMetalness, factor);
    shellMat.roughness = THREE.MathUtils.lerp(shellMat.roughness, targetRoughness, factor);
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return { group: root, applyFinish, updateAccentTargets, dispose };
}
