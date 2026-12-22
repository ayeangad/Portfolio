/*
 * The slope: one canvas over the page, drawn from the scroll position. It has its own camera, because
 * the work section holds still while the scroll position jumps a screen at a time; the camera glides
 * across those jumps, so you ski them.
 */
import { drawCabin, drawChair, drawMast, drawPine, drawSkier, drawSnowball, inkFor, seatAt, type Mode } from './draw';
import { label } from './labels';
import { openLine, type Line, type Listener } from './live';
import { CABIN_AT, type Earlier, type FromServer, type Who } from './protocol';
import { publish, SLOPE_URL, type Row } from './room';
import { clamp, colorOf, follow, hash, makeSkier, nameOf, smooth, type Skier } from './skier';
import { Tracks } from './tracks';
import { measureTrail, type Trail } from './trail';

const FALL_MS = 1700;
const TOSS_MS = 320;
const OFF_AT = 24; // scrolled this far, you're off the frame
const BACK_AT = 10; // and back this far, on it again
const RIDE_A = 1700;
const RIDE_B = 3100;
const NAV = 138; // everything fades out before it reaches the navigation

interface Ball { from: Skier; to: Skier | null; x0: number; y0: number; x1: number; y1: number; t0: number; ms: number; rise: number }
interface Puff { x: number; y: number; vx: number; vy: number; r: number; age: number; life: number }
type Box = [x: number, y: number, w: number, h: number];

export const startSlope = (canvas: HTMLCanvasElement): (() => void) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  /* ---- the page: measured only when it changes, never in the middle of a scroll frame ---- */
  let trail: Trail | null = null;
  let tracks: Tracks | null = null;
  let stale = true;
  let dpr = 1;
  let vw = 0;
  let vh = 0;
  let dark = document.documentElement.getAttribute('data-theme') === 'dark';
  let redraw = true;
  const resize = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    vw = document.documentElement.clientWidth;
    vh = window.innerHeight;
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    canvas.style.width = `${vw}px`;
    canvas.style.height = `${vh}px`;
    stale = redraw = true;
  };
  resize();
  window.addEventListener('resize', resize);
  const shape = new ResizeObserver(() => (stale = true));
  shape.observe(document.body);
  document.querySelectorAll('[data-slope]').forEach((el) => shape.observe(el));
  document.fonts?.ready.then(() => (stale = redraw = true));
  const theme = new MutationObserver(() => {
    dark = document.documentElement.getAttribute('data-theme') === 'dark';
    redraw = true;
  });
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  let scrollY = window.scrollY;
  const onScroll = () => (scrollY = window.scrollY);
  window.addEventListener('scroll', onScroll, { passive: true });

  const born = performance.now();
  const you = makeSkier(0, [0, 0, Math.floor(Math.random() * 6)], 'me', scrollY > OFF_AT ? scrollY : 0);
  const others = new Map<number, Skier>();
  let today: number | null = null;
  let earlier: (Earlier & { heard: number })[] = [];
  let deepest = you.s; // how far down your own tracks go
  let scrolled = scrollY > OFF_AT;
  let ghostAt = born + 9000;
  let ghosts = 0;

  let balls: Ball[] = [];
  let puffs: Puff[] = [];
  let splats: { x: number; y: number; at: number }[] = [];

  /* ---- camera ---- */
  let lastY = scrollY;
  let offset = 0; // camera minus scroll position
  let offsetV = 0;
  let cam = scrollY;

  /* ---- the lift ---- */
  let ride: { t0: number; jumped: boolean; shown: boolean } | null = null;
  const page = () => document.querySelector('main') as HTMLElement | null;
  const showPage = (ms: number) => {
    const el = page();
    if (!el) return;
    el.style.transition = `opacity ${ms}ms ease`;
    el.style.opacity = '1';
    window.setTimeout(() => {
      if (ride) return;
      el.style.transition = '';
      el.style.opacity = '';
    }, ms + 50);
  };
  const jumpToTop = () => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    lastY = scrollY = 0;
    offset = offsetV = 0;
  };
  const place = (k: Skier, s: number) => {
    k.air = null;
    k.ground = s > 0 ? 'slope' : 'top';
    k.want = k.goal = k.lastGoal = k.s = s;
    k.v = k.goalV = k.ox = 0;
  };
  const endRide = () => {
    if (!ride) return;
    if (!ride.jumped) jumpToTop();
    if (!ride.shown) showPage(300);
    ride = null;
    place(you, 0);
  };
  const onLift = () => {
    if (ride || !trail) return;
    ride = { t0: performance.now(), jumped: false, shown: false };
    const el = page();
    if (el) {
      el.style.transition = 'opacity 300ms ease';
      el.style.opacity = '0';
    }
  };
  const onImpatient = (e: Event) => {
    if (!ride) return;
    if (e instanceof KeyboardEvent && !['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', ' ', 'Escape', 'Home', 'End'].includes(e.key)) return;
    if (performance.now() - ride.t0 > 500) endRide();
  };
  window.addEventListener('slope-lift', onLift);
  window.addEventListener('wheel', onImpatient, { passive: true });
  window.addEventListener('touchmove', onImpatient, { passive: true });
  window.addEventListener('keydown', onImpatient);

  /* ---- snowballs ---- */
  const isDown = (k: Skier, now: number) => now - k.fallAt < FALL_MS;
  const size = () => (vw <= 768 ? 1.12 : 1.42);
  const toss = (from: Skier, to: Skier | null, x: number, y: number) => {
    const now = performance.now();
    if (isDown(from, now)) return false;
    from.tossAt = now;
    const x0 = from.x;
    const y0 = from.y - 14 * size();
    const far = Math.hypot(x - x0, y - y0);
    balls.push({ from, to, x0, y0, x1: x, y1: y, t0: now + 90, ms: clamp(far * 1.1, 260, 780), rise: clamp(far * 0.16, 14, 90) });
    return true;
  };
  const burst = (x: number, y: number, n: number, power: number) => {
    for (let i = 0; i < n && puffs.length < 220; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = power * (0.3 + Math.random() * 0.7);
      puffs.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - power * 0.4, r: 0.8 + Math.random() * 1.6, age: 0, life: 0.35 + Math.random() * 0.4 });
    }
  };
  const nearest = (x: number, y: number, within: number) => {
    let best: Skier | null = null;
    for (const k of others.values()) {
      const d = Math.hypot(k.x - x, k.y - 11 - y);
      if (k.kind === 'here' && !k.leaving && !k.warp && d < within) {
        within = d;
        best = k;
      }
    }
    return best;
  };
  const isPage = (t: EventTarget | null) => !(t as HTMLElement | null)?.closest?.('a, button, input, textarea, select, summary, [role="button"], canvas[role="img"]');
  const onClick = (e: MouseEvent) => {
    if (!trail || ride || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented || !isPage(e.target)) return;
    if (window.getSelection()?.toString()) return;
    const x = e.clientX;
    const y = e.clientY + cam;
    const to = nearest(x, y, 48);
    if (toss(you, to, x, y)) line.send({ t: 'throw', to: to?.id ?? null, dx: clamp((x - you.x) / vh, -2, 2), dy: clamp((y - you.y) / vh, -2, 2) });
  };
  window.addEventListener('click', onClick);
  // Over someone you could hit, the pointer changes and their name darkens.
  let aim: { x: number; y: number } | null = null;
  let target: Skier | null = null;
  const onPoint = (e: PointerEvent) => (aim = e.pointerType === 'mouse' && isPage(e.target) ? { x: e.clientX, y: e.clientY } : null);
  window.addEventListener('pointermove', onPoint, { passive: true });
  const takeAim = () => {
    const best = aim && !ride && others.size ? nearest(aim.x, aim.y + cam, 40) : null;
    if (best === target) return;
    if (!best !== !target) document.documentElement.style.cursor = best ? 'crosshair' : '';
    target = best;
    redraw = true;
  };

  /* ---- other people ---- */
  const spot = (at: number) => (!trail || at <= 0.0005 ? 0 : Math.max(trail.landing, trail.fromShared(at)));
  const early: FromServer[] = []; // heard before the page was measured
  const arrive = (id: number, who: Who, at: number) => {
    const k = makeSkier(id, who, 'here', spot(at));
    if (k.ground === 'top') k.waveUntil = performance.now() + 2300;
    others.set(id, k);
  };
  const keep = (list: Earlier[]) => (earlier = list.map((e) => ({ ...e, heard: performance.now() })));
  const onMessage = (m: FromServer) => {
    if (!trail) {
      early.push(m);
      return;
    }
    if (m.t === 'hi') {
      you.id = m.id;
      you.name = nameOf(m.who);
      you.color = colorOf(m.who);
      today = m.today;
      keep(m.earlier);
      const here = new Set(m.here.map((p) => p.id));
      for (const k of others.values()) if (k.kind === 'here' && !here.has(k.id)) k.leaving = true;
      for (const p of m.here) {
        const k = others.get(p.id);
        if (k?.name !== nameOf(p.who)) arrive(p.id, p.who, p.at);
        else {
          k.leaving = false;
          k.want = spot(p.at);
        }
      }
      said = -1;
      redraw = true;
    } else if (m.t === 'in') arrive(m.person.id, m.person.who, m.person.at);
    else if (m.t === 'today') {
      today = m.today;
      keep(m.earlier);
      redraw = true;
    } else {
      const k = others.get(m.id);
      if (!k) return;
      if (m.t === 'out') k.leaving = true;
      else if (m.t === 'at') {
        const s = spot(m.at);
        // back up the hill, or impossibly far: they fade out here and turn up there
        if ((s < k.want - vh * 1.4 && k.s > trail.landing + vh * 0.5) || s > k.s + vh * 9) k.warp = true;
        k.want = s;
      } else {
        const to = m.to === you.id ? you : m.to === null ? null : (others.get(m.to) ?? null);
        if (m.to === null || to) toss(k, to, k.x + m.dx * vh, k.y + m.dy * vh);
      }
    }
  };
  const mine = () => (!trail || you.want <= 0 ? 0 : trail.toShared(you.want));
  const listener: Listener = {
    onMessage,
    onLost: () => {
      today = null;
      for (const k of others.values()) if (k.kind === 'here') k.leaving = true;
    },
    where: mine,
  };
  let line: Line = { send: () => {}, close: () => {} };
  let stopped = false;
  const pretend = import.meta.env.DEV ? new URLSearchParams(window.location.search).get('pretend') : null;
  if (import.meta.env.DEV && pretend !== null)
    import('./pretend').then((m) => {
      if (!stopped) line = m.openPretend(Number(pretend) || 3, listener);
    });
  else line = openLine(SLOPE_URL, listener);

  let said = -1;
  let saidAt = 0;
  const say = (now: number) => {
    const at = Math.round(mine() * 1e4) / 1e4;
    if (at === said) return;
    // the start of a run and the finish go out at once; in between, eight times a second is plenty
    const arriving = at >= CABIN_AT && said < CABIN_AT;
    if (now - saidAt < 125 && said > 0 && !arriving) return;
    said = at;
    saidAt = now;
    line.send({ t: 'at', at });
  };

  /* ---- one skier, one frame ---- */
  const cabinScale = () => (vw <= 768 ? 1.05 : 1.35);
  const slotX = (T: Trail, slot: number, crowd: number) => T.summit.x - slot * Math.min(T.narrow ? 74 : 86, (T.summit.x - T.frameLeft - 34) / Math.max(1, crowd));
  const take = (k: Skier, now: number, down: boolean, x: number, T: Trail) => {
    const far = Math.max(8, Math.abs(T.edge.x - x));
    k.air = { t0: now, run: down ? Math.sqrt((2 * far) / 0.0021) : 380, ms: T.narrow ? 760 : 820, down, x0: x };
    k.dir = down ? 1 : -1;
    if (down) {
      k.s = k.lastGoal = T.landing;
      k.v = k.goalV = 0;
    }
  };
  /** Where someone is in a jump. Off the corner with a little lift, then gravity has them. */
  const arc = (u: number, from: { x: number; y: number }, to: { x: number; y: number }) => ({
    x: from.x + (to.x - from.x) * (1 - Math.pow(1 - u, 1.7)),
    y: from.y + (to.y - from.y) * (1.7 * u * u - 0.7 * u),
  });

  const move = (k: Skier, dt: number, now: number, x0: number, seat: number) => {
    const T = trail!;
    const me = k === you;
    if (me && !ride) {
      const on = k.ground === 'slope' || k.air?.down;
      const off = cam > (on ? BACK_AT : OFF_AT);
      // The jump lands you well ahead of the page; the lead is given back over the next screen.
      const lead = (T.landing - OFF_AT) * (1 - smooth(OFF_AT, OFF_AT + vh * 0.85, cam));
      k.want = off ? clamp(cam + lead, T.landing, T.end) : 0;
      k.goal = k.want;
    } else k.goal += (k.want - k.goal) * (1 - Math.exp(-dt * 12));

    if (k.warp && k.alpha < 0.03) {
      k.warp = false;
      place(k, k.want);
      if (k.want <= 0) k.oy = -150;
    }
    if (!k.air && k.oy === 0 && !k.warp && !isDown(k, now)) {
      if (k.ground === 'top' && k.want > 0) take(k, now, true, k.x || x0, T);
      else if (k.ground === 'slope' && k.want <= 0 && k.s < T.landing + 14) take(k, now, false, x0, T);
    }

    let x: number;
    let y: number;
    let flip = 0;
    let running = 0; // along the frame, px per second
    const a = k.air;
    if (k.ground === 'slope' || (a?.down && now - a.t0 > a.run)) {
      k.goal = Math.max(k.goal, T.landing);
      follow(k, dt, me ? 12 : 9, vh * 5);
      if (me) {
        const lo = k.goal - vh * 0.2;
        const hi = k.goal + vh * 0.2;
        if (k.s < lo || k.s > hi) k.s = clamp(k.s, lo, hi);
      }
      k.s = clamp(k.s, T.landing, T.end);
    }
    const atCabin = k.ground === 'slope' && !a && k.s > T.end - vh * 0.04;
    if (a) {
      // scrolled away faster than they can fall: hurry, so you never lose sight of yourself
      if (me && a.down) a.t0 -= dt * 1000 * clamp((cam + vh * 0.16 - k.y) / (vh * 0.16), 0, 3);
      const t = now - a.t0;
      if (a.down && t < a.run) {
        const u = t / a.run;
        x = a.x0 + (T.edge.x - a.x0) * u * u;
        y = T.edge.y;
        running = ((T.edge.x - a.x0) * 2 * u * 1000) / a.run;
      } else {
        const u = Math.min(1, (t - (a.down ? a.run : 0)) / a.ms);
        const p = arc(a.down ? u : 1 - u, T.edge, T.at(a.down ? k.s : T.landing));
        x = p.x;
        y = p.y;
        if (a.down) flip = smooth(0.06, 0.86, u);
        if (u === 1 && a.down) {
          k.air = null;
          k.ground = 'slope';
          k.landAt = now;
          burst(x, y, 18, 105);
        } else if (u === 1) {
          const w = Math.min(1, (t - a.ms) / a.run);
          x = T.edge.x + (a.x0 - T.edge.x) * (1 - (1 - w) * (1 - w));
          y = T.edge.y;
          running = -200 * (1 - w);
          if (k.ground !== 'top') {
            k.ground = 'top';
            k.landAt = now;
            burst(x, y, 7, 50);
          }
          if (w === 1) {
            k.air = null;
            k.dir = 1;
          }
        }
      }
      k.ox = 0;
    } else if (k.ground === 'top') {
      // k.ox: how far they still are from their place in the queue
      if (k.x && k.rest > 0 && Math.abs(k.x - x0) < 600) k.ox = k.x - x0;
      k.ox *= Math.exp(-dt * 5);
      if (Math.abs(k.ox) < 0.3) k.ox = 0;
      x = x0 + k.ox;
      y = T.edge.y;
    } else {
      const spread = smooth(T.landing, T.landing + vh * 0.3, k.s) * (1 - smooth(T.end - vh * 0.5, T.end - vh * 0.1, k.s));
      const p = T.at(k.s + k.lane * spread);
      const want = atCabin && seat >= 0 ? T.cabin.x + seatAt(seat).dx * cabinScale() - p.x : 0;
      k.ox += (want - k.ox) * (1 - Math.exp(-dt * 4.5));
      x = p.x + k.ox;
      y = p.y;
    }
    const seated = atCabin && seat >= 0 && Math.abs(T.cabin.x + seatAt(seat).dx * cabinScale() - x) < 3 && Math.abs(k.v) < 24;

    if (k.oy < 0) {
      // arriving from above: dropped in, lands with a puff
      k.oy = Math.min(0, k.oy + dt * (160 + (150 + k.oy) * 5));
      if (k.oy === 0) {
        burst(x, y, 9, 46);
        k.landAt = now;
      }
    }
    k.x = x;
    k.y = y + k.oy;
    if (k.ground === 'slope' && !a && k.s > deepest && me) deepest = k.s;

    const speed = a ? running : k.ground === 'slope' ? k.v : 0;
    const going = Math.abs(speed) > 24;
    const course = k.ground === 'slope' && !a ? T.angle(k.s) : 0;
    k.rest = Math.abs(speed) > 10 || k.oy < 0 || a ? 0 : k.rest + dt;
    if (seated) k.dir = seatAt(seat).dir;
    else if (k.ground === 'slope' && !a) {
      const right = Math.cos(course) * Math.sign(k.v);
      if (going && Math.abs(right) > 0.06) k.dir = right > 0 ? 1 : -1;
      else if (k.rest > 0.6 && !atCabin) k.dir = -1; // standing beside the work, they turn to look at it
    }
    k.face += (k.dir - k.face) * (1 - Math.exp(-dt * 13));
    if (Math.abs(k.dir - k.face) < 0.02) k.face = k.dir;
    const steep = a ? (a.down && now - a.t0 < a.run ? 0.05 : 0.3) : going && k.ground === 'slope' ? clamp(Math.atan2(Math.abs(Math.sin(course)), Math.abs(Math.cos(course))), 0.12, 0.92) : 0.04;
    k.tilt += (steep - k.tilt) * (1 - Math.exp(-dt * 9));
    const show = k.leaving || k.warp ? 0 : k.kind === 'earlier' ? 0.34 : 1;
    k.alpha += (show - k.alpha) * (1 - Math.exp(-dt * (show ? 5 : 6)));

    // Powder: off the outside of a turn, more the harder it's carved.
    if (k.v > 220 && k.ground === 'slope' && !a && k.y > cam - 40 && k.y < cam + vh + 40 && puffs.length < 220) {
      const b = T.bend(k.s);
      const hard = Math.min(1, Math.abs(b) * 160);
      if (Math.random() < dt * Math.min(80, k.v * (0.012 + 0.04 * hard))) {
        const out = -Math.sign(b) || 1;
        const nx = -Math.sin(course) * out;
        const ny = Math.cos(course) * out;
        const push = 24 + Math.random() * 70 * (0.4 + hard);
        puffs.push({ x: k.x + nx * 3, y: k.y - 1, vx: nx * push - Math.cos(course) * 20, vy: ny * push * 0.5 - 22 - Math.random() * 40, r: 0.7 + Math.random() * 1.4, age: 0, life: 0.3 + Math.random() * 0.4 });
      }
    }
    return { atCabin, seated, flip, speed, flying: !!a && (a.down ? now - a.t0 > a.run : now - a.t0 < a.ms) };
  };

  let raf = 0;
  let last = performance.now();
  let drawnAt = 0;
  let measuredAt = -1e9;
  let busy = true;
  let publishedAt = 0;
  let boxes: Box[] = []; // what moves even when everyone is standing still

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    // Full speed while anything moves; about 20 frames a second when everyone is just standing around.
    const calm = !busy && !redraw && !stale && scrollY === lastY && !ride;
    if (calm && now - drawnAt < 48) return;
    drawnAt = now;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (stale && now - measuredAt > (trail ? 300 : 60)) {
      measuredAt = now;
      stale = false;
      const next = measureTrail(trail) ?? trail;
      if (next && next !== trail) {
        const old = trail;
        trail = next;
        tracks = new Tracks(next);
        redraw = true;
        if (old) {
          // the page changed shape: everyone keeps their place on it
          for (const k of [you, ...others.values()]) if (k.ground === 'slope') {
            const s = Math.max(next.landing, next.fromShared(old.toShared(k.s)));
            const want = k.want > 0 ? Math.max(next.landing, next.fromShared(old.toShared(k.want))) : 0;
            place(k, s);
            k.want = want;
          }
          deepest = next.fromShared(old.toShared(deepest));
        }
        early.splice(0).forEach(onMessage);
      }
    }
    if (!trail || !tracks) return;
    const T = trail;

    // Camera: follows the page exactly, except across big jumps, which it glides over.
    const moved = scrollY !== lastY;
    if (moved) {
      const by = scrollY - lastY;
      if (Math.abs(by) > vh * 0.5) offset = clamp(offset - by, -vh * 2.5, vh * 2.5);
      if (scrollY > 30) scrolled = true;
      lastY = scrollY;
    }
    if (offset !== 0) {
      const w = 7.6;
      offsetV += (-w * w * offset - 2 * w * offsetV) * dt;
      offset += offsetV * dt;
      if (Math.abs(offset) < 0.4 && Math.abs(offsetV) < 8) offset = offsetV = 0;
    }
    cam = scrollY + offset;

    // The lift: up from the cabin into the mist, and out of it below the summit.
    let mist = 0;
    let seatOnLift: { x: number; y: number } | null = null;
    let cable: [number, number, number, number] | null = null;
    let cableAlpha = 1;
    let woods = 0; // pines and snowfall around the lift, while the page is out of the way
    let reach: [number, number] = [0, 0];
    let foot = 0;
    if (ride) {
      const t = now - ride.t0;
      if (t < RIDE_A) {
        const u = t / RIDE_A;
        const w = Math.pow(u, 1.8);
        cam = T.end - vh * 0.95 * w;
        const y0 = T.cabin.y - 52;
        cable = [T.cabin.x + 118, y0 + 30, vw * 0.66, y0 - vh * 1.7];
        const ly = y0 - vh * 0.98 * w;
        seatOnLift = { x: cable[0] + ((cable[2] - cable[0]) * (cable[1] - ly)) / (cable[1] - cable[3]), y: ly };
        mist = smooth(0.66, 1, u);
        cableAlpha = smooth(0, 0.16, u);
        woods = smooth(0.1, 0.34, u);
        reach = [T.cabin.y - vh * 1.75, T.cabin.y - 60];
        foot = T.cabin.y;
        if (t > 320 && !ride.jumped) {
          ride.jumped = true;
          jumpToTop();
        }
      } else if (t < RIDE_A + RIDE_B) {
        if (!ride.jumped) {
          ride.jumped = true;
          jumpToTop();
        }
        const u = (t - RIDE_A) / RIDE_B;
        you.want = 0;
        cam = vh * 2.1 * Math.pow(1 - u, 2.1);
        cable = [vw * 0.4, T.summit.y + vh * 2.5, T.summit.x + 8, T.summit.y - 62];
        const ly = cable[3] + 12 + cam * 1.06;
        seatOnLift = { x: cable[0] + ((cable[2] - cable[0]) * (cable[1] - ly)) / (cable[1] - cable[3]), y: ly };
        mist = 1 - smooth(0, 0.3, u);
        cableAlpha = 1 - smooth(0.7, 0.96, u);
        woods = 1 - smooth(0.46, 0.68, u);
        reach = [T.summit.y + vh * 0.55, T.summit.y + vh * 2.9];
        foot = T.summit.y;
        if (u > 0.68 && !ride.shown) {
          ride.shown = true;
          showPage(800);
        }
      } else {
        endRide();
        cam = scrollY;
        you.oy = -20;
      }
    }

    // People who left, and, when nobody's about, someone from earlier today skiing past now and then.
    let live = 0;
    for (const [id, k] of others) {
      if (k.leaving && k.alpha < 0.02) others.delete(id);
      else if (k.kind === 'here' && !k.leaving) live++;
    }
    if (live === 0 && earlier.length && now > ghostAt && !ride && cam > OFF_AT && cam < T.end - vh) {
      const who = earlier[Math.floor(Math.random() * earlier.length)].who;
      const g = makeSkier(--ghosts, who, 'earlier', Math.max(T.landing, cam - vh * 0.7));
      others.set(g.id, g);
      ghostAt = now + 11000 + Math.random() * 7000;
    }
    for (const k of others.values()) {
      if (k.kind !== 'earlier') continue;
      k.want += dt * vh * 0.62;
      if (k.s > T.end - vh * 0.1 || k.y > cam + vh * 1.2) k.leaving = true;
    }
    /* ---- everyone moves ---- */
    let slot = 1;
    let seat = 1; // the first seat by the fire is kept for you
    let moving = false;
    let queue = 0;
    for (const k of others.values()) if (k.want <= 0) queue++;
    const introduced = now - born > 1100;
    const crowd = [...others.values()]; // in the order they came, so nobody jumps the queue
    if (introduced) crowd.push(you);
    const places = crowd.map((k) => {
      const mine = k === you;
      const place = mine ? 0 : k.want <= 0 ? slot++ : 1;
      const chair = mine ? (ride ? -1 : 0) : k.kind === 'here' && k.s > T.end - vh * 0.04 ? seat++ : -1;
      const st = move(k, dt, now, slotX(T, place, queue), chair);
      if (mine && seatOnLift) {
        k.x = seatOnLift.x;
        k.y = seatOnLift.y + 32 * size();
        k.dir = k.face = 1;
      }
      return { k, st, chair };
    });
    places.sort((a, b) => (a.k === you ? 1 : b.k === you ? -1 : a.k.y - b.k.y)); // nobody stands in front of you
    takeAim();

    /* ---- drawing ---- */
    const ink = inkFor(dark);
    const t = now / 1000;
    const scale = size();
    const full = !calm || redraw || boxes.length === 0;
    redraw = false;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.save();
    if (full) ctx.clearRect(0, 0, vw, vh);
    else {
      // nothing but a little breathing: touch only those few pixels
      ctx.beginPath();
      for (const [x, y, w, h] of boxes) {
        ctx.clearRect(x, y, w, h);
        ctx.rect(x, y, w, h);
      }
      ctx.clip();
    }
    boxes = [];
    ctx.translate(0, -cam); // from here on, document coordinates
    const seen = (y: number, up: number, down: number) => y + down > cam && y - up < cam + vh;

    tracks.draw(ctx, ink, cam, cam + vh, today ?? 0, deepest > T.landing ? T.at(deepest).y : 0, dpr);
    for (const p of T.pines) if (seen(p.y, 60, 0)) drawPine(ctx, ink, p.x, p.y, p.h * (T.narrow ? 1 : 1.35), 0.75);

    if (woods > 0 && cable) {
      const [x0, y0, x1, y1] = cable;
      const many = T.narrow ? 12 : 26;
      for (let i = 0; i < many; i++) {
        const r = hash(`w${i}`);
        const ty = reach[0] + ((i + r) / many) * (reach[1] - reach[0]);
        const tx = vw * (0.04 + 0.92 * hash(`x${i}`));
        if (!seen(ty, 70, 0)) continue;
        const onCable = x0 + ((x1 - x0) * (y0 - ty)) / (y0 - y1) - 17;
        if (Math.abs(tx - onCable) < 70 || Math.abs(tx - T.xAt(ty - 14)) < 46) continue;
        drawPine(ctx, ink, tx, ty, (26 + r * 30) * (T.narrow ? 0.8 : 1), woods * (0.45 + 0.4 * r));
      }
      for (let i = 0; i < 46; i++) {
        const r = hash(`f${i}`);
        const fy = (((r * 1.7 * vh + t * (26 + r * 34) - cam * (0.35 + r * 0.4)) % vh) + vh) % vh;
        const fx = (hash(`g${i}`) * vw + Math.sin(t * 0.7 + i) * 16 + vw) % vw;
        drawSnowball(ctx, ink, fx, fy + cam, 0.9 + r * 1.3, woods * (0.35 + r * 0.5));
      }
    }

    if (seen(T.cabin.y, 110, 30)) {
      const cs = cabinScale();
      drawCabin(ctx, ink, T.cabin.x, T.cabin.y, t, cs);
      boxes.push([T.cabin.x - 30 * cs, T.cabin.y - cam - 70 * cs, 104 * cs, 96 * cs]);
    }

    splats = splats.filter((s) => now - s.at < 5000);
    for (const s of splats) {
      const a = 1 - (now - s.at) / 5000;
      drawSnowball(ctx, ink, s.x, s.y, 2.6, a);
      drawSnowball(ctx, ink, s.x + 3.4, s.y + 1.4, 1.5, a);
      drawSnowball(ctx, ink, s.x - 3, s.y + 1.8, 1.3, a);
    }

    if (cable) {
      const [x0, y0, x1, y1] = cable;
      ctx.globalAlpha = cableAlpha;
      ctx.strokeStyle = `rgba(${ink.track}, 0.75)`;
      ctx.lineWidth = 0.9;
      const wide = 34;
      ctx.beginPath();
      for (const d of [0, -wide]) {
        ctx.moveTo(x0 + d, y0);
        ctx.lineTo(x1 + d, y1);
      }
      ctx.stroke();
      const len = y0 - y1;
      const across = (y: number) => x0 + ((x1 - x0) * (y0 - y)) / len;
      for (let py = y1 + vh * 0.24; py < y0 + 10; py += vh * 0.52) if (seen(py, 80, 80)) drawMast(ctx, ink, across(py) - wide / 2, py, py + 54, wide / 2, false);
      // the wheels at either end, where the cable turns round
      const low = foot > y1 + vh ? y0 : y1;
      if (seen(low, 80, 80)) drawMast(ctx, ink, (low === y0 ? x0 : x1) - wide / 2, low, foot, wide / 2, true);
      const gap = vh * 0.3;
      const roll = (now * 0.09) % gap;
      for (let py = y1 + 30 + roll; py < y0; py += gap) if (seen(py, 10, 60)) drawChair(ctx, ink, across(py) - wide, py, Math.sin(t * 1.6 + py * 0.01) * 0.05, scale);
      if (seatOnLift) {
        for (const off of [-gap, gap]) {
          const cy = seatOnLift.y + off;
          if (cy > y1 + 20 && cy < y0) drawChair(ctx, ink, across(cy), cy, Math.sin(t * 1.7 + off) * 0.05, scale);
        }
        drawChair(ctx, ink, seatOnLift.x, seatOnLift.y, Math.sin(t * 1.8) * 0.06, scale);
      }
      ctx.globalAlpha = 1;
    }

    // People, furthest up the page first.
    for (const { k, st, chair } of places) {
      const mine = k === you;
      const riding = mine && !!seatOnLift;
      const down = isDown(k, now) && !riding;
      if (Math.abs(st.speed) > 6 || k.air || k.oy < 0 || down || k.face !== k.dir || Math.abs(k.goal - k.s) > 1.5 * (k.ground === 'slope' ? 1 : 1e9) || now - k.landAt < 500 || now - k.tossAt < TOSS_MS || k.waveUntil > now || k.warp || k.leaving || Math.abs(k.alpha - (k.kind === 'earlier' ? 0.34 : 1)) > 0.02 || (st.atCabin && !st.seated) || (k.ground === 'top' && k.ox !== 0)) moving = true;
      if (!seen(k.y, 60, 60)) continue;

      if (k.kind === 'here' && k.ground === 'slope' && !k.air) tracks.wake(ctx, ink, k.s + (st.atCabin ? 0 : k.lane), k.alpha);
      const speed = clamp(Math.abs(st.speed) / 1700, 0, 1);
      const mode: Mode = riding ? 'ride' : st.seated ? 'sit' : st.flying ? 'air' : st.speed < -60 && k.goal < k.s - 12 ? 'climb' : Math.abs(st.speed) > 24 || k.air ? 'ski' : 'stand';
      const landed = (now - k.landAt) / 460;
      drawSkier(ctx, ink, {
        x: k.x, y: k.y, scale, face: k.face, tilt: k.tilt, mode, t: t + hash(k.name) * 9, alpha: k.alpha, color: k.color, flip: st.flip,
        speed: riding ? 0.25 : k.air ? Math.max(0.3, speed) : speed,
        crouch: landed < 1 ? Math.sin(Math.PI * Math.pow(landed, 0.55)) * 0.9 : 0,
        fall: down ? (now - k.fallAt) / FALL_MS : -1,
        toss: now - k.tossAt < TOSS_MS ? (now - k.tossAt) / TOSS_MS : -1,
        wave: k.waveUntil > now && !k.air ? 1 : 0,
      });
      let half = 26;

      const top = k.ground === 'top' && !k.air;
      const quiet = (T.narrow && !top && !st.atCabin && !riding) || st.flying; // no names over the text on phones
      if (!quiet && !down) {
        const high = top || st.atCabin || riding;
        const ly = riding ? k.y - 18 * scale : high ? k.y - 27 * scale - (st.atCabin && chair > 0 ? chair * 11 : 0) : k.y + 12 + Math.sin(k.tilt) * 9 * scale;
        let name = mine ? 'YOU' : k.kind === 'earlier' ? 'EARLIER TODAY' : k.name.toUpperCase();
        // in a tight margin, just the animal, so names never run into the work
        if (!high && k.kind === 'here' && name.length * 5.7 > T.margin - 14) name = name.split(' ').pop()!;
        const packed = !mine && k !== target && ((top && queue > 5) || (st.atCabin && chair > 4)); // a crowd: names on pointing
        if (!packed) half = Math.max(half, label(ctx, name, riding ? k.x + 17 * scale : k.x, ly, mine || k === target ? ink.body : ink.soft, ink.paper, k.alpha * 0.95, vw) + 8);
        if (mine && top && !scrolled && now - born > 3400) {
          label(ctx, 'SCROLL TO SKI \u2193', k.x, ly - 12, ink.soft, ink.paper, 0.6 + 0.35 * Math.sin(t * 2.4), vw);
          half = 48;
        }
      }
      boxes.push([k.x - half, k.y - cam - 64 - (st.atCabin ? 50 : 0), half * 2, 100 + (st.atCabin ? 50 : 0)]);
    }

    // Snowballs in the air.
    balls = balls.filter((b) => {
      const u = (now - b.t0) / b.ms;
      if (u < 0) return true;
      const tx = b.to ? b.to.x : b.x1;
      const ty = b.to ? b.to.y - 11 * scale : b.y1;
      if (u >= 1) {
        burst(tx, ty, b.to ? 16 : 9, b.to ? 95 : 60);
        if (b.to) {
          if (!b.to.air) b.to.fallAt = now;
        } else splats.push({ x: tx, y: ty, at: now });
        return false;
      }
      for (const [back, r, a] of [[0.12, 1.4, 0.35], [0.06, 2.1, 0.6], [0, 3.2, 1]]) {
        const w = Math.max(0, u - back);
        drawSnowball(ctx, ink, b.x0 + (tx - b.x0) * w, b.y0 + (ty - b.y0) * w - Math.sin(w * Math.PI) * b.rise, r, a);
      }
      return true;
    });

    if (puffs.length) {
      ctx.fillStyle = dark ? ink.snow : 'rgb(168, 163, 157)';
      const drag = Math.exp(-dt * 1.8);
      puffs = puffs.filter((p) => {
        p.age += dt;
        if (p.age > p.life) return false;
        p.vy += 150 * dt;
        p.vx *= drag;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.globalAlpha = (1 - p.age / p.life) * 0.9;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        return true;
      });
      ctx.globalAlpha = 1;
    }

    ctx.translate(0, cam); // back to the screen
    if (mist > 0) {
      ctx.fillStyle = `rgba(${ink.paper}, ${mist})`;
      ctx.fillRect(0, 0, vw, vh);
    }
    // Slip away under the navigation, so it stays readable and its blur has nothing to redo.
    ctx.globalCompositeOperation = 'destination-out';
    const g = ctx.createLinearGradient(0, NAV * 0.66, 0, NAV);
    g.addColorStop(0, 'rgba(0, 0, 0, 1)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, vw, NAV);
    ctx.restore();

    busy = moving || moved || !!ride || offset !== 0 || balls.length > 0 || puffs.length > 0 || splats.length > 0 || now - born < 3500;
    if (introduced) say(now);

    if (now - publishedAt > 250) {
      publishedAt = now;
      const where = (k: Skier) => (k === you && ride ? 'on the lift' : k.air?.down ? 'in mid-air' : T.placeAt(k.want <= 0 ? 0 : T.toShared(Math.max(k.want, T.landing))));
      const row = (k: Skier): Row => ({ id: `${k.kind}${k.id}`, name: k.name, color: k.color, place: where(k), kind: k.kind });
      const here = [...others.values()].filter((k) => k.kind === 'here' && !k.leaving).sort((a, b) => a.id - b.id);
      const rows = [{ ...row(you), id: 'me' }, ...here.slice(0, 3).map(row)];
      const since = (e: (typeof earlier)[number]) => {
        const m = Math.floor(e.ago + (now - e.heard) / 60000);
        return m < 1 ? 'just now' : m < 60 ? `${m}m ago` : `${Math.floor(m / 60)}h ago`;
      };
      const before = earlier.filter((e) => nameOf(e.who) !== you.name && !here.some((k) => k.name === nameOf(e.who)));
      if (here.length < 3) rows.push(...before.slice(0, 3 - here.length).map((e, i): Row => ({ id: `e${i}${e.who.join()}`, name: nameOf(e.who), color: colorOf(e.who), place: `reached the cabin, ${since(e)}`, kind: 'earlier' })));
      publish({ rows, more: Math.max(0, here.length - 3), today });
    }
  };

  const onVisible = () => {
    cancelAnimationFrame(raf);
    if (document.hidden) return;
    last = performance.now();
    redraw = true;
    raf = requestAnimationFrame(frame);
  };
  document.addEventListener('visibilitychange', onVisible);
  onVisible();

  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    if (ride) endRide();
    line.close();
    shape.disconnect();
    theme.disconnect();
    window.removeEventListener('resize', resize);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('slope-lift', onLift);
    window.removeEventListener('wheel', onImpatient);
    window.removeEventListener('touchmove', onImpatient);
    window.removeEventListener('keydown', onImpatient);
    window.removeEventListener('click', onClick);
    window.removeEventListener('pointermove', onPoint);
    document.documentElement.style.cursor = '';
    document.removeEventListener('visibilitychange', onVisible);
  };
};
