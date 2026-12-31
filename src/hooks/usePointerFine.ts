import { useEffect, useState } from 'react';

/**
 * Returns true only when the user has a fine pointer (mouse/trackpad)
 * and has not requested reduced motion. Safely disables cursor effects
 * on touch devices and accessibility reduced-motion environments.
 */
export function usePointerFine(): boolean {
  const [fine, setFine] = useState(false);

  useEffect(() => {
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      setFine(pointerQuery.matches && !motionQuery.matches);
    };

    evaluate();
    pointerQuery.addEventListener('change', evaluate);
    motionQuery.addEventListener('change', evaluate);
    return () => {
      pointerQuery.removeEventListener('change', evaluate);
      motionQuery.removeEventListener('change', evaluate);
    };
  }, []);

  return fine;
}
