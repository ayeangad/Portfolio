import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { currentOccasion } from '../particles';

const useChristmas = () => useMemo(() => currentOccasion() === 'christmas', []);
const SKIN = '#EBCBAA';
const TRIM = '#fbf7f0';

/**
 * Christmas: a small elf peeking over the line above the contact email. It rises once the line
 * scrolls into view, holds the edge, and waves now and then. Hover or tap and it ducks.
 * Place inside a positioned parent whose top edge is the line.
 */
export const PeekingElf: React.FC = () => {
  const on = useChristmas();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-15% 0px' });
  const [ducked, setDucked] = useState(false);
  const reduce = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);

  useEffect(() => {
    if (!ducked) return;
    const t = setTimeout(() => setDucked(false), 1600);
    return () => clearTimeout(t);
  }, [ducked]);

  if (!on) return null;
  const up = inView && !ducked;

  return (
    <div
      ref={ref}
      onMouseEnter={() => setDucked(true)}
      onClick={() => setDucked(true)}
      aria-hidden
      style={{
        position: 'absolute',
        bottom: '100%',
        right: '18%',
        width: 54,
        height: 62,
        overflow: 'hidden',
        cursor: 'default',
      }}
    >
      <motion.svg
        viewBox="0 0 60 70"
        width={54}
        height={63}
        initial={{ y: 64 }}
        animate={{ y: up ? 6 : 64 }}
        transition={up ? { type: 'spring', stiffness: 120, damping: 14, delay: ducked ? 0 : 0.9 } : { duration: 0.25, ease: 'easeIn' }}
        style={{ display: 'block' }}
      >
        {/* ears */}
        <path d="M17 41 L7 35 L16 47 Z" fill={SKIN} stroke="var(--text-tertiary)" strokeWidth={0.6} />
        <path d="M43 41 L53 35 L44 47 Z" fill={SKIN} stroke="var(--text-tertiary)" strokeWidth={0.6} />
        {/* face */}
        <circle cx={30} cy={44} r={13.5} fill={SKIN} stroke="var(--text-tertiary)" strokeWidth={0.6} />
        <circle cx={25} cy={44} r={1.3} fill="#2b2622" />
        <circle cx={35} cy={44} r={1.3} fill="#2b2622" />
        <circle cx={21.5} cy={48.5} r={2.4} fill="var(--holly)" opacity={0.28} />
        <circle cx={38.5} cy={48.5} r={2.4} fill="var(--holly)" opacity={0.28} />
        <path d="M26.5 50 Q30 53 33.5 50" fill="none" stroke="#2b2622" strokeWidth={0.9} strokeLinecap="round" />
        {/* hat: flops to the right, with a bell */}
        <path d="M15.5 36 Q24 17 46 9 Q40 20 44.5 36 Z" fill="var(--pine)" />
        <rect x={14} y={33.5} width={32} height={5.2} rx={2.6} fill={TRIM} stroke="var(--text-tertiary)" strokeWidth={0.4} />
        <circle cx={46.5} cy={9} r={2.6} fill="var(--candle)" />
        {/* hands holding the edge; the right one waves now and then */}
        <ellipse cx={16} cy={67} rx={4.2} ry={3.4} fill="var(--holly)" />
        <motion.g
          animate={up && !reduce ? { y: [0, -15, -15, -15, -15, 0], rotate: [0, 0, 18, -14, 18, 0] } : { y: 0, rotate: 0 }}
          transition={{ duration: 2.2, times: [0, 0.2, 0.4, 0.6, 0.8, 1], delay: 2.2, repeat: Infinity, repeatDelay: 6 }}
          style={{ transformOrigin: '44px 67px' }}
        >
          <ellipse cx={44} cy={67} rx={4.2} ry={3.4} fill="var(--holly)" />
        </motion.g>
      </motion.svg>
    </div>
  );
};

/** Christmas: a sign-off under the contact links, with a small holly sprig. */
export const ChristmasSignoff: React.FC = () => {
  const on = useChristmas();
  if (!on) return null;
  return (
    <p
      className="meta-label"
      style={{ marginTop: '3rem', marginInline: 'auto', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.6rem' }}
    >
      <svg viewBox="0 0 24 16" width={22} height={15} aria-hidden>
        <path d="M12 9 C8 9 4.5 6.5 2 2.5 C4 4.5 5.6 3 7 5 C8 3.5 9.6 6 12 9 Z" fill="var(--pine)" />
        <path d="M12 9 C16 9 19.5 6.5 22 2.5 C20 4.5 18.4 3 17 5 C16 3.5 14.4 6 12 9 Z" fill="var(--pine)" />
        <circle cx={10.4} cy={11} r={2.1} fill="var(--holly)" />
        <circle cx={13.8} cy={11.2} r={2.1} fill="var(--holly)" />
        <circle cx={12.1} cy={13.6} r={2.1} fill="var(--holly)" />
      </svg>
      Merry Christmas.
    </p>
  );
};
