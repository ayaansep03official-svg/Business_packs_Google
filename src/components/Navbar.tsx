import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring } from 'framer-motion';
import { useStore } from '../context/StoreContext';
import { usePointerFine } from '../hooks/usePointerFine';
import MagneticButton from './MagneticButton';

export default function Navbar() {
  const {
    view,
    onlyNewArrivals,
    cartCount,
    cartPulseKey,
    wishlist,
    orders,
    navigateHome,
    navigateShop,
    setSearchOpen,
    setWishlistOpen,
    setCartOpen,
    setAccountOpen,
    registerCartTarget,
  } = useStore();

  const isFine = usePointerFine();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  // Subtle top scroll-progress hairline
  const { scrollYProgress } = useScroll();
  const progressScaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  // Dynamic cursor-tracking specular glass sheen on desktop
  const sheenX = useMotionValue(-300);
  const sheenSpringX = useSpring(sheenX, { stiffness: 200, damping: 28 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleHeaderMove = (e: MouseEvent<HTMLElement>) => {
    if (!isFine || !headerRef.current) return;
    const rect = headerRef.current.getBoundingClientRect();
    sheenX.set(e.clientX - rect.left - 180);
  };

  const links = [
    {
      label: 'Home',
      active: view === 'home',
      onClick: () => navigateHome(),
    },
    {
      label: 'Shop',
      active: view === 'shop' && !onlyNewArrivals,
      onClick: () => navigateShop({ category: 'all', newOnly: false }),
    },
    {
      label: 'Categories',
      active: false,
      onClick: () => navigateHome('categories'),
    },
    {
      label: 'New Arrivals',
      active: view === 'shop' && onlyNewArrivals,
      onClick: () => navigateShop({ category: 'all', newOnly: true }),
    },
    {
      label: 'About',
      active: false,
      onClick: () => navigateHome('about'),
    },
  ];

  return (
    <>
      <header
        ref={headerRef}
        onMouseMove={handleHeaderMove}
        className={`fixed inset-x-0 top-0 z-40 overflow-hidden transition-all duration-300 ${
          scrolled
            ? 'nexora-glass border-b border-[#25282D] py-3 shadow-[0_12px_40px_rgba(0,0,0,0.58)]'
            : 'bg-gradient-to-b from-[#090A0C]/90 via-[#090A0C]/45 to-transparent border-b border-transparent py-4'
        }`}
      >
        {/* Dynamic interactive glass sheen following cursor across navbar */}
        {isFine && scrolled && (
          <motion.div
            aria-hidden="true"
            style={{ x: sheenSpringX }}
            className="pointer-events-none absolute inset-y-0 left-0 w-[360px] bg-gradient-to-r from-transparent via-[#B8C7D9]/[0.05] to-transparent will-change-transform"
          />
        )}

        <div className="relative z-10 mx-auto flex max-w-[1360px] items-center justify-between gap-6 px-5 sm:px-8">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateHome()}
            className="group flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8C7D9]/60 rounded-md"
            aria-label="NEXORA Home"
          >
            <svg viewBox="0 0 28 28" className="h-6 w-6 shrink-0" aria-hidden="true">
              <defs>
                <linearGradient id="nxLogo" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F5F5F5" />
                  <stop offset="100%" stopColor="#64748B" />
                </linearGradient>
              </defs>
              <rect
                x="1.5"
                y="1.5"
                width="25"
                height="25"
                rx="6"
                fill="rgba(184,199,217,0.06)"
                stroke="url(#nxLogo)"
                strokeWidth="1.5"
              />
              <path
                d="M8.5 19.5V8.5L19.5 19.5V8.5"
                fill="none"
                stroke="#F5F5F5"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-display text-lg font-semibold tracking-[0.22em] text-[#F5F5F5] whitespace-nowrap shrink-0 transition-opacity group-hover:opacity-85">
              NEXORA
            </span>
          </button>

          {/* Primary Single-Line Navigation with shared layoutId underline */}
          <nav className="hidden lg:flex items-center gap-8" aria-label="Primary navigation">
            {links.map((link) => (
              <button
                key={link.label}
                type="button"
                onClick={link.onClick}
                className={`group relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  link.active ? 'text-[#F5F5F5]' : 'text-[#92969E] hover:text-[#F5F5F5]'
                }`}
              >
                {link.label}
                {link.active ? (
                  <motion.span
                    layoutId="nexora-nav-underline"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#B8C7D9]"
                  />
                ) : (
                  <span className="absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 bg-[#64748B] transition-transform duration-200 group-hover:scale-x-100" />
                )}
              </button>
            ))}
          </nav>

          {/* Utility Icon Cluster */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <MagneticButton strength={0.2}>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search products"
                title="Search (Cmd+K)"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#92969E] transition-colors hover:bg-[#171A1F] hover:text-[#F5F5F5] cursor-pointer"
              >
                <Search className="h-[18px] w-[18px]" />
              </button>
            </MagneticButton>

            <MagneticButton strength={0.2}>
              <button
                type="button"
                onClick={() => setWishlistOpen(true)}
                aria-label={`Wishlist (${wishlist.length} items)`}
                className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#92969E] transition-colors hover:bg-[#171A1F] hover:text-[#F5F5F5] cursor-pointer"
              >
                <Heart className="h-[18px] w-[18px]" />
                {wishlist.length > 0 && (
                  <motion.span
                    key={wishlist.length}
                    initial={{ scale: 0.6 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                    className="font-mono tabular-nums absolute top-1.5 right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#B8C7D9] px-1 text-[10px] font-semibold text-[#090A0C]"
                  >
                    {wishlist.length}
                  </motion.span>
                )}
              </button>
            </MagneticButton>

            <MagneticButton strength={0.22}>
              <motion.button
                key={cartPulseKey}
                ref={registerCartTarget}
                type="button"
                initial={cartPulseKey > 0 ? { scale: 1.16 } : false}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                onClick={() => setCartOpen(true)}
                aria-label={`Shopping cart (${cartCount} items)`}
                className={`relative flex h-10 items-center gap-2 rounded-full border px-3.5 text-[#F5F5F5] transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  cartPulseKey > 0
                    ? 'border-[#B8C7D9]/55 bg-[#171A1F] shadow-[0_8px_24px_rgba(0,0,0,0.45)]'
                    : 'border-[#25282D] bg-[#111316]/90 hover:border-[#64748B] hover:bg-[#171A1F]'
                }`}
              >
                <ShoppingBag className="h-[17px] w-[17px]" />
                <motion.span
                  key={`cnt-${cartCount}`}
                  initial={{ y: -4, opacity: 0.4 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="font-mono tabular-nums text-xs font-medium"
                >
                  {cartCount}
                </motion.span>
              </motion.button>
            </MagneticButton>

            <MagneticButton strength={0.2} className="hidden sm:inline-block">
              <button
                type="button"
                onClick={() => setAccountOpen(true)}
                aria-label={`Account (${orders.length} orders)`}
                className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#92969E] transition-colors hover:bg-[#171A1F] hover:text-[#F5F5F5] cursor-pointer"
              >
                <User className="h-[18px] w-[18px]" />
              </button>
            </MagneticButton>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="flex lg:hidden h-10 w-10 items-center justify-center rounded-full text-[#92969E] transition-colors hover:bg-[#171A1F] hover:text-[#F5F5F5] cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scroll Progress Hairline */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: progressScaleX }}
          className="absolute inset-x-0 bottom-0 h-[1px] origin-left bg-gradient-to-r from-[#64748B] via-[#B8C7D9] to-[#64748B] opacity-70 will-change-transform"
        />
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto flex h-full w-full max-w-xs flex-col border-l border-[#25282D] bg-[#111316] p-6"
            >
              <div className="flex items-center justify-between pb-6 border-b border-[#25282D]">
                <span className="font-display text-base font-semibold tracking-[0.22em] text-[#F5F5F5]">
                  NEXORA
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="flex h-10 w-10 items-center justify-center rounded-full text-[#92969E] hover:bg-[#171A1F] hover:text-[#F5F5F5]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-6 flex flex-col gap-1">
                {links.map((link) => (
                  <button
                    key={link.label}
                    type="button"
                    onClick={() => {
                      link.onClick();
                      setMobileOpen(false);
                    }}
                    className={`rounded-lg px-3 py-3 text-left text-base font-medium transition-colors ${
                      link.active
                        ? 'bg-[#171A1F] text-[#F5F5F5]'
                        : 'text-[#92969E] hover:bg-[#171A1F]/70 hover:text-[#F5F5F5]'
                    }`}
                  >
                    {link.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(true);
                    setMobileOpen(false);
                  }}
                  className="mt-2 flex items-center gap-2.5 rounded-lg px-3 py-3 text-left text-base font-medium text-[#92969E] hover:bg-[#171A1F]/70 hover:text-[#F5F5F5]"
                >
                  <User className="h-4 w-4" />
                  Account & Orders
                </button>
              </div>
              <div className="mt-auto pt-6 border-t border-[#25282D] text-xs text-[#64748B]">
                The Future of Shopping.
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
