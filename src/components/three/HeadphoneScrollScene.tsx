import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import type { ProductFinish } from '../../types/store';
import {
  createExplodableHeadphoneModel,
  type ExplodableHeadphoneRig,
} from './explodedHeadphoneModel';

export interface ShowcaseTimelineState {
  /** Overall scroll progress [0..1] */
  progress: number;
  /** Headphone exploded progress [0..1] */
  explode: number;
  /** Horizontal stage framing: 0 = hero right-split, 1 = centered */
  centerBlend: number;
  /** Continuous base yaw (radians) */
  yaw: number;
  /** Continuous base pitch (radians) */
  pitch: number;
  /** Continuous base roll (radians) */
  roll: number;
  /** Camera elevation offset */
  camY: number;
  /** Camera zoom factor (0 = hero distance, 1 = exploded full width) */
  camZoomOut: number;
  /** Exit lift & soften progress [0..1] */
  exit: number;
}

export const INITIAL_TIMELINE_STATE: ShowcaseTimelineState = {
  progress: 0,
  explode: 0,
  centerBlend: 0,
  yaw: -0.46,
  pitch: 0.08,
  roll: 0.04,
  camY: 0.26,
  camZoomOut: 0,
  exit: 0,
};

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      const renderer = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL));
      if (/swiftshader|llvmpipe|software|mesa offscreen|subzero/i.test(renderer)) {
        return true;
      }
    }
    return false;
  } catch {
    return true;
  }
}

interface InnerSceneProps {
  finish: ProductFinish;
  timelineStateRef: MutableRefObject<ShowcaseTimelineState>;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  dragOffsetRef: MutableRefObject<{ yaw: number; pitch: number }>;
  isSoftwareGl: boolean;
  reducedMotion: boolean;
}

// Pre-allocated helpers to prevent GC allocations inside useFrame
const _tmpLookAt = new THREE.Vector3();

function StudioEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    return () => {
      if (scene.environment === envTarget.texture) {
        scene.environment = null;
      }
      envTarget.dispose();
    };
  }, [gl, scene]);

  return null;
}

function SoftboxLight({ isSoftwareGl }: { isSoftwareGl: boolean }) {
  const lightRef = useRef<THREE.RectAreaLight | null>(null);

  useEffect(() => {
    if (isSoftwareGl) return;
    RectAreaLightUniformsLib.init();
    if (lightRef.current) {
      lightRef.current.lookAt(0, 0, 0);
    }
  }, [isSoftwareGl]);

  if (isSoftwareGl) return null;

  return (
    <rectAreaLight
      ref={lightRef}
      args={['#e8edf5', 3.4, 7.5, 2.8]}
      position={[0, 4.6, 2.2]}
    />
  );
}

function FloorAtmosphere({
  timelineStateRef,
}: {
  timelineStateRef: MutableRefObject<ShowcaseTimelineState>;
}) {
  const shadowMeshRef = useRef<THREE.Mesh | null>(null);
  const ringInnerRef = useRef<THREE.Mesh | null>(null);
  const ringOuterRef = useRef<THREE.Mesh | null>(null);
  const motesRef = useRef<THREE.Points | null>(null);
  const smoothExplodeRef = useRef(0);

  const ringsGeo = useMemo(() => {
    return [
      new THREE.RingGeometry(2.35, 2.38, 84),
      new THREE.RingGeometry(3.45, 3.475, 84),
    ];
  }, []);

  const shadowTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 192;
    c.height = 192;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createRadialGradient(96, 96, 6, 96, 96, 94);
    grad.addColorStop(0, 'rgba(0,0,0,0.68)');
    grad.addColorStop(0.55, 'rgba(0,0,0,0.2)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 192, 192);
    return new THREE.CanvasTexture(c);
  }, []);

  const motesGeo = useMemo(() => {
    const count = 38;
    const pos = new Float32Array(count * 3);
    let seed = 77;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 11;
      pos[i * 3 + 1] = (rand() - 0.35) * 6;
      pos[i * 3 + 2] = (rand() - 0.5) * 5.5 - 1.5;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      ringsGeo.forEach((g) => g.dispose());
      shadowTex.dispose();
      motesGeo.dispose();
    };
  }, [ringsGeo, shadowTex, motesGeo]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = timelineStateRef.current;
    smoothExplodeRef.current = THREE.MathUtils.lerp(
      smoothExplodeRef.current,
      s.explode,
      1 - Math.exp(-10 * dt),
    );
    const e = smoothExplodeRef.current;

    if (shadowMeshRef.current) {
      shadowMeshRef.current.scale.set(1 + e * 0.42, 1 + e * 0.14, 1);
      const mat = shadowMeshRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, (1 - e * 0.35) * (1 - s.exit));
    }
    if (ringInnerRef.current) {
      const rScale = 1 + e * 0.24 + s.exit * 0.12;
      ringInnerRef.current.scale.set(rScale, rScale, 1);
      const mat = ringInnerRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.14 * (1 - s.exit));
    }
    if (ringOuterRef.current) {
      const rScale = 1 + e * 0.18 + s.exit * 0.18;
      ringOuterRef.current.scale.set(rScale, rScale, 1);
      const mat = ringOuterRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.07 * (1 - s.exit));
    }
    if (motesRef.current) {
      motesRef.current.rotation.y += dt * 0.012;
    }
  });

  return (
    <>
      <mesh ref={shadowMeshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.06, 0]}>
        <planeGeometry args={[7.4, 4.4]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>
      <mesh ref={ringInnerRef} geometry={ringsGeo[0]} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.05, 0]}>
        <meshBasicMaterial
          color="#64748b"
          transparent
          opacity={0.14}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={ringOuterRef} geometry={ringsGeo[1]} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.05, 0]}>
        <meshBasicMaterial
          color="#94a3b8"
          transparent
          opacity={0.07}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <points ref={motesRef} geometry={motesGeo}>
        <pointsMaterial
          color="#b8c7d9"
          size={0.022}
          transparent
          opacity={0.26}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </>
  );
}

function ExplodableHeadphoneActor({
  finish,
  timelineStateRef,
  pointerRef,
  dragOffsetRef,
  isSoftwareGl,
  reducedMotion,
}: InnerSceneProps) {
  const { gl, camera, size } = useThree();
  const clockRef = useRef(0);

  // Smoothly damped state mirroring the GSAP master timeline (single clean filter — zero double lag)
  const smoothPointer = useRef({ x: 0, y: 0 });
  const smoothDrag = useRef({ yaw: 0, pitch: 0 });
  const smoothPose = useRef({
    explode: 0,
    centerBlend: 0,
    yaw: INITIAL_TIMELINE_STATE.yaw,
    pitch: INITIAL_TIMELINE_STATE.pitch,
    roll: INITIAL_TIMELINE_STATE.roll,
    camY: INITIAL_TIMELINE_STATE.camY,
    camZoomOut: 0,
    exit: 0,
  });

  const rig = useMemo<ExplodableHeadphoneRig>(() => {
    const maxAniso = isSoftwareGl ? 1 : Math.min(8, gl.capabilities.getMaxAnisotropy());
    return createExplodableHeadphoneModel(finish, maxAniso);
    // Construct rig once; finish changes smoothly morph materials via applyFinish
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, isSoftwareGl]);

  useEffect(() => {
    rig.applyFinish(finish);
  }, [rig, finish]);

  useEffect(() => {
    return () => {
      rig.dispose();
    };
  }, [rig]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    clockRef.current += dt;

    const target = timelineStateRef.current;
    const pose = smoothPose.current;

    // Frame-rate independent damping synchronized with GSAP scrub
    const kPose = 1 - Math.exp(-15 * dt);
    const kInput = 1 - Math.exp(-9 * dt);

    pose.explode = THREE.MathUtils.lerp(pose.explode, target.explode, kPose);
    pose.centerBlend = THREE.MathUtils.lerp(pose.centerBlend, target.centerBlend, kPose);
    pose.yaw = THREE.MathUtils.lerp(pose.yaw, target.yaw, kPose);
    pose.pitch = THREE.MathUtils.lerp(pose.pitch, target.pitch, kPose);
    pose.roll = THREE.MathUtils.lerp(pose.roll, target.roll, kPose);
    pose.camY = THREE.MathUtils.lerp(pose.camY, target.camY, kPose);
    pose.camZoomOut = THREE.MathUtils.lerp(pose.camZoomOut, target.camZoomOut, kPose);
    pose.exit = THREE.MathUtils.lerp(pose.exit, target.exit, kPose);

    // Smooth mouse parallax & drag inertia so trackpads/wheels never jitter
    const targetPx = reducedMotion ? 0 : pointerRef.current.x;
    const targetPy = reducedMotion ? 0 : pointerRef.current.y;
    smoothPointer.current.x = THREE.MathUtils.lerp(smoothPointer.current.x, targetPx, kInput);
    smoothPointer.current.y = THREE.MathUtils.lerp(smoothPointer.current.y, targetPy, kInput);

    smoothDrag.current.yaw = THREE.MathUtils.lerp(
      smoothDrag.current.yaw,
      dragOffsetRef.current.yaw,
      kInput,
    );
    smoothDrag.current.pitch = THREE.MathUtils.lerp(
      smoothDrag.current.pitch,
      dragOffsetRef.current.pitch,
      kInput,
    );

    // Material finish morphing & staggered component explode interpolation
    rig.updateMaterials(dt);
    rig.setExplodeProgress(pose.explode, dt);

    // Dynamic responsive framing so full exploded assembly fits every aspect ratio
    const aspect = size.width / Math.max(1, size.height);
    const isWide = aspect >= 1.12;
    const portraitFactor = isWide ? 0 : Math.min(1, (1.12 - aspect) / 0.56);

    const heroX = isWide ? 1.06 : 0;
    const heroY = isWide ? 0.02 : 0.44;
    const modelX = THREE.MathUtils.lerp(heroX, 0, pose.centerBlend);
    const modelY =
      THREE.MathUtils.lerp(heroY, -0.02, pose.centerBlend) + pose.exit * 0.72;

    // Gentle weightless levitation that settles softly during exploded inspection & exit
    const floatAmp = reducedMotion
      ? 0
      : THREE.MathUtils.lerp(0.078, 0.022, pose.explode) * (1 - pose.exit);
    const floatY =
      Math.sin(clockRef.current * 1.1) * floatAmp +
      Math.sin(clockRef.current * 0.55) * (floatAmp * 0.28);

    rig.group.position.set(modelX, modelY + floatY, 0);

    // Fluid continuous scale across hero -> exploded -> reassembled -> exit
    const baseScale = isWide ? 0.98 : 0.74 + (1 - portraitFactor) * 0.1;
    const explodeScale = isWide ? 0.88 : 0.48 + (1 - portraitFactor) * 0.2;
    const exitScale = 1 - pose.exit * 0.14;
    const finalScale = THREE.MathUtils.lerp(baseScale, explodeScale, pose.explode) * exitScale;
    rig.group.scale.setScalar(finalScale);

    // Subtle organic breathing yaw layered onto GSAP timeline rotation
    const idleYaw = reducedMotion ? 0 : Math.sin(clockRef.current * 0.48) * 0.028 * (1 - pose.explode * 0.7);
    rig.group.rotation.set(
      pose.pitch + smoothPointer.current.y * 0.095 + smoothDrag.current.pitch,
      pose.yaw + idleYaw + smoothPointer.current.x * 0.16 + smoothDrag.current.yaw,
      pose.roll,
    );

    // Direct synchronized camera placement (no lagging second camera lerp!)
    const camHeroZ = isWide ? 5.6 : 6.45 + portraitFactor * 1.1;
    const camExplodeZ = isWide ? 8.35 : 9.1 + portraitFactor * 3.1;
    const camZ = THREE.MathUtils.lerp(camHeroZ, camExplodeZ, pose.camZoomOut) - pose.exit * 0.35;
    const camY = pose.camY + pose.exit * 0.45;

    camera.position.set(smoothPointer.current.x * 0.14, camY - smoothPointer.current.y * 0.06, camZ);

    const lookX = isWide ? THREE.MathUtils.lerp(-0.16, 0, pose.centerBlend) : 0;
    const lookY = THREE.MathUtils.lerp(isWide ? 0.02 : 0.06, 0.04, pose.explode) + pose.exit * 0.34;
    _tmpLookAt.set(lookX, lookY, 0);
    camera.lookAt(_tmpLookAt);
  });

  return <primitive object={rig.group} />;
}

export interface HeadphoneScrollSceneProps {
  finish: ProductFinish;
  timelineStateRef: MutableRefObject<ShowcaseTimelineState>;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  dragOffsetRef: MutableRefObject<{ yaw: number; pitch: number }>;
  reducedMotion: boolean;
  fallbackImage: string;
}

export default function HeadphoneScrollScene({
  finish,
  timelineStateRef,
  pointerRef,
  dragOffsetRef,
  reducedMotion,
  fallbackImage,
}: HeadphoneScrollSceneProps) {
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const [contextLost, setContextLost] = useState(false);

  if (contextLost) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#090A0C]">
        <img
          src={fallbackImage}
          alt="NEXORA Aura One wireless headphones"
          referrerPolicy="no-referrer"
          className="h-3/4 w-3/4 object-contain opacity-90"
        />
      </div>
    );
  }

  return (
    <Canvas
      dpr={isSoftwareGl ? 1 : [1, 2]}
      camera={{ fov: 38, near: 0.1, far: 100, position: [0, 0.26, 5.6] }}
      shadows={!isSoftwareGl}
      gl={{
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: isSoftwareGl ? 'default' : 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.22,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        const canvas = gl.domElement;
        canvas.addEventListener(
          'webglcontextlost',
          (e) => {
            e.preventDefault();
            setContextLost(true);
          },
          false,
        );
      }}
      className="h-full w-full"
    >
      <StudioEnvironment />

      {/* Balanced luxury obsidian studio lighting rig */}
      <hemisphereLight args={['#dde3ea', '#090a0c', 0.95]} />

      <directionalLight
        position={[4.2, 5.4, 5.0]}
        intensity={2.9}
        color="#fffaf2"
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
        shadow-radius={4}
      />

      <directionalLight position={[-5.2, 2.4, -2.5]} intensity={1.8} color="#b8c7d9" />
      <directionalLight position={[5.2, 1.5, -3.2]} intensity={1.35} color="#64748b" />
      <directionalLight position={[0, 3.8, -5.0]} intensity={1.0} color="#cbd5e1" />
      <pointLight position={[0, -0.4, 3.6]} intensity={1.45} distance={9.5} decay={2} color="#f5f0e8" />

      <SoftboxLight isSoftwareGl={isSoftwareGl} />
      <FloorAtmosphere timelineStateRef={timelineStateRef} />

      <ExplodableHeadphoneActor
        finish={finish}
        timelineStateRef={timelineStateRef}
        pointerRef={pointerRef}
        dragOffsetRef={dragOffsetRef}
        isSoftwareGl={isSoftwareGl}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
