import { ANIMALS, MOODS, SCARVES, type Who } from './protocol';

/** A jump between the landscape's frame and the slope below it. It runs on its own clock, not on scroll. */
export interface Flight {
  t0: number;
  run: number; // ms along the frame before take-off (or after landing back on it)
  ms: number; // ms in the air
  down: boolean;
  x0: number; // where on the frame they set off from, or are going back to
}

export interface Skier {
  id: number;
  name: string;
  color: string;
  kind: 'me' | 'here' | 'earlier';
  ground: 'top' | 'slope';
  air: Flight | null;
  want: number; // the latest place we've heard they are, in trail s (0: on the frame)
  goal: number; // that, smoothed
  lastGoal: number;
  goalV: number;
  s: number;
  v: number;
  lane: number; // how far ahead or behind others they stand at the same spot
  x: number; // drawn position, document px
  y: number;
  ox: number; // eased offset: a place on the frame, a seat by the fire
  oy: number; // dropping in from above
  dir: 1 | -1;
  face: number; // dir, eased, so turning round is a turn and not a flip
  tilt: number;
  rest: number; // seconds standing still
  landAt: number;
  fallAt: number;
  tossAt: number;
  waveUntil: number;
  alpha: number;
  leaving: boolean;
  warp: boolean; // too far to ski: fading out here to turn up there
}

/** A steady number from 0 to 1 for a name or id. */
export const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  // stir, or names that differ by one letter come out next to each other
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const smooth = (a: number, b: number, t: number) => {
  const x = clamp((t - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
};

export const nameOf = (who: Who) => `${MOODS[who[0]] ?? MOODS[0]} ${ANIMALS[who[1]] ?? ANIMALS[0]}`;
export const colorOf = (who: Who) => SCARVES[who[2]] ?? SCARVES[0];

export const makeSkier = (id: number, who: Who, kind: Skier['kind'], s: number): Skier => {
  const h = hash(`${id}-${who.join()}`);
  return {
    id, name: nameOf(who), color: colorOf(who), kind,
    ground: s > 0 ? 'slope' : 'top', air: null,
    want: s, goal: s, lastGoal: s, goalV: 0, s, v: 0,
    lane: kind === 'me' ? 0 : (h < 0.5 ? -1 : 1) * (46 + ((h * 97) % 1) * 60),
    x: 0, y: 0, ox: 0, oy: s > 0 ? 0 : -150, dir: 1, face: 1, tilt: 0.06, rest: 0,
    landAt: -1e9, fallAt: -1e9, tossAt: -1e9, waveUntil: 0, alpha: 0, leaving: false, warp: false,
  };
};

/**
 * Move towards the goal like something with weight: speed never jumps, and most of the goal's own
 * speed is carried, so a fast scroll leaves you only a little behind.
 */
export const follow = (k: Skier, dt: number, w: number, top: number) => {
  const gv = clamp((k.goal - k.lastGoal) / Math.max(dt, 0.001), -top, top);
  k.lastGoal = k.goal;
  k.goalV += (gv - k.goalV) * (1 - Math.exp(-dt * 18));
  const n = dt > 0.018 ? 3 : 1;
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    k.v = clamp(k.v + (w * w * (k.goal - k.s) + 2 * w * (k.goalV * 0.6 - k.v)) * h, -top, top);
    k.s += k.v * h;
  }
};
