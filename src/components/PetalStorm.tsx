import React, { useEffect, useRef, useState } from 'react';
import { makeParticle, stepParticle, drawParticle } from './particles';
import type { Particle } from './particles';

/*
 * Type "sanah" anywhere (outside a text field), or press and hold the hero landscape on a phone,
 * and sakura petals drift down the whole page for a few seconds, then the overlay removes itself.
 * The hold dispatches a "petalstorm" event with the finger position, and the storm bursts from there.
 * Triggering it again mid-storm adds a fresh flurry and keeps it going a little longer, within caps.
 * Nothing is mounted until it's triggered.
 */

const WORD = 'sanah';
const SPAWN_MS = 6500; // petals keep arriving for this long
const MAX_MS = 14000; // hard stop, counted from the latest trigger
const BOOST_SPAWN_MS = 2500; // each repeat keeps petals arriving this much longer
const BOOST_PETALS = 40; // and throws in this many at once
const SPAWN_CAP_MS = 20000; // however much it's spammed, arrivals end this long after the first trigger
const STOP_CAP_MS = 30000; // and the overlay is gone by this
const MAX_PETALS = 320; // never more than this many in the air

export const PetalStorm: React.FC = () => {
  const [active, setActive] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const origin = useRef<{ x: number; y: number } | null>(null);
  const activeRef = useRef(false);
  activeRef.current = active;
  // Repeats while a storm is running, for the running storm to pick up on its next frame.
  const boosts = useRef<({ x: number; y: number } | null)[]>([]);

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
        if (activeRef.current) {
          boosts.current.push(null);
          return;
        }
        origin.current = null;
        setActive(true);
      }
    };
    const onStorm = (e: Event) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const d = (e as CustomEvent<{ x: number; y: number }>).detail;
      const at = d && Number.isFinite(d.x) ? { x: d.x, y: d.y } : null;
      if (activeRef.current) {
        boosts.current.push(at);
        return;
      }
      origin.current = at;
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
    let spawned = 0; // rain petals released by the first trigger's swell
    let trickle = 0; // extra rain petals owed by repeats, released gradually until spawnUntil
    let petals: Particle[] = [];
    const t0 = performance.now();
    let last = t0;
    let raf = 0;
    let spawnUntil = t0 + SPAWN_MS;
    let stopAt = t0 + MAX_MS;
    boosts.current = [];

    const rain = () => {
      const p = makeParticle(kind, rand, true);
      p.size *= 1.35;
      p.fall = 0.11 + p.z * 0.12 + rand() * 0.04; // crosses the viewport in ~4–8 s
      p.swaySpeed *= 1.4;
      p.y = -0.04 - rand() * 0.2;
      return p;
    };

    // A burst of petals thrown outward from a point (a finger, on a phone).
    const burst = (x: number, y: number, n: number) => {
      const ox = x / w;
      const oy = y / h;
      for (let i = 0; i < n; i++) {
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
    };

    // From a hold: a burst from the finger before the rain begins.
    if (origin.current) {
      burst(origin.current.x, origin.current.y, 36);
      origin.current = null;
    }

    const frame = (now: number) => {
      const elapsed = now - t0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // Repeats: a flurry now, more petals owed over the next few seconds, and a longer run
      // (never past the caps, and never more than MAX_PETALS in the air).
      if (boosts.current.length) {
        petals = petals.filter((p) => p.y <= 1.1); // forget the ones already gone
        for (const at of boosts.current.splice(0)) {
          const room = MAX_PETALS - petals.length;
          if (room <= 0) break;
          if (at) burst(at.x, at.y, Math.min(36, room));
          else for (let i = 0; i < Math.min(BOOST_PETALS / 2, room); i++) petals.push(rain());
          trickle += BOOST_PETALS / 2;
          spawnUntil = Math.min(t0 + SPAWN_CAP_MS, Math.max(spawnUntil, now) + BOOST_SPAWN_MS);
          stopAt = Math.min(t0 + STOP_CAP_MS, Math.max(stopAt, spawnUntil + MAX_MS - SPAWN_MS));
        }
      }

      if (now < spawnUntil) {
        // The first trigger: arrive in a swell, exactly as before.
        const wanted = Math.min(target, Math.ceil(target * Math.min(1, elapsed / 1800)));
        while (spawned < wanted) {
          petals.push(rain());
          spawned++;
        }
        // Repeats: what's owed, spread evenly over the time left to arrive.
        if (trickle > 0) {
          const n = Math.min(trickle, Math.ceil((trickle * dt * 1000) / Math.max(16, spawnUntil - now)));
          let alive = 0;
          for (const p of petals) if (p.y <= 1.1) alive++;
          for (let i = 0; i < n && alive < MAX_PETALS; i++, alive++) petals.push(rain());
          trickle -= n;
        }
      } else {
        trickle = 0;
      }

      const dark = document.documentElement.getAttribute('data-theme') === 'dark' ? 1 : 0;
      const breeze = 0.035 + Math.sin(now * 0.0004) * 0.02;
      const fadeOut = now > stopAt - 1500 ? Math.max(0, (stopAt - now) / 1500) : 1;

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

      if ((now > spawnUntil && alive === 0 && !boosts.current.length) || now > stopAt) {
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
