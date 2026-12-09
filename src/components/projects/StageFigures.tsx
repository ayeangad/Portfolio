import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TACIT_ROUTE, TACIT_ROUTE_PORTRAIT } from './tacitRoutesData';

/*
 * Figures for the pinned Selected Work stage. Each one is a pure function of `step` (the beat
 * within its project), so scrolling back undoes exactly what scrolling forward did. Changes run on
 * a clock and land with the statement: ~0.1s in, ~0.8s long, the stage's ease.
 */

export type StageFigureProps = { step: number; /** phone layout */ narrow?: boolean };

const EASE = 'cubic-bezier(0.76, 0, 0.24, 1)';
const EASE_ARR = [0.76, 0, 0.24, 1] as const;
const mono = 'var(--font-mono)';
const T = (props: string, dur = 0.8, delay = 0.1) =>
  props
    .split(',')
    .map((p) => `${p.trim()} ${dur}s ${EASE} ${delay}s`)
    .join(', ');

/** Rolls a number to its new value on the same clock as everything else. */
const useTween = (target: number, ms = 900) => {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const tick = (now: number) => {
      const t = Math.min(1, (now - start - 100) / ms);
      const x = a + (target - a) * ease(Math.max(0, t));
      setV(x);
      from.current = x;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
};

/** A row of quiet labels; the current one is ink, with a hairline that slides under it. */
const StepLabels = ({ id, labels, active }: { id: string; labels: string[]; active: number }) => (
  <div className="sf-labels">
    {labels.map((l, i) => (
      <span key={l} className={i === active ? 'is-on' : i < active ? 'is-past' : ''}>
        {l}
        {i === active && <motion.i layoutId={`sf-${id}`} transition={{ duration: 0.8, ease: EASE_ARR, delay: 0.1 }} />}
      </span>
    ))}
  </div>
);


const Readout = ({ label, value }: { label: string; value: string }) => (
  <span className="sf-readout">
    <span>{label}</span>
    <b>{value}</b>
  </span>
);

/* ------------------------------------------------------------------ 1. Tacit Routes */

const ROUTE_KEYS = ['shortest', 'driver', 'model', 'opus'] as const;
const ROUTE_LABELS = ['SHORTEST', 'DRIVER', 'MY MODEL', 'OPUS 5.5'];

const hullPath = (hull: readonly (readonly number[])[], c: readonly number[], padPx = 9) => {
  if (hull.length < 2) return '';
  const pts = hull.map(([x, y]) => {
    const dx = x - c[0];
    const dy = y - c[1];
    const len = Math.hypot(dx, dy) || 1;
    return [x + (dx / len) * padPx, y + (dy / len) * padPx];
  });
  return 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z';
};

export const TacitFigure: React.FC<StageFigureProps> = ({ step, narrow }) => {
  const s = Math.min(step, ROUTE_KEYS.length - 1);
  const key = ROUTE_KEYS[s];
  // Phones get the same route drawn upright (it is naturally tall), without the zone outlines.
  const G = narrow ? TACIT_ROUTE_PORTRAIT : TACIT_ROUTE;
  const zones = useMemo(() => (narrow ? [] : TACIT_ROUTE.zones.map((z) => ({ name: z.name, d: hullPath(z.hull, z.c) }))), [narrow]);
  const [start, end] = G.ends[key];
  const score = useTween(TACIT_ROUTE.scores[key]);
  const minutes = useTween(TACIT_ROUTE.minutes[key]);

  return (
    <div className="sf">
      <StepLabels id="tacit" labels={ROUTE_LABELS} active={s} />
      <svg viewBox={narrow ? '0 0 400 560' : '0 0 1000 560'} className={`sf-svg ${narrow ? 'sf-svg--tall' : ''}`} aria-label={`Delivery route, ${ROUTE_LABELS[s].toLowerCase()} order`}>
        {zones.map((z) => (
          <path key={z.name} d={z.d} fill="none" stroke="var(--text-tertiary)" strokeWidth={0.75} strokeDasharray="1.5 4" strokeLinejoin="round" opacity={0.8} />
        ))}
        {/* once the driver's order is known, it stays as a faint reference */}
        <path
          d={G.routes.driver}
          fill="none"
          stroke="var(--text-tertiary)"
          strokeWidth={0.9}
          strokeDasharray="2 4"
          strokeLinejoin="round"
          style={{ opacity: s >= 2 ? 0.75 : 0, transition: T('opacity') }}
        />
        <AnimatePresence initial={false}>
          <motion.path
            key={key}
            d={G.routes[key]}
            fill="none"
            stroke="var(--text-primary)"
            strokeWidth={narrow ? 1.5 : 1.15}
            strokeLinejoin="round"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0.9 }}
            animate={{ pathLength: 1, opacity: 0.9 }}
            exit={{ opacity: 0, transition: { duration: 0.35 } }}
            transition={{ pathLength: { duration: 1.5, ease: [0.45, 0, 0.2, 1], delay: 0.1 } }}
          />
        </AnimatePresence>
        {G.stops.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={narrow ? 2.8 : 2.1} fill="var(--bg-color)" stroke="var(--text-secondary)" strokeWidth={narrow ? 1.1 : 0.9} />
        ))}
        <circle key={`van-${key}`} r={narrow ? 4.5 : 3.5} fill="var(--text-primary)">
          <animateMotion dur="18s" begin="1.6s" repeatCount="indefinite" path={G.routes[key]} />
        </circle>
        <g style={{ transform: `translate(${start[0]}px, ${start[1]}px)`, transition: T('transform') }}>
          <circle r={6.5} fill="none" stroke="var(--text-primary)" strokeWidth={0.9} />
        </g>
        <g style={{ transform: `translate(${end[0]}px, ${end[1]}px)`, transition: T('transform') }}>
          <rect x={-4} y={-4} width={8} height={8} fill="var(--text-primary)" />
        </g>
      </svg>
      <div className="sf-readouts">
        <Readout label="FROM DRIVER" value={score.toFixed(4)} />
        <Readout label="DRIVE" value={`${Math.round(minutes)} min`} />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ 2. basediff */

/*
 * The payments case study, test_id: 600 tickets, old specialist vs the best rebuild (R1-log).
 *   R right before and after   295      B broken (right → wrong)   79
 *   F fixed (wrong → right)    144      W wrong before and after    82
 * Old 374/600 = 62.3%, new 439/600 = 73.2%. Seed noise floor 2.0%.
 */
type Cell = 'R' | 'B' | 'F' | 'W';
type DiffView = 'old' | 'new' | 'diff';
const DIFF_VIEWS: DiffView[] = ['old', 'new', 'diff'];

const mulberry32 = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const PAYMENT_CELLS: Cell[] = (() => {
  const rand = mulberry32(2611);
  const a: Cell[] = [
    ...Array<Cell>(295).fill('R'),
    ...Array<Cell>(79).fill('B'),
    ...Array<Cell>(144).fill('F'),
    ...Array<Cell>(82).fill('W'),
  ];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
})();

const cellStyle = (c: Cell, view: DiffView): React.CSSProperties => {
  const right = view === 'old' ? c === 'R' || c === 'B' : view === 'new' ? c === 'R' || c === 'F' : null;
  if (right !== null) {
    return right
      ? { fill: 'var(--text-tertiary)', fillOpacity: 0.55, stroke: 'var(--text-tertiary)', strokeOpacity: 0 }
      : { fill: 'var(--text-tertiary)', fillOpacity: 0, stroke: 'var(--text-tertiary)', strokeOpacity: 0.9 };
  }
  switch (c) {
    case 'R':
      return { fill: 'var(--text-tertiary)', fillOpacity: 0.2, stroke: 'var(--text-tertiary)', strokeOpacity: 0 };
    case 'B':
      return { fill: 'var(--text-primary)', fillOpacity: 0.92, stroke: 'var(--text-primary)', strokeOpacity: 0 };
    case 'F':
      return { fill: 'var(--text-secondary)', fillOpacity: 0, stroke: 'var(--text-secondary)', strokeOpacity: 0.9 };
    default:
      return { fill: 'var(--text-tertiary)', fillOpacity: 0, stroke: 'var(--text-tertiary)', strokeOpacity: 0.35 };
  }
};

export const BasediffFigure: React.FC<StageFigureProps> = ({ step }) => {
  const s = Math.min(step, 2);
  const view = DIFF_VIEWS[s];
  const COLS = 40;
  const P = 15.5;
  const S = 10.5;
  const rows = PAYMENT_CELLS.length / COLS;
  const acc = useTween(view === 'old' ? 62.3 : 73.2);
  const isDiff = view === 'diff';

  return (
    <div className="sf">
      <StepLabels id="basediff" labels={['OLD MODEL', 'BEST REBUILD', 'PER-TICKET DIFF']} active={s} />
      <svg viewBox={`-1 -1 ${COLS * P + 2} ${rows * P + 2}`} className="sf-svg" aria-label="600 payments tickets, old model against the best rebuild">
        {PAYMENT_CELLS.map((c, i) => {
          const col = i % COLS;
          const row = Math.floor(i / COLS);
          const d = 0.1 + (col + row) * 0.012;
          return (
            <rect
              key={i}
              x={col * P}
              y={row * P}
              width={S}
              height={S}
              rx={1}
              strokeWidth={0.9}
              style={{
                ...cellStyle(c, view),
                transition: `fill-opacity 0.55s ${EASE} ${d}s, stroke-opacity 0.55s ${EASE} ${d}s, fill 0.55s ${EASE} ${d}s, stroke 0.55s ${EASE} ${d}s`,
              }}
            />
          );
        })}
      </svg>

      <div className="sf-diff-foot">
        <div className="sf-diff-numbers">
          <div style={{ opacity: isDiff ? 0 : 1, transition: T('opacity', 0.5, isDiff ? 0 : 0.35) }}>
            <span className="sf-big">{acc.toFixed(1)}%</span>
            <span className="sf-small">of 600 tickets right</span>
          </div>
          <div style={{ opacity: isDiff ? 1 : 0, transition: T('opacity', 0.5, isDiff ? 0.35 : 0) }} className="sf-diff-over">
            <span className="sf-big">79</span>
            <span className="sf-small">broken</span>
            <span className="sf-big sf-muted">144</span>
            <span className="sf-small">fixed</span>
          </div>
        </div>
        <div className="sf-bars" style={{ opacity: isDiff ? 1 : 0.18, transition: T('opacity') }}>
          <Bar label="BROKEN" value={13.2} max={14} strong on={isDiff} />
          <Bar label="SEED NOISE" value={2.0} max={14} on={isDiff} />
          <div className="sf-verdict">
            <span>VERDICT</span>
            <b>BLOCK</b>
          </div>
        </div>
      </div>
    </div>
  );
};

const Bar = ({ label, value, max, strong, on }: { label: string; value: number; max: number; strong?: boolean; on: boolean }) => (
  <div className="sf-bar">
    <span>{label}</span>
    <i>
      <em
        style={{
          transform: `scaleX(${on ? value / max : 0})`,
          background: strong ? 'var(--text-primary)' : 'var(--text-tertiary)',
          transition: T('transform', 0.9, on ? 0.35 : 0),
        }}
      />
    </i>
    <b>{value.toFixed(1)}%</b>
  </div>
);

/* ------------------------------------------------------------------ 3. Trace-to-Specialist */

// Frozen test on unseen companies: success rate and average reward (out of 10) per checkpoint.
const RESULTS = [
  { size: '0.8B', base: 0.0, sft: 0.0, grpo: 0.0, reward: { base: 4.4, sft: 2.54, grpo: 2.58 } },
  { size: '1.5B', base: 0.0, sft: 0.88, grpo: 0.88, reward: { base: 1.2, sft: 9.16, grpo: 9.16 } },
  { size: '3B', base: 0.5, sft: 0.96, grpo: 0.94, reward: { base: 5.18, sft: 9.76, grpo: 9.74 } },
];
const STAGE_KEYS = ['base', 'sft', 'grpo'] as const;
const BAR90 = 0.9;

export const TraceFigure: React.FC<StageFigureProps> = ({ step, narrow }) => {
  const s = Math.min(step, 2);
  // phones: a tighter grid, so the whole drawing (and its type) renders larger
  const LABEL_W = narrow ? 46 : 64;
  const CELL_W = narrow ? 108 : 150;
  const CELL_H = narrow ? 98 : 104;
  const HEAD = 36;
  const R = 27;
  const W = LABEL_W + CELL_W * 3;
  const H = HEAD + CELL_H * 3 + 10;
  const C = 2 * Math.PI * R;
  const cx = (col: number) => LABEL_W + CELL_W * col + CELL_W / 2;
  const cy = (row: number) => HEAD + CELL_H * row + CELL_H / 2 - 8;
  const floorY = HEAD + CELL_H;
  const routedOn = s >= 2;

  return (
    <div className="sf">
      <StepLabels id="trace" labels={['BASE', 'FINE-TUNED (SFT)', '+ RL (GRPO)']} active={s} />
      <svg viewBox={`0 0 ${W} ${H}`} className="sf-svg" aria-label="Tasks solved by model size and training stage">
        {['BASE', 'SFT', 'GRPO'].map((l, col) => (
          <text
            key={l}
            x={cx(col)}
            y={14}
            textAnchor="middle"
            fontFamily={mono}
            fontSize={10}
            letterSpacing="0.1em"
            fill={col <= s ? 'var(--text-primary)' : 'var(--text-tertiary)'}
            style={{ transition: T('fill') }}
          >
            {l}
          </text>
        ))}
        {RESULTS.map((r, row) => (
          <text key={r.size} x={0} y={cy(row) + 3.5} fontFamily={mono} fontSize={10} letterSpacing="0.06em" fill="var(--text-primary)">
            {r.size}
          </text>
        ))}
        <line x1={0} x2={W} y1={floorY} y2={floorY} stroke="var(--text-tertiary)" strokeWidth={0.8} strokeDasharray="3 4" style={{ opacity: s >= 1 ? 1 : 0, transition: T('opacity') }} />
        <text x={0} y={floorY + 13} fontFamily={mono} fontSize={9} letterSpacing="0.08em" fill="var(--text-tertiary)" style={{ opacity: s >= 1 ? 1 : 0, transition: T('opacity') }}>
          CAPACITY FLOOR
        </text>

        {RESULTS.map((r, row) =>
          STAGE_KEYS.map((k, col) => {
            const on = col <= s;
            const v = r[k];
            const clears = v >= BAR90;
            const x = cx(col);
            const y = cy(row);
            const tickA = -Math.PI / 2 + BAR90 * Math.PI * 2;
            const d = 0.1 + row * 0.1;
            return (
              <g key={`${row}-${col}`}>
                <circle cx={x} cy={y} r={R} fill="none" stroke="var(--text-tertiary)" strokeOpacity={on ? 0.45 : 0.22} strokeWidth={1} style={{ transition: T('stroke-opacity') }} />
                <circle
                  cx={x}
                  cy={y}
                  r={R}
                  fill="none"
                  stroke={clears ? 'var(--text-primary)' : 'var(--text-secondary)'}
                  strokeWidth={clears ? 2.4 : 1.6}
                  strokeLinecap="round"
                  transform={`rotate(-90 ${x} ${y})`}
                  strokeDasharray={C}
                  style={{
                    strokeDashoffset: on ? C * (1 - v) : C,
                    opacity: v > 0 ? 1 : 0,
                    transition: `stroke-dashoffset 1.1s ${EASE} ${on ? d : 0}s`,
                  }}
                />
                <line
                  x1={x + Math.cos(tickA) * (R - 4)}
                  y1={y + Math.sin(tickA) * (R - 4)}
                  x2={x + Math.cos(tickA) * (R + 4)}
                  y2={y + Math.sin(tickA) * (R + 4)}
                  stroke="var(--text-tertiary)"
                  strokeWidth={1}
                />
                <text
                  x={x}
                  y={y + 4}
                  textAnchor="middle"
                  fontFamily={mono}
                  fontSize={12}
                  fontWeight={clears ? 600 : 400}
                  fill={clears ? 'var(--text-primary)' : v > 0 ? 'var(--text-secondary)' : 'var(--text-tertiary)'}
                  style={{ opacity: on ? 1 : 0, transition: T('opacity', 0.5, on ? d + 0.5 : 0) }}
                >
                  {Math.round(v * 100)}
                </text>
{/* average reward: a desktop detail; phones keep just the rings */}
                {!narrow && (
                <text
                  x={x}
                  y={y + R + 18}
                  textAnchor="middle"
                  fontFamily={mono}
                  fontSize={8.5}
                  letterSpacing="0.04em"
                  fill="var(--text-tertiary)"
                  style={{ opacity: on ? 1 : 0, transition: T('opacity', 0.5, on ? d + 0.7 : 0) }}
                >
                  {r.reward[k]} reward
                </text>
                )}
              </g>
            );
          }),
        )}
        {/* the router's pick: the cheapest checkpoint past the bar, 3B after SFT */}
        <g style={{ opacity: routedOn ? 1 : 0, transition: T('opacity', 0.8, routedOn ? 0.6 : 0) }}>
          <circle cx={cx(1)} cy={cy(2)} r={R + 6} fill="none" stroke="var(--text-primary)" strokeWidth={0.8} strokeDasharray="2 3" />
          <text x={cx(1)} y={cy(2) + R + (narrow ? 20 : 33)} textAnchor="middle" fontFamily={mono} fontSize={9} letterSpacing="0.08em" fill="var(--text-primary)">
            ROUTED HERE
          </text>
        </g>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ 4. Check and Retry */

const RUNS = 111;
const ARMS = [
  { label: 'Validation only', v: 0.09, renders: null as number | null },
  { label: 'Check the output', v: 0.27, renders: null },
  { label: 'Check, with the fix', v: 0.88, renders: 1.95 },
  { label: 'Check the plan', v: 0.88, renders: 0.94 },
];
const ARM_STEP = [0, 0, 1, 2]; // which step reveals each approach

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

export const CheckFigure: React.FC<StageFigureProps> = ({ step }) => {
  const s = Math.min(step, 2);
  const masks = useMemo(() => ARMS.map((a, i) => metMask(a.v, i + 3)), []);
  const COLS = 12;
  const P = 9.4;
  const R = 3.1;
  const rows = Math.ceil(RUNS / COLS);

  return (
    <div className="sf">
      <StepLabels id="check" labels={['CHECKING', 'CHECK + FIX', 'CHECK THE PLAN']} active={s} />
      <div className="sf-arms">
        {ARMS.map((a, i) => {
          const on = ARM_STEP[i] <= s;
          const hit = a.v > 0.5;
          return (
            <div key={a.label} className="sf-arm">
              <div className="sf-arm-value" style={{ color: hit ? 'var(--text-primary)' : 'var(--text-tertiary)', opacity: on ? 1 : 0.15, transition: T('opacity', 0.6, on ? 0.5 : 0) }}>
                {on ? `${Math.round(a.v * 100)}%` : '—'}
              </div>
              <svg viewBox={`${-R - 1} ${-R - 1} ${COLS * P + 2} ${rows * P + 2}`} className="sf-svg" aria-label={`${a.label}: ${Math.round(a.v * 100)}% of 111 runs met the brief`}>
                {masks[i].map((met, k) => {
                  const row = Math.floor(k / COLS);
                  const inRow = row === rows - 1 ? RUNS - row * COLS : COLS;
                  const col = (k % COLS) + (COLS - inRow) / 2;
                  const d = 0.1 + (row + col) * 0.015;
                  const filled = met && on;
                  return (
                    <circle
                      key={k}
                      cx={col * P}
                      cy={row * P}
                      r={R}
                      strokeWidth={0.8}
                      style={{
                        fill: 'var(--text-primary)',
                        fillOpacity: filled ? 0.88 : 0,
                        stroke: 'var(--text-tertiary)',
                        strokeOpacity: filled ? 0 : on ? 0.75 : 0.3,
                        transition: `fill-opacity 0.5s ${EASE} ${on ? d : 0}s, stroke-opacity 0.5s ${EASE} ${on ? d : 0}s`,
                      }}
                    />
                  );
                })}
              </svg>
              <div className="sf-arm-label" style={{ opacity: on ? 1 : 0.4, transition: T('opacity') }}>
                {a.label}
              </div>
              <div className="sf-renders" style={{ opacity: on && a.renders !== null ? 1 : 0, transition: T('opacity', 0.6, on ? 0.7 : 0) }}>
                {a.renders !== null &&
                  Array.from({ length: Math.max(1, Math.round(a.renders)) }, (_, k) => <i key={k} />)}
                {a.renders !== null && <span>{a.renders} renders</span>}
              </div>
            </div>
          );
        })}
      </div>
      <div className="sf-bracket" style={{ opacity: s >= 2 ? 1 : 0, transition: T('opacity', 0.7, s >= 2 ? 0.8 : 0) }}>
        <i />
        <span>same score, half the renders</span>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ 5. CacheSpeech */

/*
 * One clip from the public benchmark (clean-1, lookahead [70, 13]): 7 chunks, 14 encoded frames each.
 * Re-encoding the whole prefix at every update costs 394 encoded frames; carrying the encoder's
 * cache costs 98. Each block below is one chunk's worth of encoder output.
 */
const CHUNKS = 7;

export const CacheFigure: React.FC<StageFigureProps> = ({ step }) => {
  const s = Math.min(step, 2);
  const frames = useTween(s === 0 ? 0 : s === 1 ? 394 : 98);
  const BW = 54;
  const BH = 19;
  const GX = 12;
  const GY = 4;
  const X0 = 70;
  const baseY = 300;
  const W = X0 + CHUNKS * (BW + GX);
  const wave = useMemo(
    () =>
      Array.from({ length: 140 }, (_, i) => {
        const x = X0 + (i / 139) * (CHUNKS * (BW + GX) - GX);
        const a = 9 * Math.abs(Math.sin(i * 0.37) * Math.sin(i * 0.071 + 0.6)) + 1.5;
        return { x, a };
      }),
    [],
  );

  return (
    <div className="sf">
      <StepLabels id="cache" labels={['AUDIO IN CHUNKS', 'RE-ENCODE EVERYTHING', 'REUSE THE CACHE']} active={s} />
      <svg viewBox={`0 110 ${W} 270`} className="sf-svg" aria-label="Encoder work per streaming update, with and without a cache">
        {/* the audio, split into chunks */}
        {wave.map((w, i) => (
          <line key={i} x1={w.x} x2={w.x} y1={344 - w.a} y2={344 + w.a} stroke="var(--text-secondary)" strokeWidth={1} strokeOpacity={0.7} />
        ))}
        {Array.from({ length: CHUNKS + 1 }, (_, i) => (
          <line key={i} x1={X0 + i * (BW + GX) - GX / 2} x2={X0 + i * (BW + GX) - GX / 2} y1={326} y2={362} stroke="var(--text-tertiary)" strokeWidth={0.8} strokeDasharray="2 3" />
        ))}
        <text x={0} y={348} fontFamily={mono} fontSize={10} letterSpacing="0.08em" fill="var(--text-secondary)">AUDIO</text>
        <text x={0} y={baseY - 4} fontFamily={mono} fontSize={10} letterSpacing="0.08em" fill="var(--text-secondary)">UPDATE</text>
        {Array.from({ length: CHUNKS }, (_, c) => (
          <text key={c} x={X0 + c * (BW + GX) + BW / 2} y={baseY + 14} textAnchor="middle" fontFamily={mono} fontSize={10} fill="var(--text-tertiary)">
            {c + 1}
          </text>
        ))}

        {/* encoder work: at update c the no-cache baseline re-encodes chunks 1..c; the cache encodes only chunk c */}
        {Array.from({ length: CHUNKS }, (_, c) =>
          Array.from({ length: c + 1 }, (_, k) => {
            const isNew = k === c;
            const x = X0 + c * (BW + GX);
            const y = baseY - 16 - (k + 1) * (BH + GY);
            const shown = s >= 1;
            const solid = s === 1 || (s === 2 && isNew);
            const d = 0.1 + (c * 0.06 + k * 0.03);
            return (
              <rect
                key={`${c}-${k}`}
                x={x}
                y={y}
                width={BW}
                height={BH}
                rx={1.5}
                strokeWidth={0.9}
                style={{
                  fill: isNew && s === 2 ? 'var(--text-primary)' : 'var(--text-tertiary)',
                  fillOpacity: solid ? (isNew && s === 2 ? 0.88 : 0.5) : 0,
                  stroke: 'var(--text-tertiary)',
                  strokeOpacity: solid ? 0 : shown ? 0.6 : 0.35,
                  strokeDasharray: '2 2.5',
                  transition: `fill-opacity 0.6s ${EASE} ${d}s, stroke-opacity 0.6s ${EASE} ${d}s, fill 0.6s ${EASE} ${d}s`,
                }}
              />
            );
          }),
        )}
      </svg>
      <div className="sf-readouts">
        <Readout label="ENCODED FRAMES" value={s === 0 ? '—' : String(Math.round(frames))} />
        <Readout label="REDUCTION" value={s === 2 ? '75%' : '—'} />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ 6. Centralised Exchange */

// A schematic book, not data: resting size at each price level, best prices nearest the middle.
const ASKS = [
  { p: 101.25, q: 4 },
  { p: 101.0, q: 7 },
  { p: 100.75, q: 3 },
  { p: 100.5, q: 6 },
  { p: 100.25, q: 5 },
];
const BIDS = [
  { p: 100.0, q: 6 },
  { p: 99.75, q: 4 },
  { p: 99.5, q: 7 },
  { p: 99.25, q: 3 },
  { p: 99.0, q: 5 },
];
// A buy for 9 fills against the best ask first (5 @ 100.25), then 4 of the next level (100.50).
const TAKEN = [0, 0, 0, 4, 5];
const FILLS = [
  { q: 5, p: 100.25, row: 4 },
  { q: 4, p: 100.5, row: 3 },
];

export const ExchangeFigure: React.FC<StageFigureProps> = ({ step, narrow }) => {
  const s = Math.min(step, 2);
  const arrived = s >= 1;
  const filled = s >= 2;
  const ROW = 26;
  const TOP = 60;
  const PX = 236; // centre of the price column
  const U = 19; // px per unit of size
  const rowY = (i: number) => TOP + i * ROW;
  const remaining = useTween(filled ? 0 : 9);
  const TAPE = 486;

  return (
    <div className="sf">
      <StepLabels id="exchange" labels={['RESTING BOOK', 'AN ORDER ARRIVES', 'IT FILLS']} active={s} />
      {/* phones: just the book and the order, larger; the fills are in the sentence beside it */}
      <svg viewBox={narrow ? '30 0 440 340' : '0 0 640 340'} className="sf-svg" aria-label="Schematic order book and matching">
        {/* column heads */}
        <text x={PX - 40} y={TOP - 16} textAnchor="end" fontFamily={mono} fontSize={10} letterSpacing="0.08em" fill="var(--text-secondary)">BIDS</text>
        <text x={PX} y={TOP - 16} textAnchor="middle" fontFamily={mono} fontSize={10} letterSpacing="0.08em" fill="var(--text-tertiary)">PRICE</text>
        <text x={PX + 40} y={TOP - 16} fontFamily={mono} fontSize={10} letterSpacing="0.08em" fill="var(--text-secondary)">ASKS</text>
        {!narrow && (
          <>
            <text x={TAPE} y={TOP - 16} fontFamily={mono} fontSize={10} letterSpacing="0.08em" fill="var(--text-secondary)">TRADES</text>
            <line x1={TAPE} x2={640} y1={TOP - 8} y2={TOP - 8} stroke="var(--text-tertiary)" strokeWidth={0.8} />
          </>
        )}

        {/* the spread */}
        <line x1={PX - 150} x2={PX + 150} y1={rowY(5) - 6} y2={rowY(5) - 6} stroke="var(--text-tertiary)" strokeWidth={0.8} strokeDasharray="2 4" />

        {ASKS.map((a, i) => {
          const y = rowY(i);
          const taken = filled ? TAKEN[i] : 0;
          const x0 = PX + 40;
          const target = arrived && TAKEN[i] > 0;
          return (
            <g key={a.p}>
              {/* what was taken stays as a ghost */}
              <rect x={x0} y={y} width={a.q * U} height={13} fill="none" stroke="var(--text-tertiary)" strokeWidth={0.8} strokeDasharray="2 3" style={{ opacity: filled && TAKEN[i] ? 0.9 : 0, transition: T('opacity') }} />
              <rect
                x={x0}
                y={y}
                width={a.q * U}
                height={13}
                fill={target ? 'var(--text-primary)' : 'none'}
                fillOpacity={target && !filled ? 0.12 : 0}
                stroke="var(--text-secondary)"
                strokeWidth={0.9}
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: 'left',
                  transform: `scaleX(${(a.q - taken) / a.q})`,
                  transition: `transform 0.7s ${EASE} ${filled ? 0.2 + (4 - i) * 0.35 : 0}s, fill-opacity 0.6s ${EASE} 0.1s`,
                }}
              />
              <text x={PX} y={y + 10.5} textAnchor="middle" fontFamily={mono} fontSize={10} fill={target ? 'var(--text-primary)' : 'var(--text-tertiary)'} style={{ transition: T('fill') }}>
                {a.p.toFixed(2)}
              </text>
            </g>
          );
        })}
        {BIDS.map((b, i) => {
          const y = rowY(i + 5);
          return (
            <g key={b.p}>
              <rect x={PX - 40 - b.q * U} y={y} width={b.q * U} height={13} fill="var(--text-primary)" fillOpacity={0.8} />
              <text x={PX} y={y + 10.5} textAnchor="middle" fontFamily={mono} fontSize={10} fill="var(--text-tertiary)">{b.p.toFixed(2)}</text>
            </g>
          );
        })}

        {/* the incoming order: a ticket beside the ask rows (no bids live there), counting down as it fills */}
        <g style={{ opacity: arrived ? 1 : 0, transform: `translateX(${arrived ? 0 : -14}px)`, transition: T('opacity, transform', 0.6, arrived ? 0.15 : 0) }}>
          <rect x={PX - 196} y={rowY(3) + 2} width={104} height={36} rx={2} fill="var(--bg-color)" stroke="var(--text-primary)" strokeWidth={1} />
          <text x={PX - 186} y={rowY(3) + 17} fontFamily={mono} fontSize={10.5} letterSpacing="0.06em" fill="var(--text-primary)">
            {remaining < 0.5 ? 'FILLED 9' : `BUY ${Math.ceil(remaining - 0.001)}`}
          </text>
          <text x={PX - 186} y={rowY(3) + 31} fontFamily={mono} fontSize={8.5} letterSpacing="0.06em" fill="var(--text-tertiary)">
            MARKET ORDER
          </text>
          <g style={{ opacity: filled ? 0 : 1, transition: T('opacity', 0.4, filled ? 0 : 0.4) }}>
            <line x1={PX - 88} x2={PX - 36} y1={rowY(4) + 6.5} y2={rowY(4) + 6.5} stroke="var(--pw-accent, var(--text-primary))" strokeWidth={1} />
            <path d={`M ${PX - 41} ${rowY(4) + 3} L ${PX - 36} ${rowY(4) + 6.5} L ${PX - 41} ${rowY(4) + 10}`} fill="none" stroke="var(--pw-accent, var(--text-primary))" strokeWidth={1} />
          </g>
        </g>

        {/* the tape: one line per fill, in the order they happen */}
        {!narrow && FILLS.map((f, i) => (
          <g key={f.p} style={{ opacity: filled ? 1 : 0, transform: `translateY(${filled ? 0 : 6}px)`, transition: T('opacity, transform', 0.5, filled ? 0.45 + i * 0.35 : 0) }}>
            <text x={TAPE} y={TOP + 12 + i * 22} fontFamily={mono} fontSize={10.5} fill="var(--text-primary)">
              {f.q} @ {f.p.toFixed(2)}
            </text>
            <text x={640} y={TOP + 12 + i * 22} textAnchor="end" fontFamily={mono} fontSize={9} letterSpacing="0.06em" fill="var(--text-tertiary)">
              FILL
            </text>
          </g>
        ))}
        {!narrow && (
          <text x={TAPE} y={TOP + 66} fontFamily={mono} fontSize={9} letterSpacing="0.06em" fill="var(--text-tertiary)" style={{ opacity: filled ? 1 : 0, transition: T('opacity', 0.5, filled ? 1.2 : 0) }}>
            BEST ASK NOW 100.50
          </text>
        )}
      </svg>
      <p className="sf-note">Schematic, not data</p>
    </div>
  );
};
