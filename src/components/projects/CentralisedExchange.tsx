import React, { useRef, useState } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';

export const CentralisedExchange: React.FC = () => {
  const [isHovered, setIsHovered] = useState(false);
  const svgRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(svgRef, { once: true, margin: "-20%" });
  
  const { scrollYProgress } = useScroll();
  const easeLuxury = [0.16, 1, 0.3, 1];

  return (
    <section 
      style={{ position: 'relative', paddingBottom: '30vh' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      
      {/* Tiny page number metadata */}
      <motion.div 
        style={{ position: 'absolute', top: 0, right: '5vw' }}
        animate={{ y: isHovered ? -5 : 0 }}
        transition={{ duration: 0.8, ease: easeLuxury }}
      >
        <span className="meta-tiny">002</span>
      </motion.div>

      <div className="grid-container">
        
        <div style={{ gridColumn: '2 / span 4' }}>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 2 }}
            animate={{ x: isHovered ? -10 : 0 }}
          >
            <motion.p 
              className="meta-tiny" 
              style={{ marginBottom: '1.5rem', y: useTransform(scrollYProgress, [0, 1], [0, -100]) }}
            >
              02
            </motion.p>
            <h2 className="text-display" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
              Centralised Exchange
            </h2>
            <p className="meta-label">Matching Engine</p>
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
            animate={{ x: isHovered ? 10 : 0 }}
          >
            Exploring the architecture behind modern exchanges through a spot and perpetual matching engine.
          </motion.p>
        </div>

      </div>

      {/* Dynamic Information Architecture */}
      <div className="grid-container" style={{ marginTop: '35vh' }} ref={svgRef}>
        <div style={{ gridColumn: '2 / span 10', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          
          <div style={{ position: 'relative', width: '100%', height: '200px' }}>
            <svg width="100%" height="100%" style={{ overflow: 'visible' }}>
              
              {/* Converging Connections (Bid/Ask flowing into engine) */}
              <motion.path 
                d="M 20% 50% L 40% 50%" 
                stroke="var(--text-primary)" strokeWidth="1" strokeDasharray="4 4"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={isInView ? { pathLength: 1, opacity: 0.5 } : { pathLength: 0, opacity: 0 }}
                transition={{ duration: 2, ease: easeLuxury }} 
              />
              <motion.path 
                d="M 80% 50% L 60% 50%" 
                stroke="var(--text-primary)" strokeWidth="1" strokeDasharray="4 4"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={isInView ? { pathLength: 1, opacity: 0.5 } : { pathLength: 0, opacity: 0 }}
                transition={{ duration: 2, ease: easeLuxury }} 
              />
              
              {/* Orders Flowing (Particles on the lines) */}
              {isInView && (
                <>
                  <motion.circle r="2" fill="var(--text-primary)"
                    initial={{ cx: '20%', cy: '50%', opacity: 0 }}
                    animate={{ cx: '40%', cy: '50%', opacity: [0, 1, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                  />
                  <motion.circle r="2" fill="var(--text-primary)"
                    initial={{ cx: '80%', cy: '50%', opacity: 0 }}
                    animate={{ cx: '60%', cy: '50%', opacity: [0, 1, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear", delay: 0.75 }}
                  />
                </>
              )}

              {/* Core Engine Box */}
              <motion.rect 
                x="40%" y="20%" width="20%" height="60%" fill="transparent" stroke="var(--text-primary)" strokeWidth="1"
                initial={{ scaleY: 0, opacity: 0 }}
                animate={isInView ? { scaleY: 1, opacity: 1 } : { scaleY: 0, opacity: 0 }}
                transition={{ duration: 1.5, delay: 1, ease: easeLuxury }}
                style={{ transformOrigin: 'center' }}
              />

              {/* Engine Pulsing Core */}
              <motion.circle 
                cx="50%" cy="50%" r="4" fill="var(--text-primary)"
                initial={{ scale: 0 }}
                animate={isInView ? { scale: [1, 1.5, 1], opacity: [1, 0.5, 1] } : { scale: 0 }}
                transition={{ duration: 2, delay: 2.5, repeat: Infinity, ease: "easeInOut" }}
              />

              {/* Architecture Labels */}
              <motion.text x="50%" y="10%" fill="var(--text-primary)" fontSize="10" fontFamily="var(--font-mono)" letterSpacing="0.04em" textAnchor="middle"
                initial={{ opacity: 0, y: -5 }} animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: -5 }} transition={{ duration: 1, delay: 1.5 }}>
                MATCHING ENGINE
              </motion.text>

              <motion.text x="18%" y="50%" fill="var(--text-primary)" fontSize="10" fontFamily="var(--font-sans)" letterSpacing="0.02em" textAnchor="end" alignmentBaseline="middle"
                initial={{ opacity: 0, x: -10 }} animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }} transition={{ duration: 1, delay: 0.5 }}>
                Bid Stream
              </motion.text>

              <motion.text x="82%" y="50%" fill="var(--text-primary)" fontSize="10" fontFamily="var(--font-sans)" letterSpacing="0.02em" textAnchor="start" alignmentBaseline="middle"
                initial={{ opacity: 0, x: 10 }} animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 10 }} transition={{ duration: 1, delay: 0.5 }}>
                Ask Stream
              </motion.text>

            </svg>
          </div>

          <motion.div 
            style={{ marginTop: '5rem', textAlign: 'center' }}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 2 }}
          >
            <p className="meta-tiny" style={{ marginBottom: '0.5rem' }}>Figure 2</p>
            <p className="meta-label">Continuous Execution / 2026</p>
          </motion.div>

        </div>
      </div>
    </section>
  );
};
