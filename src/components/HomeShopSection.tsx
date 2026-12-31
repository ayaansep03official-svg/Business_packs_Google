import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { PRODUCTS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import CategorySection from './CategorySection';
import ProductCard from './ProductCard';
import ScrollReveal from './ScrollReveal';

const FEATURED_IDS = [
  'nexora-aura-one',
  'nexora-chronos-ti',
  'nexora-optics-m1',
  'nexora-monolith-s',
];

export default function HomeShopSection() {
  const { navigateShop } = useStore();

  const featuredProducts = FEATURED_IDS.map((id) =>
    PRODUCTS.find((p) => p.id === id),
  ).filter((p): p is (typeof PRODUCTS)[number] => Boolean(p));

  const newArrivals = PRODUCTS.filter((p) => p.isNew).slice(0, 6);

  const bestSellers = [...PRODUCTS]
    .sort((a, b) => b.popularity - a.popularity || b.reviewCount - a.reviewCount)
    .slice(0, 4);

  return (
    <motion.div
      id="shop-experience"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.01 }}
      transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
      className="relative bg-[#090A0C]"
    >
      {/* Seamless obsidian entry wash matching Phase 4 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#090A0C] to-transparent"
      />

      {/* Editorial Collection Header */}
      <div className="relative z-10 mx-auto w-full max-w-[1360px] px-5 pt-20 pb-6 sm:px-8 lg:pt-24">
        <ScrollReveal>
          <div className="flex flex-col items-start justify-between gap-6 border-b border-[#25282D] pb-10 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-xs tracking-[0.22em] text-[#B8C7D9]/85 uppercase">
                The Storefront
              </p>
              <h2 className="font-display mt-3 text-[clamp(2.1rem,3.8vw,3.15rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-[#F5F5F5]">
                NEXORA Collection
              </h2>
              <p className="mt-3 max-w-[52ch] text-sm sm:text-base text-[#92969E]">
                Precision audio, titanium wearables, optics, and minimalist everyday tools—crafted
                with the same obsessive tolerances as Aura One.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateShop({ category: 'all', newOnly: false })}
              className="group inline-flex h-11 items-center gap-2 rounded-full border border-[#25282D] bg-[#111316] px-6 text-sm font-medium text-[#F5F5F5] transition-colors hover:border-[#B8C7D9]/60 hover:bg-[#171A1F] cursor-pointer whitespace-nowrap shrink-0"
            >
              Browse Full Catalog
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </ScrollReveal>
      </div>

      {/* 1. Featured Products */}
      <section
        id="featured"
        className="relative z-10 mx-auto w-full max-w-[1360px] px-5 py-16 sm:px-8 lg:py-20"
      >
        <ScrollReveal>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs tracking-[0.2em] text-[#B8C7D9]/85 uppercase">
                Signature Edition
              </p>
              <h3 className="font-display mt-2.5 text-[clamp(1.75rem,3vw,2.45rem)] font-semibold tracking-[-0.02em] text-[#F5F5F5]">
                Featured Products
              </h3>
            </div>
            <button
              type="button"
              onClick={() => navigateShop({ category: 'all', newOnly: false })}
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#92969E] transition-colors hover:text-[#F5F5F5] cursor-pointer whitespace-nowrap"
            >
              View all products
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </ScrollReveal>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product, idx) => (
            <ProductCard key={product.id} product={product} index={idx} />
          ))}
        </div>
      </section>

      {/* 2. Product Categories */}
      <div className="border-t border-[#25282D]/70">
        <CategorySection />
      </div>

      {/* 3. New Arrivals */}
      <section
        id="new-arrivals"
        className="relative z-10 border-t border-[#25282D]/70 bg-[#0C0E11]"
      >
        <div className="mx-auto w-full max-w-[1360px] px-5 py-20 sm:px-8 lg:py-24">
          <ScrollReveal>
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs tracking-[0.2em] text-[#B8C7D9]/85 uppercase">
                  Latest Releases
                </p>
                <h3 className="font-display mt-2.5 text-[clamp(1.75rem,3vw,2.45rem)] font-semibold tracking-[-0.02em] text-[#F5F5F5]">
                  New Arrivals
                </h3>
              </div>
              <button
                type="button"
                onClick={() => navigateShop({ category: 'all', newOnly: true })}
                className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#92969E] transition-colors hover:text-[#F5F5F5] cursor-pointer whitespace-nowrap"
              >
                Shop all new arrivals
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </ScrollReveal>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {newArrivals.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Best Sellers */}
      <section
        id="best-sellers"
        className="relative z-10 mx-auto w-full max-w-[1360px] px-5 py-20 sm:px-8 lg:py-24 border-t border-[#25282D]/70"
      >
        <ScrollReveal>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs tracking-[0.2em] text-[#B8C7D9]/85 uppercase">
                Most Coveted
              </p>
              <h3 className="font-display mt-2.5 text-[clamp(1.75rem,3vw,2.45rem)] font-semibold tracking-[-0.02em] text-[#F5F5F5]">
                Best Sellers
              </h3>
            </div>
            <button
              type="button"
              onClick={() => navigateShop({ category: 'all', newOnly: false })}
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#92969E] transition-colors hover:text-[#F5F5F5] cursor-pointer whitespace-nowrap"
            >
              Filter &amp; sort catalog
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </ScrollReveal>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {bestSellers.map((product, idx) => (
            <div key={product.id} className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between px-1 text-[11px] font-mono">
                <span className="text-[#B8C7D9]">{String(idx + 1).padStart(2, '0')}</span>
                <span className="text-[#64748B] tabular-nums">
                  {product.reviewCount} reviews
                </span>
              </div>
              <div className="flex-1">
                <ProductCard product={product} index={idx} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </motion.div>
  );
}
