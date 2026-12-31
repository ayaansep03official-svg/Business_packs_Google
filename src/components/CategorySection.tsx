import { useRef, type MouseEvent } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import type { CategoryInfo } from '../types/store';
import { useStore } from '../context/StoreContext';
import { usePointerFine } from '../hooks/usePointerFine';
import ProductVisual from './ProductVisual';
import ScrollReveal from './ScrollReveal';

function CategoryCard({ category, idx }: { category: CategoryInfo; idx: number }) {
  const { navigateShop } = useStore();
  const isFine = usePointerFine();
  const ref = useRef<HTMLButtonElement | null>(null);

  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rawY = useMotionValue(0);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);
  const spotOpacity = useMotionValue(0);

  const rotateX = useSpring(rawRx, { stiffness: 200, damping: 24 });
  const rotateY = useSpring(rawRy, { stiffness: 200, damping: 24 });
  const y = useSpring(rawY, { stiffness: 220, damping: 22 });
  const glareBg = useMotionTemplate`radial-gradient(320px circle at ${spotX}% ${spotY}%, rgba(184, 199, 217, 0.09), transparent 68%)`;

  const onMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (!isFine || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawRx.set(-(py - 0.5) * 6);
    rawRy.set((px - 0.5) * 6);
    rawY.set(-4);
    spotX.set(px * 100);
    spotY.set(py * 100);
    spotOpacity.set(1);
  };

  const onLeave = () => {
    rawRx.set(0);
    rawRy.set(0);
    rawY.set(0);
    spotOpacity.set(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay: idx * 0.055, ease: [0.16, 1, 0.3, 1] }}
      style={{ perspective: 1000 }}
    >
      <motion.button
        ref={ref}
        type="button"
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={isFine ? { rotateX, rotateY, y } : undefined}
        onClick={() => navigateShop({ category: category.id, newOnly: false })}
        className="group relative flex h-[270px] sm:h-[290px] w-full flex-col justify-end overflow-hidden rounded-2xl border border-[#25282D] bg-[#111316] text-left transition-colors duration-300 hover:border-[#64748B]/70 cursor-pointer will-change-transform"
      >
        <div className="absolute inset-0 overflow-hidden">
          {category.image ? (
            <ProductVisual
              image={category.image}
              alt={category.name}
              className="opacity-80 group-hover:opacity-95"
            />
          ) : (
            <ProductVisual
              visualType="speaker"
              alt={category.name}
              accentHex={category.accentHex}
              className="opacity-90"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#090A0C] via-[#090A0C]/45 to-transparent" />
          {isFine && (
            <motion.div
              aria-hidden="true"
              style={{ background: glareBg, opacity: spotOpacity }}
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            />
          )}
        </div>

        <div className="relative z-10 flex w-full items-end justify-between gap-4 p-6">
          <div>
            <p className="font-mono tabular-nums text-[11px] tracking-[0.14em] text-[#92969E] uppercase">
              {category.count} pieces
            </p>
            <h3 className="font-display mt-1.5 text-xl font-semibold tracking-[-0.015em] text-[#F5F5F5]">
              {category.name}
            </h3>
            <p className="mt-1 text-sm text-[#92969E]">{category.tagline}</p>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#25282D] bg-[#090A0C]/65 text-[#F5F5F5]/80 transition-all duration-200 group-hover:border-[#B8C7D9]/60 group-hover:bg-[#B8C7D9]/10 group-hover:text-[#F5F5F5]">
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </motion.button>
    </motion.div>
  );
}

export default function CategorySection() {
  const { navigateShop } = useStore();

  return (
    <section
      id="categories"
      className="relative mx-auto w-full max-w-[1360px] px-5 py-20 sm:px-8 lg:py-28"
    >
      <ScrollReveal>
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-[#B8C7D9]/85 uppercase">
              Curated Worlds
            </p>
            <h2 className="font-display mt-3 text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold tracking-[-0.02em] text-[#F5F5F5]">
              Explore by Category
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigateShop({ category: 'all', newOnly: false })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#92969E] transition-colors hover:text-[#F5F5F5] cursor-pointer whitespace-nowrap"
          >
            View all collections
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </ScrollReveal>

      <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((category, idx) => (
          <CategoryCard key={category.id} category={category} idx={idx} />
        ))}
      </div>
    </section>
  );
}
