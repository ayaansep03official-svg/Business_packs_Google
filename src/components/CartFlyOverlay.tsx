import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../context/StoreContext';

/**
 * Subtle parabolic fly-to-cart feedback animating a crisp miniature thumbnail
 * from the clicked Add to Cart button directly into the navbar bag.
 */
export default function CartFlyOverlay() {
  const { flyItems } = useStore();

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[80] overflow-hidden">
      <AnimatePresence>
        {flyItems.map((item) => {
          const midX = (item.fromX + item.toX) / 2;
          const midY = Math.min(item.fromY, item.toY) - 105;
          return (
            <motion.div
              key={item.id}
              initial={{
                x: item.fromX - 22,
                y: item.fromY - 22,
                scale: 1,
                opacity: 1,
              }}
              animate={{
                x: [item.fromX - 22, midX - 22, item.toX - 12],
                y: [item.fromY - 22, midY - 22, item.toY - 12],
                scale: [1, 1.08, 0.28],
                opacity: [0.95, 1, 0.15],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 left-0 flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-[#B8C7D9]/60 bg-[#111316] shadow-[0_10px_28px_rgba(0,0,0,0.65)] will-change-transform"
            >
              {item.image ? (
                <img
                  src={item.image}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span
                  className="h-3.5 w-3.5 rounded-full"
                  style={{ background: item.accentHex ?? '#B8C7D9' }}
                />
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
