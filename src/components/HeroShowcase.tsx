import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown, Move3d } from 'lucide-react';
import { HERO_HEADPHONE_FINISHES, IMG_HEADPHONES } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { usePointerFine } from '../hooks/usePointerFine';
import MagneticButton from './MagneticButton';
import {
  INITIAL_TIMELINE_STATE,
  type ShowcaseTimelineState,
} from './three/HeadphoneScrollScene';

gsap.registerPlugin(ScrollTrigger);

const HeadphoneScrollScene = lazy(() => import('./three/HeadphoneScrollScene'));

const PART_CALLOUTS = [
  'Titanium Arch',
  'C-Yoke Hinges',
  '45 mm Drivers',
  'Copper Voice Coils',
  'N52 Magnets',
  'DAC PCB & Battery',
];

function clampVal(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export default function HeroShowcase() {
  const { heroFinishId, setHeroFinishId, navigateProduct } = useStore();
  const activeFinish =
    HERO_HEADPHONE_FINISHES.find((f) => f.id === heroFinishId) ?? HERO_HEADPHONE_FINISHES[0];

  const isFine = usePointerFine();
  const wrapperRef = useRef<HTMLElement | null>(null);
  const timelineStateRef = useRef<ShowcaseTimelineState>({ ...INITIAL_TIMELINE_STATE });
  const pointerRef = useRef({ x: 0, y: 0 });
  const dragOffsetRef = useRef({ yaw: 0, pitch: 0 });
  const dragStartRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  // Direct DOM refs updated straight from the GSAP master timeline (zero React re-renders per frame)
  const phase1Ref = useRef<HTMLDivElement | null>(null);
  const phase2Ref = useRef<HTMLDivElement | null>(null);
  const phase3Ref = useRef<HTMLDivElement | null>(null);
  const phase4VeilRef = useRef<HTMLDivElement | null>(null);
  const phase4TextRef = useRef<HTMLDivElement | null>(null);
  const finishHudRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const stageOpacityRef = useRef<HTMLDivElement | null>(null);
  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const [phaseIdx, setPhaseIdx] = useState<1 | 2 | 3 | 4>(1);
  const phaseIdxRef = useRef<1 | 2 | 3 | 4>(1);

  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Desktop mouse parallax input (damped inside R3F useFrame)
  useEffect(() => {
    if (!isFine || reducedMotion) return;
    const onMove = (e: PointerEvent) => {
      pointerRef.current.x = clampVal((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
      pointerRef.current.y = clampVal((e.clientY / window.innerHeight) * 2 - 1, -1, 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [isFine, reducedMotion]);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const tlState = timelineStateRef.current;

    if (reducedMotion) {
      Object.assign(tlState, INITIAL_TIMELINE_STATE);
      if (phase1Ref.current) {
        phase1Ref.current.style.opacity = '1';
        phase1Ref.current.style.transform = 'translate3d(0, 0, 0)';
        phase1Ref.current.style.pointerEvents = 'auto';
      }
      if (finishHudRef.current) {
        finishHudRef.current.style.opacity = '1';
        finishHudRef.current.style.transform = 'translate3d(0, 0, 0)';
        finishHudRef.current.style.pointerEvents = 'auto';
      }
      return;
    }

    // Visual HUD choreography state driven by the exact same GSAP timeline
    const hud = {
      heroOpacity: 1,
      heroY: 0,
      explodeOpacity: 0,
      explodeY: 16,
      reassemblyOpacity: 0,
      reassemblyY: 16,
      finishOpacity: 1,
      finishY: 0,
      scrollCueOpacity: 1,
      stageOpacity: 1,
      veilOpacity: 0,
      transitionTextOpacity: 0,
      transitionTextY: 22,
      transitionTextScale: 0.97,
    };

    const syncDom = () => {
      if (phase1Ref.current) {
        phase1Ref.current.style.opacity = hud.heroOpacity.toFixed(3);
        phase1Ref.current.style.transform = `translate3d(0, ${hud.heroY.toFixed(1)}px, 0)`;
        phase1Ref.current.style.pointerEvents = hud.heroOpacity > 0.25 ? 'auto' : 'none';
      }
      if (phase2Ref.current) {
        phase2Ref.current.style.opacity = hud.explodeOpacity.toFixed(3);
        phase2Ref.current.style.transform = `translate3d(0, ${hud.explodeY.toFixed(1)}px, 0)`;
      }
      if (phase3Ref.current) {
        phase3Ref.current.style.opacity = hud.reassemblyOpacity.toFixed(3);
        phase3Ref.current.style.transform = `translate3d(0, ${hud.reassemblyY.toFixed(1)}px, 0)`;
      }
      if (finishHudRef.current) {
        finishHudRef.current.style.opacity = hud.finishOpacity.toFixed(3);
        finishHudRef.current.style.transform = `translate3d(0, ${hud.finishY.toFixed(1)}px, 0)`;
        finishHudRef.current.style.pointerEvents = hud.finishOpacity > 0.25 ? 'auto' : 'none';
      }
      if (scrollCueRef.current) {
        scrollCueRef.current.style.opacity = hud.scrollCueOpacity.toFixed(3);
        scrollCueRef.current.style.pointerEvents = hud.scrollCueOpacity > 0.25 ? 'auto' : 'none';
      }
      if (stageOpacityRef.current) {
        stageOpacityRef.current.style.opacity = hud.stageOpacity.toFixed(3);
      }
      if (phase4VeilRef.current) {
        phase4VeilRef.current.style.opacity = hud.veilOpacity.toFixed(3);
      }
      if (phase4TextRef.current) {
        phase4TextRef.current.style.opacity = hud.transitionTextOpacity.toFixed(3);
        phase4TextRef.current.style.transform = `translate3d(0, ${hud.transitionTextY.toFixed(1)}px, 0) scale(${hud.transitionTextScale.toFixed(3)})`;
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${clampVal(tlState.progress, 0, 1).toFixed(4)})`;
      }

      const p = tlState.progress;
      const nextIdx: 1 | 2 | 3 | 4 = p < 0.16 ? 1 : p < 0.54 ? 2 : p < 0.84 ? 3 : 4;
      if (nextIdx !== phaseIdxRef.current) {
        phaseIdxRef.current = nextIdx;
        setPhaseIdx(nextIdx);
      }
    };

    const ctx = gsap.context(() => {
      const isMobile = window.innerWidth < 768;

      const tl = gsap.timeline({
        defaults: { ease: 'sine.inOut' },
        scrollTrigger: {
          id: 'nexora-hero-showcase',
          trigger: el,
          start: 'top top',
          end: isMobile ? '+=270%' : '+=350%',
          pin: true,
          pinSpacing: true,
          scrub: 0.45,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            tlState.progress = self.progress;
            syncDom();
          },
        },
      });

      // Normalize master timeline length to exactly 1.00 for clean phase timing
      // ------------------------------------------------------------------
      // PHASE 1 — HERO (0.00 -> 0.16): Assembled presence & clean departure
      // ------------------------------------------------------------------
      tl.to(hud, { scrollCueOpacity: 0, duration: 0.08, ease: 'power1.out' }, 0.0);
      tl.to(
        hud,
        { heroOpacity: 0, heroY: -32, duration: 0.12, ease: 'power2.inOut' },
        0.09,
      );

      // Glide headphone smoothly from right-split hero framing into center stage
      tl.to(
        tlState,
        { centerBlend: 1, duration: 0.2, ease: 'power2.inOut' },
        0.08,
      );

      // ------------------------------------------------------------------
      // PHASE 2 — EXPLODED VIEW (0.14 -> 0.54): Gradual coordinated reveal
      // ------------------------------------------------------------------
      tl.to(
        tlState,
        {
          explode: 1,
          camZoomOut: 1,
          camY: 0.86,
          pitch: 0.23,
          roll: 0.0,
          duration: 0.34,
          ease: 'power2.inOut',
        },
        0.14,
      );

      // Strictly non-overlapping yaw choreography for kink-free velocity
      tl.to(
        tlState,
        { yaw: -0.58, duration: 0.28, ease: 'power2.inOut' },
        0.14,
      );
      tl.to(
        tlState,
        { yaw: -0.44, duration: 0.12, ease: 'sine.inOut' },
        0.42,
      );

      // Exploded editorial callout fades cleanly in/out
      tl.to(
        hud,
        { explodeOpacity: 1, explodeY: 0, duration: 0.1, ease: 'power2.out' },
        0.24,
      );
      tl.to(
        hud,
        { explodeOpacity: 0, explodeY: -12, duration: 0.08, ease: 'power2.in' },
        0.49,
      );

      // ------------------------------------------------------------------
      // PHASE 3 — REASSEMBLY (0.54 -> 0.84): Synchronized return home
      // ------------------------------------------------------------------
      tl.to(
        tlState,
        {
          explode: 0,
          camZoomOut: 0,
          camY: 0.3,
          yaw: -0.22,
          pitch: 0.09,
          roll: 0.02,
          duration: 0.3,
          ease: 'power2.inOut',
        },
        0.54,
      );

      tl.to(
        hud,
        { reassemblyOpacity: 1, reassemblyY: 0, duration: 0.09, ease: 'power2.out' },
        0.59,
      );
      tl.to(
        hud,
        { reassemblyOpacity: 0, reassemblyY: -12, duration: 0.07, ease: 'power2.in' },
        0.79,
      );

      // ------------------------------------------------------------------
      // PHASE 4 — SHOP TRANSITION (0.82 -> 1.00): Apple-style fade into Store
      // ------------------------------------------------------------------
      tl.to(
        hud,
        { finishOpacity: 0, finishY: 14, duration: 0.1, ease: 'power2.inOut' },
        0.8,
      );

      tl.to(
        tlState,
        { exit: 1, yaw: 0.0, pitch: -0.02, roll: 0, duration: 0.16, ease: 'power2.inOut' },
        0.84,
      );

      tl.to(
        hud,
        { stageOpacity: 0, duration: 0.12, ease: 'power2.inOut' },
        0.86,
      );
      tl.to(
        hud,
        { veilOpacity: 1, duration: 0.14, ease: 'sine.inOut' },
        0.85,
      );

      tl.to(
        hud,
        {
          transitionTextOpacity: 1,
          transitionTextY: 0,
          transitionTextScale: 1,
          duration: 0.09,
          ease: 'power3.out',
        },
        0.89,
      );
      // Slight gentle hold to reach exactly 1.00 so transition feels unhurried
      tl.to(hud, { transitionTextY: -8, duration: 0.02, ease: 'none' }, 0.98);
    }, wrapperRef);

    syncDom();

    return () => {
      ctx.revert();
    };
  }, [reducedMotion]);

  // Smooth desktop pointer drag orbit (vertical scroll untouched on mobile!)
  const handleStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isFine || e.pointerType !== 'mouse') return;
    if ((e.target as HTMLElement).closest('button, a, [role="radiogroup"]')) return;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      yaw: dragOffsetRef.current.yaw,
      pitch: dragOffsetRef.current.pitch,
    };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleStagePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    dragOffsetRef.current.yaw = clampVal(dragStartRef.current.yaw + dx * 0.0055, -1.25, 1.25);
    dragOffsetRef.current.pitch = clampVal(dragStartRef.current.pitch + dy * 0.0038, -0.42, 0.42);
  };

  const handleStagePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    dragStartRef.current = null;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // capture already released
    }
  };

  const jumpToShopExperience = () => {
    const target = document.getElementById('shop-experience');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToPhaseProgress = (targetProgress: number) => {
    const st = ScrollTrigger.getById('nexora-hero-showcase');
    if (st) {
      window.scrollTo({
        top: st.start + (st.end - st.start) * targetProgress,
        behavior: 'smooth',
      });
    }
  };

  const phaseLabels = [
    { num: '01', label: 'Form' },
    { num: '02', label: 'Inside' },
    { num: '03', label: 'Assembly' },
    { num: '04', label: 'Collection' },
  ] as const;

  return (
    <section
      id="showcase"
      ref={wrapperRef}
      onPointerDown={handleStagePointerDown}
      onPointerMove={handleStagePointerMove}
      onPointerUp={handleStagePointerUp}
      onPointerCancel={handleStagePointerUp}
      className={`nexora-hero-glow relative h-[100svh] w-full overflow-hidden select-none ${
        dragging ? 'cursor-grabbing' : isFine ? 'cursor-grab' : ''
      }`}
    >
      {/* Subtle architectural perspective grid */}
      <div
        aria-hidden="true"
        className="nexora-subtle-grid pointer-events-none absolute inset-0 opacity-55"
      />

      {/* Restrained silver atmospheric depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[18%] right-[12%] h-[440px] w-[440px] rounded-full bg-[#B8C7D9]/[0.036] blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[12%] left-[8%] h-[320px] w-[320px] rounded-full bg-[#64748B]/[0.03] blur-[120px]"
      />

      {/* Full-viewport React Three Fiber 3D Stage */}
      <div ref={stageOpacityRef} className="absolute inset-0 z-10 will-change-[opacity]">
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center">
              <img
                src={IMG_HEADPHONES}
                alt="NEXORA Aura One Wireless Headphones"
                referrerPolicy="no-referrer"
                className="h-3/5 w-3/5 object-contain opacity-90"
              />
            </div>
          }
        >
          <HeadphoneScrollScene
            finish={activeFinish}
            timelineStateRef={timelineStateRef}
            pointerRef={pointerRef}
            dragOffsetRef={dragOffsetRef}
            reducedMotion={reducedMotion}
            fallbackImage={IMG_HEADPHONES}
          />
        </Suspense>
      </div>

      {/* PHASE 1 — HERO COPY */}
      <div
        ref={phase1Ref}
        className="pointer-events-none absolute inset-0 z-20 flex items-end lg:items-center will-change-[opacity,transform]"
      >
        <div className="mx-auto w-full max-w-[1360px] px-5 pb-28 sm:px-8 lg:pb-0 lg:pt-12">
          <div className="pointer-events-auto max-w-[520px] flex flex-col items-start">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="font-mono text-xs tracking-[0.22em] text-[#B8C7D9]/85 uppercase"
            >
              Aura One · Flagship Edition
            </motion.p>

            <h1 className="font-display mt-4 text-[clamp(2.35rem,4.9vw,4.35rem)] font-semibold leading-[1.03] tracking-[-0.03em] text-[#F5F5F5]">
              {['Experience', 'Shopping Beyond', 'Reality.'].map((line, i) => (
                <span key={line} className="block overflow-hidden pb-0.5">
                  <motion.span
                    className={`block ${
                      i === 2
                        ? 'bg-gradient-to-r from-[#F5F5F5] via-[#DCE3EC] to-[#92969E] bg-clip-text text-transparent'
                        : ''
                    }`}
                    initial={{ opacity: 0, y: 34 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.72,
                      delay: 0.12 + i * 0.08,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 max-w-[42ch] text-sm sm:text-base leading-relaxed text-[#92969E]"
            >
              Discover extraordinary products designed for the way you live. Scroll to look inside
              Aura One&rsquo;s acoustic architecture.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.46, ease: [0.16, 1, 0.3, 1] }}
              className="mt-7 flex flex-wrap items-center gap-3.5"
            >
              <MagneticButton strength={0.2}>
                <button
                  type="button"
                  onClick={jumpToShopExperience}
                  className="group inline-flex h-11 sm:h-12 items-center gap-2.5 rounded-full bg-[#F5F5F5] px-6 sm:px-7 text-sm font-semibold text-[#090A0C] shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-colors duration-200 hover:bg-[#B8C7D9] cursor-pointer whitespace-nowrap"
                >
                  Explore Collection
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              </MagneticButton>

              <MagneticButton strength={0.18}>
                <button
                  type="button"
                  onClick={() => navigateProduct('nexora-aura-one')}
                  className="inline-flex h-11 sm:h-12 items-center gap-2 rounded-full border border-[#25282D] bg-[#111316]/90 px-6 sm:px-7 text-sm font-medium text-[#F5F5F5] transition-colors duration-200 hover:border-[#64748B] hover:bg-[#171A1F] cursor-pointer whitespace-nowrap"
                >
                  Discover More
                </button>
              </MagneticButton>
            </motion.div>

            <div className="mt-7 hidden sm:flex items-center gap-x-5 text-xs text-[#92969E] border-t border-[#25282D] pt-5">
              <span className="font-mono tabular-nums text-[#F5F5F5]">$449</span>
              <span aria-hidden="true" className="text-[#64748B]">·</span>
              <span>48 hr spatial playback</span>
              <span aria-hidden="true" className="text-[#64748B]">·</span>
              <span>CNC titanium &amp; aluminum</span>
            </div>
          </div>
        </div>
      </div>

      {/* PHASE 2 — EXPLODED VIEW CALLOUT */}
      <div
        ref={phase2Ref}
        style={{ opacity: 0, transform: 'translate3d(0, 16px, 0)' }}
        className="pointer-events-none absolute inset-x-0 top-20 sm:top-24 z-20 will-change-[opacity,transform]"
      >
        <div className="mx-auto flex max-w-[1360px] flex-col gap-3 px-5 sm:flex-row sm:items-end sm:justify-between sm:px-8">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#B8C7D9] uppercase">
              02 / Acoustic Architecture
            </p>
            <h2 className="font-display mt-1.5 text-[clamp(1.45rem,2.8vw,2.2rem)] font-semibold tracking-[-0.02em] text-[#F5F5F5]">
              Engineered Layer by Layer
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono tracking-[0.06em] text-[#92969E] uppercase">
            {PART_CALLOUTS.map((item, idx) => (
              <span key={item} className="inline-flex items-center gap-2 whitespace-nowrap">
                {idx > 0 && <span className="text-[#25282D]">/</span>}
                <span>{item}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* PHASE 3 — REASSEMBLY CALLOUT */}
      <div
        ref={phase3Ref}
        style={{ opacity: 0, transform: 'translate3d(0, 16px, 0)' }}
        className="pointer-events-none absolute inset-x-0 top-20 sm:top-24 z-20 will-change-[opacity,transform]"
      >
        <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-2 px-5 sm:flex-row sm:items-end sm:px-8">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#B8C7D9] uppercase">
              03 / Precision Reassembly
            </p>
            <h2 className="font-display mt-1.5 text-[clamp(1.45rem,2.8vw,2.2rem)] font-semibold tracking-[-0.02em] text-[#F5F5F5]">
              Tolerance-Matched to the Micron
            </h2>
          </div>
          <p className="max-w-[38ch] text-xs sm:text-sm text-[#92969E]">
            Every acoustic seal, driver ring, and machined shell locks seamlessly into a unified
            monocoque.
          </p>
        </div>
      </div>

      {/* PHASE 4 — SEAMLESS OBSIDIAN TRANSITION INTO STORE */}
      <div
        ref={phase4VeilRef}
        style={{ opacity: 0 }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-25 bg-[#090A0C] will-change-[opacity]"
      />
      <div
        ref={phase4TextRef}
        style={{ opacity: 0, transform: 'translate3d(0, 22px, 0) scale(0.97)' }}
        className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-6 text-center will-change-[opacity,transform]"
      >
        <p className="font-mono text-[11px] tracking-[0.26em] text-[#B8C7D9]/85 uppercase">
          04 / Complete Collection
        </p>
        <p className="font-display mt-3 text-[clamp(1.9rem,4vw,3.1rem)] font-semibold tracking-[-0.025em] text-[#F5F5F5]">
          The Future of Shopping.
        </p>
        <p className="mt-2.5 text-sm text-[#92969E]">
          Featured pieces, new arrivals &amp; signature editions below.
        </p>
      </div>

      {/* BOTTOM HUD (No backdrop-blur over WebGL!) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 px-5 sm:px-8">
        <div className="mx-auto flex max-w-[1360px] flex-col items-center gap-3 sm:flex-row sm:justify-between">
          {/* Finish Swatches */}
          <div
            ref={finishHudRef}
            className="nexora-canvas-hud pointer-events-auto flex items-center gap-3.5 rounded-full px-4 py-2 shadow-[0_12px_32px_rgba(0,0,0,0.55)] will-change-[opacity,transform]"
          >
            <div className="flex items-center gap-2.5" role="radiogroup" aria-label="Headphone finish">
              {HERO_HEADPHONE_FINISHES.map((finish) => {
                const selected = finish.id === heroFinishId;
                return (
                  <button
                    key={finish.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={finish.name}
                    title={finish.name}
                    onClick={() => setHeroFinishId(finish.id)}
                    className="relative flex h-5 w-5 items-center justify-center rounded-full cursor-pointer"
                  >
                    {selected && (
                      <motion.span
                        layoutId="showcase-finish-ring"
                        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                        className="absolute -inset-1 rounded-full ring-1.5 ring-[#B8C7D9]"
                      />
                    )}
                    <span
                      className="h-4 w-4 rounded-full ring-1 ring-white/20"
                      style={{ backgroundColor: finish.swatchHex }}
                    />
                  </button>
                );
              })}
            </div>
            <span className="h-3.5 w-px bg-[#25282D]" aria-hidden="true" />
            <span className="text-xs font-medium text-[#F5F5F5] whitespace-nowrap">
              {activeFinish.name}
            </span>
            {isFine && (
              <span className="hidden md:inline-flex items-center gap-1 text-[11px] text-[#92969E] whitespace-nowrap">
                <Move3d className="h-3.5 w-3.5" />
                Drag to inspect
              </span>
            )}
          </div>

          {/* Scroll Cue */}
          <div ref={scrollCueRef} className="hidden lg:flex will-change-[opacity]">
            <button
              type="button"
              onClick={() => scrollToPhaseProgress(0.42)}
              className="pointer-events-auto inline-flex items-center gap-2 text-[11px] font-mono tracking-[0.2em] text-[#92969E] uppercase transition-colors hover:text-[#F5F5F5] cursor-pointer"
            >
              <span>Scroll to deconstruct</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Interactive Phase Indicator Rail */}
          <div className="nexora-canvas-hud pointer-events-auto hidden sm:flex items-center gap-1.5 rounded-full px-2.5 py-1.5">
            {phaseLabels.map((pl, idx) => {
              const active = phaseIdx === idx + 1;
              const targetProgress = idx === 0 ? 0 : idx === 1 ? 0.44 : idx === 2 ? 0.72 : 1.0;
              return (
                <button
                  key={pl.num}
                  type="button"
                  onClick={() => {
                    if (idx === 3) {
                      jumpToShopExperience();
                      return;
                    }
                    scrollToPhaseProgress(targetProgress);
                  }}
                  aria-label={`Jump to phase ${pl.num} ${pl.label}`}
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-mono transition-colors duration-200 cursor-pointer ${
                    active
                      ? 'bg-[#171A1F] text-[#F5F5F5]'
                      : 'text-[#64748B] hover:text-[#B8C7D9]'
                  }`}
                >
                  <span>{pl.num}</span>
                  <span className="hidden md:inline tracking-[0.06em] uppercase">{pl.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Hairline bottom scrub progress rail */}
        <div className="mx-auto mt-3 h-px w-full max-w-[1360px] overflow-hidden bg-[#25282D]">
          <div
            ref={progressBarRef}
            style={{ transform: 'scaleX(0)' }}
            className="h-full w-full origin-left bg-[#B8C7D9] will-change-transform"
          />
        </div>
      </div>
    </section>
  );
}
