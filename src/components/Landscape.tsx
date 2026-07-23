import React, { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useTheme } from './ThemeContext';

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
  return function(x: number) {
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

export const Landscape: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  
  const mouse = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, isActive: false });
  const time = useRef(0);
  const entryProgress = useRef(0);

  const { scrollYProgress } = useScroll();
  const frameOpacity = useTransform(scrollYProgress, [0, 0.15], [0.15, 0]);
  const fogDensity = useTransform(scrollYProgress, [0, 0.15], [0, 1]);

  useEffect(() => {
    const handleWindowMouseMove = (e: MouseEvent) => {
      mouse.current.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.targetY = (e.clientY / window.innerHeight) * 2 - 1;
      mouse.current.isActive = true;
    };
    const handleWindowMouseLeave = () => {
      mouse.current.targetX = 0;
      mouse.current.targetY = 0;
      mouse.current.isActive = false;
    };

    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseout', handleWindowMouseLeave);
    
    return () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseout', handleWindowMouseLeave);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Fixed seed for the signature mountain range
    const prng = new PRNG(8888); 
    const noise = createNoise(prng);

    let animationFrameId: number;

    const render = () => {
      if (entryProgress.current < 1) {
        entryProgress.current += 0.005; 
      }
      const easeEntry = 1 - Math.pow(1 - entryProgress.current, 3);

      mouse.current.x += (mouse.current.targetX - mouse.current.x) * 0.05;
      mouse.current.y += (mouse.current.targetY - mouse.current.y) * 0.05;
      
      time.current += 0.001; // Slower time for grand scale
      
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
      
      const w = rect.width;
      const h = rect.height;

      ctx.clearRect(0, 0, w, h);

      const isDark = theme === 'dark';
      
      const mountainColorBase = isDark ? [130, 140, 155] : [40, 45, 50]; 
      const fogColor = isDark ? 'rgba(26, 26, 26, ' : 'rgba(245, 244, 240, ';

      // Drifting atmospheric haze/clouds in the very back
      ctx.fillStyle = `${fogColor}${0.7 * easeEntry})`;
      for (let c = 0; c < 3; c++) {
        const cx = ((time.current * 15 + c * 400) % (w + 600)) - 300;
        const cy = h * 0.3 + noise(c * 10) * 80;
        const cr = 150 + noise(c * 20) * 150;
        
        ctx.beginPath();
        const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr);
        gradient.addColorStop(0, `rgba(${isDark ? '200,210,220' : '255,255,255'}, ${0.15 * easeEntry})`);
        gradient.addColorStop(1, `rgba(${isDark ? '200,210,220' : '255,255,255'}, 0)`);
        ctx.fillStyle = gradient;
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6 Layers of dramatic overlapping mountain ridges
      const layers = 6;
      for (let i = 0; i < layers; i++) {
        const depth = i / (layers - 1); // 0 = furthest back, 1 = closest front
        
        ctx.beginPath();
        ctx.moveTo(0, h);
        
        const layerOffset = i * 250; // Vastly different segments of noise per layer
        
        // Parallax mapping: foreground (depth=1) is ±8px, background (depth=0) is ±2px
        const parallaxX = mouse.current.x * (2 + depth * 6);
        const parallaxY = mouse.current.y * (2 + depth * 6);

        // Very subtle mist drift + exact parallax X shift
        const mistShiftX = time.current * (5 + (1-depth)*10) + parallaxX;
        
        const emergeOffset = (1 - easeEntry) * h;
        
        // Push the base height down. Add parallax Y directly to baseHeight
        const baseHeight = h * 0.6 + (depth * h * 0.4) + emergeOffset - parallaxY;
        
        // Massive amplitude so peaks are extremely jagged and steep
        const amplitude = h * 0.5 + (depth * h * 0.2);

        for (let x = 0; x <= w; x += 2) {
          // Low frequency so mountains are wide, but ridged MF gives them sharp edges
          const nx = (x + mistShiftX + layerOffset) * 0.0015;
          const ridge = ridgedMF(nx, noise, 6);
          const y = baseHeight - ridge * amplitude;
          ctx.lineTo(x, y);
        }
        
        ctx.lineTo(w, h);
        ctx.closePath();

        // Atmospheric perspective: front is darker/sharper, back is faded
        const alpha = 0.15 + (depth * 0.75) * easeEntry;
        const color = `rgba(${mountainColorBase[0]}, ${mountainColorBase[1]}, ${mountainColorBase[2]}, ${alpha})`;
        
        ctx.fillStyle = color;
        ctx.fill();
        
        // Heavy base fog: Creates the "peaks floating in a sea of clouds" sumi-e look
        // The fog should be stronger at the bottom of the canvas and fade upwards
        const fogBaseY = baseHeight - amplitude * 0.3; // Fog starts covering the lower parts of the mountains
        const fogGradient = ctx.createLinearGradient(0, fogBaseY - h * 0.2, 0, h);
        const mouseMistIntensity = mouse.current.isActive ? Math.sin(time.current*3 + i)*0.05 : 0;
        
        // Density decreases as layers come forward, but remains heavy to separate ridges
        const layerFogAlpha = 0.8 - (depth * 0.3) + mouseMistIntensity;
        
        fogGradient.addColorStop(0, `${fogColor}0)`);
        fogGradient.addColorStop(0.4, `${fogColor}${layerFogAlpha * 0.5 * easeEntry})`);
        fogGradient.addColorStop(1, `${fogColor}${layerFogAlpha * easeEntry})`);
        
        ctx.fillStyle = fogGradient;
        ctx.fillRect(0, fogBaseY - h * 0.2, w, h - (fogBaseY - h * 0.2));
      }

      // Final full-screen scroll fog (fades out the entire artwork on scroll)
      const scrollFog = fogDensity.get();
      if (scrollFog > 0) {
        ctx.fillStyle = `${fogColor}${scrollFog})`;
        ctx.fillRect(0, 0, w, h);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationFrameId);
  }, [theme, fogDensity]);
  return (
    <motion.div 
      style={{ 
        width: '100%', 
        maxWidth: '520px', 
        height: '240px',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start'
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1, delay: 0.2 }}
    >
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
      <canvas 
        ref={canvasRef} 
        style={{ width: '100%', height: '100%', opacity: 0.9 }} 
      />
    </motion.div>
  );
};
