import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { easeLuxury } from '../../utils/animations';
import { ProjectHeader, FigCaption, useIsMobile } from './ProjectHeader';

// Frozen test on unseen companies: success rate and average reward (out of 10) per checkpoint
// (README, "Result").
const RESULTS = [
  { size: '0.8B', base: 0.0, sft: 0.0, grpo: 0.0, reward: { base: 4.4, sft: 2.54, grpo: 2.58 } },
  { size: '1.5B', base: 0.0, sft: 0.88, grpo: 0.88, reward: { base: 1.2, sft: 9.16, grpo: 9.16 } },
  { size: '3B', base: 0.5, sft: 0.96, grpo: 0.94, reward: { base: 5.18, sft: 9.76, grpo: 9.74 } },
];
const STAGE_KEYS = ['base', 'sft', 'grpo'] as const;
const STAGE_LABELS = ['Base', 'SFT', 'GRPO'];
const BAR = 0.9; // router: the cheapest model clearing 90% gets the task
const ROUTED = { row: 2, col: 1 }; // 3B after SFT: the cheapest checkpoint past the bar

const STAGES = ['Traces', 'Tasks', 'Benchmark', 'Route', 'Specialize'];

export const TraceToSpecialist: React.FC = () => {
  const isMobile = useIsMobile();
  const figRef = useRef<HTMLDivElement>(null);
  const inView = useInView(figRef, { once: true, margin: '-20%' });

  return (
    <section className="work-section" style={{ position: 'relative' }}>
      <ProjectHeader
        index="003"
        title="Trace-to-Specialist"
        href="https://github.com/ayeangad/Trace-to-Specialist"
        kicker="Trace Mining, Routing & RL Fine-tuning"
        metrics={[
          { value: '96%', label: 'SUCCESS · 3B SPECIALIST' },
          { value: '0 / 4', label: 'REGIMES WHERE RL BEAT SFT' },
        ]}
      >
        A miniature enterprise intelligence loop: mine AI usage traces into tasks, benchmark every model per task, route each to the cheapest
        model that clears the bar, and train a small specialist where volume justifies it. A 3B specialist clears it.
      </ProjectHeader>

      <div className="grid-container work-figure" style={{ marginTop: isMobile ? '2.75rem' : 'clamp(8vh, 15vh, 20vh)' }}>
        <div ref={figRef} style={{ gridColumn: '2 / span 10', width: '100%', maxWidth: isMobile ? 320 : 560, margin: '0 auto' }}>
          {!isMobile && (
            /* The loop, as one line of type */
            <div
              style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0 0.9rem', marginBottom: '3rem' }}
              aria-label="Pipeline: traces, tasks, benchmark, route, specialize"
            >
              {STAGES.map((s, i) => {
                const last = i === STAGES.length - 1;
                return (
                  <React.Fragment key={s}>
                    <motion.span
                      className="meta-tiny"
                      initial={{ opacity: 0 }}
                      animate={inView ? { opacity: 1 } : {}}
                      transition={{ duration: 0.6, delay: 0.1 + i * 0.12 }}
                      style={{ color: last ? 'var(--text-primary)' : 'var(--text-secondary)', letterSpacing: '0.1em' }}
                    >
                      {s.toUpperCase()}
                    </motion.span>
                    {!last && (
                      <motion.span
                        aria-hidden
                        initial={{ scaleX: 0 }}
                        animate={inView ? { scaleX: 1 } : {}}
                        transition={{ duration: 0.4, delay: 0.2 + i * 0.12, ease: easeLuxury }}
                        style={{ width: 22, height: 1, background: 'var(--text-tertiary)', transformOrigin: 'left center', display: 'inline-block' }}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          )}

          <RingMatrix inView={inView} isMobile={isMobile} />

          <FigCaption n={3}>
            Tasks fully solved on a frozen test of unseen companies, with average reward out of 10 beneath. The tick on each ring is the
            90% routing bar; below the capacity floor the model earns partial credit but never solves a task, and training only lowers it.
          </FigCaption>
        </div>
      </div>
    </section>
  );
};

/*
 * A 3×3 matrix of thin ring gauges: model size down the side, training stage across the top.
 * Each arc fills to the success rate; a tick marks the 90% routing bar; rings past it are drawn
 * solid. A dashed line marks the capacity floor under 0.8B, and the cheapest checkpoint past the
 * bar (3B after SFT) is ringed as the one the router picks.
 */
const RingMatrix = ({ inView, isMobile }: { inView: boolean; isMobile: boolean }) => {
  const LABEL_W = isMobile ? 46 : 64;
  const CELL_W = isMobile ? 84 : 120;
  const CELL_H = isMobile ? 104 : 116;
  const HEAD = 34;
  const R = isMobile ? 21 : 25;
  const W = LABEL_W + CELL_W * 3;
  const H = HEAD + CELL_H * 3 + 6;
  const C = 2 * Math.PI * R;
  const mono = 'var(--font-mono)';
  const fs = isMobile ? 9 : 10;

  const cx = (col: number) => LABEL_W + CELL_W * col + CELL_W / 2;
  const cy = (row: number) => HEAD + CELL_H * row + CELL_H / 2 - 6;
  const floorY = HEAD + CELL_H;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }} aria-label="Success rate by model size and training stage">
      {/* column heads, with hairline arrows for the training progression */}
      {STAGE_LABELS.map((l, col) => (
        <motion.text
          key={l}
          x={cx(col)}
          y={14}
          textAnchor="middle"
          fontFamily={mono}
          fontSize={fs}
          letterSpacing="0.1em"
          fill="var(--text-secondary)"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.2 + col * 0.15 }}
        >
          {l.toUpperCase()}
        </motion.text>
      ))}
      {[0, 1].map((col) => (
        <motion.g key={col} initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ duration: 0.6, delay: 0.4 + col * 0.15 }}>
          <line x1={cx(col) + CELL_W * 0.24} y1={10.5} x2={cx(col + 1) - CELL_W * 0.24} y2={10.5} stroke="var(--text-tertiary)" strokeWidth={0.8} />
          <path d={`M${cx(col + 1) - CELL_W * 0.24 - 4} 8 L${cx(col + 1) - CELL_W * 0.24} 10.5 L${cx(col + 1) - CELL_W * 0.24 - 4} 13`} fill="none" stroke="var(--text-tertiary)" strokeWidth={0.8} />
        </motion.g>
      ))}

      {/* row labels */}
      {RESULTS.map((r, row) => (
        <motion.text
          key={r.size}
          x={0}
          y={cy(row) + 3.5}
          fontFamily={mono}
          fontSize={fs}
          letterSpacing="0.06em"
          fill="var(--text-primary)"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.3 + row * 0.12 }}
        >
          {r.size}
        </motion.text>
      ))}

      {/* the capacity floor */}
      <motion.line
        x1={0}
        x2={W}
        y1={floorY}
        y2={floorY}
        stroke="var(--text-tertiary)"
        strokeWidth={0.8}
        strokeDasharray="3 4"
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 1.2, delay: 2.2 }}
      />
      <motion.text
        x={0}
        y={floorY + 13}
        textAnchor="start"
        fontFamily={mono}
        fontSize={fs - 1}
        letterSpacing="0.08em"
        fill="var(--text-tertiary)"
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 0.6, delay: 2.8 }}
      >
        CAPACITY FLOOR
      </motion.text>

      {/* the rings */}
      {RESULTS.map((r, row) =>
        STAGE_KEYS.map((k, col) => {
          const v = r[k];
          const clears = v >= BAR;
          const x = cx(col);
          const y = cy(row);
          const delay = 0.6 + col * 0.45 + row * 0.12;
          const tickA = -Math.PI / 2 + BAR * Math.PI * 2;
          const routed = row === ROUTED.row && col === ROUTED.col;
          return (
            <g key={`${row}-${col}`}>
              {/* track */}
              <motion.circle
                cx={x}
                cy={y}
                r={R}
                fill="none"
                stroke="var(--text-tertiary)"
                strokeOpacity={0.45}
                strokeWidth={1}
                initial={{ opacity: 0 }}
                animate={inView ? { opacity: 1 } : {}}
                transition={{ duration: 0.5, delay: delay - 0.3 }}
              />
              {/* value arc, starting at twelve o'clock */}
              {v > 0 && (
                <motion.circle
                  cx={x}
                  cy={y}
                  r={R}
                  fill="none"
                  stroke={clears ? 'var(--text-primary)' : 'var(--text-secondary)'}
                  strokeWidth={clears ? 2.4 : 1.6}
                  strokeLinecap="round"
                  transform={`rotate(-90 ${x} ${y})`}
                  strokeDasharray={C}
                  initial={{ strokeDashoffset: C }}
                  animate={inView ? { strokeDashoffset: C * (1 - v) } : {}}
                  transition={{ duration: 1.1, delay, ease: easeLuxury }}
                />
              )}
              {/* the 90% bar */}
              <motion.line
                x1={x + Math.cos(tickA) * (R - 4)}
                y1={y + Math.sin(tickA) * (R - 4)}
                x2={x + Math.cos(tickA) * (R + 4)}
                y2={y + Math.sin(tickA) * (R + 4)}
                stroke="var(--text-tertiary)"
                strokeWidth={1}
                initial={{ opacity: 0 }}
                animate={inView ? { opacity: 1 } : {}}
                transition={{ duration: 0.5, delay: delay - 0.2 }}
              />
              {/* value */}
              <motion.text
                x={x}
                y={y + 3.6}
                textAnchor="middle"
                fontFamily={mono}
                fontSize={isMobile ? 10 : 11.5}
                fill={clears ? 'var(--text-primary)' : v > 0 ? 'var(--text-secondary)' : 'var(--text-tertiary)'}
                fontWeight={clears ? 600 : 400}
                initial={{ opacity: 0 }}
                animate={inView ? { opacity: 1 } : {}}
                transition={{ duration: 0.5, delay: delay + 0.6 }}
              >
                {Math.round(v * 100)}
              </motion.text>
              {/* average reward: partial credit, even where nothing is fully solved */}
              <motion.text
                x={x}
                y={y + R + 18}
                textAnchor="middle"
                fontFamily={mono}
                fontSize={fs - 1.5}
                letterSpacing="0.04em"
                fill="var(--text-tertiary)"
                initial={{ opacity: 0 }}
                animate={inView ? { opacity: 1 } : {}}
                transition={{ duration: 0.5, delay: delay + 0.9 }}
              >
                {r.reward[k]} reward
              </motion.text>
              {/* the router's pick */}
              {routed && (
                <motion.g initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ duration: 0.8, delay: 3.1 }}>
                  <circle cx={x} cy={y} r={R + 5} fill="none" stroke="var(--text-primary)" strokeWidth={0.8} strokeDasharray="2 3" />
                  <text x={x} y={y + R + 32} textAnchor="middle" fontFamily={mono} fontSize={fs - 1} letterSpacing="0.08em" fill="var(--text-primary)">
                    ROUTED HERE
                  </text>
                </motion.g>
              )}
            </g>
          );
        })
      )}
    </svg>
  );
};
