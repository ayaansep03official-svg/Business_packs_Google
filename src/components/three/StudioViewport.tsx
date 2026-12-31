import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { RotateCcw } from 'lucide-react';
import type { Model3DType, ProductFinish } from '../../types/store';
import { createHeadphoneModel, type ProceduralProductRig } from './headphoneModel';
import { createMouseModel, createSpeakerModel } from './accessoryModels';
import { IMG_HEADPHONES } from '../../data/catalog';

interface StudioViewportProps {
  modelType: Model3DType;
  finish: ProductFinish;
  className?: string;
  enableZoom?: boolean;
  cameraDistance?: number;
  floatIntensity?: number;
  showResetButton?: boolean;
  fallbackImage?: string;
  fallbackAlt?: string;
  autoRotate?: boolean;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.32)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAmbientHaloTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.48)');
  grad.addColorStop(0.45, 'rgba(255, 255, 255, 0.14)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(245,245,245,0.9)');
  grad.addColorStop(0.4, 'rgba(184,199,217,0.45)');
  grad.addColorStop(1, 'rgba(100,116,139,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export default function StudioViewport({
  modelType,
  finish,
  className = 'w-full h-full',
  enableZoom = false,
  cameraDistance = 5.2,
  floatIntensity = 0.085,
  showResetButton = true,
  fallbackImage = IMG_HEADPHONES,
  fallbackAlt = 'NEXORA 3D Product Preview',
  autoRotate = true,
}: StudioViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<ProceduralProductRig | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const resetCamRef = useRef<(() => void) | null>(null);
  const finishRef = useRef<ProductFinish>(finish);
  const finishPulseRef = useRef(0);
  const [webglFailed, setWebglFailed] = useState(() => !supportsWebGL());
  const [hasInteracted, setHasInteracted] = useState(false);

  // Sync finish changes live into the active 3D scene with subtle morph pulse
  useEffect(() => {
    const changed = finishRef.current.id !== finish.id;
    finishRef.current = finish;
    rigRef.current?.applyFinish(finish);
    if (changed) {
      finishPulseRef.current = 1;
    }
  }, [finish]);

  useEffect(() => {
    if (webglFailed) return;
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 520;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.cursor = 'grab';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Procedural Studio Environment Map (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    const defaultCamPos = new THREE.Vector3(0.45, 0.45, cameraDistance);

    // Cinematic entrance framing: glides smoothly into resting shot on mount
    if (prefersReducedMotion || isSoftwareGl) {
      camera.position.copy(defaultCamPos);
    } else {
      camera.position.set(1.2, 1.05, cameraDistance + 1.55);
    }

    // Balanced Luxury Studio Lighting Rig (Neutral warm key, cool silver fill, soft slate rims)
    const hemiLight = new THREE.HemisphereLight('#dde3ea', '#090a0c', 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fffaf2', 2.55);
    keyLight.position.set(4.5, 6.2, 5.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    const d = 3.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    scene.add(keyLight);

    // Subtle Brushed Silver Left Rim & Quiet Cool Slate Right Rim
    const rimLeft = new THREE.DirectionalLight('#b8c7d9', 1.45);
    rimLeft.position.set(-5.2, 2.6, -3.5);
    scene.add(rimLeft);

    const rimRight = new THREE.DirectionalLight('#64748b', 1.15);
    rimRight.position.set(4.8, -0.6, -4.2);
    scene.add(rimRight);

    // Whisper-soft studio backlight separating silhouette from obsidian canvas
    const backHaloLight = new THREE.PointLight('#b8c7d9', 2.2, 10, 2);
    backHaloLight.position.set(-0.6, 0.5, -2.6);
    scene.add(backHaloLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const topSoftbox = new THREE.RectAreaLight('#edf1f5', 2.4, 5.8, 2.4);
      topSoftbox.position.set(0, 4.6, 1.5);
      topSoftbox.lookAt(0, 0, 0);
      scene.add(topSoftbox);
    }

    // Build procedural product model
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const rig =
      modelType === 'speaker'
        ? createSpeakerModel(finishRef.current, maxAniso)
        : modelType === 'mouse'
          ? createMouseModel(finishRef.current, maxAniso)
          : createHeadphoneModel(finishRef.current, maxAniso);

    rigRef.current = rig;

    const pivot = new THREE.Group();
    pivot.add(rig.group);
    if (!prefersReducedMotion && !isSoftwareGl) {
      pivot.scale.setScalar(0.92);
      pivot.rotation.y = -0.35;
    }
    scene.add(pivot);

    // Subtle concentric studio rings beneath product
    const haloRingGeo = new THREE.TorusGeometry(2.15, 0.005, 8, 96);
    haloRingGeo.rotateX(Math.PI / 2);
    const haloRingMat = new THREE.MeshBasicMaterial({
      color: '#b8c7d9',
      transparent: true,
      opacity: 0.14,
    });
    const haloRing = new THREE.Mesh(haloRingGeo, haloRingMat);
    haloRing.position.y = -1.72;
    scene.add(haloRing);

    const haloRingOuterGeo = new THREE.TorusGeometry(2.58, 0.0035, 8, 96);
    haloRingOuterGeo.rotateX(Math.PI / 2);
    const haloRingOuterMat = new THREE.MeshBasicMaterial({
      color: '#64748b',
      transparent: true,
      opacity: 0.1,
    });
    const haloRingOuter = new THREE.Mesh(haloRingOuterGeo, haloRingOuterMat);
    haloRingOuter.position.y = -1.72;
    scene.add(haloRingOuter);

    // Subtle soft neutral studio floor illumination disc
    const ambientDiscTex = createAmbientHaloTexture();
    const ambientDiscGeo = new THREE.PlaneGeometry(5.2, 5.2);
    ambientDiscGeo.rotateX(-Math.PI / 2);
    const ambientDiscMat = new THREE.MeshBasicMaterial({
      map: ambientDiscTex,
      color: '#b8c7d9',
      transparent: true,
      depthWrite: false,
      opacity: 0.065,
      blending: THREE.AdditiveBlending,
    });
    const ambientDisc = new THREE.Mesh(ambientDiscGeo, ambientDiscMat);
    ambientDisc.position.y = -1.74;
    scene.add(ambientDisc);

    // Soft radial contact shadow beneath the floating product
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(3.8, 2.4);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.56,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.position.y = -1.69;
    scene.add(shadowPlane);

    // Subtle floating studio atmosphere motes (42 micro points, zero GC in loop)
    const particleCount = 42;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSpeeds = new Float32Array(particleCount);
    let seed = 9187;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < particleCount; i++) {
      const r = 1.9 + rand() * 2.4;
      const angle = rand() * Math.PI * 2;
      particlePositions[i * 3] = Math.cos(angle) * r;
      particlePositions[i * 3 + 1] = (rand() - 0.5) * 3.4;
      particlePositions[i * 3 + 2] = Math.sin(angle) * r * 0.75 - 0.4;
      particleSpeeds[i] = 0.25 + rand() * 0.45;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleTex = createParticleTexture();
    const particleMat = new THREE.PointsMaterial({
      map: particleTex,
      color: '#b8c7d9',
      size: 0.06,
      transparent: true,
      depthWrite: false,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.enableZoom = enableZoom;
    controls.minDistance = 3.1;
    controls.maxDistance = 8.5;
    controls.minPolarAngle = Math.PI * 0.18;
    controls.maxPolarAngle = Math.PI * 0.74;
    controls.rotateSpeed = 0.75;
    controls.target.set(0, -0.05, 0);
    controls.update();
    controlsRef.current = controls;

    let isDragging = false;
    let entranceActive = !prefersReducedMotion && !isSoftwareGl;
    let resetTransitioning = false;
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };

    const handleControlStart = () => {
      isDragging = true;
      entranceActive = false;
      resetTransitioning = false;
      setHasInteracted(true);
      renderer.domElement.style.cursor = 'grabbing';
    };
    const handleControlEnd = () => {
      isDragging = false;
      renderer.domElement.style.cursor = 'grab';
    };
    controls.addEventListener('start', handleControlStart);
    controls.addEventListener('end', handleControlEnd);

    resetCamRef.current = () => {
      resetTransitioning = true;
      setHasInteracted(false);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isFinePointer || isDragging) return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointerTarget.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTarget.y = THREE.MathUtils.clamp(ny, -1, 1);
    };
    if (isFinePointer) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, entry.contentRect.width);
        const h = Math.max(1, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    // Pre-allocated animation helpers (zero GC inside frame loop)
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    const _targetCamPos = new THREE.Vector3();
    const _targetLook = new THREE.Vector3(0, -0.05, 0);
    const _targetAccent = new THREE.Color(finishRef.current.accentColor);
    const _secondaryAccent = new THREE.Color('#64748b');
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 120);
      }
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      elapsed += delta;

      // Smooth finish material & understated silver studio rim transitions
      rig.updateAccentTargets(delta);
      _targetAccent.set(finishRef.current.accentColor);
      const colorLerp = 1 - Math.exp(-5.5 * delta);
      rimLeft.color.lerp(_targetAccent, colorLerp * 0.65);
      backHaloLight.color.lerp(_targetAccent, colorLerp * 0.5);
      haloRingMat.color.lerp(_targetAccent, colorLerp * 0.5);
      ambientDiscMat.color.lerp(_targetAccent, colorLerp * 0.45);
      particleMat.color.lerp(_targetAccent, colorLerp * 0.35);

      // Gentle breathing neutral studio aura
      const auraBreath = 0.5 + 0.5 * Math.sin(elapsed * 1.15);
      haloRingMat.opacity = 0.11 + auraBreath * 0.06;
      haloRingOuterMat.opacity = 0.06 + (1 - auraBreath) * 0.05;
      ambientDiscMat.opacity = 0.045 + auraBreath * 0.03 + finishPulseRef.current * 0.04;
      backHaloLight.intensity = 2.0 + auraBreath * 0.45 + finishPulseRef.current * 0.8;
      rimRight.color.lerp(_secondaryAccent, colorLerp);

      // Finish-switch subtle physical settle pulse
      finishPulseRef.current = THREE.MathUtils.damp(finishPulseRef.current, 0, 5.2, delta);
      const pulseScale = 1 + finishPulseRef.current * 0.028;

      // Cinematic mount entrance glide
      if (entranceActive) {
        camera.position.lerp(defaultCamPos, 1 - Math.exp(-3.4 * delta));
        const nextScale = THREE.MathUtils.damp(pivot.scale.x, pulseScale, 4.2, delta);
        pivot.scale.setScalar(nextScale);
        if (camera.position.distanceTo(defaultCamPos) < 0.02 && Math.abs(nextScale - 1) < 0.004) {
          entranceActive = false;
        }
      } else {
        const nextScale = THREE.MathUtils.damp(pivot.scale.x, pulseScale, 7, delta);
        pivot.scale.setScalar(nextScale);
      }

      // Gentle floating levitation & shadow breathing
      const floatAmp = prefersReducedMotion ? 0 : floatIntensity;
      const floatY = Math.sin(elapsed * 1.45) * floatAmp;
      pivot.position.y = floatY;
      shadowPlane.scale.setScalar(1 - floatY * 0.45);
      shadowMat.opacity = 0.56 - floatY * 0.35;

      // Ambient drifting particles
      if (!prefersReducedMotion) {
        particles.rotation.y = elapsed * 0.045;
        const posAttr = particleGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < particleCount; i++) {
          const baseIdx = i * 3 + 1;
          posAttr.array[baseIdx] += Math.sin(elapsed * particleSpeeds[i] + i) * 0.0007;
        }
        posAttr.needsUpdate = true;
      }

      // Mouse-responsive depth parallax (silky exponential damping, desktop fine pointer only)
      if (!prefersReducedMotion) {
        const pxTarget = isFinePointer ? pointerTarget.x : 0;
        const pyTarget = isFinePointer ? pointerTarget.y : 0;
        pointerCurrent.x = THREE.MathUtils.damp(pointerCurrent.x, pxTarget, 3.6, delta);
        pointerCurrent.y = THREE.MathUtils.damp(pointerCurrent.y, pyTarget, 3.6, delta);
        const drift = autoRotate && !isDragging ? Math.sin(elapsed * 0.42) * 0.2 : 0;
        const finishSpin = finishPulseRef.current * 0.16;
        pivot.rotation.y = THREE.MathUtils.damp(
          pivot.rotation.y,
          pointerCurrent.x * 0.38 + drift + finishSpin,
          4.0,
          delta,
        );
        pivot.rotation.x = THREE.MathUtils.damp(pivot.rotation.x, pointerCurrent.y * 0.18, 4.0, delta);
      }

      // Smooth camera reset transition if requested
      if (resetTransitioning) {
        _targetCamPos.copy(defaultCamPos);
        camera.position.lerp(_targetCamPos, 1 - Math.exp(-6 * delta));
        controls.target.lerp(_targetLook, 1 - Math.exp(-6 * delta));
        if (camera.position.distanceTo(_targetCamPos) < 0.03) {
          resetTransitioning = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      if (isFinePointer) {
        window.removeEventListener('pointermove', handlePointerMove);
      }
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('end', handleControlEnd);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      rig.dispose();
      haloRingGeo.dispose();
      haloRingMat.dispose();
      haloRingOuterGeo.dispose();
      haloRingOuterMat.dispose();
      ambientDiscGeo.dispose();
      ambientDiscMat.dispose();
      ambientDiscTex.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      particleTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      rigRef.current = null;
      controlsRef.current = null;
    };
  }, [modelType, enableZoom, cameraDistance, floatIntensity, autoRotate, webglFailed]);

  if (webglFailed) {
    return (
      <div className={`relative flex items-center justify-center overflow-hidden ${className}`}>
        <img
          src={fallbackImage}
          alt={fallbackAlt}
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain drop-shadow-[0_24px_48px_rgba(59,130,246,0.22)]"
        />
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <div ref={mountRef} className="h-full w-full touch-none" aria-label={fallbackAlt} />
      {showResetButton && hasInteracted && (
        <button
          type="button"
          onClick={() => resetCamRef.current?.()}
          className="nexora-canvas-hud absolute top-4 right-4 z-10 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-[#F5F5F5]/90 transition-colors hover:border-[#B8C7D9]/55 hover:text-[#F5F5F5] cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset view
        </button>
      )}
    </div>
  );
}
