import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/**
 * The skiers, over the whole page. Everything heavy loads after the page itself has settled. With
 * reduced motion there's no slope and no board: the page is as it was.
 */
export const Slope: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let stop: (() => void) | undefined;
    let gone = false;
    const wait = window.setTimeout(async () => {
      const { startSlope } = await import('./engine');
      if (!gone) stop = startSlope(canvas);
    }, 350);
    return () => {
      gone = true;
      window.clearTimeout(wait);
      stop?.();
    };
  }, []);
  return createPortal(<canvas ref={ref} aria-hidden style={{ position: 'fixed', left: 0, top: 0, zIndex: 50, pointerEvents: 'none', contain: 'strict' }} />, document.body);
};
