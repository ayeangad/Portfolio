import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { useTheme } from './ThemeContext';
import { currentSeason, currentOccasion, kindFor, countFor, makeParticle, stepParticle, drawParticle } from './particles';
import type { Particle, Kind } from './particles';

const HOME_SEED = 8888;

// Christmas trees on the second-nearest ridge: [fraction of width, height in px].
const TREES: [number, number][] = [[0.09, 15], [0.14, 11], [0.37, 13], [0.63, 17], [0.68, 12], [0.88, 14]];

class PRNG {
  private seed: number;
  constructor(seed: number) { this.seed = seed; }
  next() {
    this.seed = (this.seed * 16807) % 2147483647;
    return (this.seed - 1) / 2147483646;
  }
}

function createNoise(prng: PRNG) {
  const MAX_VERTICES = 256;
  const r: number[] = [];
  for (let i = 0; i < MAX_VERTICES; ++i) r.push(prng.next());
  return function (x: number) {
    const xFloor = Math.floor(x);
    const t = x - xFloor;
    const tRemap = t * t * (3 - 2 * t);
    const xMin = xFloor & (MAX_VERTICES - 1);
    const xMax = (xMin + 1) & (MAX_VERTICES - 1);
    return r[xMin] * (1 - tRemap) + r[xMax] * tRemap;
  };
}

// Ridged multifractal produces sharp peaks and deep valleys (like real mountains)
function ridgedMF(x: number, noiseFn: (x: number) => number, octaves: number) {
  let v = 0;
  let amp = 0.5;
  let freq = 1;
  let weight = 1.0;
  for (let i = 0; i < octaves; i++) {
    let n = noiseFn(x * freq);
    n = 1.0 - Math.abs(n * 2.0 - 1.0); // Sharp ridges
    n *= n; // Sharpen further
    v += n * amp * weight;
    weight = Math.max(0, Math.min(1, n * 2.0)); // Modulate detail by large shapes
    amp *= 0.5;
    freq *= 2.2;
  }
  return v;
}

/** ?seed=1234 reproduces a range someone grew; anything else is the signature 8888. */
const seedFromUrl = () => {
  const q = Number(new URLSearchParams(window.location.search).get('seed'));
  return Number.isInteger(q) && q > 0 && q < 2147483647 ? q : HOME_SEED;
};

/** Stars come out between 10pm and 5am local time (or with ?night). */
const isNight = () => {
  if (new URLSearchParams(window.location.search).has('night')) return true;
  const hr = new Date().getHours();
  return hr >= 22 || hr < 5;
};

const HOLD_MS = 1500; // press-and-hold on the frame for this long to summon the petal storm

/** The bird crosses the far range on every 10th visit (or with ?bird). */
let birdDecision: boolean | null = null; // decided once per page load, not per mount
const birdThisVisit = () => {
  if (birdDecision !== null) return birdDecision;
  if (new URLSearchParams(window.location.search).has('bird')) return (birdDecision = true);
  try {
    const n = Number(localStorage.getItem('ridge-visits') || '0') + 1;
    localStorage.setItem('ridge-visits', String(n));
    birdDecision = n % 10 === 0;
  } catch {
    birdDecision = false;
  }
  return birdDecision;
};

export const Landscape: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();

  const mouse = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, isActive: false });
  const entryProgress = useRef(0);
  const themeProgress = useRef(theme === 'dark' ? 1 : 0);

  const { scrollYProgress } = useScroll();
  const frameOpacity = useTransform(scrollYProgress, [0, 0.15], [0.15, 0]);
  const fogDensity = useTransform(scrollYProgress, [0, 0.15], [0, 1]);

  // Phones turned sideways (while the hero is on screen) open the frame into a full-screen panorama,
  // as a short film: the page dims, the window opens from the frame's exact spot, the camera rises
  // over the ridges as the mist clears. Turning back plays it in reverse.
  type Phase = 'off' | 'enter' | 'on' | 'exit';
  const [phase, setPhase] = useState<Phase>('off');
  const phaseRef = useRef<Phase>('off');
  phaseRef.current = phase;
  const [inset, setInset] = useState('inset(0px 0px 0px 0px round 0px)');
  const frameRef = useRef<HTMLDivElement>(null);
  const cinema = useRef<{ start: number; dir: 'in' | 'out' } | null>(null);
  const returning = useRef(false);
  const panorama = phase !== 'off';
  const reduceMotionUI = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const mq = window.matchMedia('(orientation: landscape) and (max-height: 520px) and (pointer: coarse)');
    let timer = 0;
    const frameInset = () => {
      const r = frameRef.current?.getBoundingClientRect();
      if (!r) return 'inset(0px 0px 0px 0px round 0px)';
      return `inset(${r.top}px ${window.innerWidth - r.right}px ${window.innerHeight - r.bottom}px ${r.left}px round 14px)`;
    };
    const onChange = () => {
      window.clearTimeout(timer);
      // Leaving the panorama: roll the mist in immediately, before the relayout is visible.
      if (!mq.matches && (phaseRef.current === 'enter' || phaseRef.current === 'on') && cinema.current?.dir !== 'out') {
        cinema.current = { start: performance.now(), dir: 'out' };
      }
      // Let the phone's own rotation and relayout settle before measuring and starting the shot.
      timer = window.setTimeout(() => {
        const p = phaseRef.current;
        if (mq.matches && (p === 'off' || p === 'exit') && window.scrollY < window.innerHeight * 0.6) {
          setInset(frameInset());
          cinema.current = { start: performance.now(), dir: 'in' };
          setPhase('enter');
        } else if (!mq.matches && (p === 'enter' || p === 'on')) {
          setInset(frameInset());
          if (cinema.current?.dir !== 'out') cinema.current = { start: performance.now(), dir: 'out' };
          setPhase('exit');
        }
      }, 180);
    };
    onChange();
    mq.addEventListener('change', onChange);
    return () => {
      window.clearTimeout(timer);
      mq.removeEventListener('change', onChange);
    };
  }, []);

  useEffect(() => {
    if (!panorama) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [panorama]);

  // New Year's Eve: a countdown to midnight in the frame's corner, then "Happy <year>" for a while.
  const [countdown, setCountdown] = useState<string | null>(null);
  useEffect(() => {
    if (currentOccasion() !== 'newyear') return;
    const force = new URLSearchParams(window.location.search).has('countdown');
    const tick = () => {
      const now = new Date();
      const eve = now.getMonth() === 11 && now.getDate() === 31;
      const justAfter = now.getMonth() === 0 && now.getDate() === 1 && now.getHours() === 0 && now.getMinutes() < 15;
      if (justAfter) return setCountdown(`HAPPY ${now.getFullYear()}`);
      if (!eve && !force) return setCountdown(null);
      const target = new Date(now.getFullYear() + 1, 0, 1).getTime();
      const left = Math.max(0, Math.floor((target - now.getTime()) / 1000));
      const p2 = (n: number) => String(n).padStart(2, '0');
      setCountdown(`${p2(Math.floor(left / 3600) % 24)}:${p2(Math.floor(left / 60) % 60)}:${p2(left % 60)} TO ${now.getFullYear() + 1}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Postcards: print the current panorama with a border and caption, then share it.
  const seedRef = useRef(seedFromUrl());
  const momentRef = useRef('');
  const [flashKey, setFlashKey] = useState(0);
  const [printUrl, setPrintUrl] = useState<string | null>(null);
  const takePostcard = async () => {
    const c = canvasRef.current;
    if (!c) return;
    setFlashKey((k) => k + 1);
    const W = c.width;
    const H = c.height;
    const pad = Math.round(Math.max(W, H) * 0.035);
    const band = Math.round(Math.max(W, H) * 0.065);
    const out = document.createElement('canvas');
    out.width = W + pad * 2;
    out.height = H + pad * 2 + band;
    const o = out.getContext('2d');
    if (!o) return;
    o.fillStyle = '#fbf8f2';
    o.fillRect(0, 0, out.width, out.height);
    o.fillStyle = getComputedStyle(document.body).backgroundColor || '#f1efe9';
    o.fillRect(pad, pad, W, H);
    o.drawImage(c, pad, pad);
    const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }).toUpperCase();
    o.fillStyle = '#5c5751';
    o.font = `${Math.round(band * 0.3)}px "IBM Plex Mono", Menlo, monospace`;
    o.textBaseline = 'middle';
    const moment = momentRef.current ? `   ·   ${momentRef.current}` : '';
    o.fillText(`RANGE ${seedRef.current}${moment}   ·   ${date}`, pad, H + pad + band * 0.55);
    o.textAlign = 'right';
    o.fillText('AYEANGAD.XYZ', W + pad, H + pad + band * 0.55);
    const blob: Blob | null = await new Promise((res) => out.toBlob(res, 'image/png'));
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    setPrintUrl(url);
    const file = new File([blob], `range-${seedRef.current}.png`, { type: 'image/png' });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (nav.canShare?.({ files: [file] })) {
      try {
        await nav.share({ files: [file], title: `Range ${seedRef.current}`, text: 'A mountain range from ayeangad.xyz' });
      } catch {
        /* dismissed */
      }
    } else {
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      a.click();
    }
  };

  // iPhone needs a tap to allow motion before the panorama can follow the phone.
  const needsMotionPermission =
    typeof window !== 'undefined' &&
    typeof (window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> })?.requestPermission === 'function';
  const [motionGranted, setMotionGranted] = useState(false);
  const askMotion = async () => {
    try {
      const r = await (window.DeviceOrientationEvent as unknown as { requestPermission: () => Promise<string> }).requestPermission();
      if (r === 'granted') setMotionGranted(true);
    } catch {
      /* stays on drag */
    }
  };

  // Shown in the corner whenever the range isn't the signature one.
  const [seedLabel, setSeedLabel] = useState<number | null>(() => {
    const s = seedFromUrl();
    return s === HOME_SEED ? null : s;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let seed = seedFromUrl();
    seedRef.current = seed;
    let noise = createNoise(new PRNG(seed));

    // Panorama: the range is built three screens wide and a camera looks around it.
    const inPanorama = panorama;
    const cam = { x: 0, y: 0, tx: 0, ty: 0 }; // x: px from centre (±w); y: eye-line, 0 level … 1 looking up
    let yaw0: number | null = null;
    let pitch0: number | null = null;
    let drag: { x: number; camStart: number; moved: boolean } | null = null;
    // Time of day in the panorama: hold to move the sun around a full day, let go to pause.
    // 0 = now (day), ~0.33 sunset, ~0.65 night, ~0.88 dawn, 1 = day again.
    let tod = 0;
    let todVel = 0;
    let lastFrame = performance.now();
    // Reseeding: the range sinks into the mist, the ridges are rebuilt, then it rises again.
    let pendingSeed: number | null = null;
    let riseRate = 0.005;

    let animationFrameId = 0;
    let running = false;
    let isVisible = true;

    // Canvas sizing is only recomputed when the element actually resizes,
    // instead of forcing layout + a backing-store realloc every frame.
    let w = 0;
    let h = 0;
    // Ridge heights are static per layer for a given width, so cache them.
    let ridgeCache: Float32Array[] = [];

    const buildRidges = () => {
      ridgeCache = [];
      for (let i = 0; i < 6; i++) {
        const layerOffset = i * 250;
        const points = new Float32Array(Math.floor(((inPanorama ? w * 3 : w) + 100) / 2) + 1);
        for (let k = 0, x = -50; k < points.length; k++, x += 2) {
          points[k] = ridgedMF((x + layerOffset) * 0.0015, noise, 6);
        }
        ridgeCache.push(points);
      }
    };

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildRidges();
    };

    // Seasonal particles. Fireflies only on summer nights, so the kind follows the theme.
    const season = currentSeason();

    // Holidays: Christmas (warm star, lit trees, Santa's sleigh) and New Year (distant fireworks).
    const occasion = currentOccasion();
    type Spark = { x: number; y: number; vx: number; vy: number; life: number; age: number; warm: boolean };
    type Rocket = { x: number; y: number; ty: number; vy: number; sparks: Spark[] | null; age: number };
    const rockets: Rocket[] = [];
    const q = new URLSearchParams(window.location.search);
    const isFinale = () => {
      if (q.has('finale')) return true;
      const d = new Date();
      return d.getMonth() === 0 && d.getDate() === 1 && d.getHours() === 0 && d.getMinutes() < 15;
    };
    let nextRocket = performance.now() + 2500;
    const rand = Math.random;
    let kind: Kind = kindFor(season, document.documentElement.getAttribute('data-theme') === 'dark');
    let particles: Particle[] = [];
    const populate = () => {
      particles = reduceMotion ? [] : Array.from({ length: countFor(kind) }, () => makeParticle(kind, rand, false));
    };
    populate();
    let lastTime = performance.now();

    // Pointer (or finger) state for gusts: position in canvas px and velocity in px/s.
    const pointer = { x: -999, y: -999, vx: 0, vy: 0, t: 0, inside: false };

    // Press-and-hold: particles gather toward the finger; releasing after HOLD_MS bursts a petal storm.
    let hold: { start: number; x: number; y: number; cx: number; cy: number; id: number; buzzed: boolean } | null = null;
    let suppressClick = false;
    let lastPointerType = 'mouse';

    // Night sky: fixed star positions, behind the ranges.
    const starRand = new PRNG(1729);
    const stars = Array.from({ length: 46 }, () => ({
      x: starRand.next(),
      y: 0.03 + Math.pow(starRand.next(), 1.3) * 0.5,
      r: 0.45 + starRand.next() * 0.7,
      a: 0.15 + starRand.next() * 0.4,
      phase: starRand.next() * Math.PI * 2,
      speed: 0.3 + starRand.next() * 0.8,
    }));
    let night = isNight();
    const nightTimer = window.setInterval(() => (night = isNight()), 60000);
    let twinkle = { star: -1, start: 0 };

    // The rare bird.
    const bird = birdThisVisit() && !reduceMotion ? { start: performance.now() + 3500 + Math.random() * 5000 } : null;
    const BIRD_DURATION = 15000;

    const drawBird = (now: number, color: string) => {
      if (!bird) return;
      const p = (now - bird.start) / BIRD_DURATION;
      if (p < 0 || p > 1) return;
      const bx = -0.05 * w + p * 1.1 * w;
      const by = h * 0.3 + Math.sin(p * Math.PI * 3) * h * 0.025;
      const flap = 0.15 + Math.abs(Math.sin(now * 0.009)) * 0.75;
      const s = 4.5;
      ctx.save();
      ctx.translate(bx, by);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-s, 0);
      ctx.quadraticCurveTo(-s / 2, -s * flap, 0, 0.6);
      ctx.quadraticCurveTo(s / 2, -s * flap, s, 0);
      ctx.stroke();
      ctx.restore();
    };

    // Christmas: Santa's sleigh crosses the sky now and then (always, with ?santa).
    const SLEIGH_MS = 11000;
    let sleighStart = performance.now() + 4500;
    const sleighEvery = q.has('santa') ? 13000 : 26000;
    const drawSleigh = (now: number, color: string) => {
      let p = (now - sleighStart) / SLEIGH_MS;
      if (p > 1) {
        sleighStart = now + sleighEvery - SLEIGH_MS;
        return;
      }
      if (p < 0) return;
      const sc = Math.max(0.75, Math.min(1.25, w / 520));
      const x = -90 * sc + p * (w + 180 * sc);
      const y = h * (0.26 - 0.08 * Math.sin(p * Math.PI)) + Math.sin(now * 0.004) * 1.5;
      const tt = now * 0.012;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(sc, sc);
      ctx.rotate(-0.06 * Math.cos(p * Math.PI));
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      // reindeer, galloping, ahead of the sleigh
      for (let j = 0; j < 4; j++) {
        const rx = 16 + j * 12;
        const ry = -3 - j * 0.6 + Math.sin(tt + j * 0.9) * 0.8;
        ctx.beginPath();
        ctx.ellipse(rx, ry, 4.4, 1.9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(rx + 3.4, ry - 0.8);
        ctx.lineTo(rx + 5.4, ry - 3.6);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(rx + 6.1, ry - 4, 1.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(rx + 5.6, ry - 5);
        ctx.lineTo(rx + 4.6, ry - 7.6);
        ctx.lineTo(rx + 3.6, ry - 8.2);
        ctx.moveTo(rx + 4.9, ry - 6.8);
        ctx.lineTo(rx + 5.8, ry - 8.4);
        ctx.stroke();
        const g = Math.sin(tt * 1.4 + j * 1.3);
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(rx + 2.6, ry + 1);
        ctx.lineTo(rx + 2.6 + g * 2.2, ry + 4.4);
        ctx.moveTo(rx - 2.6, ry + 1);
        ctx.lineTo(rx - 2.6 - g * 2.2, ry + 4.4);
        ctx.stroke();
        if (j === 3) {
          // Rudolph
          ctx.fillStyle = `rgba(214, 96, 84, ${Math.min(1, 1.3 * (0.6 + 0.4 * Math.sin(now * 0.006)))})`;
          ctx.beginPath();
          ctx.arc(rx + 7.5, ry - 3.7, 0.9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = color;
        }
      }
      // reins
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(3, -4);
      ctx.quadraticCurveTo(18, -1, 49, -5);
      ctx.stroke();
      // sleigh body and runner
      ctx.beginPath();
      ctx.moveTo(-12, -6);
      ctx.lineTo(3, -5);
      ctx.quadraticCurveTo(5, -1, 1, 2);
      ctx.lineTo(-11, 2);
      ctx.quadraticCurveTo(-14, -2, -12, -6);
      ctx.fill();
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-12, 4.5);
      ctx.lineTo(3, 4.5);
      ctx.quadraticCurveTo(7, 4.5, 6, 1.5);
      ctx.moveTo(-8, 2);
      ctx.lineTo(-8, 4.5);
      ctx.moveTo(-1, 2);
      ctx.lineTo(-1, 4.5);
      ctx.stroke();
      // sack and Santa
      ctx.beginPath();
      ctx.arc(-9.5, -7.5, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-3.5, -8, 3, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-3, -12.6, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-4.8, -13.6);
      ctx.lineTo(-1.2, -13.8);
      ctx.lineTo(-4.6, -17);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-5, -17, 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const render = () => {
      // Sinking for a reseed, otherwise rising / settled.
      if (pendingSeed !== null) {
        entryProgress.current -= 0.022;
        if (entryProgress.current <= 0) {
          entryProgress.current = 0;
          seed = pendingSeed;
          seedRef.current = seed;
          pendingSeed = null;
          noise = createNoise(new PRNG(seed));
          buildRidges();
          riseRate = 0.012;
        }
      } else if (entryProgress.current < 1) {
        entryProgress.current = Math.min(1, entryProgress.current + riseRate);
      }
      const easeEntry = 1 - Math.pow(1 - entryProgress.current, 3);

      mouse.current.x += (mouse.current.targetX - mouse.current.x) * 0.04;
      mouse.current.y += (mouse.current.targetY - mouse.current.y) * 0.04;

      ctx.clearRect(0, 0, w, h);

      const currentTheme = document.documentElement.getAttribute('data-theme');
      const themeTarget = currentTheme === 'dark' ? 1 : 0;
      themeProgress.current += (themeTarget - themeProgress.current) * 0.02; // 0.02 gives ~1.2s sunrise ease

      // Summer swaps pollen for fireflies when night falls (and back).
      const wantKind = kindFor(season, currentTheme === 'dark');
      if (wantKind !== kind) {
        kind = wantKind;
        populate();
      }

      const lerp = (start: number, end: number, t: number) => start + (end - start) * t;

      const mLight = [45, 42, 40];
      const mDark = [130, 140, 155];
      const mountainColorBase = [
        Math.round(lerp(mLight[0], mDark[0], themeProgress.current)),
        Math.round(lerp(mLight[1], mDark[1], themeProgress.current)),
        Math.round(lerp(mLight[2], mDark[2], themeProgress.current))
      ];

      const fLight = [246, 244, 239];
      const fDark = [26, 26, 26];
      const fogColor = `rgba(${Math.round(lerp(fLight[0], fDark[0], themeProgress.current))}, ${Math.round(lerp(fLight[1], fDark[1], themeProgress.current))}, ${Math.round(lerp(fLight[2], fDark[2], themeProgress.current))}, `;

      // Absolute real-time tracking for ambient motion (independent of frame rate)
      const now = performance.now();

      // Panorama camera move: 1 = camera low in the mist, 0 = settled.
      let dolly = 0;
      const cin = cinema.current;
      if (cin && !reduceMotion) {
        const t = Math.max(0, (now - cin.start) / (cin.dir === 'in' ? 2300 : 650));
        if (cin.dir === 'in') {
          dolly = t >= 1 ? 0 : 1 - (1 - Math.pow(1 - t, 3));
          if (t >= 1) cinema.current = null;
        } else {
          // On the way out the mist rolls in at once, hiding the phone's relayout, then the window closes.
          const u = Math.min(1, t);
          dolly = 1 - (1 - u) * (1 - u);
        }
      }
      const ambientTime = now * 0.001;

      // Panorama camera and time of day.
      const fdt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;
      const worldW = inPanorama ? w * 3 : w;
      if (inPanorama) {
        cam.x += (cam.tx - cam.x) * 0.1;
        cam.y += (cam.ty - cam.y) * 0.08;
        // Holding eases the sun into motion; letting go eases it to a stop and leaves it there.
        const holding = !!hold && now - hold.start > 300;
        todVel += ((holding ? 0.16 : 0) - todVel) * Math.min(1, fdt * (holding ? 2.6 : 3.2));
        if (todVel < 0.0005 && !holding) todVel = 0;
        tod = (tod + todVel * fdt) % 1;
      }
      const bump = (t: number, a: number, b: number) => (t > a && t < b ? Math.sin(((t - a) / (b - a)) * Math.PI) : 0);
      const ss = (a: number, b: number, t: number) => {
        const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
        return x * x * (3 - 2 * x);
      };
      const sunset = bump(tod, 0.06, 0.58);
      const nightfall = ss(0.44, 0.56, tod) * (1 - ss(0.78, 0.9, tod));
      const dawn = bump(tod, 0.74, 1) * 0.9;
      momentRef.current = nightfall > 0.5 ? 'NIGHT' : dawn > 0.45 ? 'DAWN' : sunset > 0.45 && tod < 0.5 ? 'SUNSET' : '';

      if (sunset + nightfall + dawn > 0.003) {
        // One sky, blended from the moments' palettes (premultiplied), so in-betweens stay clean.
        const day = Math.max(0, 1 - sunset - nightfall - dawn);
        const blend = (stops: number[][]) => {
          const weights = [day, sunset, nightfall, dawn];
          let r = 0;
          let g = 0;
          let bl = 0;
          let al = 0;
          stops.forEach((c, k) => {
            const wa = weights[k] * c[3];
            r += c[0] * wa;
            g += c[1] * wa;
            bl += c[2] * wa;
            al += wa;
          });
          return al > 0 ? `rgba(${Math.round(r / al)}, ${Math.round(g / al)}, ${Math.round(bl / al)}, ${Math.min(1, al)})` : 'rgba(0,0,0,0)';
        };
        //            day                 sunset                 night                 dawn
        const top = blend([[0, 0, 0, 0], [132, 104, 168, 0.28], [12, 16, 32, 0.9], [150, 168, 212, 0.24]]);
        const mid = blend([[0, 0, 0, 0], [240, 150, 112, 0.44], [18, 22, 42, 0.88], [238, 186, 192, 0.32]]);
        const low = blend([[0, 0, 0, 0], [252, 188, 120, 0.5], [40, 46, 72, 0.82], [255, 214, 170, 0.38]]);
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, top);
        sky.addColorStop(0.62, mid);
        sky.addColorStop(1, low);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);

        // The sun sets on the right and rises on the left, behind the ridges.
        const drawSun = (x: number, y: number, a: number) => {
          if (a < 0.01) return;
          const r = h * 0.045;
          const gl = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
          gl.addColorStop(0, `rgba(255, 210, 150, ${0.5 * a})`);
          gl.addColorStop(1, 'rgba(255, 190, 130, 0)');
          ctx.fillStyle = gl;
          ctx.beginPath();
          ctx.arc(x, y, r * 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(255, 228, 180, ${0.95 * a})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        };
        const setP = ss(0, 0.5, tod);
        drawSun(w * 0.62, h * (0.16 + 0.66 * setP * setP), (1 - nightfall) * (tod < 0.6 ? 1 : 0));
        const riseP = ss(0.8, 1, tod);
        drawSun(w * 0.34, h * (0.82 - 0.66 * riseP * (2 - riseP)), (1 - nightfall) * (tod > 0.75 ? 1 : 0));
      }

      // Stars, only on dark nights (or at the end of a time-lapse), drawn first so the ranges sit in front.
      if (((night && themeProgress.current > 0.05) || nightfall > 0.02) && !reduceMotion) {
        if (now - twinkle.start > 5000 + (twinkle.star % 4) * 1500) twinkle = { star: Math.floor(Math.random() * stars.length), start: now };
        const starIn = Math.max(night ? themeProgress.current * easeEntry : 0, nightfall);
        for (let s = 0; s < stars.length; s++) {
          const st = stars[s];
          let a = st.a * (0.75 + 0.25 * Math.sin(ambientTime * st.speed + st.phase)) * starIn;
          let r = st.r;
          if (s === twinkle.star) {
            const tw = Math.sin(Math.min(1, (now - twinkle.start) / 1400) * Math.PI);
            a = Math.min(1, a + tw * 0.7 * starIn);
            r = st.r * (1 + tw * 0.8);
            if (tw > 0.05) {
              ctx.strokeStyle = `rgba(225, 230, 240, ${tw * 0.35 * starIn})`;
              ctx.lineWidth = 0.5;
              ctx.beginPath();
              ctx.moveTo(st.x * w - r * 4, st.y * h);
              ctx.lineTo(st.x * w + r * 4, st.y * h);
              ctx.moveTo(st.x * w, st.y * h - r * 4);
              ctx.lineTo(st.x * w, st.y * h + r * 4);
              ctx.stroke();
            }
          }
          ctx.fillStyle = `rgba(225, 230, 240, ${a})`;
          ctx.beginPath();
          ctx.arc(st.x * w, st.y * h, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // New Year: quiet fireworks far behind the ranges, so the mountains hide their low parts.
      if (occasion === 'newyear' && !reduceMotion && easeEntry > 0.9) {
        const fdt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
        const finale = isFinale();
        if (now >= nextRocket) {
          rockets.push({ x: w * (0.12 + Math.random() * 0.76), y: h * 0.8, ty: h * (0.1 + Math.random() * 0.25), vy: -h * (0.55 + Math.random() * 0.2), sparks: null, age: 0 });
          nextRocket = now + (finale ? 450 + Math.random() * 500 : 3200 + Math.random() * 3800);
        }
        const fade = 1 - dolly;
        const warm = themeProgress.current > 0.5 ? '242, 214, 160' : '168, 136, 84';
        const cool = themeProgress.current > 0.5 ? '230, 232, 238' : '120, 116, 110';
        for (let r = rockets.length - 1; r >= 0; r--) {
          const rk = rockets[r];
          rk.age += fdt;
          if (!rk.sparks) {
            rk.y += rk.vy * fdt;
            ctx.strokeStyle = `rgba(${warm}, ${0.35 * fade})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(rk.x, rk.y);
            ctx.lineTo(rk.x, rk.y + 10);
            ctx.stroke();
            if (rk.y <= rk.ty) {
              const n = 36 + Math.floor(Math.random() * 20);
              rk.sparks = Array.from({ length: n }, (_, k) => {
                const a = (k / n) * Math.PI * 2 + Math.random() * 0.2;
                const sp = 28 + Math.random() * 32;
                return { x: rk.x, y: rk.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1.5 + Math.random() * 0.9, age: 0, warm: Math.random() < 0.7 };
              });
            }
            continue;
          }
          let alive = 0;
          for (const sp of rk.sparks) {
            sp.age += fdt;
            if (sp.age > sp.life) continue;
            alive++;
            const drag = Math.exp(-fdt * 1.4);
            sp.vx *= drag;
            sp.vy = sp.vy * drag + 16 * fdt;
            sp.x += sp.vx * fdt;
            sp.y += sp.vy * fdt;
            const a = Math.pow(1 - sp.age / sp.life, 1.6) * 0.75 * fade;
            ctx.fillStyle = `rgba(${sp.warm ? warm : cool}, ${a})`;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, 0.9, 0, Math.PI * 2);
            ctx.fill();
          }
          if (!alive) rockets.splice(r, 1);
        }
      }

      // 6 Layers of dramatic overlapping mountain ridges
      const layers = 6;
      // Cycles in seconds for each layer so they never sync (20-70 seconds)
      const cyclePeriods = [70, 60, 50, 40, 30, 20];

      for (let i = 0; i < layers; i++) {
        const depth = i / (layers - 1); // 0 = furthest back, 1 = closest front

        ctx.beginPath();
        ctx.moveTo(-50, h + 50); // padding to prevent tearing

        // Ambient drifting with specific, non-syncing cycles
        const speedX = (2 * Math.PI) / cyclePeriods[i];
        const speedY = (2 * Math.PI) / (cyclePeriods[i] * 1.3);

        // Background ~1.5px, Midground ~3.5px, Foreground ~6px (Exaggerated 3x for debugging)
        const maxAmbientX = (1.5 + depth * 4.5) * 3;
        const maxAmbientY = (0.5 + depth * 2.5) * 3;

        const ambientX = Math.sin(ambientTime * speedX) * maxAmbientX;
        const ambientY = Math.cos(ambientTime * speedY) * maxAmbientY;

        // Viewport Parallax Mapping (Foreground: ~8px, Mid: ~5px, Back: ~1.5px)
        const parallaxAmp = 1.5 + depth * 6.5;
        const parallaxX = mouse.current.x * parallaxAmp;
        const parallaxY = mouse.current.y * parallaxAmp;

        // In the panorama, near ranges slide past faster than far ones as the camera turns,
        // and looking up lowers them (more so the nearer they are).
        const viewStart = inPanorama ? w + cam.x : 0;
        const camF = 0.4 + depth * 0.6;
        const lookUp = inPanorama ? cam.y * h * (0.12 + depth * 0.22) : 0;
        const totalShiftX = ambientX + parallaxX - viewStart * camF;
        const totalShiftY = ambientY + parallaxY + lookUp;

        const emergeOffset = (1 - easeEntry) * h + dolly * h * (0.04 + depth * 0.26);
        const baseHeight = h * 0.6 + (depth * h * 0.4) + emergeOffset;
        const amplitude = h * 0.5 + (depth * h * 0.2);

        const ridge = ridgeCache[i];
        const kFrom = Math.max(0, Math.floor((-10 - totalShiftX) / 2));
        const kTo = Math.min(ridge.length - 1, Math.ceil((w + 110 - totalShiftX) / 2));
        for (let k = kFrom; k <= kTo; k++) {
          ctx.lineTo(-50 + k * 2 + totalShiftX, baseHeight - ridge[k] * amplitude + totalShiftY);
        }

        ctx.lineTo(w + 50, h + 50);
        ctx.closePath();

        const alpha = 0.15 + (depth * 0.75) * easeEntry;
        const color = `rgba(${mountainColorBase[0]}, ${mountainColorBase[1]}, ${mountainColorBase[2]}, ${alpha})`;

        ctx.fillStyle = color;
        ctx.fill();

        // The secret: a tiny cabin far to the right of the wide range, only there in the panorama.
        if (inPanorama && i === 3) {
          const k = Math.max(2, Math.min(ridge.length - 3, Math.round((worldW * 0.74 + 50) / 2)));
          const cx = -50 + k * 2 + totalShiftX;
          if (cx > -60 && cx < w + 60) {
            const gy = baseHeight - Math.max(ridge[k - 2], ridge[k], ridge[k + 2]) * amplitude + totalShiftY + 2;
            const s = Math.max(7, h * 0.028);
            ctx.fillStyle = `rgba(${mountainColorBase[0]}, ${mountainColorBase[1]}, ${mountainColorBase[2]}, ${Math.min(1, alpha + 0.25)})`;
            ctx.fillRect(cx - s * 0.8, gy - s, s * 1.6, s * 1.6); // walls run down into the slope
            ctx.beginPath();
            ctx.moveTo(cx - s * 1.05, gy - s + 0.5);
            ctx.lineTo(cx, gy - s * 1.85);
            ctx.lineTo(cx + s * 1.05, gy - s + 0.5);
            ctx.closePath();
            ctx.fill();
            ctx.fillRect(cx + s * 0.35, gy - s * 1.75, s * 0.28, s * 0.6);
            // the one warm window
            const glowA = 0.55 + 0.35 * nightfall + 0.08 * Math.sin(ambientTime * 2.3);
            const wx = cx - s * 0.32;
            const wy = gy - s * 0.62;
            const wg = ctx.createRadialGradient(wx, wy, 0, wx, wy, s * 1.6);
            wg.addColorStop(0, `rgba(250, 200, 120, ${0.45 * glowA})`);
            wg.addColorStop(1, 'rgba(250, 200, 120, 0)');
            ctx.fillStyle = wg;
            ctx.fillRect(wx - s * 1.6, wy - s * 1.6, s * 3.2, s * 3.2);
            ctx.fillStyle = `rgba(252, 214, 140, ${glowA})`;
            ctx.fillRect(wx - s * 0.16, wy - s * 0.16, s * 0.34, s * 0.34);
            // a curl of chimney smoke
            for (let j = 0; j < 3; j++) {
              const ph = (ambientTime * 0.3 + j / 3) % 1;
              ctx.fillStyle = `rgba(${mountainColorBase[0]}, ${mountainColorBase[1]}, ${mountainColorBase[2]}, ${(1 - ph) * 0.22})`;
              ctx.beginPath();
              ctx.arc(cx + s * 0.49 + Math.sin(ph * 6 + j) * s * 0.25 + ph * s * 0.9, gy - s * 1.85 - ph * s * 2.4, s * (0.14 + ph * 0.32), 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Christmas: one warm star above the tallest far peak, and small lit trees on a near ridge.
        if (occasion === 'christmas') {
          // One warm star above the tallest far peak.
          if (i === 0) {
            let best = 0;
            for (let k = 0; k < ridge.length; k++) {
              const x = -50 + k * 2;
              if (x > worldW * 0.15 && x < worldW * 0.85 && ridge[k] > ridge[best]) best = k;
            }
            const sx = -50 + best * 2 + totalShiftX;
            const peakY = baseHeight - ridge[best] * amplitude + totalShiftY;
            const sy = Math.max(h * 0.08, peakY - h * 0.2);
            const pulse = 0.82 + 0.18 * Math.sin(ambientTime * 1.3);
            const a = easeEntry * (1 - dolly) * pulse;
            const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, 16);
            glow.addColorStop(0, `rgba(246, 214, 150, ${0.5 * a})`);
            glow.addColorStop(1, 'rgba(246, 214, 150, 0)');
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(sx, sy, 16, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = `rgba(236, 196, 120, ${0.55 * a})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(sx - 9 * pulse, sy);
            ctx.lineTo(sx + 9 * pulse, sy);
            ctx.moveTo(sx, sy - 12 * pulse);
            ctx.lineTo(sx, sy + 12 * pulse);
            ctx.stroke();
            ctx.fillStyle = `rgba(250, 232, 190, ${0.95 * a})`;
            ctx.beginPath();
            ctx.arc(sx, sy, 1.6, 0, Math.PI * 2);
            ctx.fill();
          }

          // A few pines along the second-nearest ridge, each strung with tiny warm lights.
          if (i === layers - 2) {
            for (const [fx, size] of TREES) {
              const k = Math.max(1, Math.min(ridge.length - 2, Math.round((fx * worldW + 50) / 2)));
              const tx = -50 + k * 2 + totalShiftX;
              const ty = baseHeight - ridge[k] * amplitude + totalShiftY + 2;
              const th = size * (0.6 + 0.4 * easeEntry);
              ctx.fillStyle = color;
              for (let tier = 0; tier < 3; tier++) {
                const tw = th * (0.42 - tier * 0.09);
                const top = ty - th * (0.45 + tier * 0.28);
                const bottom = ty - th * (tier * 0.26);
                ctx.beginPath();
                ctx.moveTo(tx, top - th * 0.12);
                ctx.lineTo(tx + tw, bottom);
                ctx.lineTo(tx - tw, bottom);
                ctx.closePath();
                ctx.fill();
              }
              const lightsIn = easeEntry * (1 - dolly);
              for (let L = 0; L < 5; L++) {
                const ly = ty - th * (0.12 + L * 0.17);
                const lx = tx + Math.sin(L * 2.4 + fx * 10) * th * (0.3 - L * 0.045);
                const tw2 = 0.55 + 0.45 * Math.sin(ambientTime * (1.6 + L * 0.3) + fx * 20 + L);
                ctx.fillStyle = `rgba(${L % 2 ? '236, 196, 120' : '214, 120, 104'}, ${tw2 * 0.9 * lightsIn})`;
                ctx.beginPath();
                ctx.arc(lx, ly, 0.9, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.fillStyle = `rgba(246, 214, 150, ${0.9 * lightsIn})`;
              ctx.beginPath();
              ctx.arc(tx, ty - th * 1.05, 1.1, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Base fog integration
        const fogBaseY = baseHeight - amplitude * 0.2;
        const fogGradient = ctx.createLinearGradient(0, fogBaseY - h * 0.15, 0, h);
        const layerFogAlpha = 0.8 - (depth * 0.3);

        fogGradient.addColorStop(0, `${fogColor}0)`);
        fogGradient.addColorStop(0.4, `${fogColor}${layerFogAlpha * 0.4 * easeEntry})`);
        fogGradient.addColorStop(1, `${fogColor}${layerFogAlpha * easeEntry})`);

        ctx.fillStyle = fogGradient;
        ctx.fillRect(-50, fogBaseY - h * 0.15, w + 100, h - (fogBaseY - h * 0.15) + 50);

        // Drifting Mist between layers
        if (i < layers - 1) {
          const mistBaseY = baseHeight - amplitude * 0.25;
          for (let m = 0; m < 2; m++) {
            // Very slow horizontal movement, increased slightly
            const mistX = ((ambientTime * (5 + i * 2.5) + m * (w / 2)) % (w + 800)) - 400;
            // Naturally disappear and reform
            const mistOpacity = (Math.sin(ambientTime * 0.2 + i + m) * 0.5 + 0.5) * 0.06 * easeEntry;

            if (mistOpacity > 0.01) {
              const mistY = mistBaseY + Math.cos(ambientTime * 0.25 + m) * 15 + totalShiftY;
              const mistR = 120 + i * 30;

              ctx.beginPath();
              const mistGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, mistR);
              const mistLight = [255, 255, 255];
              const mistDark = [200, 215, 225];
              const cRGB = `${Math.round(lerp(mistLight[0], mistDark[0], themeProgress.current))},${Math.round(lerp(mistLight[1], mistDark[1], themeProgress.current))},${Math.round(lerp(mistLight[2], mistDark[2], themeProgress.current))}`;
              mistGrad.addColorStop(0, `rgba(${cRGB}, ${mistOpacity})`);
              mistGrad.addColorStop(1, `rgba(${cRGB}, 0)`);

              ctx.fillStyle = mistGrad;
              ctx.save();
              ctx.translate(mistX, mistY);
              // Stretch mist horizontally to feel like atmospheric fog bands
              ctx.scale(2.5, 0.5);
              ctx.arc(0, 0, mistR, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }
        }

        // The bird, and at Christmas Santa's sleigh, fly just behind the nearer ranges.
        if (i === 1 && occasion === 'christmas') {
          drawSleigh(now, `rgba(${mountainColorBase[0]}, ${mountainColorBase[1]}, ${mountainColorBase[2]}, ${0.72 * easeEntry * (1 - dolly)})`);
        }
        if (i === 1) {
          drawBird(now, `rgba(${mountainColorBase[0]}, ${mountainColorBase[1]}, ${mountainColorBase[2]}, ${0.55 * easeEntry})`);
        }
      }

      // The light on the ranges themselves: warm at sunset, rosy at dawn, dim at night.
      if (sunset + nightfall + dawn > 0.003) {
        const wa = sunset * 0.11 + dawn * 0.07 + nightfall * 0.38;
        const r = (255 * sunset * 0.11 + 246 * dawn * 0.07 + 10 * nightfall * 0.38) / Math.max(wa, 1e-6);
        const g = (140 * sunset * 0.11 + 176 * dawn * 0.07 + 12 * nightfall * 0.38) / Math.max(wa, 1e-6);
        const bl = (80 * sunset * 0.11 + 160 * dawn * 0.07 + 24 * nightfall * 0.38) / Math.max(wa, 1e-6);
        ctx.fillStyle = `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(bl)}, ${wa})`;
        ctx.fillRect(0, 0, w, h);
      }

      // Seasonal particles, in front of the ranges.
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (particles.length) {
        const particleIn = Math.max(0, Math.min(1, (entryProgress.current - 0.55) / 0.35));
        const breeze = 0.018 + Math.sin(ambientTime * 0.13) * 0.012 + Math.sin(ambientTime * 0.37) * 0.006;

        // A quick sweep of the cursor or a finger through the frame sends a gust.
        const speed = Math.hypot(pointer.vx, pointer.vy);
        const gusting = pointer.inside && speed > 350 && now - pointer.t < 120;

        // Holding: pull particles toward the finger and slow their fall, stronger the longer the hold.
        const holdStrength = hold && !inPanorama ? Math.min(1, (now - hold.start) / HOLD_MS) : 0;
        if (hold && holdStrength >= 1 && !hold.buzzed) {
          hold.buzzed = true;
          navigator.vibrate?.(8);
        }

        for (let p = 0; p < particles.length; p++) {
          const pt = particles[p];
          if (hold && holdStrength > 0.1) {
            const dx = (hold.x - pt.sx) / Math.max(1, w);
            const dy = (hold.y - pt.sy) / Math.max(1, h);
            pt.vx += dx * 3.2 * holdStrength * dt;
            pt.vy += (dy * 3.2 - pt.fall * 1.8) * holdStrength * dt;
          }
          if (gusting) {
            const d = Math.hypot(pt.sx - pointer.x, pt.sy - pointer.y);
            if (d < 80) {
              const f = (1 - d / 80) * 0.0009;
              pt.vx += (pointer.vx / Math.max(1, w)) * f * 60;
              pt.vy += (pointer.vy / Math.max(1, h)) * f * 60;
              pt.rotSpeed += (Math.random() - 0.5) * 0.4;
            }
          }
          if (!stepParticle(pt, dt, breeze, ambientTime)) {
            particles[p] = makeParticle(kind, rand, true);
            continue;
          }
          const parallax = 1.5 + pt.z * 6.5;
          const swayPx = pt.kind === 'firefly' ? 0 : Math.sin(pt.sway) * (6 + pt.z * 10);
          const px = pt.x * w + swayPx + mouse.current.x * parallax;
          const py = pt.y * h + mouse.current.y * parallax;
          drawParticle(ctx, pt, px, py, themeProgress.current, particleIn * (1 - dolly), ambientTime);
        }
      }

      // Mist that clears as the camera rises (and rolls back in on the way out).
      if (dolly > 0.001) {
        ctx.fillStyle = `${fogColor}${dolly * 0.6})`;
        ctx.fillRect(0, 0, w, h);
      }

      // A faint ring fills around the finger while holding (after a beat, so taps never flash it).
      if (hold && !inPanorama && now - hold.start > 250) {
        const prog = Math.min(1, (now - hold.start) / HOLD_MS);
        ctx.strokeStyle = `rgba(${mountainColorBase[0]}, ${mountainColorBase[1]}, ${mountainColorBase[2]}, ${0.18 + prog * 0.3})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(hold.x, hold.y, 16, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2);
        ctx.stroke();
      }

      // Final full-screen scroll fog (fades out the entire artwork on scroll)
      const scrollFog = fogDensity.get();
      if (scrollFog > 0) {
        ctx.fillStyle = `${fogColor}${scrollFog})`;
        ctx.fillRect(0, 0, w, h);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    // Only animate while the canvas is on screen and the tab is visible.
    const start = () => {
      if (running || !isVisible || document.hidden) return;
      running = true;
      lastTime = performance.now();
      animationFrameId = requestAnimationFrame(render);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(animationFrameId);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) start(); else stop();
    });
    intersectionObserver.observe(canvas);

    const handleVisibilityChange = () => {
      if (document.hidden) stop(); else start();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    start();

    // Grow a new range: sink the current one, then rise on a fresh seed.
    const reseed = () => {
      if (pendingSeed !== null) return;
      let next = HOME_SEED;
      while (next === HOME_SEED || next === seed) next = 1000 + Math.floor(Math.random() * 9000);
      pendingSeed = next;
      setSeedLabel(next);
      const url = new URL(window.location.href);
      url.searchParams.set('seed', String(next));
      window.history.replaceState(window.history.state, '', url);
    };

    const trackPointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const t = performance.now();
      const dtp = Math.max(1, t - pointer.t);
      if (pointer.inside) {
        pointer.vx = ((x - pointer.x) / dtp) * 1000;
        pointer.vy = ((y - pointer.y) / dtp) * 1000;
      }
      pointer.x = x;
      pointer.y = y;
      pointer.t = t;
      pointer.inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
    };

    const handleGlobalMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      mouse.current.targetX = x;
      mouse.current.targetY = y;
      mouse.current.isActive = true;
      trackPointer(e.clientX, e.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) trackPointer(t.clientX, t.clientY);
    };

    const local = (e: { clientX: number; clientY: number }) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const handlePointerDown = (e: PointerEvent) => {
      lastPointerType = e.pointerType;
      if (reduceMotion || e.button > 0) return;
      const { x, y } = local(e);
      hold = { start: performance.now(), x, y, cx: e.clientX, cy: e.clientY, id: e.pointerId, buzzed: false };
      if (inPanorama) {
        drag = { x: e.clientX, camStart: cam.tx, moved: false };
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch {
          /* ignore */
        }
      }
    };
    const handlePointerMove = (e: PointerEvent) => {
      if (drag) {
        const dx = e.clientX - drag.x;
        if (Math.abs(dx) > 8) {
          drag.moved = true;
          hold = null;
        }
        if (drag.moved) cam.tx = Math.max(-w, Math.min(w, drag.camStart - dx * 1.4));
      }
      if (!hold || e.pointerId !== hold.id) return;
      const { x, y } = local(e);
      if (Math.hypot(x - hold.x, y - hold.y) > 12) hold = null; // it's a swipe or a scroll, not a hold
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (drag) {
        if (drag.moved) suppressClick = true;
        drag = null;
      }
      if (!hold || e.pointerId !== hold.id) return;
      const held = performance.now() - hold.start;
      if (inPanorama) {
        // In the panorama a hold moves the sun; letting go leaves it where it is.
        if (held > 300) suppressClick = true;
        hold = null;
        return;
      }
      if (held >= HOLD_MS) {
        suppressClick = true;
        // Throw the gathered particles outward, then hand off to the page-wide storm.
        for (const p of particles) {
          const dx = p.sx - hold.x;
          const dy = p.sy - hold.y;
          const d = Math.max(8, Math.hypot(dx, dy));
          p.vx += (dx / d) * 0.6;
          p.vy += (dy / d) * 0.6 - 0.2;
        }
        window.dispatchEvent(new CustomEvent('petalstorm', { detail: { x: hold.cx, y: hold.cy } }));
      } else if (held > 450) {
        suppressClick = true; // a hesitant press shouldn't reseed either
      }
      hold = null;
    };
    const handlePointerCancel = () => {
      hold = null;
      drag = null;
    };
    const handleContextMenu = (e: Event) => e.preventDefault();

    // Click a particle and it flutters away; click anywhere else in the frame for a new range.
    const handleClick = (e: MouseEvent) => {
      if (suppressClick) {
        suppressClick = false;
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      let hit: Particle | null = null;
      let best = lastPointerType === 'touch' ? 30 : 18; // fingers need a bigger target
      for (const p of particles) {
        const d = Math.hypot(p.sx - x, p.sy - y);
        if (d < best) {
          best = d;
          hit = p;
        }
      }
      if (hit) {
        hit.vy = hit.kind === 'firefly' ? -0.25 : -0.55;
        hit.vx = (Math.random() - 0.5) * 0.7;
        hit.rotSpeed *= 4;
        hit.flipSpeed *= 2.5;
        return;
      }
      reseed();
    };

    // Plain "r" (no modifiers, not while typing) also grows a new range.
    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== 'r' || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.repeat) return;
      const el = document.activeElement as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (window.scrollY > window.innerHeight) return; // only while the landscape is in view
      reseed();
    };

    const handleDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      if (inPanorama) {
        // Turning the phone looks around the range; leaning it back raises the eye-line.
        if (e.alpha !== null) {
          if (yaw0 === null) yaw0 = e.alpha;
          const d = ((e.alpha - yaw0 + 540) % 360) - 180;
          cam.tx = Math.max(-w, Math.min(w, (-d / 55) * w));
        }
        const angle = (screen.orientation && screen.orientation.angle) || 90;
        const pitch = angle === 270 ? -e.gamma : e.gamma;
        if (pitch0 === null) pitch0 = pitch;
        cam.ty = Math.max(-0.25, Math.min(1, -(pitch - pitch0) / 35));
        return;
      }
      const clamp = (val: number, min: number, max: number) => Math.min(Math.max(val, min), max);
      mouse.current.targetX = clamp(e.gamma, -30, 30) / 30;
      mouse.current.targetY = clamp(e.beta - 45, -30, 30) / 30;
      mouse.current.isActive = true;
    };

    window.addEventListener('mousemove', handleGlobalMouseMove, { passive: true });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: true });
    canvas.addEventListener('click', handleClick);
    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerup', handlePointerUp);
    canvas.addEventListener('pointercancel', handlePointerCancel);
    canvas.addEventListener('pointerleave', handlePointerCancel);
    canvas.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('keydown', handleKey);
    window.addEventListener('deviceorientation', handleDeviceOrientation);

    return () => {
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('click', handleClick);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('pointercancel', handlePointerCancel);
      canvas.removeEventListener('pointerleave', handlePointerCancel);
      canvas.removeEventListener('contextmenu', handleContextMenu);
      window.clearInterval(nightTimer);
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('deviceorientation', handleDeviceOrientation);
    };
  }, [fogDensity, panorama]);

  const inner = (
    <>
      {!panorama && (
        <motion.div
          style={{
            position: 'absolute',
            inset: 0,
            border: '1px solid var(--text-primary)',
            opacity: frameOpacity,
            pointerEvents: 'none',
            zIndex: 10
          }}
        />
      )}
      <canvas
        ref={canvasRef}
        aria-label="Mountain range"
        role="img"
        style={{
          width: '100%',
          height: '100%',
          opacity: 0.9,
          touchAction: panorama ? 'none' : 'pan-y',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          WebkitTouchCallout: 'none',
          WebkitTapHighlightColor: 'transparent',
        }}
      />
      {countdown && (
        <motion.span
          className="meta-tiny"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.2 }}
          style={{ position: 'absolute', left: '0.6rem', bottom: '0.5rem', zIndex: 11, pointerEvents: 'none', fontVariantNumeric: 'tabular-nums', color: 'var(--candle)', letterSpacing: '0.12em' }}
        >
          {countdown}
        </motion.span>
      )}
      <AnimatePresence>
        {seedLabel !== null && (
          <motion.span
            key={seedLabel}
            className="meta-tiny"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            style={{ position: 'absolute', right: '0.6rem', bottom: '0.5rem', zIndex: 11, pointerEvents: 'none', fontVariantNumeric: 'tabular-nums' }}
          >
            SEED {seedLabel}
          </motion.span>
        )}
      </AnimatePresence>
    </>
  );

  const frameBox: React.CSSProperties = {
    width: '100%',
    maxWidth: '520px',
    height: '240px',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-start'
  };

  const ease = [0.76, 0, 0.24, 1] as const; // slow in, slow out: a camera move, not a UI snap
  const settle = [0.22, 1, 0.36, 1] as const; // long, soft landing
  const enterDur = reduceMotionUI ? 0 : 1.5;
  const exitDur = reduceMotionUI ? 0 : 1.15;

  if (panorama) {
    // Rendered into <body>: the hero's transformed wrappers would otherwise trap position: fixed.
    return (
      <>
        <div ref={frameRef} style={frameBox} aria-hidden />
        {createPortal(
          <>
            {/* The lights dim: the page behind fades to the background colour. */}
            <motion.div
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: phase === 'exit' ? 0 : 1 }}
              transition={{ duration: phase === 'exit' ? exitDur * 0.7 : enterDur * 0.6, ease, delay: phase === 'exit' ? exitDur * 0.3 : 0 }}
              style={{ position: 'fixed', inset: 0, zIndex: 104, background: 'var(--bg-color)' }}
            />
            {/* The window opens from the frame's exact position to the whole screen. */}
            <motion.div
              initial={{ clipPath: inset }}
              animate={{ clipPath: phase === 'exit' ? inset : 'inset(0px 0px 0px 0px round 0px)' }}
              transition={{ duration: phase === 'exit' ? exitDur : enterDur, ease }}
              onAnimationComplete={() => {
                if (phaseRef.current === 'enter') setPhase('on');
                else if (phaseRef.current === 'exit') {
                  cinema.current = null;
                  returning.current = true;
                  setPhase('off');
                }
              }}
              style={{ position: 'fixed', inset: 0, zIndex: 105, display: 'flex', willChange: 'clip-path' }}
            >
              {/* Focus pull: the scene is there from the first frame, soft and slightly close, then settles sharp. */}
              <motion.div
                initial={reduceMotionUI ? false : { filter: 'blur(10px)', scale: 1.07, opacity: 1 }}
                animate={
                  phase === 'exit'
                    ? { filter: 'blur(7px)', scale: 1.035, opacity: [1, 1, 0.6] }
                    : { filter: 'blur(0px)', scale: 1, opacity: 1 }
                }
                transition={
                  phase === 'exit'
                    ? { duration: exitDur, ease, opacity: { duration: exitDur, times: [0, 0.8, 1] } }
                    : { duration: enterDur * 1.05, ease: settle, filter: { duration: enterDur * 0.9, ease: settle, delay: enterDur * 0.1 } }
                }
                style={{ position: 'absolute', inset: 0, display: 'flex', willChange: 'filter, transform' }}
              >
                {inner}
              </motion.div>

              {/* Postcard: shutter, flash, and the print sliding away */}
              {phase === 'on' && (
                <motion.button
                  aria-label="Print a postcard of this range"
                  onClick={takePostcard}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: 0.8 }}
                  whileTap={{ scale: 0.9 }}
                  style={{
                    position: 'absolute',
                    right: '1.25rem',
                    bottom: '1.1rem',
                    width: 46,
                    height: 46,
                    borderRadius: '50%',
                    border: '1.5px solid var(--text-primary)',
                    background: 'color-mix(in srgb, var(--bg-color) 55%, transparent)',
                    backdropFilter: 'blur(6px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  <span style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--text-primary)', opacity: 0.85 }} />
                </motion.button>
              )}
              <AnimatePresence>
                {flashKey > 0 && (
                  <motion.div
                    key={`flash-${flashKey}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 0.85, 0] }}
                    transition={{ duration: 0.5, times: [0, 0.15, 1] }}
                    style={{ position: 'absolute', inset: 0, background: '#fff', pointerEvents: 'none' }}
                  />
                )}
              </AnimatePresence>
              {printUrl && (
                <motion.img
                  key={printUrl}
                  src={printUrl}
                  alt=""
                  initial={{ opacity: 0, scale: 0.7, rotate: 0, y: 0 }}
                  animate={{ opacity: [0, 1, 1, 0], scale: [0.7, 0.5, 0.5, 0.46], rotate: [0, -4, -4, -7], y: ['0%', '0%', '0%', '70%'] }}
                  transition={{ duration: 2.6, times: [0, 0.2, 0.72, 1], ease: 'easeInOut' }}
                  onAnimationComplete={() => {
                    const u = printUrl;
                    setPrintUrl(null);
                    setTimeout(() => URL.revokeObjectURL(u), 30000);
                  }}
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    width: '100%',
                    marginLeft: '-50%',
                    marginTop: '-28%',
                    pointerEvents: 'none',
                    borderRadius: 3,
                    boxShadow: '0 18px 40px rgba(0,0,0,0.28)',
                  }}
                />
              )}

              {/* iPhone: one tap to let the panorama follow the phone */}
              {phase === 'on' && needsMotionPermission && !motionGranted && (
                <motion.button
                  onClick={askMotion}
                  className="meta-tiny"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.8, delay: 1.2 }}
                  style={{
                    position: 'absolute',
                    left: '50%',
                    bottom: '1.4rem',
                    transform: 'translateX(-50%)',
                    border: '1px solid var(--text-tertiary)',
                    borderRadius: 999,
                    padding: '0.55rem 1rem',
                    background: 'color-mix(in srgb, var(--bg-color) 60%, transparent)',
                    backdropFilter: 'blur(6px)',
                    color: 'var(--text-primary)',
                    letterSpacing: '0.12em',
                    cursor: 'pointer',
                  }}
                >
                  TAP TO LOOK AROUND
                </motion.button>
              )}

              {/* A quiet hint, after the title card */}
              {phase === 'on' && (
                <motion.span
                  className="meta-tiny"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 5, times: [0, 0.15, 0.8, 1], delay: 4.8 }}
                  style={{ position: 'absolute', left: '1.5rem', top: '1.25rem', letterSpacing: '0.14em', pointerEvents: 'none', textTransform: 'none' }}
                >
                  turn or drag to look around · hold to move the sun
                </motion.span>
              )}

              {/* A title card, like the end of an opening shot. */}
              {phase === 'on' && (
                <motion.span
                  className="meta-tiny"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 4.2, times: [0, 0.18, 0.75, 1], delay: 0.5 }}
                  style={{ position: 'absolute', left: '1.5rem', bottom: '1.25rem', letterSpacing: '0.18em', pointerEvents: 'none' }}
                >
                  SEED {seedLabel ?? HOME_SEED}
                </motion.span>
              )}
            </motion.div>
          </>,
          document.body
        )}
      </>
    );
  }

  const back = returning.current;
  return (
    <motion.div
      ref={frameRef}
      style={frameBox}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={back ? { duration: 0.45, ease: 'easeOut' } : { duration: 1.5, delay: 0.2 }}
      onAnimationComplete={() => (returning.current = false)}
    >
      {inner}
    </motion.div>
  );
};
