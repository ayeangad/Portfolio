import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { easeLuxury } from '../../utils/animations';
import { ProjectHeader, FigCaption, QuietTabs, useIsMobile } from './ProjectHeader';

/*
 * The 400 items of basediff's bundled tool-call demo (examples/toolcall), one square each.
 *   R  right before and after        299
 *   B  broken: right before, wrong after   37  (17 of them in the 79 multi-call items)
 *   F  fixed: wrong before, right after    62
 *   W  wrong before and after               2
 */
type Cell = 'R' | 'B' | 'F' | 'W';
type View = 'old' | 'new' | 'diff';

const COLS = 20;
const PITCH = 20;
const SIZE = 13;
const MULTI_START = 321; // last 79 cells hold the kind=multi slice

const mulberry32 = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const shuffled = <T,>(arr: T[], rand: () => number) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const fill = (n: number, c: Cell) => Array<Cell>(n).fill(c);

const buildCells = (): Cell[] => {
  const rand = mulberry32(605);
  const rest = shuffled([...fill(249, 'R'), ...fill(20, 'B'), ...fill(50, 'F'), ...fill(2, 'W')], rand);
  const multi = shuffled([...fill(50, 'R'), ...fill(17, 'B'), ...fill(12, 'F')], rand);
  return [...rest, ...multi];
};

const styleFor = (c: Cell, view: View): React.CSSProperties => {
  const right = view === 'old' ? c === 'R' || c === 'B' : view === 'new' ? c === 'R' || c === 'F' : null;
  if (right !== null) {
    return right
      ? { fill: 'var(--text-tertiary)', fillOpacity: 0.55, stroke: 'var(--text-tertiary)', strokeOpacity: 0 }
      : { fill: 'var(--text-tertiary)', fillOpacity: 0, stroke: 'var(--text-tertiary)', strokeOpacity: 0.9 };
  }
  switch (c) {
    case 'R':
      return { fill: 'var(--text-tertiary)', fillOpacity: 0.22, stroke: 'var(--text-tertiary)', strokeOpacity: 0 };
    case 'B':
      return { fill: 'var(--text-primary)', fillOpacity: 0.92, stroke: 'var(--text-primary)', strokeOpacity: 0 };
    case 'F':
      return { fill: 'var(--text-secondary)', fillOpacity: 0, stroke: 'var(--text-secondary)', strokeOpacity: 0.9 };
    case 'W':
      return { fill: 'var(--text-tertiary)', fillOpacity: 0, stroke: 'var(--text-tertiary)', strokeOpacity: 0.7, strokeDasharray: '2 2' };
  }
};

const VIEWS: { key: View; label: string; value: string; unit: string }[] = [
  { key: 'old', label: 'OLD MODEL', value: '84.0%', unit: 'correct' },
  { key: 'new', label: 'NEW MODEL', value: '90.2%', unit: 'correct' },
  { key: 'diff', label: 'PAIRED DIFF', value: '37', unit: 'broken · 62 fixed' },
];

const CHECKS = [
  { name: 'Accuracy', pass: true, detail: '+6.2 pts, CI +1.4 to +11.1' },
  { name: 'Noise', pass: false, detail: '9.2% broken vs 0.2% between seeds' },
  { name: 'Slices', pass: false, detail: 'multi-call 21.5% vs 6.2% elsewhere' },
];

export const Basediff: React.FC = () => {
  const isMobile = useIsMobile();
  const cells = useMemo(buildCells, []);
  const [view, setView] = useState<View>('old');
  const [touched, setTouched] = useState(false);
  const figRef = useRef<HTMLDivElement>(null);
  const inView = useInView(figRef, { once: true, margin: '-20%' });

  // Play the story once: old → new → diff. Any click hands control to the visitor.
  useEffect(() => {
    if (!inView || touched) return;
    const t1 = setTimeout(() => setView('new'), 1800);
    const t2 = setTimeout(() => setView('diff'), 3800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [inView, touched]);

  const pick = (v: View) => {
    setTouched(true);
    setView(v);
  };

  const meta = VIEWS.find((v) => v.key === view)!;
  const rows = Math.ceil(cells.length / COLS);
  const gridW = COLS * PITCH;
  const gridH = rows * PITCH;
  const multiRow = Math.floor(MULTI_START / COLS);
  const isDiff = view === 'diff';

  return (
    <section className="work-section" style={{ position: 'relative' }}>
      <ProjectHeader
        index="002"
        title="basediff"
        href="https://github.com/ayeangad/basediff"
        kicker="Regression Gate for Model Swaps"
        metrics={[
          { value: '+11 pts', label: 'ACCURACY, BEST REBUILD' },
          { value: '13%', label: 'OF TICKETS IT BROKE' },
        ]}
      >
        Before you swap the model under a working system, basediff finds which examples that worked will stop working, checks it against
        the noise between seeds, and returns SHIP, REVIEW or BLOCK. Rebuilding a payments specialist on a newer base, the best rebuild
        gained 11 points and broke 13% of tickets, six times the noise. Net accuracy hid it.
      </ProjectHeader>

      <div className="grid-container work-figure" style={{ marginTop: isMobile ? '2.75rem' : 'clamp(8vh, 15vh, 20vh)' }}>
        <div ref={figRef} style={{ gridColumn: '2 / span 10', width: '100%', maxWidth: 820, margin: '0 auto' }}>
          {isMobile ? (
            <MobileDiff view={view} inView={inView} onNext={() => pick(view === 'old' ? 'new' : view === 'new' ? 'diff' : 'old')} />
          ) : (
          <>
          <motion.div initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ duration: 0.8 }}>
            <QuietTabs id="basediff" label="Comparison view" items={VIEWS} active={view} onPick={pick} />
          </motion.div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isMobile ? '1fr' : 'minmax(0, 400px) minmax(0, 1fr)',
              gap: isMobile ? '2.5rem' : '4.5rem',
              alignItems: 'center',
              marginTop: isMobile ? '1.75rem' : '3rem',
            }}
          >
            {/* Item grid */}
            <div>
              <svg
                viewBox={`-1 -1 ${gridW + 58} ${gridH + 2}`}
                style={{ width: '100%', height: 'auto', overflow: 'visible', display: 'block' }}
                aria-label="Per-item comparison of the old and new model"
              >
                {cells.map((c, i) => {
                  const col = i % COLS;
                  const row = Math.floor(i / COLS);
                  const delay = (col + row) * 0.01;
                  return (
                    <rect
                      key={i}
                      x={col * PITCH + 0.5}
                      y={row * PITCH + 0.5}
                      width={SIZE}
                      height={SIZE}
                      rx={1}
                      strokeWidth={0.9}
                      style={{
                        ...styleFor(c, view),
                        opacity: inView ? 1 : 0,
                        transition: `opacity 0.5s ${0.2 + delay}s, fill-opacity 0.6s ${delay}s, stroke-opacity 0.6s ${delay}s, fill 0.6s ${delay}s, stroke 0.6s ${delay}s`,
                      }}
                    />
                  );
                })}

                {/* The multi-call slice, where breakage concentrates */}
                <g style={{ opacity: isDiff ? 1 : 0, transition: 'opacity 0.6s 0.4s' }}>
                  <path
                    d={`M ${gridW + 2} ${multiRow * PITCH + 1} h 6 V ${gridH - 7} h -6`}
                    fill="none"
                    stroke="var(--text-tertiary)"
                    strokeWidth={0.9}
                  />
                  <text x={gridW + 16} y={multiRow * PITCH + 34} fill="var(--text-secondary)" fontSize={9} fontFamily="var(--font-mono)" letterSpacing="0.06em">
                    MULTI
                  </text>
                  <text x={gridW + 16} y={multiRow * PITCH + 48} fill="var(--text-primary)" fontSize={9} fontFamily="var(--font-mono)" letterSpacing="0.06em">
                    17/79
                  </text>
                </g>
              </svg>

              <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', marginTop: '1.25rem', minHeight: '1rem' }}>
                {isDiff ? (
                  <>
                    <Key style={styleFor('B', 'diff')} label="BROKEN" />
                    <Key style={styleFor('F', 'diff')} label="FIXED" />
                    <Key style={styleFor('R', 'diff')} label="UNCHANGED" />
                  </>
                ) : (
                  <>
                    <Key style={styleFor('R', 'old')} label="CORRECT" />
                    <Key style={styleFor('F', 'old')} label="WRONG" />
                  </>
                )}
              </div>
            </div>

            {/* Readout + verdict, set as type */}
            <div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={view}
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={{ duration: 0.3, ease: easeLuxury }}
                  style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem' }}
                >
                  <span className="text-display" style={{ fontSize: '2rem', fontVariantNumeric: 'tabular-nums' }}>{meta.value}</span>
                  <span className="meta-tiny" style={{ textTransform: 'none', letterSpacing: '0.02em' }}>{meta.unit}</span>
                </motion.div>
              </AnimatePresence>

              <div style={{ marginTop: '2rem', opacity: isDiff ? 1 : 0.3, transition: 'opacity 0.6s' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingBottom: '0.75rem', borderBottom: '1px solid var(--text-tertiary)' }}>
                  <span className="meta-tiny" style={{ color: 'var(--text-secondary)' }}>VERDICT</span>
                  <span className="meta-tiny" style={{ color: 'var(--text-primary)', letterSpacing: '0.18em', fontWeight: 600 }}>BLOCK · EXIT 2</span>
                </div>
                {CHECKS.map((c, i) => (
                  <div
                    key={c.name}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '5.5rem 1fr auto',
                      gap: '1rem',
                      alignItems: 'baseline',
                      padding: '0.7rem 0',
                      borderBottom: '1px solid color-mix(in srgb, var(--text-tertiary) 45%, transparent)',
                      opacity: isDiff ? 1 : 0.6,
                      transition: `opacity 0.5s ${isDiff ? 0.3 + i * 0.15 : 0}s`,
                    }}
                  >
                    <span className="meta-tiny" style={{ color: 'var(--text-primary)' }}>{c.name.toUpperCase()}</span>
                    <span className="meta-label" style={{ fontSize: '0.75rem' }}>{c.detail}</span>
                    <span className="meta-tiny" style={{ color: c.pass ? 'var(--text-tertiary)' : 'var(--text-primary)' }}>{c.pass ? 'PASS' : 'FAIL'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          </>
          )}

          <FigCaption n={2}>
            {isMobile
              ? 'Each square is four of 400 tool-call items. Accuracy rises; breakage still blocks the swap. Bundled demo data.'
              : '400 tool-call items, old model against new, each checked against a second run of the old model. Accuracy rises; breakage still blocks the swap. Bundled demo data.'}
          </FigCaption>
        </div>
      </div>
    </section>
  );
};

const Key = ({ style, label }: { style: React.CSSProperties; label: string }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
    <svg width="9" height="9" style={{ overflow: 'visible' }}>
      <rect x="0.5" y="0.5" width="8" height="8" rx="1" strokeWidth={0.9} style={style} />
    </svg>
    <span className="meta-tiny">{label}</span>
  </span>
);

/*
 * Phone version: a 10×10 grid where each square stands for four items (same proportions as the
 * 400), no tabs or table. It plays old → new → diff, then settles on one line: the verdict.
 */
const MOBILE_CELLS: Cell[] = (() => {
  const rand = mulberry32(2604);
  return shuffled([...fill(75, 'R'), ...fill(9, 'B'), ...fill(15, 'F'), ...fill(1, 'W')], rand);
})();

const MOBILE_LINES: Record<View, [string, string]> = {
  old: ['OLD MODEL', '84% correct'],
  new: ['NEW MODEL', '90% correct'],
  diff: ['37 BROKEN · 62 FIXED', 'verdict  BLOCK'],
};

const MobileDiff = ({ view, inView, onNext }: { view: View; inView: boolean; onNext: () => void }) => {
  const P = 24;
  const S = 15;
  const order: View[] = ['old', 'new', 'diff'];
  return (
    <div onClick={onNext} role="button" aria-label="Step through the comparison" style={{ maxWidth: 240, margin: '0 auto', cursor: 'pointer' }}>
      <svg viewBox={`0 0 ${10 * P - (P - S)} ${10 * P - (P - S)}`} style={{ width: '100%', height: 'auto', display: 'block' }} aria-hidden>
        {MOBILE_CELLS.map((c, i) => {
          const col = i % 10;
          const row = Math.floor(i / 10);
          const delay = (col + row) * 0.02;
          return (
            <rect
              key={i}
              x={col * P + 0.5}
              y={row * P + 0.5}
              width={S}
              height={S}
              rx={1.5}
              strokeWidth={1}
              style={{
                ...styleFor(c, view),
                opacity: inView ? 1 : 0,
                transition: `opacity 0.6s ${0.2 + delay}s, fill-opacity 0.7s ${delay}s, stroke-opacity 0.7s ${delay}s, fill 0.7s ${delay}s, stroke 0.7s ${delay}s`,
              }}
            />
          );
        })}
      </svg>

      <div style={{ marginTop: '1.75rem', textAlign: 'center', minHeight: '2.6rem' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.4, ease: easeLuxury }}
          >
            <div className="meta-tiny" style={{ color: 'var(--text-primary)', letterSpacing: '0.12em' }}>{MOBILE_LINES[view][0]}</div>
            <div className="meta-tiny" style={{ marginTop: '0.4rem', whiteSpace: 'pre', color: view === 'diff' ? 'var(--text-primary)' : undefined }}>
              {MOBILE_LINES[view][1]}
            </div>
          </motion.div>
        </AnimatePresence>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: '1rem' }} aria-hidden>
          {order.map((v) => (
            <span
              key={v}
              style={{ width: v === view ? 14 : 4, height: 1, background: v === view ? 'var(--text-primary)' : 'var(--text-tertiary)', transition: 'width 0.5s, background 0.5s' }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
