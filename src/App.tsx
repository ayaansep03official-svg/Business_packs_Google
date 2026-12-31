/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { StoreProvider, useStore } from './context/StoreContext';
import Navbar from './components/Navbar';
import HeroShowcase from './components/HeroShowcase';
import HomeShopSection from './components/HomeShopSection';
import AboutSection from './components/AboutSection';
import ShopView from './components/ShopView';
import ProductDetailView from './components/ProductDetailView';
import CartDrawer from './components/CartDrawer';
import CheckoutDrawer from './components/CheckoutDrawer';
import WishlistDrawer from './components/WishlistDrawer';
import AccountDrawer from './components/AccountDrawer';
import SearchOverlay from './components/SearchOverlay';
import InfoModal from './components/InfoModal';
import Footer from './components/Footer';
import ToastContainer from './components/ToastContainer';
import CursorSpotlight from './components/CursorSpotlight';
import CartFlyOverlay from './components/CartFlyOverlay';

gsap.registerPlugin(ScrollTrigger);

const pageTransition = {
  duration: 0.34,
  ease: [0.16, 1, 0.3, 1] as const,
};

function StoreShell() {
  const { view } = useStore();

  useEffect(() => {
    if (view !== 'home') return;
    const t = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 380);
    return () => window.clearTimeout(t);
  }, [view]);

  return (
    <div className="relative flex min-h-screen flex-col bg-[#090A0C] text-[#F5F5F5]">
      <CursorSpotlight />
      <Navbar />

      <main className="relative z-10 flex-1">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div
              key="view-home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={pageTransition}
            >
              <HeroShowcase />
              <HomeShopSection />
              <AboutSection />
            </motion.div>
          )}

          {view === 'shop' && (
            <motion.div
              key="view-shop"
              initial={{ opacity: 0, y: 14, scale: 0.992 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.992 }}
              transition={pageTransition}
            >
              <ShopView />
            </motion.div>
          )}

          {view === 'product' && (
            <motion.div
              key="view-product"
              initial={{ opacity: 0, y: 14, scale: 0.992 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.992 }}
              transition={pageTransition}
            >
              <ProductDetailView />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />

      {/* Global Interactive Overlays & Drawers */}
      <CartFlyOverlay />
      <SearchOverlay />
      <CartDrawer />
      <CheckoutDrawer />
      <WishlistDrawer />
      <AccountDrawer />
      <InfoModal />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <StoreShell />
      </StoreProvider>
    </MotionConfig>
  );
}
