import { useEffect } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { usePointerFine } from '../hooks/usePointerFine';

/**
 * Whisper-subtle cool silver cursor spotlight rendered purely via compositor transform.
 * Automatically disabled on touch devices and reduced-motion preferences.
 */
export default function CursorSpotlight() {
  const enabled = usePointerFine();
  const rawX = useMotionValue(-600);
  const rawY = useMotionValue(-600);

  const x = useSpring(rawX, { stiffness: 140, damping: 24, mass: 0.45 });
  const y = useSpring(rawY, { stiffness: 140, damping: 24, mass: 0.45 });

  useEffect(() => {
    if (!enabled) return;
    const handleMove = (e: PointerEvent) => {
      rawX.set(e.clientX - 300);
      rawY.set(e.clientY - 300);
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [enabled, rawX, rawY]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[5] h-[600px] w-[600px] rounded-full will-change-transform"
      style={{
        x,
        y,
        background:
          'radial-gradient(circle, rgba(184, 199, 217, 0.036) 0%, rgba(100, 116, 139, 0.015) 36%, transparent 68%)',
      }}
    />
  );
}
