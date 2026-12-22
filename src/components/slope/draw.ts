/* Everything on the slope is drawn here, in the same ink as the landscape, with one colour per person. */

export interface Ink {
  dark: boolean;
  body: string;
  soft: string;
  track: string;
  snow: string;
  snowEdge: string;
  paper: string; // "r, g, b"
  piste: string; // packed snow under the tracks
  pisteAlpha: number;
  lip: string; // the lit edge of a groove
  lipAlpha: number;
}
const INKS: Record<'dark' | 'light', Ink> = {
  dark: { dark: true, body: '#C9CED8', soft: '#8A919E', track: '176, 184, 198', snow: '#F2F4F8', snowEdge: 'rgba(0, 0, 0, 0)', paper: '21, 21, 20', piste: '214, 222, 236', pisteAlpha: 0.012, lip: '0, 0, 0', lipAlpha: 0.75 },
  light: { dark: false, body: '#35312E', soft: '#8B8580', track: '96, 90, 84', snow: '#FFFFFF', snowEdge: 'rgba(60, 56, 52, 0.45)', paper: '241, 239, 233', piste: '96, 90, 84', pisteAlpha: 0.018, lip: '255, 255, 255', lipAlpha: 0.95 },
};
export const inkFor = (dark: boolean) => INKS[dark ? 'dark' : 'light'];

export type Mode = 'ski' | 'stand' | 'climb' | 'air' | 'sit' | 'ride';
export interface Pose {
  x: number;
  y: number;
  scale: number;
  face: number; // 1 right, -1 left, in between while turning round
  crouch: number; // 0…1, taking up a landing
  tilt: number; // how steeply the skis point down, radians
  speed: number; // 0 standing … 1 flat out
  mode: Mode;
  t: number;
  fall: number; // 0…1 while falling over and getting up, else -1
  flip: number; // 0…1 through a backflip
  toss: number; // 0…1 while throwing, else -1
  wave: number; // seconds left of waving
  alpha: number;
  color: string;
}

const line = (c: CanvasRenderingContext2D, w: number, ...pts: number[]) => {
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.stroke();
};
const dot = (c: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
};

export const drawSkier = (c: CanvasRenderingContext2D, ink: Ink, p: Pose) => {
  c.save();
  c.globalAlpha = p.alpha;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.translate(p.x, p.y);
  c.scale(p.scale * (Math.abs(p.face) < 0.3 ? (p.face < 0 ? -0.3 : 0.3) : p.face), p.scale);

  let skis = true;
  if (p.fall >= 0) {
    // a somersault, a moment face-up in the snow, and back on their feet
    const f = p.fall;
    if (f < 0.32) {
      const u = f / 0.32;
      c.translate(0, -6 - Math.sin(u * Math.PI) * 9);
      c.rotate(u * Math.PI * 1.55);
      c.translate(0, 6);
    } else if (f < 0.8) {
      c.translate(-3, -2.5);
      c.rotate(-Math.PI * 0.45 + Math.sin(p.t * 16) * 0.05);
    } else {
      c.rotate(-Math.PI * 0.45 * (1 - (f - 0.8) / 0.2));
    }
  }

  if (p.flip > 0 && p.flip < 1) {
    c.translate(0, -8);
    c.rotate(-p.flip * Math.PI * 2);
    c.translate(0, 8);
  }

  const sitting = p.mode === 'sit' || p.mode === 'ride';
  if (p.mode === 'sit') skis = false;
  const breathe = p.mode === 'stand' || p.mode === 'sit' ? Math.sin(p.t * 2.1) * 0.25 : 0;
  const step = p.mode === 'climb' ? Math.sin(p.t * 11) : 0;

  // skis
  c.strokeStyle = ink.body;
  if (skis) {
    c.save();
    if (p.mode === 'ride') c.translate(6.5, 1.5);
    c.rotate(p.mode === 'ride' ? 0.35 : p.mode === 'climb' ? -0.12 : p.tilt);
    for (const [ox, oy] of [[-1.2, -1.7], [0.6, 0.4]]) {
      const lift = p.mode === 'climb' ? (oy < 0 ? Math.max(0, step) : Math.max(0, -step)) * 1.6 : 0;
      c.lineWidth = 1.35;
      c.beginPath();
      c.moveTo(ox - 8, oy - lift);
      c.lineTo(ox + 7.5, oy - lift);
      c.quadraticCurveTo(ox + 9.4, oy - lift - 0.1, ox + 10, oy - lift - 1.7);
      c.stroke();
    }
    c.restore();
  }

  // legs and back
  const tuck = Math.min(1.1, (p.mode === 'ski' ? p.speed : p.mode === 'air' ? 0.55 : 0) + p.crouch * 0.8);
  const hipX = sitting ? -0.5 : -1.2 - tuck * 2.4;
  const hipY = (sitting ? -4.4 : -9 + tuck * 3.2) + breathe * 0.4;
  const lean = sitting ? 0.05 : p.mode === 'stand' ? 0.08 : p.mode === 'climb' ? 0.38 : 0.32 + tuck * 0.85;
  const neckX = hipX + Math.sin(lean) * 7.4;
  const neckY = hipY - Math.cos(lean) * 7.4 + breathe;
  if (sitting) {
    line(c, 2.3, hipX, hipY, 4.6, -4.2, 5.4, 0.4);
    line(c, 2.3, hipX, hipY, 5.8, -3.9, 6.9, 0.4);
  } else {
    line(c, 2.3, hipX, hipY, 2.4 + tuck * 1.2, -5.2 + tuck * 0.8, 0.2, -0.8);
    line(c, 2.3, hipX, hipY, 3.4 + tuck * 1.2, -4.6 + tuck * 0.8, 1.8, -0.4);
  }
  line(c, 5, hipX, hipY - 0.6, neckX, neckY + 1.6);

  // arms and poles
  const shX = neckX - Math.sin(lean) * 1.6;
  const shY = neckY + 2;
  if (p.toss >= 0) {
    const a = -2.5 + Math.min(1, p.toss * 1.6) * 3;
    line(c, 1.7, shX, shY, shX + Math.cos(a) * 6.4, shY + Math.sin(a) * 6.4);
  } else if (p.wave > 0) {
    const a = -1.35 + Math.sin(p.t * 13) * 0.35;
    line(c, 1.7, shX, shY, shX + Math.cos(a) * 6.8, shY + Math.sin(a) * 6.8);
  } else if (p.mode === 'sit') {
    line(c, 1.7, shX, shY, shX + 2.6, shY + 3, shX + 5, shY + 1.6);
    c.fillStyle = p.color;
    c.fillRect(shX + 4.6, shY - 0.6, 2.2, 2.5);
  } else {
    const hx = shX + 3.8;
    const hy = shY + (p.mode === 'air' ? -1.5 : 3.4);
    line(c, 1.7, shX, shY, shX + 1, shY + 3, hx, hy);
    if (skis && p.mode !== 'ride' && p.fall < 0) {
      if (p.mode === 'stand') line(c, 0.75, hx, hy - 1, hx + 0.8, 0.4);
      else if (p.mode === 'climb') line(c, 0.75, hx, hy - 1, hx - 1.5 + step * 2, 0.6);
      else line(c, 0.75, hx, hy, hx - 9, hy + 3.6 - tuck * 2.6);
    }
  }

  // scarf: a tail that streams out behind the faster you go
  c.strokeStyle = p.color;
  line(c, 2.5, neckX - 1.5, neckY + 0.6, neckX + 1.5, neckY + 0.9);
  const len = 4 + Math.min(1, p.speed) * 7;
  const flap = Math.sin(p.t * (5 + p.speed * 12)) * (0.8 + p.speed * 1.3);
  const drop = (1 - Math.min(1, p.speed * 1.6)) * 4.2;
  c.lineWidth = 1.9;
  c.beginPath();
  c.moveTo(neckX - 1.4, neckY + 0.8);
  c.quadraticCurveTo(neckX - len * 0.55, neckY + 0.4 + drop * 0.4 - flap, neckX - len * (0.45 + Math.min(1, p.speed * 1.6) * 0.55), neckY + 0.6 + drop + flap * 0.7);
  c.stroke();

  // head and a bobble hat
  const hx = neckX + Math.sin(lean) * 1.6 + 0.3;
  const hy = neckY - 2.7;
  c.fillStyle = ink.body;
  dot(c, hx, hy, 2.75);
  c.fillStyle = p.color;
  c.beginPath();
  c.arc(hx, hy - 0.5, 2.95, Math.PI * 0.98, Math.PI * 2.02);
  c.closePath();
  c.fill();
  c.fillStyle = ink.dark ? ink.snow : ink.body;
  dot(c, hx - 0.4, hy - 3.9, 1.05);
  c.restore();
};

export const drawSnowball = (c: CanvasRenderingContext2D, ink: Ink, x: number, y: number, r: number, alpha = 1) => {
  c.globalAlpha = alpha;
  c.fillStyle = ink.snow;
  c.strokeStyle = ink.snowEdge;
  c.lineWidth = 0.7;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.globalAlpha = 1;
};

const glow = (c: CanvasRenderingContext2D, x: number, y: number, r: number, a: number) => {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(240, 168, 80, ${a})`);
  g.addColorStop(1, 'rgba(240, 168, 80, 0)');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
};

/** The cabin from the landscape's panorama, close up, with a fire outside. (x, y) is its left foot. */
export const drawCabin = (c: CanvasRenderingContext2D, ink: Ink, x: number, y: number, t: number, scale: number) => {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  // smoke
  for (let j = 0; j < 4; j++) {
    const u = (t * 0.16 + j / 4) % 1;
    c.fillStyle = `rgba(${ink.track}, ${(1 - u) * 0.2})`;
    dot(c, -11 + Math.sin(u * 5 + j) * 2.5 + u * 9, -35 - u * 26, 1.8 + u * 4);
  }
  c.fillStyle = ink.dark ? '#59606C' : ink.body;
  c.fillRect(-14, -36, 4.6, 12);
  c.fillRect(-20, -19, 36, 19);
  c.beginPath();
  c.moveTo(-25, -17.5);
  c.lineTo(-2, -34);
  c.lineTo(21, -17.5);
  c.closePath();
  c.fill();
  // snow on the roof
  c.strokeStyle = ink.snow;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(-23.5, -19);
  c.lineTo(-2, -34.4);
  c.lineTo(19.5, -19);
  c.stroke();
  if (!ink.dark) {
    c.strokeStyle = ink.snowEdge;
    c.lineWidth = 0.6;
    c.beginPath();
    c.moveTo(-25, -19.4);
    c.lineTo(-2, -36);
    c.lineTo(21, -19.4);
    c.stroke();
  }
  // window and door
  const w = 0.85 + Math.sin(t * 2.3) * 0.06;
  glow(c, -9, -10.5, 17, 0.34 * w);
  c.fillStyle = `rgba(252, 208, 128, ${w})`;
  c.fillRect(-13, -14, 8, 7);
  c.strokeStyle = ink.body;
  c.lineWidth = 0.9;
  c.beginPath();
  c.moveTo(-9, -14);
  c.lineTo(-9, -7);
  c.moveTo(-13, -10.5);
  c.lineTo(-5, -10.5);
  c.stroke();
  c.fillStyle = ink.dark ? '#353A43' : ink.soft;
  c.fillRect(3, -13, 7, 13);
  // the fire
  const fx = 42;
  glow(c, fx, -5, 26 + Math.sin(t * 9) * 1.5, ink.dark ? 0.42 : 0.36);
  c.strokeStyle = ink.body;
  c.lineWidth = 2.2;
  c.beginPath();
  c.moveTo(fx - 5.5, -0.6);
  c.lineTo(fx + 5, -2.4);
  c.moveTo(fx + 5.5, -0.6);
  c.lineTo(fx - 5, -2.4);
  c.stroke();
  for (const [dx, h, col, sp] of [[-2, 8, '#D9743A', 7], [2, 9, '#E08A3C', 9], [0, 12, '#F0B04E', 11], [0, 6, '#FBE3A6', 13]] as const) {
    const hh = h + Math.sin(t * sp + dx) * 1.6;
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(fx + dx - 2.6, -2.4);
    c.quadraticCurveTo(fx + dx - 2.4, -2.4 - hh * 0.5, fx + dx + Math.sin(t * sp) * 0.9, -2.4 - hh);
    c.quadraticCurveTo(fx + dx + 2.6, -2.4 - hh * 0.5, fx + dx + 2.6, -2.4);
    c.closePath();
    c.fill();
  }
  c.restore();
};
/** Seats around the fire, in px from the cabin's foot, nearest first. */
export const seatAt = (n: number): { dx: number; dir: 1 | -1 } => (n === 0 ? { dx: 62, dir: -1 } : n === 1 ? { dx: 27, dir: 1 } : { dx: 46 + n * 16, dir: -1 });

/** A chair on the lift, hanging from the cable at (x, y). */
export const drawChair = (c: CanvasRenderingContext2D, ink: Ink, x: number, y: number, sway: number, scale: number) => {
  c.save();
  c.translate(x, y);
  c.rotate(sway);
  c.scale(scale, scale);
  c.strokeStyle = ink.body;
  c.lineCap = 'round';
  c.lineWidth = 1.1;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(0, 9);
  c.lineTo(-8, 13);
  c.lineTo(-8, 28);
  c.lineTo(8, 28);
  c.stroke();
  c.lineWidth = 2.2;
  c.beginPath();
  c.moveTo(-8, 28);
  c.lineTo(7, 28);
  c.stroke();
  c.restore();
};

/** A pine with a little snow on it. (x, y) is its foot. */
export const drawPine = (c: CanvasRenderingContext2D, ink: Ink, x: number, y: number, h: number, alpha: number) => {
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y);
  c.fillStyle = ink.dark ? '#4A515C' : '#A39D96';
  c.fillRect(-h * 0.035, -h * 0.1, h * 0.07, h * 0.1);
  for (let tier = 0; tier < 3; tier++) {
    const w = h * (0.3 - tier * 0.065);
    const foot = -h * (0.08 + tier * 0.25);
    const top = foot - h * 0.42;
    c.beginPath();
    c.moveTo(0, top);
    c.quadraticCurveTo(w * 0.35, foot - h * 0.12, w, foot);
    c.lineTo(-w, foot);
    c.quadraticCurveTo(-w * 0.35, foot - h * 0.12, 0, top);
    c.fill();
  }
  c.strokeStyle = ink.snow;
  c.lineCap = 'round';
  c.lineWidth = Math.max(1, h * 0.05);
  c.beginPath();
  for (let tier = 0; tier < 3; tier++) {
    const w = h * (0.3 - tier * 0.065);
    const foot = -h * (0.08 + tier * 0.25);
    c.moveTo(-w * 0.86, foot - h * 0.035);
    c.quadraticCurveTo(-w * 0.35, foot - h * 0.13, -w * 0.12, foot - h * 0.27);
  }
  c.stroke();
  c.restore();
};

/** What holds the lift up: a mast in a drift of snow, with either a crossbar or the big wheel the cable turns on. */
export const drawMast = (c: CanvasRenderingContext2D, ink: Ink, x: number, top: number, foot: number, half: number, wheel: boolean) => {
  c.save();
  c.lineCap = 'round';
  c.strokeStyle = ink.soft;
  c.lineWidth = 2.4;
  c.beginPath();
  c.moveTo(x, top);
  c.lineTo(x, foot);
  c.stroke();
  if (wheel) {
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(x, top, half, 4.5, 0, 0, Math.PI * 2);
    c.moveTo(x - half, top);
    c.lineTo(x + half, top);
    c.stroke();
  } else {
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x - half - 5, top);
    c.lineTo(x + half + 5, top);
    c.moveTo(x - half * 0.55, top);
    c.lineTo(x, top + 9);
    c.lineTo(x + half * 0.55, top);
    c.stroke();
    c.fillStyle = ink.snow;
    c.strokeStyle = ink.snowEdge;
    c.lineWidth = 0.7;
    c.beginPath();
    c.moveTo(x - 11, foot + 2);
    c.quadraticCurveTo(x - 5, foot - 5, x, foot - 4.5);
    c.quadraticCurveTo(x + 6, foot - 4, x + 10, foot + 2);
    c.closePath();
    c.fill();
    c.stroke();
  }
  c.restore();
};
