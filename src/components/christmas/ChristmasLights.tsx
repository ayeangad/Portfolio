import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { currentOccasion } from '../particles';

const COLORS = ['var(--holly)', 'var(--candle)', 'var(--pine)'];

/**
 * Christmas: a string of fairy lights hanging from a divider. The wire sags in shallow swags
 * between a few anchor points along the line; small bulbs hang from it and twinkle out of step.
 * Place inside a positioned parent whose top edge is the divider line.
 */
export const ChristmasLights: React.FC<{ seed?: number }> = ({ seed = 1 }) => {
  const occasion = useMemo(currentOccasion, []);
  const reduce = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const holder = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(0);
  useEffect(() => {
    const el = holder.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [occasion]);

  const { wire, bulbs } = useMemo(() => {
    const narrow = W < 600;
    const SWAGS = narrow ? 2 : 4;
    const inset = W * 0.08;
    const sag = (narrow ? 12 : 16) + (seed % 3) * 3;
    let d = '';
    const pts: { x: number; y: number }[] = [];
    for (let s = 0; s < SWAGS; s++) {
      const x0 = inset + (s * (W - inset * 2)) / SWAGS;
      const x1 = inset + ((s + 1) * (W - inset * 2)) / SWAGS;
      const cx = (x0 + x1) / 2;
      d += `${s === 0 ? 'M' : 'L'}${x0.toFixed(1)} 0 Q${cx.toFixed(1)} ${sag * 2} ${x1.toFixed(1)} 0 `;
      // Bulbs evenly along this swag (a quadratic Bézier), skipping the anchors.
      const n = narrow ? 5 : 6;
      for (let k = 1; k <= n; k++) {
        const t = k / (n + 1);
        const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
        const y = 2 * (1 - t) * t * sag * 2;
        pts.push({ x, y });
      }
    }
    return { wire: d, bulbs: pts };
  }, [seed, W]);

  if (occasion !== 'christmas') return null;

  return (
    <div ref={holder} aria-hidden style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 46, pointerEvents: 'none' }}>
      {W > 0 && (
        <motion.svg
          viewBox={`0 -2 ${W} 50`}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 1.6, delay: 0.8 }}
          style={{ width: '100%', height: '100%', overflow: 'visible', display: 'block' }}
        >
          <path d={wire} fill="none" stroke="var(--text-tertiary)" strokeWidth={0.9} />
          {bulbs.map((b, i) => {
            const color = COLORS[(i + seed) % COLORS.length];
            return (
              <g key={i} transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)})`}>
                <line x1={0} y1={0} x2={0} y2={4} stroke="var(--text-tertiary)" strokeWidth={0.8} />
                <rect x={-1.6} y={3.2} width={3.2} height={2.2} rx={0.5} fill="var(--text-tertiary)" />
                <ellipse
                  cx={0}
                  cy={9.4}
                  rx={2.7}
                  ry={4.4}
                  fill={color}
                  style={{
                    filter: `drop-shadow(0 0 3px ${color})`,
                    animation: reduce ? undefined : `twinkle ${2.6 + ((i * 7) % 5) * 0.45}s ease-in-out ${((i * 13) % 9) * 0.35}s infinite`,
                  }}
                />
              </g>
            );
          })}
        </motion.svg>
      )}
    </div>
  );
};
