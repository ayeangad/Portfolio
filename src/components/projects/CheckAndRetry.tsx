import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { easeLuxury } from '../../utils/animations';
import { ProjectHeader, FigCaption, useIsMobile } from './ProjectHeader';

// Brief met out of 111 runs per approach (README, "Short answer"); image renders per run.
const RUNS = 111;
const ARMS = [
  { label: 'Validation only', v: 0.09, renders: null as number | null },
  { label: 'Check the output', v: 0.27, renders: null },
  { label: 'Check, with the fix', v: 0.88, renders: 1.95 },
  { label: 'Check the plan', v: 0.88, renders: 0.94 },
];
const COLS = 12;

// Which of the 111 dots are "met": spread deterministically so the field reads as data, not a block.
const metMask = (v: number, seed: number) => {
  const n = Math.round(v * RUNS);
  const order = Array.from({ length: RUNS }, (_, i) => i);
  let s = seed * 7919 + 13;
  for (let i = order.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  const met = new Set(order.slice(0, n));
  return Array.from({ length: RUNS }, (_, i) => met.has(i));
};

export const CheckAndRetry: React.FC = () => {
  const isMobile = useIsMobile();
  const figRef = useRef<HTMLDivElement>(null);
  const inView = useInView(figRef, { once: true, margin: '-20%' });

  return (
    <section className="work-section" style={{ position: 'relative' }}>
      <ProjectHeader
        index="004"
        title="Check and Retry"
        href="https://github.com/ayeangad/check-and-retry"
        kicker="Self-checking Image-Workflow Agents"
        metrics={[
          { value: '9 → 88%', label: 'BRIEF MET, CHECK WITH THE FIX' },
          { value: '2×', label: 'FEWER RENDERS, CHECKING THE PLAN' },
        ]}
      >
        What happens when an agent checks its own output and retries? On real ComfyUI, checking alone lifted brief compliance from 9%
        to 27%; a check that says how to fix the problem reached 88%. Checking the workflow plan before rendering matched it with half
        the image generations, and simply writing the logo's size into the brief reached 89% with no checking at all.
      </ProjectHeader>

      <div className="grid-container work-figure" style={{ marginTop: isMobile ? '2.75rem' : 'clamp(8vh, 15vh, 20vh)' }}>
        <div ref={figRef} style={{ gridColumn: '2 / span 10', width: '100%', maxWidth: isMobile ? 300 : 640, margin: '0 auto' }}>
          <DotFields inView={inView} isMobile={isMobile} />
          <FigCaption n={4}>
            Each dot is one of 111 runs on real ComfyUI with DeepSeek V4.1 Flash, filled when the result met the brief. Writing the
            logo's size into the brief reached 89% with validation alone.
          </FigCaption>
        </div>
      </div>
    </section>
  );
};

const DotFields = ({ inView, isMobile }: { inView: boolean; isMobile: boolean }) => {
  const R = isMobile ? 2.4 : 2.9;
  const P = isMobile ? 7 : 8.6;
  const rows = Math.ceil(RUNS / COLS);
  const gw = COLS * P;
  const gh = rows * P;
  const masks = ARMS.map((a, i) => metMask(a.v, i + 3));

  return (
    <div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : `repeat(${ARMS.length}, 1fr)`,
          rowGap: isMobile ? '2.5rem' : 0,
          columnGap: isMobile ? '1.5rem' : '1rem',
        }}
      >
        {ARMS.map((a, i) => {
          const hit = a.v > 0.5;
          const base = 0.3 + i * (isMobile ? 0.25 : 0.45);
          return (
            <div key={a.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: base + 0.6, ease: easeLuxury }}
                className="text-display"
                style={{ fontSize: isMobile ? '1.35rem' : '1.6rem', color: hit ? 'var(--text-primary)' : 'var(--text-tertiary)', marginBottom: '0.9rem', fontVariantNumeric: 'tabular-nums' }}
              >
                {Math.round(a.v * 100)}%
              </motion.div>

              <svg viewBox={`${-R - 1} ${-R - 1} ${gw + 2} ${gh + 2}`} width={gw + 2} height={gh + 2} style={{ display: 'block', overflow: 'visible' }} aria-label={`${a.label}: ${Math.round(a.v * 100)}% of 111 runs met the brief`}>
                {masks[i].map((met, k) => {
                  const row = Math.floor(k / COLS);
                  // centre the short last row
                  const inRow = row === rows - 1 ? RUNS - row * COLS : COLS;
                  const col = (k % COLS) + (COLS - inRow) / 2;
                  const d = base + (row + col) * 0.018;
                  return (
                    <circle
                      key={k}
                      cx={col * P}
                      cy={row * P}
                      r={R}
                      strokeWidth={0.8}
                      style={{
                        fill: met && inView ? 'var(--text-primary)' : 'transparent',
                        fillOpacity: met ? 0.88 : 0,
                        stroke: met && inView ? 'var(--text-primary)' : 'var(--text-tertiary)',
                        strokeOpacity: met && inView ? 0 : 0.75,
                        opacity: inView ? 1 : 0,
                        transition: `opacity 0.4s ${d}s, fill 0.5s ${d + 0.35}s, stroke 0.5s ${d + 0.35}s, stroke-opacity 0.5s ${d + 0.35}s`,
                      }}
                    />
                  );
                })}
              </svg>

              <div className="meta-tiny" style={{ marginTop: '0.9rem', color: 'var(--text-secondary)', textTransform: 'none', letterSpacing: '0.02em', textAlign: 'center' }}>
                {a.label}
              </div>
              <div style={{ height: '1.1rem', marginTop: '0.45rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                {a.renders !== null && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={inView ? { opacity: 1 } : {}}
                    transition={{ duration: 0.6, delay: base + 1.2 }}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  >
                    {Array.from({ length: Math.max(1, Math.round(a.renders)) }, (_, k) => (
                      <span key={k} style={{ width: 7, height: 5, border: '1px solid var(--text-secondary)', borderRadius: 1 }} />
                    ))}
                    <span className="meta-tiny" style={{ marginLeft: 3, fontVariantNumeric: 'tabular-nums' }}>{a.renders} renders</span>
                  </motion.span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* the payoff, bracketing the last two approaches */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 0.8, delay: isMobile ? 1.8 : 2.4 }}
        style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : `repeat(${ARMS.length}, 1fr)`,
          columnGap: '1rem',
          marginTop: '0.9rem',
        }}
      >
        <div style={{ gridColumn: isMobile ? '1' : '3 / span 2', margin: isMobile ? '0 15%' : '0 12%' }}>
          <div style={{ height: 6, borderLeft: '1px solid var(--text-tertiary)', borderRight: '1px solid var(--text-tertiary)', borderBottom: '1px solid var(--text-tertiary)' }} />
          <div className="meta-tiny" style={{ textAlign: 'center', marginTop: '0.6rem', textTransform: 'none', letterSpacing: '0.02em', color: 'var(--text-primary)' }}>
            same score, half the renders
          </div>
        </div>
      </motion.div>
    </div>
  );
};
