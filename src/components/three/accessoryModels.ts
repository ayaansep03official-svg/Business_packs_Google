import * as THREE from 'three';
import type { ProductFinish } from '../../types/store';
import type { ProceduralProductRig } from './headphoneModel';

function createAcousticFabricTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#262934';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 6) {
    for (let x = 0; x < size; x += 6) {
      const alt = ((x + y) / 6) % 2 === 0;
      ctx.fillStyle = alt ? '#363b4a' : '#181a22';
      ctx.fillRect(x, y, 4, 2);
      ctx.fillRect(x + 2, y + 3, 2, 3);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSpeakerModel(
  initialFinish: ProductFinish,
  maxAnisotropy = 4,
): ProceduralProductRig {
  const root = new THREE.Group();
  root.name = 'nexora_monolith_speaker';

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

  const fabricMap = createAcousticFabricTexture(maxAnisotropy);
  textures.push(fabricMap);

  const targetShellColor = new THREE.Color(initialFinish.shellColor);
  const targetAccentColor = new THREE.Color(initialFinish.accentColor);
  let targetMetalness = initialFinish.metalness;
  let targetRoughness = initialFinish.roughness;

  const bodyMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialFinish.shellColor),
      map: fabricMap,
      roughness: 0.85,
      metalness: 0.08,
      sheen: 0.5,
      sheenColor: new THREE.Color('#475569'),
    }),
  );

  const metalMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialFinish.shellColor),
      metalness: initialFinish.metalness,
      roughness: initialFinish.roughness,
      clearcoat: 0.4,
    }),
  );

  const glassTopMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#090a0e'),
      metalness: 0.25,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    }),
  );

  const accentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialFinish.accentColor),
      emissive: new THREE.Color(initialFinish.accentColor),
      emissiveIntensity: 0.62,
      metalness: 0.72,
      roughness: 0.22,
    }),
  );

  const trimRingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#9ca3af'),
      metalness: 0.95,
      roughness: 0.2,
    }),
  );

  // Machined aluminum pedestal base
  const baseGeo = trackGeo(new THREE.CylinderGeometry(0.95, 1.0, 0.36, 64));
  const base = new THREE.Mesh(baseGeo, metalMat);
  base.position.y = -1.2;
  base.castShadow = true;
  base.receiveShadow = true;
  root.add(base);

  // Hairline recessed divider glow
  const lowerGlowGeo = trackGeo(new THREE.TorusGeometry(0.955, 0.016, 12, 72));
  lowerGlowGeo.rotateX(Math.PI / 2);
  const lowerGlow = new THREE.Mesh(lowerGlowGeo, accentMat);
  lowerGlow.position.y = -1.015;
  root.add(lowerGlow);

  // Seamless sculpted cylindrical acoustic body (Lathe with subtle barrel taper)
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, -1.0),
    new THREE.Vector2(0.94, -1.0),
    new THREE.Vector2(0.98, -0.3),
    new THREE.Vector2(0.97, 0.55),
    new THREE.Vector2(0.91, 1.15),
    new THREE.Vector2(0.84, 1.24),
    new THREE.Vector2(0.01, 1.24),
  ];
  const shellGeo = trackGeo(new THREE.LatheGeometry(pts, 64));
  const shell = new THREE.Mesh(shellGeo, bodyMat);
  shell.castShadow = true;
  shell.receiveShadow = true;
  root.add(shell);

  // Brushed aluminum upper crown bezel
  const bezelGeo = trackGeo(new THREE.TorusGeometry(0.86, 0.045, 16, 64));
  bezelGeo.rotateX(Math.PI / 2);
  const bezel = new THREE.Mesh(bezelGeo, trimRingMat);
  bezel.position.y = 1.22;
  root.add(bezel);

  // Gloss obsidian top touch surface
  const topGeo = trackGeo(new THREE.CylinderGeometry(0.83, 0.83, 0.03, 64));
  const top = new THREE.Mesh(topGeo, glassTopMat);
  top.position.y = 1.24;
  root.add(top);

  // Top illuminated acoustic halo ring
  const haloGeo = trackGeo(new THREE.TorusGeometry(0.46, 0.016, 14, 64));
  haloGeo.rotateX(Math.PI / 2);
  const halo = new THREE.Mesh(haloGeo, accentMat);
  halo.position.y = 1.262;
  root.add(halo);

  // Subtle capacitive dot markers on top glass
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const dotGeo = trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.012, 16));
    const dot = new THREE.Mesh(dotGeo, trimRingMat);
    dot.position.set(Math.cos(a) * 0.64, 1.26, Math.sin(a) * 0.64);
    root.add(dot);
  }

  root.rotation.set(0.18, -0.35, 0);

  return {
    group: root,
    applyFinish: (finish: ProductFinish) => {
      targetShellColor.set(finish.shellColor);
      targetAccentColor.set(finish.accentColor);
      targetMetalness = finish.metalness;
      targetRoughness = finish.roughness;
    },
    updateAccentTargets: (delta: number) => {
      const f = 1 - Math.exp(-8 * Math.min(delta, 0.1));
      bodyMat.color.lerp(targetShellColor, f);
      metalMat.color.lerp(targetShellColor, f);
      accentMat.color.lerp(targetAccentColor, f);
      accentMat.emissive.lerp(targetAccentColor, f);
      metalMat.metalness = THREE.MathUtils.lerp(metalMat.metalness, targetMetalness, f);
      metalMat.roughness = THREE.MathUtils.lerp(metalMat.roughness, targetRoughness, f);
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function createMouseModel(
  initialFinish: ProductFinish,
  _maxAnisotropy = 4,
): ProceduralProductRig {
  const root = new THREE.Group();
  root.name = 'nexora_aero_mouse';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const targetShellColor = new THREE.Color(initialFinish.shellColor);
  const targetAccentColor = new THREE.Color(initialFinish.accentColor);
  let targetMetalness = initialFinish.metalness;
  let targetRoughness = initialFinish.roughness;

  const shellMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialFinish.shellColor),
      metalness: initialFinish.metalness,
      roughness: initialFinish.roughness,
      clearcoat: 0.35,
      clearcoatRoughness: 0.28,
    }),
  );

  const gripMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#101116'),
      metalness: 0.1,
      roughness: 0.85,
    }),
  );

  const wheelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#9ca3af'),
      metalness: 0.94,
      roughness: 0.22,
    }),
  );

  const accentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialFinish.accentColor),
      emissive: new THREE.Color(initialFinish.accentColor),
      emissiveIntensity: 0.62,
      metalness: 0.72,
      roughness: 0.22,
    }),
  );

  // Sculpted ergonomic body using deformed SphereGeometry
  const bodyGeo = trackGeo(new THREE.SphereGeometry(0.95, 48, 32));
  const pos = bodyGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    // Flatten underside
    if (y < 0) y *= 0.14;
    else y *= 0.68;
    // Elongate front-to-back along Z
    z *= 1.62;
    // Slight ergonomic waist taper and hump shifted slightly rearward
    const waist = 1 - 0.18 * Math.exp(-Math.pow((z + 0.1) * 1.4, 2));
    x *= 0.72 * waist;
    if (y > 0) {
      const hump = Math.exp(-Math.pow((z - 0.22) * 1.25, 2));
      y *= 0.68 + hump * 0.42;
    }
    pos.setXYZ(i, x, y, z);
  }
  bodyGeo.computeVertexNormals();
  const body = new THREE.Mesh(bodyGeo, shellMat);
  body.castShadow = true;
  body.receiveShadow = true;
  root.add(body);

  // Split seam accent groove between left/right click paddles
  const seamGeo = trackGeo(new THREE.BoxGeometry(0.032, 0.08, 0.95));
  const seam = new THREE.Mesh(seamGeo, gripMat);
  seam.position.set(0, 0.46, -0.78);
  seam.rotation.x = 0.26;
  root.add(seam);

  // Machined aluminum scroll wheel
  const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.11, 28));
  wheelGeo.rotateZ(Math.PI / 2);
  const wheel = new THREE.Mesh(wheelGeo, wheelMat);
  wheel.position.set(0, 0.46, -0.84);
  root.add(wheel);

  // Wheel center glowing ring
  const wheelGlowGeo = trackGeo(new THREE.TorusGeometry(0.142, 0.012, 10, 32));
  wheelGlowGeo.rotateY(Math.PI / 2);
  const wheelGlow = new THREE.Mesh(wheelGlowGeo, accentMat);
  wheelGlow.position.set(0, 0.46, -0.84);
  root.add(wheelGlow);

  // Side thumb buttons on left flank
  for (const zOff of [-0.28, 0.14]) {
    const sideBtnGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.075, 0.34));
    const btn = new THREE.Mesh(sideBtnGeo, wheelMat);
    btn.position.set(-0.62, 0.18, zOff);
    root.add(btn);
  }

  // Subtle front-to-rear base underglow strip
  const glowShape = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.56, -0.09, -0.85),
    new THREE.Vector3(-0.52, -0.09, 0),
    new THREE.Vector3(-0.52, -0.09, 0.9),
    new THREE.Vector3(0, -0.09, 1.38),
    new THREE.Vector3(0.52, -0.09, 0.9),
    new THREE.Vector3(0.52, -0.09, 0),
    new THREE.Vector3(0.56, -0.09, -0.85),
    new THREE.Vector3(0, -0.09, -1.36),
  ], true);
  const glowGeo = trackGeo(new THREE.TubeGeometry(glowShape, 64, 0.015, 8, true));
  const glowStrip = new THREE.Mesh(glowGeo, accentMat);
  root.add(glowStrip);

  // Subtle DPI bar indicator on back hump
  const dpiGeo = trackGeo(new THREE.BoxGeometry(0.12, 0.016, 0.03));
  const dpi = new THREE.Mesh(dpiGeo, accentMat);
  dpi.position.set(0, 0.62, 0.35);
  dpi.rotation.x = -0.35;
  root.add(dpi);

  // Dark matte base plate
  const plateGeo = trackGeo(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 36));
  plateGeo.scale(0.95, 1, 2.15);
  const plate = new THREE.Mesh(plateGeo, gripMat);
  plate.position.y = -0.11;
  root.add(plate);

  root.rotation.set(0.32, -0.6, 0.04);
  root.scale.setScalar(1.08);

  return {
    group: root,
    applyFinish: (finish: ProductFinish) => {
      targetShellColor.set(finish.shellColor);
      targetAccentColor.set(finish.accentColor);
      targetMetalness = finish.metalness;
      targetRoughness = finish.roughness;
    },
    updateAccentTargets: (delta: number) => {
      const f = 1 - Math.exp(-8 * Math.min(delta, 0.1));
      shellMat.color.lerp(targetShellColor, f);
      accentMat.color.lerp(targetAccentColor, f);
      accentMat.emissive.lerp(targetAccentColor, f);
      shellMat.metalness = THREE.MathUtils.lerp(shellMat.metalness, targetMetalness, f);
      shellMat.roughness = THREE.MathUtils.lerp(shellMat.roughness, targetRoughness, f);
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
