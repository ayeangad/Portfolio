import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { currentOccasion } from '../particles';

const useNewYear = () => useMemo(() => currentOccasion() === 'newyear', []);
const useReduced = () => useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);

/** The year being welcomed: next year during the last days of December, otherwise this one. */
export const newYearNumber = () => {
  const d = new Date();
  return d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear();
};

/**
 * New Year: a lit fuse along a divider. When the line scrolls into view a spark runs along it,
 * shedding sparks, and ends in a small golden burst. Place inside a positioned parent whose top
 * edge is the divider line.
 */
export const NewYearFuse: React.FC = () => {
  const on = useNewYear();
  const reduce = useReduced();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-20% 0px' });
  const [done, setDone] = useState(false);

  if (!on) return null;
  return (
    <div ref={ref} aria-hidden style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 1, pointerEvents: 'none' }}>
      {/* the travelling spark */}
      {inView && !reduce && !done && (
        <motion.div
          initial={{ left: '16%' }}
          animate={{ left: '84%' }}
          transition={{ duration: 2.6, ease: [0.45, 0, 0.55, 1], delay: 0.5 }}
          onAnimationComplete={() => setDone(true)}
          style={{ position: 'absolute', top: 0, width: 0, height: 0 }}
        >
          <svg width={40} height={40} viewBox="-20 -20 40 40" style={{ position: 'absolute', left: -20, top: -20, overflow: 'visible' }}>
            <circle r={6} fill="var(--candle)" opacity={0.25} style={{ filter: 'blur(2px)' }} />
            <circle r={1.8} fill="#fff8e6" />
            {Array.from({ length: 9 }, (_, i) => {
              const a = (i / 9) * Math.PI * 2;
              return (
                <line
                  key={i}
                  x1={Math.cos(a) * 3}
                  y1={Math.sin(a) * 3}
                  x2={Math.cos(a) * 9}
                  y2={Math.sin(a) * 9}
                  stroke="var(--candle)"
                  strokeWidth={0.8}
                  strokeLinecap="round"
                  style={{ animation: `spark-flicker ${0.32 + (i % 3) * 0.11}s linear ${(i % 4) * 0.07}s infinite` }}
                />
              );
            })}
          </svg>
        </motion.div>
      )}
      {/* the burned-in line it leaves, and the burst at the end */}
      {inView && (
        <motion.div
          initial={{ scaleX: reduce ? 1 : 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 2.6, ease: [0.45, 0, 0.55, 1], delay: 0.5 }}
          style={{
            position: 'absolute',
            left: '16%',
            width: '68%',
            top: 0,
            height: 1,
            transformOrigin: 'left center',
            background: 'linear-gradient(to right, transparent, color-mix(in srgb, var(--candle) 70%, transparent) 30%, color-mix(in srgb, var(--candle) 70%, transparent) 70%, transparent)',
          }}
        />
      )}
      <AnimatePresence>
        {done && (
          <motion.svg
            key="burst"
            width={60}
            height={60}
            viewBox="-30 -30 60 60"
            style={{ position: 'absolute', left: 'calc(84% - 30px)', top: -30, overflow: 'visible' }}
            initial={{ opacity: 1, scale: 0.3 }}
            animate={{ opacity: 0, scale: 1.25 }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
          >
            {Array.from({ length: 14 }, (_, i) => {
              const a = (i / 14) * Math.PI * 2;
              return (
                <line
                  key={i}
                  x1={Math.cos(a) * 8}
                  y1={Math.sin(a) * 8}
                  x2={Math.cos(a) * 22}
                  y2={Math.sin(a) * 22}
                  stroke={i % 3 === 0 ? 'var(--silver)' : 'var(--candle)'}
                  strokeWidth={1}
                  strokeLinecap="round"
                />
              );
            })}
          </motion.svg>
        )}
      </AnimatePresence>
    </div>
  );
};

/**
 * New Year: two champagne flutes above the line before the contact email. They clink once when
 * scrolled into view (a small sparkle where they touch), bubbles rise, and hover or tap clinks again.
 * Place inside a positioned parent whose top edge is the line.
 */
export const ChampagneToast: React.FC = () => {
  const on = useNewYear();
  const reduce = useReduced();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-15% 0px' });
  const [clinks, setClinks] = useState(0);

  useEffect(() => {
    if (inView) {
      const t = setTimeout(() => setClinks((c) => c + 1), 900);
      return () => clearTimeout(t);
    }
  }, [inView]);

  if (!on) return null;

  const glass = (side: -1 | 1) => (
    <motion.g
      key={`${side}-${clinks}`}
      initial={{ rotate: side * 12 }}
      animate={reduce ? { rotate: -side * 2 } : { rotate: [side * 12, -side * 5, -side * 2] }}
      transition={{ duration: 0.9, times: [0, 0.45, 1], ease: 'easeOut' }}
      style={{ transformOrigin: `${30 + side * 9}px 62px` }}
    >
      {/* bowl */}
      <path
        d={`M${30 + side * 9 - 5} 14 L${30 + side * 9 + 5} 14 L${30 + side * 9 + 3.6} 38 Q${30 + side * 9} 42 ${30 + side * 9 - 3.6} 38 Z`}
        fill="color-mix(in srgb, var(--bg-color) 70%, transparent)"
        stroke="var(--text-secondary)"
        strokeWidth={0.8}
      />
      {/* champagne */}
      <path
        d={`M${30 + side * 9 - 4.3} 21 L${30 + side * 9 + 4.3} 21 L${30 + side * 9 + 3.4} 37.6 Q${30 + side * 9} 41 ${30 + side * 9 - 3.4} 37.6 Z`}
        fill="var(--candle)"
        opacity={0.55}
      />
      {/* bubbles */}
      {!reduce &&
        [0, 1, 2].map((b) => (
          <circle
            key={b}
            cx={30 + side * 9 + (b - 1) * 1.6}
            cy={36}
            r={0.7}
            fill="#fff8e6"
            style={{ animation: `bubble-rise ${1.6 + b * 0.4}s ease-in ${b * 0.5}s infinite` }}
          />
        ))}
      {/* stem and foot */}
      <line x1={30 + side * 9} y1={41} x2={30 + side * 9} y2={60} stroke="var(--text-secondary)" strokeWidth={0.8} />
      <path d={`M${30 + side * 9 - 5} 61.5 Q${30 + side * 9} 59.5 ${30 + side * 9 + 5} 61.5`} fill="none" stroke="var(--text-secondary)" strokeWidth={0.8} />
    </motion.g>
  );

  return (
    <div
      ref={ref}
      aria-hidden
      onMouseEnter={() => setClinks((c) => c + 1)}
      onClick={() => setClinks((c) => c + 1)}
      style={{ position: 'absolute', bottom: '100%', right: '17%', width: 60, height: 64, cursor: 'default' }}
    >
      {inView && (
        <svg viewBox="0 0 60 64" width={60} height={64} style={{ overflow: 'visible', display: 'block' }}>
          {glass(-1)}
          {glass(1)}
          {/* the clink */}
          {!reduce && clinks > 0 && (
            <motion.g
              key={`spark-${clinks}`}
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: [0, 1, 0], scale: [0.4, 1.1, 1.3] }}
              transition={{ duration: 0.8, delay: 0.38, times: [0, 0.3, 1] }}
              style={{ transformOrigin: '30px 12px' }}
            >
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const a = -Math.PI / 2 + ((i - 2.5) / 5) * 2.2;
                return (
                  <line
                    key={i}
                    x1={30 + Math.cos(a) * 3}
                    y1={14 + Math.sin(a) * 3}
                    x2={30 + Math.cos(a) * 8}
                    y2={14 + Math.sin(a) * 8}
                    stroke="var(--candle)"
                    strokeWidth={0.9}
                    strokeLinecap="round"
                  />
                );
              })}
            </motion.g>
          )}
        </svg>
      )}
    </div>
  );
};

/** New Year: a sign-off under the contact links, with a small gold sparkle. */
export const NewYearSignoff: React.FC = () => {
  const on = useNewYear();
  if (!on) return null;
  return (
    <p
      className="meta-label"
      style={{ marginTop: '3rem', marginInline: 'auto', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}
    >
      <svg viewBox="0 0 16 16" width={13} height={13} aria-hidden>
        <path d="M8 0.5 Q8.9 7.1 15.5 8 Q8.9 8.9 8 15.5 Q7.1 8.9 0.5 8 Q7.1 7.1 8 0.5 Z" fill="var(--candle)" />
      </svg>
      Here's to {newYearNumber()}.
    </p>
  );
};
