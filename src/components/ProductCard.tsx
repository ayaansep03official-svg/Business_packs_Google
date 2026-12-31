import { useRef, useState, type MouseEvent } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import { Box, Check, Heart, ShoppingBag, Star } from 'lucide-react';
import type { Product } from '../types/store';
import { formatPrice } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { usePointerFine } from '../hooks/usePointerFine';
import ProductVisual from './ProductVisual';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { navigateProduct, addToCart, toggleWishlist, isWishlisted, triggerFlyToCart } = useStore();
  const isFine = usePointerFine();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [justAdded, setJustAdded] = useState(false);

  const wishlisted = isWishlisted(product.id);

  // Spring-driven 3D tilt (zero React state re-renders on pointer move)
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rawLift = useMotionValue(0);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);
  const spotOpacity = useMotionValue(0);

  const rotateX = useSpring(rawRx, { stiffness: 220, damping: 22, mass: 0.4 });
  const rotateY = useSpring(rawRy, { stiffness: 220, damping: 22, mass: 0.4 });
  const y = useSpring(rawLift, { stiffness: 240, damping: 22, mass: 0.4 });

  const glareBg = useMotionTemplate`radial-gradient(360px circle at ${spotX}% ${spotY}%, rgba(184, 199, 217, 0.08), rgba(100, 116, 139, 0.03) 42%, transparent 72%)`;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!isFine || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawRx.set(-(py - 0.5) * 9);
    rawRy.set((px - 0.5) * 9);
    rawLift.set(-5);
    spotX.set(px * 100);
    spotY.set(py * 100);
    spotOpacity.set(1);
  };

  const handleMouseLeave = () => {
    rawRx.set(0);
    rawRy.set(0);
    rawLift.set(0);
    spotOpacity.set(0);
  };

  const handleQuickAdd = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    triggerFlyToCart(product.id, rect, product.finishes[0]?.accentColor);
    addToCart(product.id, product.finishes[0].id, 1, false);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const handleWishlist = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay: Math.min(index * 0.055, 0.28), ease: [0.16, 1, 0.3, 1] }}
      style={{ perspective: 1100 }}
      className="h-full"
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={() => navigateProduct(product.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            navigateProduct(product.id);
          }
        }}
        style={
          isFine
            ? { rotateX, rotateY, y, transformStyle: 'preserve-3d' }
            : undefined
        }
        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#25282D] bg-[#111316] transition-colors duration-200 hover:border-[#64748B]/70 hover:shadow-[0_22px_52px_rgba(0,0,0,0.6)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C7D9]/55 will-change-transform"
      >
        {/* Dynamic Cursor-Following Spotlight Glare */}
        {isFine && (
          <motion.div
            aria-hidden="true"
            style={{ background: glareBg, opacity: spotOpacity }}
            className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
          />
        )}

        {/* Image Container */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0E1013]">
          <ProductVisual
            image={product.image}
            visualType={product.visualType}
            alt={product.name}
            accentHex={product.finishes[0]?.accentColor}
          />

          <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 flex items-center gap-2 text-[11px] font-medium">
            {product.discountBadge && (
              <span className="font-mono rounded-md border border-[#25282D] bg-[#111316]/90 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#B8C7D9]">
                {product.discountBadge}
              </span>
            )}
            {product.model3D && (
              <span className="inline-flex items-center gap-1 rounded-md border border-[#25282D] bg-[#090A0C]/80 px-2 py-0.5 text-[10px] font-medium text-[#F5F5F5]/90">
                <Box className="h-3 w-3 text-[#B8C7D9]" />
                3D View
              </span>
            )}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.84 }}
            onClick={handleWishlist}
            aria-label={
              wishlisted
                ? `Remove ${product.name} from wishlist`
                : `Save ${product.name} to wishlist`
            }
            className={`absolute top-3.5 right-3.5 z-30 flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-200 cursor-pointer ${
              wishlisted
                ? 'border-[#B8C7D9]/60 bg-[#B8C7D9]/15 text-[#F5F5F5]'
                : 'border-[#25282D] bg-[#090A0C]/70 text-[#92969E] hover:border-[#64748B] hover:text-[#F5F5F5]'
            }`}
          >
            <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
          </motion.button>
        </div>

        {/* Card Content */}
        <div className="relative z-10 flex flex-1 flex-col p-5">
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#92969E]">
            <span className="uppercase tracking-[0.14em]">{product.categoryLabel}</span>
            <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#F5F5F5]/85">
              <Star className="h-3 w-3 fill-[#B8C7D9] text-[#B8C7D9]" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <h3 className="font-display mt-2 text-lg font-semibold tracking-[-0.01em] text-[#F5F5F5] transition-colors group-hover:text-[#B8C7D9]">
            {product.name}
          </h3>
          <p className="mt-0.5 text-sm text-[#92969E] truncate">{product.subtitle}</p>

          <div className="mt-3.5 flex items-center gap-1.5" aria-hidden="true">
            {product.finishes.map((f) => (
              <span
                key={f.id}
                className="h-2.5 w-2.5 rounded-full ring-1 ring-white/20"
                style={{ backgroundColor: f.swatchHex }}
              />
            ))}
            <span className="ml-1 text-[11px] text-[#64748B]">
              {product.finishes.length} {product.finishes.length === 1 ? 'finish' : 'finishes'}
            </span>
          </div>

          <div className="mt-auto flex items-center justify-between gap-3 pt-5">
            <div className="flex items-baseline gap-2">
              <span className="font-mono tabular-nums text-base font-semibold text-[#F5F5F5]">
                {formatPrice(product.price)}
              </span>
              {product.previousPrice && (
                <span className="font-mono tabular-nums text-xs text-[#64748B] line-through">
                  {formatPrice(product.previousPrice)}
                </span>
              )}
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={handleQuickAdd}
              className={`relative z-30 inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                justAdded
                  ? 'bg-[#B8C7D9]/20 text-[#F5F5F5] border border-[#B8C7D9]/55'
                  : 'border border-[#25282D] bg-[#171A1F] text-[#F5F5F5] hover:border-[#F5F5F5] hover:bg-[#F5F5F5] hover:text-[#090A0C]'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Added
                </>
              ) : (
                <>
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Add to Cart
                </>
              )}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.article>
  );
}
