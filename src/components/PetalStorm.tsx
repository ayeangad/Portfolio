import React, { useEffect, useRef, useState } from 'react';
import { makeParticle, stepParticle, drawParticle } from './particles';
import type { Particle } from './particles';

/*
 * Type "sanah" anywhere (outside a text field), or press and hold the hero landscape on a phone,
 * and sakura petals drift down the whole page for a few seconds, then the overlay removes itself.
 * The hold dispatches a "petalstorm" event with the finger position, and the storm bursts from there.
 * Nothing is mounted until it's triggered.
 */

const WORD = 'sanah';
const SPAWN_MS = 6500; // petals keep arriving for this long
const MAX_MS = 14000; // hard stop

export const PetalStorm: React.FC = () => {
  const [active, setActive] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const origin = useRef<{ x: number; y: number } | null>(null);

  // Listen for the word.
  useEffect(() => {
    let typed = '';
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
      const el = document.activeElement as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      typed = (typed + e.key.toLowerCase()).slice(-WORD.length);
      if (typed === WORD) {
        typed = '';
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        origin.current = null;
        setActive(true);
      }
    };
    const onStorm = (e: Event) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const d = (e as CustomEvent<{ x: number; y: number }>).detail;
      origin.current = d && Number.isFinite(d.x) ? { x: d.x, y: d.y } : null;
      setActive(true);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('petalstorm', onStorm);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('petalstorm', onStorm);
    };
  }, []);

  // Run the storm while active.
  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const rand = Math.random;
    const kind = 'petal' as const; // always sakura, whatever the season
    const target = Math.round(Math.min(140, Math.max(60, (w * h) / 9000)));
    const petals: Particle[] = [];
    const t0 = performance.now();
    let last = t0;
    let raf = 0;

    // From a hold: a burst of petals thrown outward from the finger before the rain begins.
    if (origin.current) {
      const ox = origin.current.x / w;
      const oy = origin.current.y / h;
      for (let i = 0; i < 36; i++) {
        const p = makeParticle(kind, rand, false);
        const a = rand() * Math.PI * 2;
        const sp = 0.12 + rand() * 0.32;
        p.x = ox;
        p.y = oy;
        p.size *= 1.35;
        p.fall = 0.08 + p.z * 0.1;
        p.vx = Math.cos(a) * sp;
        p.vy = Math.sin(a) * sp - 0.18;
        p.rotSpeed *= 3;
        petals.push(p);
      }
      origin.current = null;
    }

    const frame = (now: number) => {
      const elapsed = now - t0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // Arrive in a swell, then let the last ones fall out.
      if (elapsed < SPAWN_MS && petals.length < target) {
        const wanted = Math.ceil(target * Math.min(1, elapsed / 1800));
        while (petals.length < wanted) {
          const p = makeParticle(kind, rand, true);
          p.size *= 1.35;
          p.fall = 0.11 + p.z * 0.12 + rand() * 0.04; // crosses the viewport in ~4–8 s
          p.swaySpeed *= 1.4;
          p.y = -0.04 - rand() * 0.2;
          petals.push(p);
        }
      }

      const dark = document.documentElement.getAttribute('data-theme') === 'dark' ? 1 : 0;
      const breeze = 0.035 + Math.sin(now * 0.0004) * 0.02;
      const fadeOut = elapsed > MAX_MS - 1500 ? Math.max(0, (MAX_MS - elapsed) / 1500) : 1;

      ctx.clearRect(0, 0, w, h);
      let alive = 0;
      for (const p of petals) {
        if (p.y > 1.1) continue;
        stepParticle(p, dt, breeze, now / 1000);
        if (p.y > 1.1) continue;
        alive++;
        const px = p.x * w + Math.sin(p.sway) * (10 + p.z * 18);
        const py = p.y * h;
        drawParticle(ctx, p, px, py, dark, Math.min(1, 0.6 + p.z * 0.6) * fadeOut, now / 1000);
      }

      if ((elapsed > SPAWN_MS && alive === 0) || elapsed > MAX_MS) {
        setActive(false);
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: 101 }}
    />
  );
};
