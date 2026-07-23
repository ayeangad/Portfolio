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

      // Very slow time progression for 20-60s loops
      const ambientTime = time.current;

      // 6 Layers of dramatic overlapping mountain ridges
      const layers = 6;
      // Cycles in seconds for each layer so they never sync
      const cyclePeriods = [72, 63, 57, 48, 41, 35];
      
      for (let i = 0; i < layers; i++) {
        const depth = i / (layers - 1); // 0 = furthest back, 1 = closest front
        
        ctx.beginPath();
        ctx.moveTo(-50, h + 50); // padding to prevent tearing
        
        const layerOffset = i * 250;
        
<<<<<<< HEAD
        // Parallax mapping: foreground (depth=1) is ±8px, background (depth=0) is ±2px
        const parallaxX = mouse.current.x * (2 + depth * 6);
        const parallaxY = mouse.current.y * (2 + depth * 6);

        // Very subtle mist drift + exact parallax X shift
        const mistShiftX = time.current * (5 + (1-depth)*10) + parallaxX;
        
        const emergeOffset = (1 - easeEntry) * h;
        
        // Push the base height down. Add parallax Y directly to baseHeight
        const baseHeight = h * 0.6 + (depth * h * 0.4) + emergeOffset - parallaxY;
        
        // Massive amplitude so peaks are extremely jagged and steep
=======
        // Ambient drifting with specific, non-syncing 35-72 second cycles
        // time.current increases by roughly 0.06 per second (60fps)
        const speedX = (2 * Math.PI) / (cyclePeriods[i] * 0.06);
        const speedY = (2 * Math.PI) / ((cyclePeriods[i] + 7) * 0.06); 
        const ambientX = Math.sin(ambientTime * speedX) * (4 + depth * 4); // ±4px to ±8px
        const ambientY = Math.cos(ambientTime * speedY) * (2 + depth * 2); // ±2px to ±4px
        
        // Viewport Parallax Mapping (Foreground: ±6px, Mid: ±4px, Back: ±2px, Haze: ±1px)
        const parallaxAmp = 1 + depth * 5; 
        const parallaxX = mouse.current.x * parallaxAmp;
        const parallaxY = mouse.current.y * parallaxAmp;
        
        const totalShiftX = ambientX + parallaxX;
        const totalShiftY = ambientY + parallaxY;
        
        const emergeOffset = (1 - easeEntry) * h;
        const baseHeight = h * 0.6 + (depth * h * 0.4) + emergeOffset;
>>>>>>> experiments
        const amplitude = h * 0.5 + (depth * h * 0.2);

        for (let x = -50; x <= w + 50; x += 2) {
          const nx = (x + layerOffset) * 0.0015;
          const ridge = ridgedMF(nx, noise, 6);
          const y = baseHeight - ridge * amplitude + totalShiftY;
          ctx.lineTo(x + totalShiftX, y);
        }
        
        ctx.lineTo(w + 50, h + 50);
        ctx.closePath();

        const alpha = 0.15 + (depth * 0.75) * easeEntry;
        const color = `rgba(${mountainColorBase[0]}, ${mountainColorBase[1]}, ${mountainColorBase[2]}, ${alpha})`;
        
        ctx.fillStyle = color;
        ctx.fill();
        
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
            // Very slow horizontal movement
            const mistX = ((ambientTime * (15 + i * 3) + m * (w/2)) % (w + 800)) - 400;
            // Naturally disappear and reform (opacity peaks at 4-6%)
            const mistOpacity = (Math.sin(ambientTime * 1.8 + i + m) * 0.5 + 0.5) * 0.06 * easeEntry;
            
            if (mistOpacity > 0.01) {
              const mistY = mistBaseY + Math.cos(ambientTime * 2 + m) * 15 + totalShiftY;
              const mistR = 120 + i * 30;
              
              ctx.beginPath();
              const mistGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, mistR);
              const cRGB = isDark ? '200,215,225' : '255,255,255';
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

    const handleGlobalMouseMove = (e: MouseEvent) => {
      // Normalize cursor to viewport (-1 to 1)
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      mouse.current.targetX = x;
      mouse.current.targetY = y;
      mouse.current.isActive = true;
    };

    window.addEventListener('mousemove', handleGlobalMouseMove);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleGlobalMouseMove);
    };
  }, [theme, fogDensity]);
<<<<<<< HEAD
=======

>>>>>>> experiments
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
<<<<<<< HEAD
      transition={{ duration: 1, delay: 0.2 }}
=======
      transition={{ duration: 1.5, delay: 0.2 }}
>>>>>>> experiments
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
