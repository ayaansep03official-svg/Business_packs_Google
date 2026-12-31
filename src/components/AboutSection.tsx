import { motion } from 'framer-motion';
import { Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ScrollReveal from './ScrollReveal';

const PILLARS = [
  {
    number: '01',
    title: 'Interactive Spatial Craft',
    description:
      'Every flagship silhouette is engineered in anodized metal, acoustic weave, and sapphire glass—previewable from every angle before it reaches your hands.',
    icon: Layers,
  },
  {
    number: '02',
    title: 'Studio-Calibrated Precision',
    description:
      'From 45 mm planar-hybrid drivers to 8,000 Hz Hall-effect input arrays, we tune each release for measurable longevity rather than seasonal trends.',
    icon: Sparkles,
  },
  {
    number: '03',
    title: 'Two-Year Hardware Coverage',
    description:
      'Complimentary express shipping over $250, 30-day studio home trials, and direct replacement protection on every NEXORA device.',
    icon: ShieldCheck,
  },
];

export default function AboutSection() {
  const { setInfoModal } = useStore();

  return (
    <section
      id="about"
      className="relative overflow-hidden border-t border-[#25282D] bg-gradient-to-b from-[#090A0C] via-[#0D0F12] to-[#090A0C]"
    >
      <div className="pointer-events-none absolute top-0 left-1/2 h-[320px] w-[720px] -translate-x-1/2 rounded-full bg-[#B8C7D9]/[0.025] blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-[1360px] px-5 py-20 sm:px-8 lg:py-28">
        <ScrollReveal>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs tracking-[0.2em] text-[#B8C7D9]/85 uppercase">
                The NEXORA Standard
              </p>
              <h2 className="font-display mt-3 text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#F5F5F5]">
                Quietly engineered for people who notice every millimeter.
              </h2>
            </div>
            <div className="lg:col-span-5 lg:pb-1">
              <p className="text-base leading-relaxed text-[#92969E]">
                Founded as an independent design house for audio, optics, and modern daily tools,
                NEXORA replaces crowded retail noise with a calmer, tactile shopping experience.
              </p>
              <button
                type="button"
                onClick={() => setInfoModal('about')}
                className="mt-5 inline-flex items-center text-sm font-medium text-[#B8C7D9] transition-colors hover:text-[#F5F5F5] cursor-pointer"
              >
                Read our manifesto →
              </button>
            </div>
          </div>
        </ScrollReveal>

        <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3 border-t border-[#25282D] pt-12">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#64748B]">{pillar.number}</span>
                  <Icon className="h-5 w-5 text-[#B8C7D9]/85 stroke-[1.6]" />
                </div>
                <h3 className="font-display mt-5 text-xl font-semibold text-[#F5F5F5]">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#92969E]">{pillar.description}</p>
              </motion.div>
            );
          })}
        </div>

        <ScrollReveal delay={0.08}>
          <div className="mt-16 grid grid-cols-2 gap-6 rounded-2xl border border-[#25282D] bg-[#111316] p-7 sm:grid-cols-4 sm:p-9">
            <div>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#F5F5F5]">
                48 hrs
              </p>
              <p className="mt-1 text-xs text-[#92969E]">Flagship ANC battery</p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#F5F5F5]">
                4.9 / 5
              </p>
              <p className="mt-1 text-xs text-[#92969E]">Verified buyer rating</p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#F5F5F5]">
                2 Years
              </p>
              <p className="mt-1 text-xs text-[#92969E]">Global hardware warranty</p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#F5F5F5]">
                $250+
              </p>
              <p className="mt-1 text-xs text-[#92969E]">Complimentary express shipping</p>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
