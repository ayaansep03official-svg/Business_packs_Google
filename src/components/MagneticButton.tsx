import { useRef, type ReactNode, type MouseEvent } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { usePointerFine } from '../hooks/usePointerFine';

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

/**
 * Wraps any interactive button or link with subtle magnetic cursor attraction.
 * Automatically becomes static on touch devices and reduced-motion preferences.
 */
export default function MagneticButton({
  children,
  className = 'inline-block',
  strength = 0.24,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const enabled = usePointerFine();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 280, damping: 20, mass: 0.35 });
  const y = useSpring(rawY, { stiffness: 280, damping: 20, mass: 0.35 });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!enabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    rawX.set(Math.max(-10, Math.min(10, dx * strength)));
    rawY.set(Math.max(-8, Math.min(8, dy * strength)));
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={enabled ? { x, y } : undefined}
      className={className}
    >
      {children}
    </motion.div>
  );
}
