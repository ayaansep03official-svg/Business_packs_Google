import { lazy, Suspense, useEffect, useRef } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, ChevronDown, Move3d } from 'lucide-react';
import { HERO_HEADPHONE_FINISHES, IMG_HEADPHONES } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { usePointerFine } from '../hooks/usePointerFine';
import MagneticButton from './MagneticButton';

const StudioViewport = lazy(() => import('./three/StudioViewport'));

export default function HeroSection() {
  const { heroFinishId, setHeroFinishId, navigateShop, navigateProduct } = useStore();
  const activeFinish =
    HERO_HEADPHONE_FINISHES.find((f) => f.id === heroFinishId) ?? HERO_HEADPHONE_FINISHES[0];

  const sectionRef = useRef<HTMLElement | null>(null);
  const isFine = usePointerFine();

  // Multi-layer mouse parallax driven via springs (zero React re-renders per frame)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 90, damping: 22, mass: 0.5 });
  const smoothY = useSpring(mouseY, { stiffness: 90, damping: 22, mass: 0.5 });

  // Layer depth offsets
  const gridX = useTransform(smoothX, [-1, 1], [-10, 10]);
  const gridY = useTransform(smoothY, [-1, 1], [-10, 10]);

  const orbPrimaryX = useTransform(smoothX, [-1, 1], [26, -26]);
  const orbPrimaryY = useTransform(smoothY, [-1, 1], [20, -20]);

  const orbSecondaryX = useTransform(smoothX, [-1, 1], [-18, 18]);
  const orbSecondaryY = useTransform(smoothY, [-1, 1], [-14, 14]);

  const ringInnerX = useTransform(smoothX, [-1, 1], [-14, 14]);
  const ringInnerY = useTransform(smoothY, [-1, 1], [-10, 10]);
  const ringOuterX = useTransform(smoothX, [-1, 1], [-24, 24]);
  const ringOuterY = useTransform(smoothY, [-1, 1], [-18, 18]);

  const copyX = useTransform(smoothX, [-1, 1], [-6, 6]);
  const copyY = useTransform(smoothY, [-1, 1], [-4, 4]);

  // Subtle scroll-linked parallax as user scrolls past the hero
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const scrollCopyY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const scrollStageY = useTransform(scrollYProgress, [0, 1], [0, -36]);
  const scrollFade = useTransform(scrollYProgress, [0, 0.85], [1, 0.35]);

  useEffect(() => {
    if (!isFine) return;
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      mouseX.set(Math.max(-1, Math.min(1, nx)));
      mouseY.set(Math.max(-1, Math.min(1, ny)));
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [isFine, mouseX, mouseY]);

  const headlineLines = ['Experience', 'Shopping Beyond', 'Reality.'];

  return (
    <section
      ref={sectionRef}
      className="nexora-hero-glow relative min-h-[100svh] w-full overflow-hidden pt-24 pb-12 lg:pt-28 lg:pb-14 flex flex-col justify-between"
    >
      {/* Depth Layer 1: Architectural perspective grid */}
      <motion.div
        aria-hidden="true"
        style={isFine ? { x: gridX, y: gridY } : undefined}
        className="nexora-subtle-grid pointer-events-none absolute -inset-6 opacity-65 will-change-transform"
      />

      {/* Depth Layer 2: Finish-reactive ambient volumetric light orbs */}
      <motion.div
        aria-hidden="true"
        style={isFine ? { x: orbPrimaryX, y: orbPrimaryY } : undefined}
        className="pointer-events-none absolute top-[14%] right-[6%] h-[460px] w-[460px] rounded-full blur-[125px] transition-colors duration-700 will-change-transform"
      >
        <div
          className="h-full w-full rounded-full transition-colors duration-700"
          style={{
            background:
              activeFinish.id === 'graphite'
                ? 'rgba(100, 116, 139, 0.08)'
                : activeFinish.id === 'titanium'
                  ? 'rgba(184, 199, 217, 0.08)'
                  : 'rgba(148, 163, 184, 0.065)',
          }}
        />
      </motion.div>

      <motion.div
        aria-hidden="true"
        style={isFine ? { x: orbSecondaryX, y: orbSecondaryY } : undefined}
        className="pointer-events-none absolute bottom-[10%] left-[10%] h-[360px] w-[360px] rounded-full bg-[#64748B]/[0.05] blur-[120px] will-change-transform"
      />

      {/* Main Split Stage */}
      <motion.div
        style={{ opacity: scrollFade }}
        className="relative z-10 mx-auto grid w-full max-w-[1360px] flex-1 grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-6"
      >
        {/* Depth Layer 4: Copy Column */}
        <motion.div
          style={isFine ? { x: copyX, y: scrollCopyY } : { y: scrollCopyY }}
          className="order-2 flex flex-col items-start lg:order-1 lg:col-span-5 will-change-transform"
        >
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="font-mono text-xs tracking-[0.22em] text-[#B8C7D9]/85 uppercase"
          >
            Aura One · Flagship Edition
          </motion.p>

          <h1 className="font-display mt-5 text-[clamp(2.6rem,4.9vw,4.35rem)] font-semibold leading-[1.03] tracking-[-0.03em] text-[#F5F5F5]">
            {headlineLines.map((line, i) => (
              <span key={line} className="block overflow-hidden pb-0.5">
                <motion.span
                  className={`block ${
                    i === 2
                      ? 'bg-gradient-to-r from-[#F5F5F5] via-[#DCE3EC] to-[#92969E] bg-clip-text text-transparent'
                      : ''
                  }`}
                  initial={{ opacity: 0, y: 36 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.75,
                    delay: 0.14 + i * 0.09,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
            style={isFine ? { y: copyY } : undefined}
            className="mt-6 max-w-[44ch] text-base sm:text-[17px] leading-relaxed text-[#92969E]"
          >
            Discover extraordinary products designed for the way you live. Sculpted in anodized
            aluminum and rendered in real-time studio light.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.52, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <MagneticButton strength={0.22}>
              <button
                type="button"
                onClick={() => navigateShop({ category: 'all', newOnly: false })}
                className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-[#F5F5F5] px-7 text-sm font-semibold text-[#090A0C] shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-all duration-200 hover:bg-[#B8C7D9] cursor-pointer whitespace-nowrap"
              >
                Explore Collection
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </MagneticButton>

            <MagneticButton strength={0.2}>
              <button
                type="button"
                onClick={() => navigateProduct('nexora-aura-one')}
                className="inline-flex h-12 items-center gap-2 rounded-full border border-[#25282D] bg-[#111316]/85 px-7 text-sm font-medium text-[#F5F5F5] transition-all duration-200 hover:border-[#64748B] hover:bg-[#171A1F] cursor-pointer whitespace-nowrap"
              >
                Discover More
              </button>
            </MagneticButton>
          </motion.div>

          {/* Discreet material spec inline metadata (zero pills) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.64 }}
            className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#25282D] pt-6 text-xs text-[#92969E]"
          >
            <span className="font-mono tabular-nums text-[#F5F5F5]">$449</span>
            <span aria-hidden="true" className="text-[#64748B]">·</span>
            <span>48 hr spatial playback</span>
            <span aria-hidden="true" className="text-[#64748B]">·</span>
            <span>CNC titanium & aluminum</span>
          </motion.div>
        </motion.div>

        {/* Depth Layer 3 & 5: Interactive 3D Headphone Stage with Orbit Ring Parallax */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          style={{ y: scrollStageY }}
          className="order-1 relative flex h-[380px] sm:h-[480px] lg:order-2 lg:col-span-7 lg:h-[600px] w-full items-center justify-center will-change-transform"
        >
          {/* Multi-layer parallax concentric orbit rings */}
          <motion.div
            aria-hidden="true"
            style={isFine ? { x: ringInnerX, y: ringInnerY } : undefined}
            className="pointer-events-none absolute h-[310px] w-[310px] sm:h-[420px] sm:w-[420px] lg:h-[480px] lg:w-[480px] rounded-full border border-white/[0.04] will-change-transform"
          />
          <motion.div
            aria-hidden="true"
            style={isFine ? { x: ringOuterX, y: ringOuterY } : undefined}
            className="pointer-events-none absolute h-[370px] w-[370px] sm:h-[490px] sm:w-[490px] lg:h-[560px] lg:w-[560px] rounded-full border border-[#B8C7D9]/[0.06] will-change-transform"
          />

          <Suspense
            fallback={
              <div className="flex h-full w-full items-center justify-center">
                <img
                  src={IMG_HEADPHONES}
                  alt="NEXORA Aura One Wireless Headphones"
                  referrerPolicy="no-referrer"
                  className="h-4/5 w-4/5 object-contain opacity-90"
                />
              </div>
            }
          >
            <StudioViewport
              modelType="headphones"
              finish={activeFinish}
              cameraDistance={5.15}
              floatIntensity={0.09}
              showResetButton
              fallbackImage={IMG_HEADPHONES}
              fallbackAlt="NEXORA Aura One interactive 3D wireless headphones"
            />
          </Suspense>

          {/* Compact Bottom Finish Swatches with Animated Selection Ring */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="nexora-canvas-hud absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-4 rounded-full px-4 py-2 shadow-[0_12px_32px_rgba(0,0,0,0.55)]"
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
                    className="relative flex h-6 w-6 items-center justify-center rounded-full cursor-pointer"
                  >
                    {selected && (
                      <motion.span
                        layoutId="hero-finish-ring"
                        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                        className="absolute -inset-1 rounded-full ring-2 ring-[#B8C7D9]"
                      />
                    )}
                    <span
                      className="h-5 w-5 rounded-full ring-1 ring-white/20 transition-transform duration-200 hover:scale-110"
                      style={{ backgroundColor: finish.swatchHex }}
                    />
                  </button>
                );
              })}
            </div>
            <span className="h-4 w-px bg-[#25282D]" aria-hidden="true" />
            <motion.span
              key={activeFinish.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="text-xs font-medium text-[#F5F5F5] whitespace-nowrap"
            >
              {activeFinish.name}
            </motion.span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#92969E] whitespace-nowrap">
              <Move3d className="h-3.5 w-3.5" />
              Drag to orbit
            </span>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Scroll Down Cue */}
      <div className="relative z-10 mt-6 flex justify-center">
        <button
          type="button"
          onClick={() => {
            const el = document.getElementById('categories');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          aria-label="Scroll to categories"
          className="flex flex-col items-center gap-1 text-[11px] tracking-[0.18em] text-[#64748B] uppercase transition-colors hover:text-[#F5F5F5] cursor-pointer"
        >
          <span>Scroll</span>
          <ChevronDown className="h-4 w-4 animate-bounce" />
        </button>
      </div>
    </section>
  );
}
