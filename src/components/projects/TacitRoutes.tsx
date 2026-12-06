import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { easeLuxury } from '../../utils/animations';
import { TACIT_ROUTE, TACIT_ROUTE_PORTRAIT } from './tacitRoutesData';
import { ProjectHeader, FigCaption, QuietTabs, useIsMobile } from './ProjectHeader';

type RouteKey = 'driver' | 'model' | 'opus' | 'shortest';

const ROUTES: { key: RouteKey; label: string; note: string }[] = [
  { key: 'driver', label: 'DRIVER', note: 'what the driver actually did' },
  { key: 'model', label: 'MY MODEL', note: '147k weights · 2.3 CPU-seconds' },
  { key: 'opus', label: 'OPUS 5.5', note: 'frontier model · 211 s per route' },
  { key: 'shortest', label: 'SHORTEST', note: 'travel time only' },
];

// Expand a zone hull away from its centroid so the outline sits around the stops, not on them.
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

export const TacitRoutes: React.FC = () => {
  const [active, setActive] = useState<RouteKey>('driver');
  const isMobile = useIsMobile();
  const mapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(mapRef, { once: true, margin: '-15%' });

  const zonePaths = useMemo(() => TACIT_ROUTE.zones.map((z) => ({ name: z.name, d: hullPath(z.hull, z.c) })), []);
  const meta = ROUTES.find((r) => r.key === active)!;
  const [start, end] = TACIT_ROUTE.ends[active];

  return (
    <section className="work-section" style={{ position: 'relative' }}>
      <ProjectHeader
        index="001"
        title="Tacit Routes"
        href="https://github.com/ayeangad/tacit-routes"
        kicker="Small Model vs. Frontier Model"
        metrics={[
          { value: '~8,000×', label: 'CHEAPER PER ROUTE THAN OPUS' },
          { value: '147k', label: 'WEIGHTS · CPU-TRAINED' },
        ]}
      >
        Amazon drivers rarely take the shortest route; they know things the map doesn't. A small pointer network trained on 5,762 real
        routes learns that order, and beats Claude Opus 5.5 used as the model on unseen routes. When Opus wrote its own program instead,
        it won. Pre-registered, hash-locked, scored once.
      </ProjectHeader>

      <div className="grid-container work-figure" style={{ marginTop: isMobile ? '2.75rem' : 'clamp(8vh, 15vh, 20vh)' }}>
        <div ref={mapRef} style={{ gridColumn: '2 / span 10', width: '100%', maxWidth: 860, margin: '0 auto' }}>
          {isMobile ? (
            <MobileRoutes inView={inView} />
          ) : (
          <>
          <motion.div initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ duration: 0.8 }}>
            <QuietTabs id="tacit" label="Stop order" items={ROUTES} active={active} onPick={setActive} />
          </motion.div>

          <svg
            viewBox="0 0 1000 560"
            style={{ width: '100%', height: 'auto', overflow: 'visible', display: 'block', marginTop: isMobile ? '1.5rem' : '2.5rem' }}
            aria-label={`Delivery route map, ${meta.label.toLowerCase()} order`}
          >
            {zonePaths.map((z, i) => (
              <motion.path
                key={z.name}
                d={z.d}
                fill="none"
                stroke="var(--text-tertiary)"
                strokeWidth={0.75}
                strokeDasharray="1.5 4"
                strokeLinejoin="round"
                initial={{ opacity: 0 }}
                animate={inView ? { opacity: 0.8 } : {}}
                transition={{ duration: 1.2, delay: 0.2 + i * 0.03 }}
              />
            ))}

            {/* The driver's order stays as a faint reference under the others */}
            <motion.path
              d={TACIT_ROUTE.routes.driver}
              fill="none"
              stroke="var(--text-tertiary)"
              strokeWidth={0.9}
              strokeDasharray="2 4"
              strokeLinejoin="round"
              initial={{ opacity: 0 }}
              animate={{ opacity: inView && active !== 'driver' ? 0.7 : 0 }}
              transition={{ duration: 0.6 }}
            />

            <AnimatePresence mode="wait">
              {inView && (
                <motion.path
                  key={active}
                  d={TACIT_ROUTE.routes[active]}
                  fill="none"
                  stroke="var(--text-primary)"
                  strokeWidth={isMobile ? 1.6 : 1.1}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.9 }}
                  exit={{ opacity: 0, transition: { duration: 0.25 } }}
                  transition={{ pathLength: { duration: 2.4, ease: [0.45, 0, 0.2, 1] }, opacity: { duration: 0.3 } }}
                />
              )}
            </AnimatePresence>

            {TACIT_ROUTE.stops.map(([x, y], i) => (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={isMobile ? 3 : 2.1}
                fill="var(--bg-color)"
                stroke="var(--text-secondary)"
                strokeWidth={0.9}
                style={{ opacity: inView ? 1 : 0, transition: `opacity 0.6s ${0.1 + (i % 30) * 0.015}s` }}
              />
            ))}

            {inView && (
              <circle key={`van-${active}`} r={isMobile ? 5 : 3.5} fill="var(--text-primary)">
                <animateMotion dur="18s" begin="2.4s" repeatCount="indefinite" path={TACIT_ROUTE.routes[active]} />
              </circle>
            )}

            {inView && (
              <motion.g key={`ends-${active}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 0.5 }}>
                <circle cx={start[0]} cy={start[1]} r={isMobile ? 9 : 6.5} fill="none" stroke="var(--text-primary)" strokeWidth={0.9} />
                <rect x={end[0] - 4} y={end[1] - 4} width={8} height={8} fill="var(--text-primary)" />
              </motion.g>
            )}
          </svg>

          {/* Readout: one quiet line, no box */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'baseline',
              gap: isMobile ? '1.25rem' : '2.5rem',
              flexWrap: 'wrap',
              marginTop: isMobile ? '1.25rem' : '2rem',
              minHeight: '2.5rem',
            }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: 0.3, ease: easeLuxury }}
                style={{ display: 'flex', gap: isMobile ? '1.25rem' : '2.5rem', alignItems: 'baseline', flexWrap: 'wrap', justifyContent: 'center' }}
              >
                <Readout label="FROM DRIVER" value={TACIT_ROUTE.scores[active].toFixed(4)} />
                <Readout label="DRIVE" value={`${Math.round(TACIT_ROUTE.minutes[active])} min`} />
                {!isMobile && <span className="meta-tiny" style={{ textTransform: 'none', letterSpacing: '0.02em' }}>{meta.note}</span>}
              </motion.div>
            </AnimatePresence>
          </div>
          </>
          )}

          <FigCaption n={1}>
            {isMobile ? (
              <>One held-out route, four ways to order its {TACIT_ROUTE.meta.nStops} stops. Tap to step through them.</>
            ) : (
              <>
                One held-out route, {TACIT_ROUTE.meta.nStops} stops in {TACIT_ROUTE.meta.nZones} zones. Ring marks the first stop, square the
                last; the dashed line is the driver's order. Lower is closer to the driver.
              </>
            )}
          </FigCaption>
        </div>
      </div>
    </section>
  );
};

const Readout = ({ label, value }: { label: string; value: string }) => (
  <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: '0.6rem' }}>
    <span className="meta-tiny">{label}</span>
    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>{value}</span>
  </span>
);

/*
 * Phone version: the route drawn upright (it is naturally tall), no controls. It slowly cycles
 * through the four orders on its own, one quiet line beneath; a tap moves to the next.
 */
const MobileRoutes = ({ inView }: { inView: boolean }) => {
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  const key = ROUTES[i].key;
  const [start, end] = TACIT_ROUTE_PORTRAIT.ends[key];

  useEffect(() => {
    if (!inView || held) return;
    const id = setTimeout(() => setI((n) => (n + 1) % ROUTES.length), 5200);
    return () => clearTimeout(id);
  }, [i, inView, held]);

  const next = () => {
    setHeld(true);
    setI((n) => (n + 1) % ROUTES.length);
  };

  return (
    <div onClick={next} style={{ maxWidth: 236, margin: '0 auto', cursor: 'pointer' }} role="button" aria-label="Show the next stop order">
      <svg viewBox="0 0 400 560" style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }} aria-hidden>
        <path
          d={TACIT_ROUTE_PORTRAIT.routes.driver}
          fill="none"
          stroke="var(--text-tertiary)"
          strokeWidth={1.2}
          strokeDasharray="2 5"
          strokeLinejoin="round"
          style={{ opacity: inView && key !== 'driver' ? 0.6 : 0, transition: 'opacity 0.6s' }}
        />
        <AnimatePresence mode="wait">
          {inView && (
            <motion.path
              key={key}
              d={TACIT_ROUTE_PORTRAIT.routes[key]}
              fill="none"
              stroke="var(--text-primary)"
              strokeWidth={1.4}
              strokeLinejoin="round"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.85 }}
              exit={{ opacity: 0, transition: { duration: 0.4 } }}
              transition={{ pathLength: { duration: 2.6, ease: [0.45, 0, 0.2, 1] }, opacity: { duration: 0.4 } }}
            />
          )}
        </AnimatePresence>
        {TACIT_ROUTE_PORTRAIT.stops.map(([x, y], n) => (
          <circle
            key={n}
            cx={x}
            cy={y}
            r={2.6}
            fill="var(--bg-color)"
            stroke="var(--text-secondary)"
            strokeWidth={1}
            style={{ opacity: inView ? 1 : 0, transition: `opacity 0.6s ${0.1 + (n % 30) * 0.015}s` }}
          />
        ))}
        {inView && (
          <g key={`ends-${key}`} style={{ opacity: 1 }}>
            <circle cx={start[0]} cy={start[1]} r={7} fill="none" stroke="var(--text-primary)" strokeWidth={1} />
            <rect x={end[0] - 4.5} y={end[1] - 4.5} width={9} height={9} fill="var(--text-primary)" />
          </g>
        )}
      </svg>

      <div style={{ marginTop: '1.75rem', textAlign: 'center', minHeight: '2.6rem' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.4, ease: easeLuxury }}
          >
            <div className="meta-tiny" style={{ color: 'var(--text-primary)', letterSpacing: '0.12em' }}>{ROUTES[i].label}</div>
            <div className="meta-tiny" style={{ marginTop: '0.4rem', fontVariantNumeric: 'tabular-nums' }}>
              {TACIT_ROUTE.scores[key].toFixed(4)} FROM DRIVER · {Math.round(TACIT_ROUTE.minutes[key])} MIN
            </div>
          </motion.div>
        </AnimatePresence>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: '1rem' }} aria-hidden>
          {ROUTES.map((r, n) => (
            <span
              key={r.key}
              style={{ width: n === i ? 14 : 4, height: 1, background: n === i ? 'var(--text-primary)' : 'var(--text-tertiary)', transition: 'width 0.5s, background 0.5s' }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
