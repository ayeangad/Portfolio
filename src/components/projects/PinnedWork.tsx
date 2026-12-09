import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { PROJECTS, type Project } from './workData';
import { PhoneWork } from './PhoneWork';
import { FitBox } from './FitBox';

/*
 * Selected Work as a pinned stage. The section is tall; a 100vh stage sticks inside it. Each scroll
 * gesture moves exactly one beat: the statement glides a full screen up and the next glides in, the
 * figure takes its next step, and the index at the bottom fills one more segment. Transitions run on
 * a clock (CSS), not on scroll position, so every flick feels the same.
 *
 * Entering is magnetic: once the stage is mostly on screen, a scroll toward it glides the page the
 * rest of the way and absorbs the remainder of that gesture, so a fling never overshoots and snaps.
 */

/** Turn wheel-stepping off to fall back to plain scrolling through the same stage. */
const WHEEL_STEPPING = true;


const BEATS = PROJECTS.flatMap((p, pi) => p.beats.map((text, k) => ({ pi, k, text })));
const FIRST_BEAT = PROJECTS.map((_, pi) => BEATS.findIndex((b) => b.pi === pi));
const SWAP_MS = 900;
const HANDOFF_MS = 2000;
const MOUNT_DELAY_MS = 80;
/*
 * Minimum gap between two steps in the same direction. Eigen has none, but some trackpad drivers
 * report a single swipe as a run of equal-sized events, which reads as several gestures.
 */
const SAME_DIR_COOLDOWN_MS = 250;
/*
 * After landing on the first or last beat, how long before a scroll can leave the stage. A long
 * fling's momentum can outlast the landing, and a stall while the next scene mounts can make that
 * momentum look like a fresh gesture; holding the edge briefly means only a deliberate scroll leaves.
 */
const EDGE_HOLD_MS = 700;
/** How far onto the screen the stage must be before a scroll toward it docks the page. */
const DOCK_ZONE = 0.3;
/*
 * How far a trackpad gesture must travel (px) before it counts as a deliberate scroll: a step, the
 * glide into the stage, or the glide out. Below this, a brush of the trackpad does nothing. Mouse
 * wheel notches (and keys) count at once.
 */
const INTENT_PX = 64;
const DOCK_MS = 950;

/*
 * One wheel gesture -> at most one step. A gesture ends after a 100ms pause, a change of direction,
 * or a fresh push on top of decaying momentum; it fires once it has travelled 22px.
 */
const makeGestureDetector = () => {
  let lastT = -Infinity;
  let lastMag = 0;
  let lastDir = 0;
  let acc = 0;
  let fired = false;
  let decaying = false;
  let lastWasDiscrete = false;
  const detect = (delta: number, t: number, discrete: boolean) => {
    if (!Number.isFinite(delta) || delta === 0) return 0;
    const dir = Math.sign(delta);
    const mag = Math.abs(delta);
    lastWasDiscrete = discrete;
    const wheelClick = mag >= 40 && mag === lastMag && t - lastT >= 32;
    const newPush = decaying && mag >= 12 && mag > 1.6 * lastMag;
    if (discrete || wheelClick || t - lastT > 100 || dir !== lastDir || newPush) {
      acc = 0;
      fired = false;
      decaying = false;
    } else if (mag < 0.8 * lastMag) {
      decaying = true;
    }
    lastDir = dir;
    lastT = t;
    lastMag = mag;
    acc += delta;
    if (!fired && (discrete || Math.abs(acc) > INTENT_PX)) {
      fired = true;
      return dir;
    }
    return 0;
  };
  /** How far the current gesture has travelled, or Infinity for wheel notches. */
  const travel = () => (lastWasDiscrete ? Infinity : Math.abs(acc));
  /** Mark the current gesture as used, so its momentum can't also take a step. */
  const consume = () => {
    fired = true;
  };
  /** The step this gesture fired was held back (cooldown): let a later event of it try again. */
  const release = () => {
    fired = false;
  };
  return { detect, consume, release, travel };
};

// Docking starts at speed (it continues a scroll already in motion) and settles softly.
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

export const PinnedWork: React.FC = () => {
  const trackRef = useRef<HTMLElement>(null);
  const [beat, setBeat] = useState(0);
  const beatRef = useRef(0);
  const docking = useRef(false);
  const pi = BEATS[beat].pi;
  const k = BEATS[beat].k;

  /*
   * The handoff: moving between the opening card and a project's first beat. The project's name
   * travels from its row in the contents list to the top of the project (and back), while the
   * rest of the text crossfades in place instead of sliding. Decided in render, so the class and
   * the shared element switch in the same commit as the beat.
   */
  const prevBeat = useRef(beat);
  const handoffUntil = useRef(0);
  const handoffProject = useRef<number | null>(null);
  if (prevBeat.current !== beat) {
    const a = prevBeat.current;
    const isPair = (a === 0 && FIRST_BEAT.includes(beat)) || (beat === 0 && FIRST_BEAT.includes(a));
    handoffUntil.current = isPair ? performance.now() + HANDOFF_MS : 0;
    handoffProject.current = isPair ? BEATS[beat === 0 ? a : beat].pi : null;
    prevBeat.current = beat;
  }
  const handoff = performance.now() < handoffUntil.current;
  // "settled": the beat has finished its own transitions, so nothing around the name is moving.
  const [settledBeat, setSettledBeat] = useState(beat);
  const [, rerender] = useState(0);
  useEffect(() => {
    const a = setTimeout(() => setSettledBeat(beat), SWAP_MS + 50);
    const b = setTimeout(() => rerender((n) => n + 1), HANDOFF_MS + 20);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [beat]);
  const calm = handoff || settledBeat === beat;

  // The figure that is leaving stays mounted until its wipe has finished. The arriving one mounts a
  // moment after the step, so the glide has started before the (heavier) figure renders.
  const [leaving, setLeaving] = useState<number | null>(null);
  const [mountedPi, setMountedPi] = useState(pi);
  const lastPi = useRef(pi);
  useEffect(() => {
    if (lastPi.current === pi) return;
    setLeaving(lastPi.current);
    lastPi.current = pi;
    const mount = setTimeout(() => setMountedPi(pi), MOUNT_DELAY_MS);
    const clear = setTimeout(() => setLeaving(null), SWAP_MS);
    return () => {
      clearTimeout(mount);
      clearTimeout(clear);
    };
  }, [pi]);
  // The leaving figure holds the step it was showing.
  const stepFor = useRef<number[]>(PROJECTS.map(() => 0));
  stepFor.current[pi] = k;

  const geometry = useCallback(() => {
    const r = trackRef.current!.getBoundingClientRect();
    return { top: r.top + window.scrollY, step: r.height / BEATS.length };
  }, []);

  // Scroll position is the source of truth, so the scrollbar, keyboard and links all work too.
  useEffect(() => {
    const onScroll = () => {
      const el = trackRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const b = Math.min(BEATS.length - 1, Math.max(0, Math.round(-r.top / (r.height / BEATS.length))));
      beatRef.current = b;
      setBeat(b);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const goTo = useCallback(
    (b: number) => {
      const { top, step } = geometry();
      const y = top + Math.min(BEATS.length - 1, Math.max(0, b)) * step;
      window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
    },
    [geometry],
  );

  /** Glide the page to a scroll position on our own clock (entering and leaving the stage). */
  const glideTo = useCallback((to: number) => {
    const from = window.scrollY;
    const t0 = performance.now();
    docking.current = true;
    const frame = (now: number) => {
      const t = Math.min(1, (now - t0) / DOCK_MS);
      window.scrollTo({ top: from + (to - from) * easeOutQuart(t), behavior: 'instant' as ScrollBehavior });
      if (t < 1) requestAnimationFrame(frame);
      else docking.current = false;
    };
    requestAnimationFrame(frame);
  }, []);

  const dockTo = useCallback(
    (b: number) => {
      const { top, step } = geometry();
      glideTo(top + b * step);
    },
    [geometry, glideTo],
  );

  useEffect(() => {
    if (!WHEEL_STEPPING) return;
    const { detect, consume, release, travel } = makeGestureDetector();
    let lastStepT = -Infinity;
    let lastStepDir = 0;
    const rect = () => trackRef.current!.getBoundingClientRect();
    const isPinned = () => {
      const r = rect();
      return r.top <= 1 && r.bottom >= window.innerHeight - 1;
    };
    const leavesStage = (dir: number) =>
      (dir < 0 && beatRef.current === 0) || (dir > 0 && beatRef.current === BEATS.length - 1);
    const glideBy = (dir: number) => glideTo(window.scrollY + dir * window.innerHeight);
    /** Which beat to dock onto if a scroll in `dir` is heading into the stage, else null. */
    const dockTarget = (dir: number) => {
      const r = rect();
      const vh = window.innerHeight;
      if (dir > 0 && r.top > 1 && r.top < vh * DOCK_ZONE) return 0;
      if (dir < 0 && r.bottom < vh - 1 && r.bottom > vh * (1 - DOCK_ZONE)) return BEATS.length - 1;
      return null;
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
      const dir = Math.sign(delta);
      // Use the event's own timestamp: if mounting a figure stalls the main thread, queued events still
      // carry their real spacing and a single fling stays a single gesture.
      const step = detect(delta, e.timeStamp, e.deltaMode !== 0);

      if (docking.current) {
        e.preventDefault();
        consume();
        return;
      }
      const dock = dockTarget(dir);
      if (dock !== null) {
        e.preventDefault();
        // Glide in only on a deliberate scroll; a brush of the trackpad near the stage does nothing.
        if (travel() < INTENT_PX) return;
        consume();
        lastStepT = e.timeStamp;
        lastStepDir = dir;
        dockTo(dock);
        return;
      }
      if (isPinned() && leavesStage(dir)) {
        // Leaving is as deliberate as arriving: one gesture glides the page a screen on. Only a fresh
        // gesture counts, after the cooldown: the momentum of the flick that landed on the last (or
        // first) beat must not carry straight on out of the stage.
        e.preventDefault();
        if (!step) return;
        if (e.timeStamp - lastStepT < EDGE_HOLD_MS) {
          release();
          return;
        }
        consume();
        lastStepT = e.timeStamp;
        lastStepDir = step;
        glideBy(dir);
        return;
      }
      if (!isPinned()) {
        consume(); // a gesture that scrolled the page normally can't also step once it lands
        return;
      }
      e.preventDefault();
      if (!step) return;
      if (step === lastStepDir && e.timeStamp - lastStepT < SAME_DIR_COOLDOWN_MS) {
        release();
        return;
      }
      lastStepT = e.timeStamp;
      lastStepDir = step;
      goTo(beatRef.current + step);
    };

    // A scroll that ends part-way into a beat (scrollbar, keys, touch) settles onto the nearest one.
    let settle: ReturnType<typeof setTimeout> | undefined;
    const align = () => {
      if (docking.current || !isPinned()) return;
      const r = rect();
      const vh = window.innerHeight;
      const off = -r.top - Math.round(-r.top / vh) * vh;
      if (Math.abs(off) > 1) goTo(Math.round(-r.top / vh));
    };
    const onScrollSettle = () => {
      clearTimeout(settle);
      settle = setTimeout(align, 160);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || docking.current) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest('input, textarea, select, [contenteditable="true"]')) return;
      const back = ['ArrowUp', 'PageUp'].includes(e.key) || (e.key === ' ' && e.shiftKey);
      const fwd = ['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey);
      if (!back && !fwd) return;
      const dir = back ? -1 : 1;
      const dock = dockTarget(dir);
      if (dock !== null) {
        e.preventDefault();
        dockTo(dock);
        return;
      }
      if (!isPinned()) return;
      e.preventDefault();
      if (e.repeat) return;
      if (leavesStage(dir)) glideBy(dir);
      else goTo(beatRef.current + dir);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScrollSettle, { passive: true });
    return () => {
      clearTimeout(settle);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScrollSettle);
    };
  }, [goTo, dockTo, glideTo]);

  const project = PROJECTS[pi];

  return (
    <section ref={trackRef} className="pw" style={{ height: `${BEATS.length * 100}vh` }} aria-label="Selected work">
      <div className={`pw-stage ${project.intro ? 'is-intro' : ''} ${handoff ? 'is-handoff' : ''}`} data-beat={beat}>
        <div className="pw-grid">

          {/* Left: who/what, the one-sentence headline, this beat's statement, the one number */}
          <div className="pw-copy-col">
            <div className="pw-titles" aria-live="polite">
              {PROJECTS.map((p, i) => {
                const offset = Math.sign(i - pi);
                return (
                  <div key={p.index} className={`pw-title ${p.intro ? 'pw-title--intro' : ''} ${offset === 0 ? 'is-current' : ''}`} style={{ '--pw-offset': offset } as React.CSSProperties} aria-hidden={offset !== 0}>
                    <p className="pw-kicker">
                      {p.intro ? (
                        <span className="pw-kicker-intro">002</span>
                      ) : (
                        <NameTag p={p} shared={i === pi && beat === FIRST_BEAT[i] && calm} />
                      )}
                    </p>
                    <h3>{p.headline}</h3>
                  </div>
                );
              })}
            </div>

            <div className="pw-copies">
              {BEATS.map((b, i) => {
                const offset = Math.sign(i - beat);
                return (
                  <p key={i} className={`pw-statement ${offset === 0 ? 'is-current' : ''}`} style={{ '--pw-offset': offset } as React.CSSProperties} aria-hidden={offset !== 0}>
                    {b.text}
                  </p>
                );
              })}
            </div>

            <div className="pw-foot">
              {PROJECTS.map((p, i) => (
                <div key={p.index} className={`pw-foot-item ${i === pi ? 'is-current' : ''}`} aria-hidden={i !== pi}>
                  {p.href && (
                    <a href={p.href} target="_blank" rel="noopener noreferrer" tabIndex={i === pi ? 0 : -1}>
                      Code ↗<span className="sr-only"> for {p.title}</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right: the figure, one step further on every beat */}
          <div className="pw-figures">
            {PROJECTS.map((p, i) => {
              const state = i === pi ? 'is-current' : i < pi ? 'is-past' : 'is-future';
              const mounted = i === mountedPi || i === leaving || (!!p.intro && i === pi);
              return (
                <div key={p.index} className={`pw-figure ${p.intro ? 'pw-figure--intro' : ''} ${state}`} aria-hidden={i !== pi}>
                  {mounted &&
                    (p.intro ? (
                      <Overview onPick={(j) => goTo(FIRST_BEAT[j])} shared={pi === 0 && calm} away={pi} arriving={handoff && pi === 0 ? handoffProject.current : null} />
                    ) : (
                      p.Figure && (
                        <FitBox top>
                          <p.Figure step={stepFor.current[i]} />
                        </FitBox>
                      )
                    ))}
                </div>
              );
            })}
          </div>

          {/* Bottom: the index. One hairline segment per beat, filling as you go. */}
          <nav className="pw-index" aria-label="Projects">
            {PROJECTS.map((p, i) =>
              p.intro ? null : (
                <button
                  key={p.index}
                  type="button"
                  className={i === pi ? 'is-current' : i < pi ? 'is-past' : ''}
                  aria-current={i === pi ? 'step' : undefined}
                  onClick={() => goTo(FIRST_BEAT[i])}
                  tabIndex={-1}
                >
                  <span className="pw-index-segs" aria-hidden>
                    {p.beats.map((_, j) => {
                      const done = i < pi || (i === pi && j <= k);
                      return <i key={j} className={done ? 'is-done' : ''} />;
                    })}
                  </span>
                  <span className="pw-index-name">
                    <em>{p.index}</em>
                    <span className="pw-index-title">{p.title}</span>
                  </span>
                </button>
              ),
            )}
          </nav>
        </div>
        <p className="sr-only" aria-live="polite">
          {project.title}: {BEATS[beat].text}
        </p>
      </div>
    </section>
  );
};

/**
 * A project's number and name. The same element lives in two places, the contents list and the top
 * of the project; while `shared`, framer-motion carries it from one to the other.
 */
const NameTag: React.FC<{ p: Project; shared: boolean; hidden?: boolean }> = ({ p, shared, hidden }) => {
  const inner = (
    <>
      <em>{p.index}</em>
      <span>{p.title}</span>
    </>
  );
  return shared ? (
    <motion.span key="shared" layoutId={`pw-name-${p.index}`} className="pw-name" transition={{ layout: { duration: 1.05, ease: [0.65, 0, 0.35, 1] } }}>
      {inner}
    </motion.span>
  ) : (
    <span key="plain" className="pw-name" style={hidden ? { visibility: 'hidden' } : undefined}>
      {inner}
    </span>
  );
};

/** The opening card's figure: a contents list. Six rows, each a door into its project's story. */
const Overview: React.FC<{ onPick: (i: number) => void; shared: boolean; away: number; arriving: number | null }> = ({ onPick, shared, away, arriving }) => (
  <ol className="pw-contents">
    {PROJECTS.map((p, i) =>
      p.intro ? null : (
        <li key={p.index} className={arriving === i ? 'is-arriving' : undefined} style={{ '--i': i } as React.CSSProperties}>
          <button type="button" onClick={() => onPick(i)}>
            <span className="pw-contents-main">
              {/* the row whose name has gone to the project keeps its place, empty */}
              <NameTag p={p} shared={shared} hidden={away === i} />
              <i aria-hidden>→</i>
            </span>
            <span className="pw-contents-tag">{p.tag}</span>
          </button>
        </li>
      ),
    )}
  </ol>
);

/** The pinned stage on wide screens; on phones, free-scrolling chapters (PhoneWork). */
export const PinnedWorkPreview: React.FC = () => {
  // Narrow screens, and touch-first devices of any width (the stage is driven by wheel and keys).
  const mq = useMemo(() => window.matchMedia('(max-width: 900px), (hover: none) and (pointer: coarse)'), []);
  const [narrow, setNarrow] = useState(mq.matches);
  useEffect(() => {
    const on = () => setNarrow(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [mq]);
  return narrow ? <PhoneWork /> : <PinnedWork />;
};
