import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';

export const RetrievalArena: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  // Custom easing for luxury interactions
  const easeLuxury = [0.16, 1, 0.3, 1];

  // SVG Line drawing triggered by inView
  const svgRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(svgRef, { once: true, margin: "-20%" });

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });
  
  // Slower parallax for the number to give it weight
  const numberY = useTransform(scrollYProgress, [0, 1], [50, -50]);

  return (
    <section 
      ref={containerRef}
      style={{ position: 'relative', paddingBottom: '25vh', transition: 'background-color 0.8s ease' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      
      {/* Tiny page number metadata */}
      <motion.div 
        style={{ position: 'absolute', top: 0, right: '5vw' }}
        animate={{ y: isHovered ? -5 : 0 }}
        transition={{ duration: 0.8, ease: easeLuxury }}
      >
        <span className="meta-tiny">001</span>
      </motion.div>

      <div className="grid-container">
        
        <div style={{ gridColumn: '2 / span 4', position: 'relative' }}>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 2 }}
            animate={{ x: isHovered ? -10 : 0 }}
          >
            {/* Breaking the grid: Pulling the 01 into the negative margin */}
            <motion.p 
              className="meta-tiny" 
              style={{ position: 'absolute', left: '-3rem', top: '0.5rem', y: numberY }}
            >
              01
            </motion.p>
            <h2 className="text-display" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
              Retrieval Arena
            </h2>
            <p className="meta-label">RAG Evaluation Platform</p>
            <p className="meta-tiny" style={{ marginTop: '2.5rem', color: 'var(--text-tertiary)' }}>2026</p>
          </motion.div>
        </div>

        <div style={{ gridColumn: '7 / span 5' }}>
          <motion.p 
            className="text-body-dense" 
            style={{ color: 'var(--text-secondary)' }}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 2, delay: 0.2 }}
            animate={{ x: isHovered ? 10 : 0 }} // Description slides right subtly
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
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 2 }}
          >
            Architecture Topology
          </motion.span>
          
          {!isMobile ? (
            /* Desktop SVG */
            <div style={{ position: 'relative', width: '105%', left: '-2.5%' }}>
              <svg viewBox="0 0 1000 100" style={{ overflow: 'visible', width: '100%', height: 'auto' }}>
                {/* The main growing line */}
                <motion.line 
                  x1="0" y1="50" x2="1000" y2="50" 
                  stroke="var(--text-primary)" 
                  strokeWidth="1"
                  initial={{ pathLength: 0 }}
                  animate={isInView ? { pathLength: 1 } : { pathLength: 0 }}
                  transition={{ duration: 1, ease: "linear" }} 
                />
                
                {/* Nodes and Labels */}
                {[0, 333, 666, 1000].map((pos, i) => (
                  <g key={i}>
                    <motion.circle 
                      cx={pos} cy="50" r="4" fill="var(--bg-color)" stroke="var(--text-primary)" strokeWidth="1.5"
                      initial={{ opacity: 0, scale: 0 }}
                      animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }}
                      transition={{ duration: 0.2, delay: (i / 3) * 1 }}
                    />
                    <motion.text
                      x={pos} y="30" fill="var(--text-primary)" fontSize="14" fontFamily="var(--font-sans)" letterSpacing="0.02em"
                      textAnchor={i === 0 ? "start" : i === 3 ? "end" : "middle"}
                      initial={{ opacity: 0, y: 5 }}
                      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 5 }}
                      transition={{ duration: 0.3, delay: (i / 3) * 1 + 0.1 }}
                    >
                      {['Chunking', 'Embedding', 'Hybrid Search', 'Evaluation'][i]}
                    </motion.text>
                  </g>
                ))}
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
                  transition={{ duration: 1, ease: "linear" }}
                />
              </div>

              {['Chunking', 'Embedding', 'Hybrid Search', 'Evaluation'].map((step, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', position: 'relative', zIndex: 2 }}>
                  <motion.div 
                    initial={{ scale: 0, opacity: 0 }}
                    animate={isInView ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
                    transition={{ duration: 0.2, delay: (i / 3) * 1 }}
                    style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--bg-color)', border: '1.5px solid var(--text-primary)', flexShrink: 0 }} 
                  />
                  <motion.span 
                    className="text-body-dense" 
                    style={{ paddingLeft: '1.5rem', margin: 0 }}
                    initial={{ opacity: 0, x: -5 }}
                    animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -5 }}
                    transition={{ duration: 0.3, delay: (i / 3) * 1 + 0.1 }}
                  >
                    {step}
                  </motion.span>
                </div>
              ))}
            </div>
          )}

          <motion.div 
            style={{ marginTop: '6rem', alignSelf: 'flex-start' }}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 2 }}
          >
            <p className="meta-tiny" style={{ marginBottom: '0.5rem' }}>Figure 1</p>
            <p className="meta-label">Evaluation Pipeline / 2026</p>
          </motion.div>

        </div>
      </div>
    </section>
  );
};
