/*
 * Marks in the snow. They only depend on the page's shape, so each band of the page is painted once,
 * just before it's needed, and from then on it's a finished picture: scrolling only moves it.
 */
import type { Ink } from './draw';
import { clamp, hash } from './skier';
import type { Trail } from './trail';

const BAND = 480; // height of one picture, px
const KEEP = 7; // pictures held on to
const GAP = 2.7; // from the middle to each ski

interface Band {
  x: number;
  w: number;
  snow: HTMLCanvasElement; // packed snow and everyone's older tracks
  mine: HTMLCanvasElement; // your own, uncovered as you go
  used: number;
}

export class Tracks {
  private bands = new Map<number, Band>();
  private T: Trail;
  private top: number;
  private bottom: number;
  private look = '';
  private clock = 0;

  constructor(T: Trail) {
    this.T = T;
    this.top = Math.floor(T.at(T.landing).y) - 6;
    this.bottom = T.at(T.end - T.vh * 0.05).y;
  }

  /** The route between two heights on the page, as points a few px apart. */
  private points(y0: number, y1: number) {
    const T = this.T;
    // heights only ever increase with s, so search for the start
    let a = T.landing;
    let b = T.end;
    while (b - a > 2) {
      const m = (a + b) / 2;
      if (T.at(m).y < y0) a = m;
      else b = m;
    }
    const out: { s: number; x: number; y: number; nx: number; ny: number }[] = [];
    for (let s = a; s <= T.end - T.vh * 0.05; s += 5) {
      const p = T.at(s);
      const g = T.angle(s);
      out.push({ s, x: p.x, y: p.y, nx: -Math.sin(g), ny: Math.cos(g) });
      if (p.y > y1) break;
    }
    return out;
  }

  private paint(i: number, ink: Ink, crowd: number, dpr: number): Band {
    const T = this.T;
    const y0 = this.top + i * BAND;
    const pts = this.points(y0 - 40, y0 + BAND + 40);
    const reach = T.narrow ? 5 : 12;
    const broad = T.narrow ? 8 : 17;
    const xs = pts.map((p) => p.x);
    const x = Math.floor(Math.min(...xs) - broad - 14);
    const w = Math.ceil(Math.max(...xs) + broad + 14) - x;
    const sheet = (): [HTMLCanvasElement, CanvasRenderingContext2D] => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.round(BAND * dpr);
      const c = canvas.getContext('2d', { willReadFrequently: true })!; // drawn by the processor: finer edges than the graphics chip's
      c.scale(dpr, dpr);
      c.translate(-x, -y0);
      return [canvas, c];
    };
    // The snow takes the marks gradually where skiers land.
    const fade = (c: CanvasRenderingContext2D, rgb: string, alpha: number) => {
      if (i > 0) return `rgba(${rgb}, ${alpha})`;
      const g = c.createLinearGradient(0, this.top + 2, 0, this.top + 96);
      g.addColorStop(0, `rgba(${rgb}, 0)`);
      g.addColorStop(1, `rgba(${rgb}, ${alpha})`);
      return g;
    };
    /** A ribbon following the route: `mid` px off its middle, `half` px either side of that. */
    const ribbon = (path: Path2D, mid: (s: number) => number, half: (s: number) => number) => {
      const back: [number, number][] = [];
      pts.forEach((p, k) => {
        const m = mid(p.s);
        const h = half(p.s);
        if (k === 0) path.moveTo(p.x + p.nx * (m - h), p.y + p.ny * (m - h));
        else path.lineTo(p.x + p.nx * (m - h), p.y + p.ny * (m - h));
        back.push([p.x + p.nx * (m + h), p.y + p.ny * (m + h)]);
      });
      for (let k = back.length - 1; k >= 0; k--) path.lineTo(back[k][0], back[k][1]);
      path.closePath();
    };

    const [snow, a] = sheet();
    a.fillStyle = fade(a, ink.piste, ink.pisteAlpha);
    for (const k of [1, 0.84, 0.68, 0.5]) {
      const p = new Path2D();
      ribbon(p, () => 0, (s) => broad * k * clamp((s - T.landing + 24) / 150, 0.2, 1));
      a.fill(p);
    }
    for (let j = 0; j < crowd; j++) {
      const r = hash(`track-${j}`);
      const mid = (s: number) => (((j + r) / crowd) * 2 - 1) * reach * 0.8 + Math.sin(s / (110 + r * 150) + r * 40) * reach * 0.6;
      const p = new Path2D();
      for (const side of [-1, 1]) ribbon(p, (s) => mid(s) + side * GAP * 0.85, () => 0.42);
      a.fillStyle = fade(a, ink.track, (ink.dark ? 0.2 : 0.2) * (1 - j / (crowd + 2)));
      a.fill(p);
    }

    const [mine, b] = sheet();
    const grooves = new Path2D();
    for (const side of [-1, 1])
      ribbon(grooves, () => side * GAP, (s) => {
        const turn = T.bend(s) * 130;
        // the outside ski does the work in a turn
        return 0.48 + Math.min(0.95, Math.abs(turn)) * (Math.sign(turn) === -side ? 0.85 : 0.3);
      });
    // a lit edge beside each groove makes it sit in the snow
    b.translate(0.8, 0.9);
    b.fillStyle = fade(b, ink.lip, ink.lipAlpha);
    b.fill(grooves);
    b.translate(-0.8, -0.9);
    b.fillStyle = fade(b, ink.track, ink.dark ? 0.62 : 0.6);
    b.fill(grooves);
    return { x, w, snow, mine, used: 0 };
  }

  /** In document coordinates. `today`: how many came down; `mine`: how far down you've been, px. */
  draw(c: CanvasRenderingContext2D, ink: Ink, top: number, bottom: number, today: number, mine: number, dpr: number) {
    const crowd = Math.min(this.T.narrow ? 3 : 5, today);
    const look = `${crowd}/${ink.dark}/${dpr}`;
    if (look !== this.look) {
      this.look = look;
      this.bands.clear();
    }
    this.clock++;
    const last = Math.floor((this.bottom - this.top) / BAND);
    const a = Math.max(0, Math.floor((top - this.top) / BAND));
    const b = Math.min(last, Math.floor((bottom - this.top) / BAND));
    let painted = 0;
    const get = (i: number) => {
      let band = this.bands.get(i);
      if (!band) {
        band = this.paint(i, ink, crowd, dpr);
        this.bands.set(i, band);
        painted++;
      }
      band.used = this.clock;
      return band;
    };
    for (let i = a; i <= b; i++) {
      const y = this.top + i * BAND;
      const band = get(i);
      c.drawImage(band.snow, band.x, y, band.w, BAND);
      const h = Math.min(BAND, mine - y);
      if (h > 0.5) c.drawImage(band.mine, 0, 0, band.mine.width, h * dpr, band.x, y, band.w, h);
    }
    // paint one ahead while there's time, so nothing has to be made in a hurry
    if (!painted && b >= a) {
      if (b < last && !this.bands.has(b + 1)) get(b + 1);
      else if (a > 0 && !this.bands.has(a - 1)) get(a - 1);
    }
    if (this.bands.size > KEEP) {
      const oldest = [...this.bands.entries()].sort((p, q) => p[1].used - q[1].used)[0];
      if (oldest[1].used < this.clock - 1) this.bands.delete(oldest[0]);
    }
  }

  /** Someone else's fresh track, fading out behind them. */
  wake(c: CanvasRenderingContext2D, ink: Ink, s: number, alpha: number) {
    const T = this.T;
    const from = Math.max(T.landing, s - 520);
    const to = Math.min(T.end - T.vh * 0.05, s);
    if (to - from < 12) return;
    const g = c.createLinearGradient(0, T.at(from).y, 0, T.at(to).y);
    g.addColorStop(0, `rgba(${ink.track}, 0)`);
    g.addColorStop(1, `rgba(${ink.track}, ${alpha * 0.4})`);
    c.strokeStyle = g;
    c.lineWidth = 1;
    c.beginPath();
    for (const side of [-GAP, GAP]) {
      for (let i = 0, n = Math.ceil((to - from) / 13); i <= n; i++) {
        const u = from + ((to - from) * i) / n;
        const p = T.at(u);
        const a = T.angle(u);
        const x = p.x - Math.sin(a) * side;
        const y = p.y + Math.cos(a) * side;
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
    }
    c.stroke();
  }
}
