import React, { useRef } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';

export const CentralisedExchange: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const svgRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(svgRef, { once: true, margin: "-20%" });
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });
  const numberY = useTransform(scrollYProgress, [0, 1], [50, -50]);
  const easeLuxury = [0.22, 1, 0.36, 1];

  return (
    <section 
      ref={containerRef}
      style={{ position: 'relative', paddingBottom: '25vh' }}
    >
      
      {/* Tiny page number metadata */}
      <div style={{ position: 'absolute', top: 0, right: '5vw' }}>
        <span className="meta-tiny">002</span>
      </div>

      <div className="grid-container">
        
        <div style={{ gridColumn: '2 / span 4', position: 'relative' }}>
          
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 0.8, delay: 0, ease: easeLuxury }}
          >
            <motion.p 
              className="meta-tiny" 
              style={{ position: 'absolute', left: '-3rem', top: '0.5rem', y: numberY }}
            >
              02
            </motion.p>
            <div style={{ marginBottom: '0.5rem' }}>
              <motion.a 
                href="https://github.com/ayeangad/Centralised-Exchange" 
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
                  Centralised Exchange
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
            <p className="meta-label">Matching Engine</p>
            <p className="meta-tiny" style={{ marginTop: '2.5rem', color: 'var(--text-tertiary)' }}>2026</p>
          </motion.div>

        </div>

        <div style={{ gridColumn: '7 / span 5' }}>
          <motion.p 
            className="text-body-dense" 
            style={{ color: 'var(--text-secondary)' }}
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 0.8, delay: 0.1, ease: easeLuxury }}
          >
            Exploring the architecture behind modern exchanges through a spot and perpetual matching engine.
          </motion.p>
        </div>

      </div>

      {/* Dynamic Information Architecture */}
      <div className="grid-container" style={{ marginTop: '25vh' }} ref={svgRef}>
        <div style={{ gridColumn: '2 / span 10', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          
          <div style={{ position: 'relative', width: '105%', maxWidth: '850px' }}>
            <svg viewBox="0 0 1000 400" style={{ overflow: 'visible', width: '100%', height: 'auto' }}>
              
              {/* Converging Connections (Bid/Ask flowing into engine) */}
              <motion.path 
                d="M 200 200 L 400 200" 
                stroke="var(--text-primary)" strokeWidth="1.5" strokeDasharray="6 6"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={isInView ? { pathLength: 1, opacity: 0.5 } : { pathLength: 0, opacity: 0 }}
                transition={{ duration: 2, delay: 0.6, ease: easeLuxury }} 
              />
              <motion.path 
                d="M 800 200 L 600 200" 
                stroke="var(--text-primary)" strokeWidth="1.5" strokeDasharray="6 6"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={isInView ? { pathLength: 1, opacity: 0.5 } : { pathLength: 0, opacity: 0 }}
                transition={{ duration: 2, delay: 0.6, ease: easeLuxury }} 
              />
              
              {/* Orders Flowing (Particles on the lines) */}
              {isInView && (
                <>
                  <motion.circle r="4" fill="var(--text-primary)"
                    initial={{ cx: 200, cy: 200, opacity: 0 }}
                    animate={{ cx: 400, cy: 200, opacity: [0, 1, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear", delay: 0.6 }}
                  />
                  <motion.circle r="4" fill="var(--text-primary)"
                    initial={{ cx: 800, cy: 200, opacity: 0 }}
                    animate={{ cx: 600, cy: 200, opacity: [0, 1, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear", delay: 1.35 }}
                  />
                </>
              )}

              {/* Core Engine Box */}
              <motion.rect 
                x="400" y="50" width="200" height="300" fill="transparent" stroke="var(--text-primary)" strokeWidth="1.5"
                initial={{ scaleY: 0, opacity: 0 }}
                animate={isInView ? { scaleY: 1, opacity: 1 } : { scaleY: 0, opacity: 0 }}
                transition={{ duration: 1.5, delay: 1.6, ease: easeLuxury }}
                style={{ transformOrigin: 'center' }}
              />

              {/* Engine Pulsing Core */}
              <motion.circle 
                cx="500" cy="200" r="8" fill="var(--text-primary)"
                initial={{ scale: 0 }}
                animate={isInView ? { scale: [1, 1.5, 1], opacity: [1, 0.5, 1] } : { scale: 0 }}
                transition={{ duration: 2, delay: 3.1, repeat: Infinity, ease: "easeInOut" }}
              />

              {/* Architecture Labels */}
              <motion.text x="500" y="30" fill="var(--text-primary)" fontSize="16" fontFamily="var(--font-mono)" letterSpacing="0.04em" textAnchor="middle"
                initial={{ opacity: 0, y: -10 }} animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }} transition={{ duration: 1, delay: 2.1, ease: easeLuxury }}>
                MATCHING ENGINE
              </motion.text>

              <motion.text x="180" y="200" fill="var(--text-primary)" fontSize="16" fontFamily="var(--font-sans)" letterSpacing="0.02em" textAnchor="end" alignmentBaseline="middle"
                initial={{ opacity: 0, x: -10 }} animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }} transition={{ duration: 1, delay: 1.1, ease: easeLuxury }}>
                Bid Stream
              </motion.text>

              <motion.text x="820" y="200" fill="var(--text-primary)" fontSize="16" fontFamily="var(--font-sans)" letterSpacing="0.02em" textAnchor="start" alignmentBaseline="middle"
                initial={{ opacity: 0, x: 10 }} animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 10 }} transition={{ duration: 1, delay: 1.1, ease: easeLuxury }}>
                Ask Stream
              </motion.text>

            </svg>
          </div>

          <motion.div 
            style={{ marginTop: '6rem', textAlign: 'center' }}
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2, ease: easeLuxury }}
          >
            <p className="meta-tiny" style={{ marginBottom: '0.5rem' }}>Figure 2</p>
            <p className="meta-label">Continuous Execution / 2026</p>
          </motion.div>

        </div>
      </div>
    </section>
  );
};
