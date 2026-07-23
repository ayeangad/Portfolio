<<<<<<< HEAD
import React, { useRef, useState, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import { easeLuxury } from '../../utils/animations';

export const CentralisedExchange: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const svgRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(svgRef, { once: true, margin: "-20%" });
  
=======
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

>>>>>>> experiments
  return (
    <section 
      ref={containerRef}
      style={{ position: 'relative', paddingBottom: '25vh' }}
    >
      
      {/* Tiny page number metadata */}
<<<<<<< HEAD
      <motion.div 
        style={{ position: 'absolute', top: 0, right: '5vw' }}
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: easeLuxury }}
      >
=======
      <div style={{ position: 'absolute', top: 0, right: '5vw' }}>
>>>>>>> experiments
        <span className="meta-tiny">002</span>
      </div>

      <div className="grid-container">
        
        <div style={{ gridColumn: '2 / span 4', position: 'relative' }}>
          
          <motion.div
<<<<<<< HEAD
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 1, ease: easeLuxury }}
          >
            {/* Break grid into negative margin */}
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
              02
<<<<<<< HEAD
            </p>
            <h2 className="text-display" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
              Centralised Exchange
            </h2>
=======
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
>>>>>>> experiments
            <p className="meta-label">Matching Engine</p>
            <p className="meta-tiny" style={{ marginTop: '2.5rem', color: 'var(--text-tertiary)' }}>2026</p>
          </motion.div>

        </div>

        <div style={{ gridColumn: '7 / span 5' }}>
          <motion.p 
            className="text-body-dense" 
            style={{ color: 'var(--text-secondary)' }}
<<<<<<< HEAD
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 1, delay: 0.2, ease: easeLuxury }}
=======
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 0.8, delay: 0.1, ease: easeLuxury }}
>>>>>>> experiments
          >
            Exploring the architecture behind modern exchanges through a spot and perpetual matching engine.
          </motion.p>
        </div>

      </div>

      {/* Dynamic Information Architecture */}
      <div className="grid-container" style={{ marginTop: 'clamp(10vh, 20vh, 25vh)' }} ref={svgRef}>
        <div style={{ gridColumn: '2 / span 10', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          
          {!isMobile ? (
            <div style={{ position: 'relative', width: '105%', maxWidth: '850px' }}>
              <svg viewBox="0 0 1000 400" style={{ overflow: 'visible', width: '100%', height: 'auto' }}>
                
                {/* Converging Connections (Bid/Ask flowing into engine) */}
                <motion.path 
                  d="M 200 200 L 400 200" 
                  stroke="var(--text-primary)" strokeWidth="1.5" strokeDasharray="6 6"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={isInView ? { pathLength: 1, opacity: 0.5 } : { pathLength: 0, opacity: 0 }}
                  transition={{ duration: 2, ease: easeLuxury }} 
                />
                <motion.path 
                  d="M 800 200 L 600 200" 
                  stroke="var(--text-primary)" strokeWidth="1.5" strokeDasharray="6 6"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={isInView ? { pathLength: 1, opacity: 0.5 } : { pathLength: 0, opacity: 0 }}
                  transition={{ duration: 2, ease: easeLuxury }} 
                />
                
                {/* Orders Flowing (Particles on the lines) */}
                {isInView && (
                  <>
                    <motion.circle r="4" fill="var(--text-primary)"
                      initial={{ cx: 200, cy: 200, opacity: 0 }}
                      animate={{ cx: 400, cy: 200, opacity: [0, 1, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                    />
                    <motion.circle r="4" fill="var(--text-primary)"
                      initial={{ cx: 800, cy: 200, opacity: 0 }}
                      animate={{ cx: 600, cy: 200, opacity: [0, 1, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "linear", delay: 0.75 }}
                    />
                  </>
                )}

                {/* Core Engine Box */}
                <motion.rect 
                  x="400" y="50" width="200" height="300" fill="transparent" stroke="var(--text-primary)" strokeWidth="1.5"
                  initial={{ scaleY: 0, opacity: 0 }}
                  animate={isInView ? { scaleY: 1, opacity: 1 } : { scaleY: 0, opacity: 0 }}
                  transition={{ duration: 1.5, delay: 1, ease: easeLuxury }}
                  style={{ transformOrigin: 'center' }}
                />

                {/* Engine Pulsing Core */}
                <motion.circle 
                  cx="500" cy="200" r="8" fill="var(--text-primary)"
                  initial={{ scale: 0 }}
                  animate={isInView ? { scale: [1, 1.5, 1], opacity: [1, 0.5, 1] } : { scale: 0 }}
                  transition={{ duration: 2, delay: 2.5, repeat: Infinity, ease: "easeInOut" }}
                />

                {/* Architecture Labels */}
                <motion.text x="500" y="30" fill="var(--text-primary)" fontSize="16" fontFamily="var(--font-mono)" letterSpacing="0.04em" textAnchor="middle"
                  initial={{ opacity: 0, y: -10 }} animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }} transition={{ duration: 1, delay: 1.5 }}>
                  MATCHING ENGINE
                </motion.text>

                <motion.text x="180" y="200" fill="var(--text-primary)" fontSize="16" fontFamily="var(--font-sans)" letterSpacing="0.02em" textAnchor="end" alignmentBaseline="middle"
                  initial={{ opacity: 0, x: -10 }} animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }} transition={{ duration: 1, delay: 0.5 }}>
                  Bid Stream
                </motion.text>

                <motion.text x="820" y="200" fill="var(--text-primary)" fontSize="16" fontFamily="var(--font-sans)" letterSpacing="0.02em" textAnchor="start" alignmentBaseline="middle"
                  initial={{ opacity: 0, x: 10 }} animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 10 }} transition={{ duration: 1, delay: 0.5 }}>
                  Ask Stream
                </motion.text>

              </svg>
            </div>
          ) : (
            /* Mobile Animated Vertical Alternative */
            <div style={{ width: '100%', marginTop: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', position: 'relative' }}>
              
<<<<<<< HEAD
              <motion.span 
                className="text-body-dense"
                initial={{ opacity: 0, y: -10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                Bid Stream
              </motion.span>
              
              <div style={{ position: 'relative', height: '3rem', width: '1px' }}>
                {/* Dashed line */}
                <div style={{ position: 'absolute', height: '100%', borderLeft: '1px dashed var(--text-primary)', opacity: 0.5 }} />
                {/* Particle falling */}
                <motion.div 
                  initial={{ y: 0, opacity: 0 }}
                  whileInView={{ y: '3rem', opacity: [0, 1, 0] }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                  style={{ position: 'absolute', left: '-3.5px', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--text-primary)' }}
                />
              </div>
              
              <motion.div 
                initial={{ scaleY: 0, opacity: 0 }}
                whileInView={{ scaleY: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1, ease: easeLuxury }}
                style={{ border: '1px solid var(--text-primary)', padding: '1.5rem', width: '100%', maxWidth: '280px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', transformOrigin: 'top' }}
              >
                <span className="meta-tiny" style={{ letterSpacing: '0.1em' }}>MATCHING ENGINE</span>
                <motion.div 
                  style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: 'var(--text-primary)' }}
                  animate={{ scale: [1, 1.3, 1], opacity: [1, 0.4, 1] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                />
              </motion.div>
              
              <div style={{ position: 'relative', height: '3rem', width: '1px' }}>
                <div style={{ position: 'absolute', height: '100%', borderLeft: '1px dashed var(--text-primary)', opacity: 0.5 }} />
                {/* Particle falling up */}
                <motion.div 
                  initial={{ y: '3rem', opacity: 0 }}
                  whileInView={{ y: 0, opacity: [0, 1, 0] }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "linear", delay: 0.75 }}
                  style={{ position: 'absolute', left: '-3.5px', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--text-primary)' }}
                />
              </div>
              
              <motion.span 
                className="text-body-dense"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
=======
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
>>>>>>> experiments
                Ask Stream
              </motion.span>
            </div>
          )}

          <motion.div 
            style={{ marginTop: '6rem', textAlign: 'center' }}
<<<<<<< HEAD
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: easeLuxury }}
=======
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2, ease: easeLuxury }}
>>>>>>> experiments
          >
            <p className="meta-tiny" style={{ marginBottom: '0.5rem' }}>Figure 2</p>
            <p className="meta-label">Continuous Execution / 2026</p>
          </motion.div>

        </div>
      </div>
    </section>
  );
};
