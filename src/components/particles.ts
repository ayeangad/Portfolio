/*
 * Small drifting particles for the hero landscape and the page-wide petal storm.
 * Positions are stored as fractions of the drawing area so they survive resizes.
 */

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Kind = 'petal' | 'leaf' | 'snow' | 'firefly' | 'pollen';

export interface Particle {
  kind: Kind;
  x: number; // fraction of width
  y: number; // fraction of height
  z: number; // 0 far … 1 near
  size: number;
  rot: number;
  rotSpeed: number;
  flip: number;
  flipSpeed: number;
  sway: number;
  swaySpeed: number;
  fall: number; // fraction of height per second (negative rises)
  vx: number; // impulse from gusts / clicks, fraction per second
  vy: number;
  phase: number;
  sx: number; // last drawn screen position, for hit-testing
  sy: number;
}

export type Occasion = 'christmas' | 'newyear' | null;

/**
 * Holiday themes layered over winter: Christmas until Dec 26, New Year from Dec 27 to Jan 3.
 * Preview with ?season=christmas or ?season=newyear.
 */
export const currentOccasion = (): Occasion => {
  const q = new URLSearchParams(window.location.search).get('season');
  if (q === 'christmas' || q === 'newyear') return q;
  if (q) return null; // an explicit season preview turns holidays off
  const d = new Date();
  const m = d.getMonth();
  const day = d.getDate();
  if (m === 11 && day <= 26) return 'christmas';
  if ((m === 11 && day >= 27) || (m === 0 && day <= 3)) return 'newyear';
  return null;
};

/** Season from the visitor's date (northern hemisphere), overridable with ?season=. */
export const currentSeason = (): Season => {
  const q = new URLSearchParams(window.location.search).get('season');
  if (q === 'spring' || q === 'summer' || q === 'autumn' || q === 'winter') return q;
  if (q === 'christmas' || q === 'newyear') return 'winter';
  const m = new Date().getMonth(); // 0 = Jan
  if (m >= 2 && m <= 4) return 'spring';
  if (m >= 5 && m <= 7) return 'summer';
  if (m >= 8 && m <= 10) return 'autumn';
  return 'winter';
};

/** Which particle a season shows, given the theme. */
export const kindFor = (season: Season, dark: boolean): Kind =>
  season === 'spring' ? 'petal' : season === 'autumn' ? 'leaf' : season === 'winter' ? 'snow' : dark ? 'firefly' : 'pollen';

export const countFor = (kind: Kind) => ({ petal: 20, leaf: 12, snow: 46, firefly: 14, pollen: 12 })[kind];

export const makeParticle = (kind: Kind, rand: () => number, spawnAbove: boolean): Particle => {
  const z = Math.pow(rand(), 1.4);
  const base: Particle = {
    kind,
    x: rand() * 1.2 - 0.1,
    y: spawnAbove ? -0.1 - rand() * 0.3 : rand(),
    z,
    size: 4.5 + z * 6,
    rot: rand() * Math.PI * 2,
    rotSpeed: (rand() - 0.5) * 1.6,
    flip: rand() * Math.PI * 2,
    flipSpeed: 1.2 + rand() * 2.2,
    sway: rand() * Math.PI * 2,
    swaySpeed: 0.6 + rand() * 0.9,
    fall: 0.045 + z * 0.06,
    vx: 0,
    vy: 0,
    phase: rand() * Math.PI * 2,
    sx: -999,
    sy: -999,
  };
  switch (kind) {
    case 'leaf':
      return { ...base, size: 6 + z * 6, rotSpeed: (rand() - 0.5) * 2.4, fall: 0.06 + z * 0.06, swaySpeed: 0.5 + rand() * 0.6 };
    case 'snow':
      return { ...base, size: 1 + z * 1.8, rotSpeed: 0, fall: 0.03 + z * 0.05, swaySpeed: 0.3 + rand() * 0.5 };
    case 'firefly':
      return { ...base, x: rand(), y: 0.3 + rand() * 0.65, size: 1.4 + z * 1.2, fall: 0, swaySpeed: 0.2 + rand() * 0.35 };
    case 'pollen':
      return { ...base, y: spawnAbove ? 1.1 + rand() * 0.2 : rand(), size: 1 + z * 1.4, fall: -(0.012 + z * 0.02), swaySpeed: 0.3 + rand() * 0.4 };
    default:
      return base;
  }
};

/** Advance one particle. Returns false when it has left the area and should be respawned. */
export const stepParticle = (p: Particle, dt: number, breeze: number, t: number): boolean => {
  p.sway += p.swaySpeed * dt;
  p.rot += p.rotSpeed * dt;
  p.flip += p.flipSpeed * dt;
  const decay = Math.exp(-dt * 1.8);
  p.vx *= decay;
  p.vy *= decay;

  if (p.kind === 'firefly') {
    // Lazy wandering, held inside the lower part of the frame.
    p.x += (Math.sin(p.sway * 1.3 + p.phase) * 0.018 + p.vx) * dt;
    p.y += (Math.cos(p.sway + p.phase * 0.7) * 0.014 + p.vy) * dt;
    if (p.x < 0.02 || p.x > 0.98) p.vx -= (p.x - 0.5) * 0.4 * dt * 10;
    if (p.y < 0.28 || p.y > 0.98) p.vy -= (p.y - 0.63) * 0.4 * dt * 10;
    return true;
  }

  const swayAmp = p.kind === 'snow' ? 0.006 : p.kind === 'leaf' ? 0.02 : 0.012;
  p.y += (p.fall + p.vy) * dt;
  p.x += (breeze * (0.5 + p.z) + Math.sin(p.sway) * swayAmp + p.vx) * dt;
  if (p.kind === 'pollen') return p.y > -0.12 && p.x < 1.15;
  return p.y < 1.08 && p.x < 1.15 && p.x > -0.2 && !(t < 0);
};

// A sakura petal: rounded body narrowing to the base, with the notch at its outer tip.
export const drawPetal = (ctx: CanvasRenderingContext2D, L: number) => {
  const W = L * 0.62;
  ctx.beginPath();
  ctx.moveTo(0, L * 0.5);
  ctx.bezierCurveTo(W * 0.55, L * 0.3, W * 0.6, -L * 0.3, W * 0.22, -L * 0.5);
  ctx.lineTo(0, -L * 0.36);
  ctx.lineTo(-W * 0.22, -L * 0.5);
  ctx.bezierCurveTo(-W * 0.6, -L * 0.3, -W * 0.55, L * 0.3, 0, L * 0.5);
  ctx.closePath();
  ctx.fill();
};

// A small almond leaf with a midrib.
const drawLeaf = (ctx: CanvasRenderingContext2D, L: number, rib: string) => {
  const W = L * 0.42;
  ctx.beginPath();
  ctx.moveTo(0, -L * 0.5);
  ctx.quadraticCurveTo(W, -L * 0.1, 0, L * 0.5);
  ctx.quadraticCurveTo(-W, -L * 0.1, 0, -L * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rib;
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(0, -L * 0.45);
  ctx.lineTo(0, L * 0.62);
  ctx.stroke();
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(lerp(v, b[i], t))).join(', ');

/**
 * Draw one particle at (px, py). `dark` is the theme blend (0 light … 1 dark), `alphaScale` fades
 * everything in and out (entry, scroll, storm end).
 */
export const drawParticle = (ctx: CanvasRenderingContext2D, p: Particle, px: number, py: number, dark: number, alphaScale: number, t: number) => {
  p.sx = px;
  p.sy = py;
  const edge = p.kind === 'firefly' ? 1 : Math.max(0, Math.min(1, p.y * 6 + 0.4, (1.05 - p.y) * 6));
  if (edge <= 0 || alphaScale <= 0) return;

  ctx.save();
  ctx.translate(px, py);
  switch (p.kind) {
    case 'petal': {
      const a = (0.28 + p.z * 0.42) * edge * alphaScale;
      ctx.rotate(p.rot);
      ctx.scale(1, 0.35 + Math.abs(Math.cos(p.flip)) * 0.65);
      ctx.fillStyle = `rgba(${mix([196, 150, 152], [214, 178, 184], dark)}, ${a})`;
      drawPetal(ctx, p.size);
      break;
    }
    case 'leaf': {
      const a = (0.32 + p.z * 0.4) * edge * alphaScale;
      ctx.rotate(p.rot);
      ctx.scale(0.4 + Math.abs(Math.cos(p.flip)) * 0.6, 1);
      ctx.fillStyle = `rgba(${mix([170, 128, 92], [186, 146, 108], dark)}, ${a})`;
      drawLeaf(ctx, p.size, `rgba(${mix([120, 86, 60], [140, 104, 76], dark)}, ${a * 0.8})`);
      break;
    }
    case 'snow': {
      const a = (0.55 + p.z * 0.4) * edge * alphaScale;
      ctx.fillStyle = `rgba(255, 255, 255, ${a})`;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
      if (dark < 0.5) {
        // A hairline edge so flakes still read against the pale sky.
        ctx.strokeStyle = `rgba(60, 56, 52, ${a * 0.14})`;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
      break;
    }
    case 'firefly': {
      const blink = Math.pow(Math.max(0, Math.sin(t * (0.9 + p.swaySpeed) + p.phase * 3)), 3);
      const a = blink * (0.55 + p.z * 0.4) * alphaScale;
      if (a > 0.01) {
        const r = p.size * 5;
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
        g.addColorStop(0, `rgba(236, 226, 170, ${a})`);
        g.addColorStop(0.25, `rgba(220, 208, 140, ${a * 0.45})`);
        g.addColorStop(1, 'rgba(220, 208, 140, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'pollen': {
      const a = (0.22 + p.z * 0.3) * edge * alphaScale;
      ctx.fillStyle = `rgba(${mix([150, 140, 120], [200, 196, 180], dark)}, ${a})`;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }
  ctx.restore();
};
