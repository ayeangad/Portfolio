<<<<<<< HEAD
import React, { useRef, useState, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import { easeLuxury } from '../../utils/animations';

export const RetrievalArena: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  // Custom easing for luxury interactions
=======
import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';

export const RetrievalArena: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  
  // Custom easing for luxury interactions
  const easeLuxury = [0.22, 1, 0.36, 1];
>>>>>>> experiments

  // SVG Line drawing triggered by inView
  const svgRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(svgRef, { once: true, margin: "-20%" });

  // A very smooth, non-snappy easing curve
  const easeSmooth = "easeInOut";

  return (
    <section 
      ref={containerRef}
      style={{ position: 'relative', paddingBottom: '25vh' }}
    >
      
      {/* Tiny page number metadata */}
<<<<<<< HEAD
      <motion.div 
        style={{ position: 'absolute', top: 0, right: '5vw' }}
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      >
=======
      <div style={{ position: 'absolute', top: 0, right: '5vw' }}>
>>>>>>> experiments
        <span className="meta-tiny">001</span>
      </div>

      <div className="grid-container">
        
        <div style={{ gridColumn: '2 / span 4', position: 'relative' }}>
          
          <motion.div
<<<<<<< HEAD
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            {/* Breaking the grid: Pulling the 01 into the negative margin */}
            <p 
=======
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 0.8, delay: 0, ease: easeLuxury }}
          >
            <motion.p 
>>>>>>> experiments
              className="meta-tiny" 
              style={{ position: 'absolute', left: '-3rem', top: '0.5rem' }}
            >
              01
<<<<<<< HEAD
            </p>
            <h2 className="text-display" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
              Retrieval Arena
            </h2>
=======
            </motion.p>
            <div style={{ marginBottom: '0.5rem' }}>
              <motion.a 
                href="https://github.com/ayeangad/Retrieval-Arena" 
                target="_blank" 
                rel="noopener noreferrer"
                style={{ 
                  textDecoration: 'none', 
                  color: 'var(--text-primary)',
                  display: 'inline-flex',
                  alignItems: 'baseline',
                  position: 'relative',
                  cursor: 'pointer'
                }}
                whileHover="hover"
                initial="rest"
                animate="rest"
              >
                <motion.h2 
                  className="text-display" 
                  style={{ fontSize: '2rem', margin: 0 }}
                  variants={{ 
                    rest: { y: 0, filter: "brightness(1)" }, 
                    hover: { y: -1, filter: "brightness(1.15)" } 
                  }}
                  transition={{ duration: 0.2, ease: easeLuxury }}
                >
                  Retrieval Arena
                </motion.h2>
                <motion.span 
                  variants={{ rest: { opacity: 0 }, hover: { opacity: 1 } }} 
                  transition={{ duration: 0.2, ease: easeLuxury }}
                  style={{ fontSize: '1.25rem', marginLeft: '0.5rem', fontWeight: 300, y: -2 }}
                >
                  ↗
                </motion.span>
              </motion.a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 0.8, delay: 0.05, ease: easeLuxury }}
          >
>>>>>>> experiments
            <p className="meta-label">RAG Evaluation Platform</p>
            <p className="meta-tiny" style={{ marginTop: '2.5rem', color: 'var(--text-tertiary)' }}>2026</p>
          </motion.div>

        </div>

        <div style={{ gridColumn: '7 / span 5' }}>
          <motion.p 
            className="text-body-dense" 
            style={{ color: 'var(--text-secondary)' }}
<<<<<<< HEAD
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 0.7, ease: "easeOut" }}
=======
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 0.8, delay: 0.1, ease: easeLuxury }}
>>>>>>> experiments
          >
            Measuring retrieval systems instead of guessing which architecture works best. An experimental framework for comparing retrieval pipelines under identical conditions.
          </motion.p>
        </div>

      </div>

      {/* Abstract Information Architecture (Information Design) */}
      <div className="grid-container" style={{ marginTop: 'clamp(10vh, 20vh, 25vh)' }} ref={svgRef}>
        <div style={{ gridColumn: '3 / span 8', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', position: 'relative' }}>
          
          <motion.span 
            className="meta-tiny" 
            style={{ letterSpacing: '0.1em', marginBottom: '2rem' }}
<<<<<<< HEAD
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: "easeOut" }}
=======
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.15, ease: easeLuxury }}
>>>>>>> experiments
          >
            Architecture Topology
          </motion.span>
          
<<<<<<< HEAD
          {!isMobile ? (
            /* Desktop SVG */
            <div style={{ position: 'relative', width: '105%', left: '-2.5%' }}>
              <svg viewBox="0 0 1000 100" style={{ overflow: 'visible', width: '100%', height: 'auto' }}>
                {/* 3 connecting segments that draw sequentially */}
                {[0, 1, 2].map((i) => {
                  const pos = [0, 333, 666, 1000];
                  return (
                    <motion.line 
                      key={`segment-${i}`}
                      x1={pos[i]} y1="50" x2={pos[i+1]} y2="50" 
                      stroke="var(--text-primary)" 
                      strokeWidth="1"
                      initial={{ pathLength: 0 }}
                      animate={isInView ? { pathLength: 1 } : { pathLength: 0 }}
                      transition={{ duration: 0.45, delay: 0.95 + i * 0.7, ease: easeSmooth }} 
                    />
                  );
                })}
                
                {/* Nodes and Labels */}
                {[0, 333, 666, 1000].map((pos, i) => {
                  const T = 0.7 + i * 0.7;
                  const nodeTotal = T + 0.30;
                  const labelTotal = T + 0.30;
                  
                  return (
                  <g key={i}>
                    <motion.circle 
                      cx={pos} cy="50" r="4" fill="var(--bg-color)" stroke="var(--text-primary)" strokeWidth="1.5"
                      initial={{ opacity: 0, scale: 1 }}
                      animate={isInView ? { 
                        opacity: [0, 0.4, 0.4, 1, 1],
                        scale: [1, 1, 1, 1.05, 1]
                      } : { opacity: 0, scale: 1 }}
                      transition={{ 
                        duration: nodeTotal, 
                        times: [0, 0.7 / nodeTotal, T / nodeTotal, (T + 0.15) / nodeTotal, 1],
                        ease: ["easeOut", "linear", easeSmooth, easeSmooth]
                      }}
                    />
                    <motion.text
                      x={pos} y="30" fill="var(--text-primary)" fontSize="14" fontFamily="var(--font-sans)" letterSpacing="0.02em"
                      textAnchor={i === 0 ? "start" : i === 3 ? "end" : "middle"}
                      initial={{ opacity: 0, y: 12 }}
                      animate={isInView ? { 
                        opacity: [0, 0.4, 0.4, 1],
                        y: [12, 3, 3, 0]
                      } : { opacity: 0, y: 12 }}
                      transition={{ 
                        duration: labelTotal, 
                        times: [0, 0.7 / labelTotal, (T + 0.05) / labelTotal, 1],
                        ease: ["easeOut", "linear", easeSmooth]
                      }}
                    >
                      {['Chunking', 'Embedding', 'Hybrid Search', 'Evaluation'][i]}
                    </motion.text>
                  </g>
                )})}
              </svg>
            </div>
          ) : (
            /* Mobile Animated Vertical Flow (DOM) */
            <div style={{ position: 'relative', width: '100%', marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '3rem' }}>
              
              {/* The Vertical Spine */}
              <div style={{ position: 'absolute', left: '3px', top: '6px', bottom: '6px', width: '1px' }}>
                <motion.div 
                  style={{ width: '100%', height: '100%', backgroundColor: 'var(--text-primary)', transformOrigin: 'top' }}
                  initial={{ scaleY: 0 }}
                  animate={isInView ? { scaleY: 1 } : { scaleY: 0 }}
                  transition={{ duration: 1.85, delay: 0.95, ease: easeSmooth }}
                />
              </div>

              {['Chunking', 'Embedding', 'Hybrid Search', 'Evaluation'].map((step, i) => {
                const T = 0.7 + i * 0.7;
                const nodeTotal = T + 0.30;
                const labelTotal = T + 0.30;
                return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', position: 'relative', zIndex: 2 }}>
                  <motion.div 
                    initial={{ opacity: 0, scale: 1 }}
                    animate={isInView ? { 
                      opacity: [0, 0.4, 0.4, 1, 1],
                      scale: [1, 1, 1, 1.05, 1]
                    } : { opacity: 0, scale: 1 }}
                    transition={{ 
                      duration: nodeTotal, 
                      times: [0, 0.7 / nodeTotal, T / nodeTotal, (T + 0.15) / nodeTotal, 1],
                      ease: ["easeOut", "linear", easeSmooth, easeSmooth]
                    }}
                    style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--bg-color)', border: '1.5px solid var(--text-primary)', flexShrink: 0 }} 
                  />
                  <motion.span 
                    className="text-body-dense" 
                    style={{ paddingLeft: '1.5rem', margin: 0 }}
                    initial={{ opacity: 0, x: -5, y: 12 }}
                    animate={isInView ? { 
                      opacity: [0, 0.4, 0.4, 1],
                      x: 0,
                      y: [12, 3, 3, 0]
                    } : { opacity: 0, x: -5, y: 12 }}
                    transition={{ 
                      duration: labelTotal, 
                      times: [0, 0.7 / labelTotal, (T + 0.05) / labelTotal, 1],
                      ease: ["easeOut", "linear", easeSmooth]
                    }}
=======
          {/* SVG Line and Nodes - Intentionally exceeding width slightly to break grid */}
          <div style={{ position: 'relative', width: '105%', left: '-2.5%' }}>
            <svg viewBox="0 0 1000 100" style={{ overflow: 'visible', width: '100%', height: 'auto' }}>
              {/* The main growing line */}
              <motion.line 
                x1="0" y1="50" x2="1000" y2="50" 
                stroke="var(--text-primary)" 
                strokeWidth="1"
                initial={{ pathLength: 0 }}
                animate={isInView ? { pathLength: 1 } : { pathLength: 0 }}
                transition={{ duration: 4, ease: "linear", delay: 0.6 }}
              />
              
              {/* Nodes and Labels */}
              {[0, 333, 666, 1000].map((pos, i) => (
                <g key={i}>
                  <motion.circle 
                    cx={pos} cy="50" r="4" fill="var(--bg-color)" stroke="var(--text-primary)" strokeWidth="1.5"
                    initial={{ opacity: 0, scale: 0 }}
                    animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }}
                    transition={{ duration: 0.5, delay: 0.6 + (i / 3) * 4 }}
                  />
                  <motion.text
                    x={pos} y="30" fill="var(--text-primary)" fontSize="14" fontFamily="var(--font-sans)" letterSpacing="0.02em"
                    textAnchor={i === 0 ? "start" : i === 3 ? "end" : "middle"}
                    initial={{ opacity: 0, y: 5 }}
                    animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 5 }}
                    transition={{ duration: 0.8, ease: easeLuxury, delay: 0.6 + (i / 3) * 4 + 0.2 }}
>>>>>>> experiments
                  >
                    {step}
                  </motion.span>
                </div>
              )})}
            </div>
          )}

          <motion.div 
            style={{ marginTop: '6rem', alignSelf: 'flex-start' }}
<<<<<<< HEAD
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: "easeOut" }}
=======
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2, ease: easeLuxury }}
>>>>>>> experiments
          >
            <p className="meta-tiny" style={{ marginBottom: '0.5rem' }}>Figure 1</p>
            <p className="meta-label">Evaluation Pipeline / 2026</p>
          </motion.div>

        </div>
      </div>
    </section>
  );
};
