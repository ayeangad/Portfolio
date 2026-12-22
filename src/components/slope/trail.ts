/*
 * The route down the page. It starts on top of the landscape's frame, jumps off its corner into the
 * right margin, swings out into the empty spaces, keeps to the margin beside the work, and crosses
 * to the cabin on the line above the email. Everything is measured from the page, in document px.
 *
 * `s` is a scroll position: where the page is when a skier stands at that point. So your skier is
 * always on your screen, and everyone else is on it whenever they're reading what you're reading.
 * Between the frame (s = 0) and `landing` there is only air.
 */
import { PROJECTS } from '../projects/workData';
import { CABIN_AT } from './protocol';
import { clamp, hash, smooth } from './skier';

const STEP = 8;

export interface Trail {
  end: number; // the last s: the bottom of the page
  vh: number;
  vw: number;
  narrow: boolean;
  landing: number; // where the jump lands and tracks begin
  edge: { x: number; y: number }; // the frame's corner, where the jump starts
  frameLeft: number;
  cabin: { x: number; y: number };
  summit: { x: number; y: number };
  margin: number; // clear space right of the page's content
  pines: { x: number; y: number; h: number }[]; // in the empty stretches, beside the route
  key: string;
  at: (s: number) => { x: number; y: number };
  angle: (s: number) => number; // direction of travel, radians: 0 right, PI/2 straight down
  bend: (s: number) => number; // how tightly the route turns: radians per px, signed
  xAt: (y: number) => number; // where the route is at a height on the page
  /** Between this page's scroll positions and the shared 0 to 1 that works on any screen. */
  toShared: (s: number) => number;
  fromShared: (at: number) => number;
  /** What the board calls a place. From the shared number, so every screen says the same. */
  placeAt: (at: number) => string;
}

const docRect = (sel: string) => {
  const el = document.querySelector(sel);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const y = window.scrollY;
  return { left: r.left, right: r.right, top: r.top + y, bottom: r.bottom + y, width: r.width, height: r.height };
};

export const measureTrail = (previous: Trail | null): Trail | null => {
  const frame = docRect('[data-slope="summit"]');
  const line = docRect('[data-slope="cabin"]');
  if (!frame || !line) return null;
  const vh = window.innerHeight;
  const vw = document.documentElement.clientWidth;
  const end = document.documentElement.scrollHeight - vh;
  if (end < vh) return null;

  const thesis = docRect('.thesis');
  const pinned = docRect('.pw');
  const phone = docRect('.ph');
  const key = [vw, vh, end, frame.left, frame.right, frame.top, line.left, line.top, line.width, thesis?.top, pinned?.top, phone?.top].map((n) => Math.round(n ?? 0)).join();
  if (previous?.key === key) return previous;

  const narrow = vw <= 768;
  const margin = narrow ? 26 : Math.max(0, (vw - 1400) / 2) + vw * 0.05;
  const lane = Math.min(margin, 170);
  const gx = vw - lane / 2;
  const swing = narrow ? 3 : Math.max(3, lane / 2 - 22);
  const wide = vw * (narrow ? 0.42 : 0.3);

  const cabin = { x: line.left + line.width * (narrow ? 0.13 : 0.15), y: line.top };
  const summit = { x: frame.right - (narrow ? 30 : 46), y: frame.top };
  const edge = { x: frame.right + 3, y: frame.top };
  const landing = vh * 0.36;
  // land clear of the board, which sits right under the route on phones
  const landY = Math.max(frame.top + vh * 0.46, narrow ? frame.bottom + 196 : 0);

  // Empty stretches where the route swings out into the page.
  const gaps = [...document.querySelectorAll('.spacer-giant')].map((el) => {
    const r = el.getBoundingClientRect();
    return { c: r.top + window.scrollY + r.height / 2, h: r.height };
  });

  const n = Math.ceil(end / STEP) + 2;
  const first = Math.ceil(landing / STEP);
  const X = new Float32Array(n);
  const Y = new Float32Array(n);
  const landF = (landY - landing) / vh;
  const endF = (line.top - end) / vh;
  const finish = end - vh * 0.95;
  for (let i = 0; i < n; i++) {
    const s = clamp(i * STEP, landing, end);
    const y = s + vh * (landF + (0.5 - landF) * smooth(landing, landing + vh, s) + (endF - 0.5) * smooth(finish, end, s));
    let x = gx + swing * Math.sin(((y - landY) / vh) * Math.PI * 2 * 1.25);
    for (const g of gaps) x -= wide * Math.exp(-Math.pow((y - g.c) / (g.h * 0.5), 2));
    const home = smooth(finish + vh * 0.12, end, s);
    X[i] = x * (1 - home) + (cabin.x + 58) * home;
    Y[i] = y;
  }

  const at = (s: number) => {
    const k = clamp(s, landing, end) / STEP;
    const i = Math.min(n - 2, Math.floor(k));
    const f = k - i;
    return { x: X[i] + (X[i + 1] - X[i]) * f, y: Y[i] + (Y[i + 1] - Y[i]) * f };
  };
  const angle = (s: number) => {
    const c = clamp(s, landing + 10, end - 10);
    const a = at(c - 10);
    const b = at(c + 10);
    return Math.atan2(b.y - a.y, b.x - a.x);
  };
  const bend = (s: number) => {
    const c = clamp(s, landing + 40, end - 40);
    return (angle(c + 26) - angle(c - 26)) / 52;
  };
  const xAt = (y: number) => {
    let a = first;
    let b = n - 1;
    while (a < b) {
      const m = (a + b) >> 1;
      if (Y[m] < y) a = m + 1;
      else b = m;
    }
    return X[a];
  };

  // A few pines either side of the route, only where the page itself is empty.
  const pines = gaps.flatMap((g, i) =>
    [-0.36, -0.08, 0.2, 0.4].map((f, j) => {
      const y = g.c + g.h * f;
      const r = hash(`pine-${i}-${j}`);
      const side = j % 2 ? 1 : -1;
      // clear of the route over the tree's whole height, not just at its foot
      const near = [-70, -45, -20, 0, 20].map((dy) => xAt(y + dy));
      const x = (side > 0 ? Math.max(...near) : Math.min(...near)) + side * (narrow ? 26 + r * 26 : 50 + r * 80);
      return { x, y, h: (narrow ? 17 : 22) + ((r * 31) % 1) * 12 };
    }),
  ).filter((t) => t.x > vw * (narrow ? 0.08 : 0.45) && t.x < vw - 16);

  /*
   * Landmarks: the same list on every screen, so "a third of the way through Tacit Routes" means the
   * same thing to a phone and a laptop. Top, thesis, work, each project, the end of the work, cabin.
   */
  const marks: { s: number; place: string }[] = [{ s: 0, place: 'at the top' }];
  marks.push({ s: thesis ? thesis.top + thesis.height / 2 - vh / 2 : landing + 1, place: 'at the thesis' });
  const projects = PROJECTS.filter((p) => !p.intro);
  if (pinned) {
    let beat = 0;
    marks.push({ s: pinned.top, place: 'looking over the work' });
    for (const p of PROJECTS) {
      if (!p.intro) marks.push({ s: pinned.top + vh * beat, place: `reading ${p.title}` });
      beat += p.beats.length;
    }
    marks.push({ s: pinned.top + vh * (beat - 0.4), place: 'nearly at the cabin' });
  } else {
    const list = projects.map((p) => ({ r: docRect(`#work-${p.index}`), title: p.title }));
    marks.push({ s: (phone?.top ?? end * 0.3) - vh * 0.1, place: 'looking over the work' });
    list.forEach(({ r, title }, i) => marks.push({ s: r ? r.top - vh * 0.2 : end * (0.35 + i * 0.09), place: `reading ${title}` }));
    marks.push({ s: (list.at(-1)?.r?.bottom ?? end * 0.92) - vh * 0.5, place: 'nearly at the cabin' });
  }
  marks.push({ s: end, place: 'at the cabin' });
  for (let i = 1; i < marks.length; i++) marks[i].s = Math.max(marks[i].s, marks[i - 1].s + 1);
  marks[marks.length - 1].s = Math.max(end, marks[marks.length - 2].s + 1);
  const spans = marks.length - 1;

  const toShared = (s: number) => {
    let i = 0;
    while (i < spans - 1 && marks[i + 1].s <= s) i++;
    return clamp((i + (s - marks[i].s) / (marks[i + 1].s - marks[i].s)) / spans, 0, 1);
  };
  const fromShared = (a: number) => {
    const k = clamp(a, 0, 1) * spans;
    const i = Math.min(spans - 1, Math.floor(k));
    return Math.min(end, marks[i].s + (marks[i + 1].s - marks[i].s) * (k - i));
  };
  const placeAt = (a: number) => {
    if (a <= 0.0005) return marks[0].place;
    if (a >= CABIN_AT) return marks[spans].place;
    const i = Math.floor(a * spans + 0.05);
    return i < 1 ? 'on the way down' : marks[Math.min(i, spans - 1)].place;
  };

  return { end, vh, vw, narrow, landing, edge, frameLeft: frame.left, cabin, summit, margin, pines, key, at, angle, bend, xAt, toShared, fromShared, placeAt };
};
