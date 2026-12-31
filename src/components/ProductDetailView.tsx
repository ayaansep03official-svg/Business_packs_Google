import { lazy, Suspense, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Box,
  Check,
  Heart,
  Image as ImageIcon,
  Minus,
  Move3d,
  Plus,
  RotateCw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { formatPrice, getProductById, PRODUCTS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import ProductVisual from './ProductVisual';
import ProductCard from './ProductCard';
import MagneticButton from './MagneticButton';
import ScrollReveal from './ScrollReveal';

const StudioViewport = lazy(() => import('./three/StudioViewport'));

export default function ProductDetailView() {
  const {
    activeProductId,
    navigateShop,
    addToCart,
    setCartOpen,
    setCheckoutOpen,
    toggleWishlist,
    isWishlisted,
    customReviews,
    addReview,
    triggerFlyToCart,
  } = useStore();

  const product = getProductById(activeProductId ?? '') ?? PRODUCTS[0];
  const [selectedFinishId, setSelectedFinishId] = useState(product.finishes[0].id);
  const [quantity, setQuantity] = useState(1);
  const [galleryMode, setGalleryMode] = useState<'3d' | 'photo'>(product.model3D ? '3d' : 'photo');

  // Photo 360-degree interactive drag turntable state for photo-only products
  const [turntableDeg, setTurntableDeg] = useState(0);
  const draggingRef = useRef<{ active: boolean; startX: number; baseDeg: number }>({
    active: false,
    startX: 0,
    baseDeg: 0,
  });

  // Review form state
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);

  useEffect(() => {
    setSelectedFinishId(product.finishes[0].id);
    setQuantity(1);
    setGalleryMode(product.model3D ? '3d' : 'photo');
    setTurntableDeg(0);
  }, [product.id, product.finishes, product.model3D]);

  const activeFinish =
    product.finishes.find((f) => f.id === selectedFinishId) ?? product.finishes[0];
  const wishlisted = isWishlisted(product.id);

  const allReviews = useMemo(
    () => [...(customReviews[product.id] ?? []), ...product.reviews],
    [customReviews, product.id, product.reviews],
  );

  const relatedProducts = useMemo(
    () =>
      PRODUCTS.filter((p) => p.id !== product.id)
        .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
        .slice(0, 4),
    [product.id, product.category],
  );

  const handleBuyNow = () => {
    addToCart(product.id, activeFinish.id, quantity, false);
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    addReview(product.id, reviewAuthor, reviewRating, reviewComment);
    setReviewAuthor('');
    setReviewRating(5);
    setReviewComment('');
    setShowReviewForm(false);
  };

  // Subtle 3D perspective angle for photo-turntable inspection
  const tiltY = Math.sin((turntableDeg * Math.PI) / 180) * 18;
  const tiltX = Math.cos((turntableDeg * Math.PI) / 180) * 4 - 4;

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-[#92969E] pb-8">
          <button
            type="button"
            onClick={() => navigateShop({ category: 'all', newOnly: false })}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#F5F5F5] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Shop
          </button>
          <span aria-hidden="true" className="text-[#64748B]">/</span>
          <button
            type="button"
            onClick={() => navigateShop({ category: product.category, newOnly: false })}
            className="transition-colors hover:text-[#F5F5F5] cursor-pointer"
          >
            {product.categoryLabel}
          </button>
          <span aria-hidden="true" className="text-[#64748B]">/</span>
          <span className="text-[#F5F5F5] truncate">{product.name}</span>
        </div>

        {/* Sticky Split Product Stage */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Sticky Gallery / 3D Viewport */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <div className="relative overflow-hidden rounded-3xl border border-[#25282D] bg-[#0E1013] aspect-[4/3] sm:aspect-[16/12]">
              {/* Subtle monochrome ambient studio glow */}
              <div
                className="pointer-events-none absolute inset-0 transition-all duration-700"
                style={{
                  background: `radial-gradient(ellipse 65% 58% at 50% 48%, rgba(184, 199, 217, 0.065), transparent 74%)`,
                }}
              />

              {galleryMode === '3d' && product.model3D ? (
                <Suspense
                  fallback={
                    <div className="flex h-full w-full items-center justify-center">
                      <ProductVisual
                        image={product.image}
                        visualType={product.visualType}
                        alt={product.name}
                      />
                    </div>
                  }
                >
                  <StudioViewport
                    modelType={product.model3D}
                    finish={activeFinish}
                    enableZoom
                    cameraDistance={product.model3D === 'mouse' ? 4.4 : 4.85}
                    floatIntensity={0.05}
                    fallbackImage={product.image}
                    fallbackAlt={`${product.name} 360 degree 3D viewer`}
                  />
                </Suspense>
              ) : (
                <div
                  onPointerDown={(e) => {
                    draggingRef.current = {
                      active: true,
                      startX: e.clientX,
                      baseDeg: turntableDeg,
                    };
                  }}
                  onPointerMove={(e) => {
                    if (!draggingRef.current.active) return;
                    const delta = e.clientX - draggingRef.current.startX;
                    setTurntableDeg(draggingRef.current.baseDeg + delta * 0.7);
                  }}
                  onPointerUp={() => {
                    draggingRef.current.active = false;
                  }}
                  onPointerLeave={() => {
                    draggingRef.current.active = false;
                  }}
                  className="relative flex h-full w-full items-center justify-center overflow-hidden select-none cursor-grab active:cursor-grabbing"
                  style={{ perspective: '1200px' }}
                >
                  <motion.div
                    key={activeFinish.id}
                    initial={{ opacity: 0.72, scale: 0.99 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full w-full transition-transform duration-150 ease-out"
                    style={{
                      transform: `rotateY(${tiltY}deg) rotateX(${tiltX}deg) scale(1.03)`,
                    }}
                  >
                    <ProductVisual
                      image={product.image}
                      visualType={product.visualType}
                      alt={product.name}
                      accentHex={activeFinish.accentColor}
                    />
                  </motion.div>
                  <div className="nexora-canvas-hud pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] text-[#F5F5F5]/85 whitespace-nowrap">
                    <RotateCw className="h-3.5 w-3.5 text-[#B8C7D9]" />
                    Drag horizontally to inspect angle
                  </div>
                </div>
              )}

              {/* View Mode Switcher for 3D-capable Products */}
              {product.model3D && (
                <div className="nexora-canvas-hud absolute top-4 left-4 z-10 flex items-center gap-1 rounded-full p-1">
                  <button
                    type="button"
                    onClick={() => setGalleryMode('3d')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      galleryMode === '3d'
                        ? 'bg-[#F5F5F5] text-[#090A0C]'
                        : 'text-[#92969E] hover:text-[#F5F5F5]'
                    }`}
                  >
                    <Box className="h-3.5 w-3.5" />
                    360° 3D
                  </button>
                  <button
                    type="button"
                    onClick={() => setGalleryMode('photo')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      galleryMode === 'photo'
                        ? 'bg-[#F5F5F5] text-[#090A0C]'
                        : 'text-[#92969E] hover:text-[#F5F5F5]'
                    }`}
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    Studio View
                  </button>
                </div>
              )}
            </div>

            {/* Thumbnail Strip / Angle Selector */}
            <div className="mt-4 flex items-center justify-between gap-4">
              {product.model3D ? (
                <div className="flex items-center gap-3 text-xs text-[#92969E]">
                  <span className="inline-flex items-center gap-1.5">
                    <Move3d className="h-3.5 w-3.5 text-[#B8C7D9]" />
                    Drag to rotate 360° · Scroll to zoom
                  </span>
                </div>
              ) : (
                <div className="flex flex-1 items-center gap-3">
                  <span className="text-xs text-[#92969E] whitespace-nowrap">Studio angle</span>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    value={Math.max(-180, Math.min(180, Math.round(turntableDeg)))}
                    onChange={(e) => setTurntableDeg(Number(e.target.value))}
                    aria-label="Adjust product viewing angle"
                    className="h-1 flex-1 accent-[#B8C7D9] cursor-pointer"
                  />
                </div>
              )}
              <span className="font-mono text-xs text-[#92969E] whitespace-nowrap">
                {activeFinish.name}
              </span>
            </div>
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="flex items-center gap-3 text-xs text-[#92969E]">
              <span className="uppercase tracking-[0.16em]">{product.categoryLabel}</span>
              <span aria-hidden="true" className="text-[#64748B]">·</span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#F5F5F5]">
                <Star className="h-3.5 w-3.5 fill-[#B8C7D9] text-[#B8C7D9]" />
                {product.rating.toFixed(1)}
              </span>
              <span className="text-[#64748B]">({allReviews.length + product.reviewCount - product.reviews.length} reviews)</span>
            </div>

            <h1 className="font-display mt-3 text-[clamp(2rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[#F5F5F5]">
              {product.name}
            </h1>
            <p className="mt-1.5 text-base text-[#92969E]">{product.subtitle}</p>

            {/* Price */}
            <div className="mt-6 flex flex-wrap items-baseline gap-3 pb-6 border-b border-[#25282D]">
              <span className="font-mono tabular-nums text-3xl font-semibold text-[#F5F5F5]">
                {formatPrice(product.price)}
              </span>
              {product.previousPrice && (
                <span className="font-mono tabular-nums text-base text-[#64748B] line-through">
                  {formatPrice(product.previousPrice)}
                </span>
              )}
              {product.discountBadge && (
                <span className="font-mono text-xs font-medium text-[#B8C7D9]">
                  {product.discountBadge}
                </span>
              )}
            </div>

            <p className="mt-6 text-[15px] leading-relaxed text-[#92969E]">{product.description}</p>

            {/* Color Finish Selector with animated active indicator */}
            <div className="mt-8">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#F5F5F5]">Color Finish</span>
                <motion.span
                  key={activeFinish.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                  className="text-[#92969E]"
                >
                  {activeFinish.name}
                </motion.span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                {product.finishes.map((finish) => {
                  const active = finish.id === activeFinish.id;
                  return (
                    <button
                      key={finish.id}
                      type="button"
                      onClick={() => setSelectedFinishId(finish.id)}
                      className={`relative inline-flex items-center gap-2.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-transparent text-[#F5F5F5]'
                          : 'border-[#25282D] bg-[#111316] text-[#92969E] hover:border-[#64748B] hover:text-[#F5F5F5]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="pdp-finish-active"
                          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                          className="absolute inset-0 rounded-full border border-[#B8C7D9]/65 bg-[#B8C7D9]/10"
                        />
                      )}
                      <span
                        className="relative z-10 h-3.5 w-3.5 rounded-full ring-1 ring-white/20"
                        style={{ backgroundColor: finish.swatchHex }}
                      />
                      <span className="relative z-10">{finish.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity + Actions */}
            <div className="mt-8 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                {/* Quantity Stepper */}
                <div className="inline-flex h-12 items-center rounded-full border border-[#25282D] bg-[#111316] px-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex h-10 w-10 items-center justify-center rounded-full text-[#92969E] hover:bg-[#171A1F] hover:text-[#F5F5F5] cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="font-mono tabular-nums w-8 text-center text-sm font-medium text-[#F5F5F5]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    aria-label="Increase quantity"
                    className="flex h-10 w-10 items-center justify-center rounded-full text-[#92969E] hover:bg-[#171A1F] hover:text-[#F5F5F5] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                {/* Add to Cart with parabolic fly animation */}
                <MagneticButton className="flex-1" strength={0.14}>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={(e) => {
                      triggerFlyToCart(
                        product.id,
                        e.currentTarget.getBoundingClientRect(),
                        activeFinish.accentColor,
                      );
                      addToCart(product.id, activeFinish.id, quantity, true);
                    }}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[#25282D] bg-[#171A1F] px-6 text-sm font-semibold text-[#F5F5F5] transition-all hover:border-[#B8C7D9]/60 hover:bg-[#1F2329] cursor-pointer whitespace-nowrap"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Add to Cart
                  </motion.button>
                </MagneticButton>

                {/* Wishlist */}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                    wishlisted
                      ? 'border-[#B8C7D9]/60 bg-[#B8C7D9]/15 text-[#F5F5F5]'
                      : 'border-[#25282D] bg-[#111316] text-[#92969E] hover:border-[#64748B] hover:text-[#F5F5F5]'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
                </motion.button>
              </div>

              <MagneticButton className="w-full" strength={0.1}>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={handleBuyNow}
                  className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[#F5F5F5] px-6 text-sm font-semibold text-[#090A0C] shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-all hover:bg-[#B8C7D9] cursor-pointer"
                >
                  Buy Now · {formatPrice(product.price * quantity)}
                </motion.button>
              </MagneticButton>
            </div>

            {/* Key Highlights */}
            <ul className="mt-8 space-y-2.5 border-t border-[#25282D] pt-6">
              {product.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-[#92969E]">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#B8C7D9]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Delivery & Warranty Notes */}
            <div className="mt-8 grid grid-cols-1 gap-3 rounded-2xl border border-[#25282D] bg-[#111316] p-5 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#B8C7D9]" />
                <div>
                  <p className="text-xs font-medium text-[#F5F5F5]">Express Delivery</p>
                  <p className="mt-0.5 text-xs text-[#92969E]">Free shipping over $250</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#B8C7D9]" />
                <div>
                  <p className="text-xs font-medium text-[#F5F5F5]">2-Year Coverage</p>
                  <p className="mt-0.5 text-xs text-[#92969E]">30-day studio home trial</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Specifications & Reviews */}
        <ScrollReveal>
        <div className="mt-20 grid grid-cols-1 gap-12 border-t border-[#25282D] pt-16 lg:grid-cols-12">
          {/* Technical Specifications */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-semibold text-[#F5F5F5]">Specifications</h2>
            <dl className="mt-6 divide-y divide-[#25282D] border-y border-[#25282D]">
              {product.specs.map((spec) => (
                <div key={spec.label} className="flex items-center justify-between gap-4 py-4 text-sm">
                  <dt className="text-[#92969E]">{spec.label}</dt>
                  <dd className="font-mono tabular-nums text-right text-[#F5F5F5]">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Customer Reviews */}
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#F5F5F5]">Customer Reviews</h2>
                <p className="mt-1 text-xs text-[#92969E]">
                  Average <span className="font-mono tabular-nums text-[#F5F5F5]">{product.rating.toFixed(1)} / 5.0</span> from verified buyers
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowReviewForm((prev) => !prev)}
                className="rounded-full border border-[#25282D] bg-[#111316] px-4 py-2 text-xs font-medium text-[#F5F5F5] transition-colors hover:border-[#64748B] cursor-pointer whitespace-nowrap"
              >
                {showReviewForm ? 'Cancel' : 'Write a Review'}
              </button>
            </div>

            {showReviewForm && (
              <form
                onSubmit={handleReviewSubmit}
                className="mt-6 space-y-4 rounded-2xl border border-[#25282D] bg-[#111316] p-5"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    placeholder="Your name (optional)"
                    className="h-10 rounded-lg border border-[#25282D] bg-[#090A0C] px-3 text-sm text-[#F5F5F5] placeholder:text-[#64748B] focus:border-[#B8C7D9]/60 focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#92969E]">Rating</span>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="cursor-pointer"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            star <= reviewRating
                              ? 'fill-[#B8C7D9] text-[#B8C7D9]'
                              : 'text-[#25282D]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  required
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your impression of build quality, acoustics, or daily comfort..."
                  className="w-full rounded-lg border border-[#25282D] bg-[#090A0C] p-3 text-sm text-[#F5F5F5] placeholder:text-[#64748B] focus:border-[#B8C7D9]/60 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[#F5F5F5] px-5 py-2 text-xs font-semibold text-[#090A0C] transition-colors hover:bg-[#B8C7D9] cursor-pointer"
                >
                  Publish Review
                </button>
              </form>
            )}

            <div className="mt-6 space-y-4">
              {allReviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-2xl border border-[#25282D] bg-[#111316] p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#F5F5F5]">{review.author}</p>
                      <p className="text-xs text-[#64748B]">
                        {review.role} · {review.date}
                      </p>
                    </div>
                    <div className="flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < review.rating ? 'fill-[#B8C7D9] text-[#B8C7D9]' : 'text-[#25282D]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-3.5 text-sm leading-relaxed text-[#92969E]">{review.comment}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
        </ScrollReveal>

        {/* Related Products */}
        <section className="mt-24 border-t border-[#25282D] pt-16">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-semibold text-[#F5F5F5]">You May Also Like</h2>
            <button
              type="button"
              onClick={() => navigateShop({ category: 'all', newOnly: false })}
              className="text-sm font-medium text-[#92969E] hover:text-[#F5F5F5] cursor-pointer"
            >
              Browse full catalog →
            </button>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((item, idx) => (
              <ProductCard key={item.id} product={item} index={idx} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
