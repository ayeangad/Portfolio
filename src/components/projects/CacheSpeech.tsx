import React, { useRef, useState, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { easeLuxury } from '../../utils/animations';

export const CacheSpeech: React.FC = () => {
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

  // Animation variants for the streaming loop
  return (
    <section 
      ref={containerRef}
      style={{ position: 'relative', paddingBottom: '25vh' }}
    >
      
      {/* Tiny page number metadata */}
      <motion.div 
        style={{ position: 'absolute', top: 0, right: '5vw' }}
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: easeLuxury }}
      >
        <span className="meta-tiny">002</span>
      </motion.div>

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
              style={{ position: 'absolute', left: '-3rem', top: '0.5rem' }}
            >
              002
            </motion.p>
            <div style={{ marginBottom: '0.5rem' }}>
              <motion.a 
                href="https://github.com/ayeangad/CacheSpeech" 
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
                  CacheSpeech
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
            <p className="meta-label">Cache-Aware Streaming ASR</p>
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
            An empirical study of cache-aware streaming inference for FastConformer ASR. Investigates how much redundant computation can be eliminated by reusing encoder state across streaming chunks, and how much of that reduction translates into real-world inference speedup.
          </motion.p>
        </div>

      </div>

      {/* Metrics Section */}
      <div className="grid-container" style={{ marginTop: '4rem' }}>
        <div style={{ gridColumn: '7 / span 5' }}>
          <motion.div
             initial={{ opacity: 0, y: 6 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true, margin: "-20%" }}
             transition={{ duration: 0.8, delay: 0.2, ease: easeLuxury }}
             style={{ display: 'flex', gap: '3rem', flexWrap: 'wrap' }}
          >
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="text-display" style={{ fontSize: '2.5rem', color: 'var(--text-primary)' }}>75–98%</span>
              <span className="meta-tiny" style={{ letterSpacing: '0.05em' }}>ENCODED-FRAME REDUCTION</span>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="text-display" style={{ fontSize: '2.5rem', color: 'var(--text-secondary)' }}>1.07–1.25×</span>
              <span className="meta-tiny" style={{ letterSpacing: '0.05em', color: 'var(--text-tertiary)' }}>MEASURED SPEEDUP</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Dynamic Information Architecture */}
      <div className="grid-container" style={{ marginTop: 'clamp(8vh, 15vh, 20vh)' }} ref={svgRef}>
        <div style={{ gridColumn: '2 / span 10', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          
          
            {isMobile ? (
              <MobileVisualization isInView={isInView} />
            ) : (
              <DesktopVisualization isInView={isInView} />
            )}


          <motion.div 
            style={{ marginTop: '2rem', textAlign: 'center' }}
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2, ease: easeLuxury }}
          >
            <p className="meta-tiny" style={{ marginBottom: '0.5rem' }}>FIG. 2</p>
            <p className="meta-label">Cache-Aware State Reuse Loop / 2026</p>
          </motion.div>

        </div>
      </div>
    </section>
  );
};


const DesktopVisualization = ({ isInView }: { isInView: boolean }) => {
  const chunkSequence: Variants = {
    hidden: { x: 50, opacity: 0 },
    visible: { 
      x: [50, 250, 380], 
      opacity: [0, 1, 0],
      transition: { duration: 3.5, repeat: Infinity, ease: "linear" }
    }
  };

  const stateReuseSequence: Variants = {
    hidden: { y: 280, opacity: 0 },
    visible: {
      y: [280, 200, 200],
      opacity: [0, 1, 0],
      transition: { duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1 }
    }
  };

  const newStateSequence: Variants = {
    hidden: { y: 200, opacity: 0 },
    visible: {
      y: [200, 280, 280],
      opacity: [0, 1, 0],
      transition: { duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }
    }
  };

  const encoderPulse: Variants = {
    rest: { scale: 1, borderColor: "var(--text-tertiary)" },
    pulse: { 
      scale: [1, 1.02, 1],
      borderColor: ["var(--text-tertiary)", "var(--text-primary)", "var(--text-tertiary)"],
      transition: { duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1.2 }
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: '900px' }}>
                <svg viewBox="0 0 1000 450" style={{ overflow: 'visible', width: '100%', height: 'auto' }}>
                  
                  {/* Audio Stream Lines */}
                  <motion.path 
                    d="M 50 150 L 380 150" 
                    stroke="var(--text-tertiary)" strokeWidth="1" strokeDasharray="4 4"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={isInView ? { pathLength: 1, opacity: 0.4 } : { pathLength: 0, opacity: 0 }}
                    transition={{ duration: 2, ease: easeLuxury }} 
                  />
                  
                  {/* Output Stream Lines */}
                  <motion.path 
                    d="M 620 150 L 950 150" 
                    stroke="var(--text-tertiary)" strokeWidth="1" strokeDasharray="4 4"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={isInView ? { pathLength: 1, opacity: 0.4 } : { pathLength: 0, opacity: 0 }}
                    transition={{ duration: 2, ease: easeLuxury, delay: 0.5 }} 
                  />
    
                  {/* Cache Connection Lines (Broken for labels) */}
                  {/* Reused State Line */}
                  <motion.path 
                    d="M 450 200 L 450 225 M 450 255 L 450 280" 
                    stroke="var(--text-tertiary)" strokeWidth="1" strokeDasharray="4 4"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={isInView ? { pathLength: 1, opacity: 0.4 } : { pathLength: 0, opacity: 0 }}
                    transition={{ duration: 1.5, ease: easeLuxury, delay: 0.5 }} 
                  />
                  
                  {/* New State Line */}
                  <motion.path 
                    d="M 550 200 L 550 225 M 550 255 L 550 280" 
                    stroke="var(--text-tertiary)" strokeWidth="1" strokeDasharray="4 4"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={isInView ? { pathLength: 1, opacity: 0.4 } : { pathLength: 0, opacity: 0 }}
                    transition={{ duration: 1.5, ease: easeLuxury, delay: 0.5 }} 
                  />
    
                  {/* Streaming Chunks (Input) */}
                  {isInView && (
                    <motion.rect 
                      width="40" height="20" rx="2" fill="var(--text-primary)"
                      variants={chunkSequence}
                      initial="hidden"
                      animate="visible"
                      style={{ y: 140 }}
                    />
                  )}
    
                  {/* Cached State Reuse (Flowing UP to Encoder) */}
                  {isInView && (
                    <motion.circle 
                      cx="450" r="4" fill="var(--text-secondary)"
                      variants={stateReuseSequence}
                      initial="hidden"
                      animate="visible"
                    />
                  )}
    
                  {/* New State Generation (Flowing DOWN to Cache) */}
                  {isInView && (
                    <motion.circle 
                      cx="550" r="4" fill="var(--text-secondary)"
                      variants={newStateSequence}
                      initial="hidden"
                      animate="visible"
                    />
                  )}
    
                  {/* Output Tokens */}
                  {isInView && (
                    <motion.rect 
                      width="10" height="10" rx="1" fill="var(--text-primary)"
                      initial={{ x: 620, opacity: 0 }}
                      animate={{ x: [620, 800, 950], opacity: [0, 1, 0] }}
                      transition={{ duration: 3.5, repeat: Infinity, ease: "linear", delay: 1.5 }}
                      style={{ y: 145 }}
                    />
                  )}
    
                  {/* Encoder Block */}
                  <motion.rect 
                    x="380" y="100" width="240" height="100" fill="var(--bg-color)" 
                    stroke="var(--text-tertiary)"
                    strokeWidth="1.5"
                    variants={encoderPulse}
                    initial="rest"
                    animate={isInView ? "pulse" : "rest"}
                    style={{ transformOrigin: '500px 150px' }}
                  />
                  
                  {/* ==========================================
                      LABEL LAYER 
                      ========================================== */}
                      
                  {/* REGION A: Top encoder box */}
                  <motion.text x="500" y="142" fill="var(--text-primary)" fontSize="16" fontFamily="var(--font-mono)" letterSpacing="0.04em" textAnchor="middle"
                    initial={{ opacity: 0 }} animate={isInView ? { opacity: 1 } : { opacity: 0 }} transition={{ duration: 1, delay: 1 }}>
                    ENCODER
                  </motion.text>
                  <motion.text x="500" y="166" fill="var(--text-secondary)" fontSize="12" fontFamily="var(--font-mono)" letterSpacing="0.04em" textAnchor="middle"
                    initial={{ opacity: 0 }} animate={isInView ? { opacity: 1 } : { opacity: 0 }} transition={{ duration: 1, delay: 1.1 }}>
                    FASTCONFORMER
                  </motion.text>
    
                  {/* REGION C: Dashed cache box */}
                  <motion.rect 
                    x="400" y="280" width="200" height="80" fill="transparent" stroke="var(--text-secondary)" strokeWidth="1" strokeDasharray="2 4"
                    initial={{ opacity: 0 }}
                    animate={isInView ? { opacity: 1 } : { opacity: 0 }}
                    transition={{ duration: 1, delay: 1.5 }}
                  />
                  <motion.text x="500" y="325" fill="var(--text-secondary)" fontSize="14" fontFamily="var(--font-mono)" letterSpacing="0.04em" textAnchor="middle"
                    initial={{ opacity: 0 }} animate={isInView ? { opacity: 1 } : { opacity: 0 }} transition={{ duration: 1, delay: 1.6 }}>
                    PERSISTENT CACHE
                  </motion.text>
    
                  {/* REGION D: Horizontal stream */}
                  <motion.text x="215" y="135" fill="var(--text-secondary)" fontSize="12" fontFamily="var(--font-mono)" letterSpacing="0.04em" textAnchor="middle"
                    initial={{ opacity: 0 }} animate={isInView ? { opacity: 1 } : { opacity: 0 }} transition={{ duration: 1, delay: 0.5 }}>
                    AUDIO CHUNKS
                  </motion.text>
    
                  {/* REGION B: Below encoder (State connections) */}
                  <motion.text x="450" y="244" fill="var(--text-secondary)" fontSize="12" fontFamily="var(--font-mono)" letterSpacing="0.04em" textAnchor="middle"
                    initial={{ opacity: 0 }} animate={isInView ? { opacity: 1 } : { opacity: 0 }} transition={{ duration: 1, delay: 1.5 }}>
                    REUSED STATE
                  </motion.text>
                  <motion.text x="550" y="244" fill="var(--text-secondary)" fontSize="12" fontFamily="var(--font-mono)" letterSpacing="0.04em" textAnchor="middle"
                    initial={{ opacity: 0 }} animate={isInView ? { opacity: 1 } : { opacity: 0 }} transition={{ duration: 1, delay: 1.5 }}>
                    NEW STATE
                  </motion.text>
    
                </svg>
              </div>
  );
};

const MobileVisualization = ({ isInView }: { isInView: boolean }) => {
  // Mobile sequence variants
  const chunkSequence: Variants = {
    hidden: { y: 45, opacity: 0 },
    visible: { 
      y: [45, 75, 110], 
      opacity: [0, 1, 0],
      transition: { duration: 3.5, repeat: Infinity, ease: "linear" }
    }
  };

  const stateReuseSequence: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: [0, 1, 1],
      opacity: [0, 0.4, 0],
      transition: { duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1 }
    }
  };

  const newStateSequence: Variants = {
    hidden: { y: 200, opacity: 0 },
    visible: {
      y: [200, 290, 290],
      opacity: [0, 1, 0],
      transition: { duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }
    }
  };

  const encoderPulse: Variants = {
    rest: { scale: 1, borderColor: "var(--text-tertiary)" },
    pulse: { 
      scale: [1, 1.02, 1],
      borderColor: ["var(--text-tertiary)", "var(--text-primary)", "var(--text-tertiary)"],
      transition: { duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1.2 }
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: '400px', margin: '0 auto' }}>
      <svg viewBox="0 0 400 440" style={{ overflow: 'visible', width: '100%', height: 'auto' }}>
        
        {/* Stream line */}
        <motion.path 
          d="M 200 45 L 200 110" 
          stroke="var(--text-tertiary)" strokeWidth="1" strokeDasharray="4 4"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 0.4 } : { pathLength: 0, opacity: 0 }}
          transition={{ duration: 2, ease: "easeInOut" }} 
        />

        {/* State connections (Broken for labels) */}
        <motion.path 
          d="M 200 200 L 200 220 L 130 220 L 130 230 M 130 250 L 130 290" 
          stroke="var(--text-tertiary)" strokeWidth="1" strokeDasharray="4 4"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 0.4 } : { pathLength: 0, opacity: 0 }}
          transition={{ duration: 1.5, ease: "easeInOut", delay: 0.5 }} 
        />

        <motion.path 
          d="M 200 200 L 200 220 L 270 220 L 270 230 M 270 250 L 270 290" 
          stroke="var(--text-tertiary)" strokeWidth="1" strokeDasharray="4 4"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 0.4 } : { pathLength: 0, opacity: 0 }}
          transition={{ duration: 1.5, ease: "easeInOut", delay: 0.5 }} 
        />

        {/* Subtle reuse loop */}
        <motion.path 
          d="M 100 330 C 40 330, 40 155, 80 155" 
          fill="none" stroke="var(--text-secondary)" strokeWidth="1" strokeDasharray="4 4"
          variants={stateReuseSequence}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
        />
        {/* Subtle arrowhead for the reuse loop */}
        <motion.path
          d="M 75 150 L 80 155 L 75 160"
          fill="none" stroke="var(--text-secondary)" strokeWidth="1"
          variants={stateReuseSequence}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
        />

        {/* Animated Audio Chunk */}
        {isInView && (
          <motion.rect 
            x="195" width="10" height="20" rx="2" fill="var(--text-primary)"
            variants={chunkSequence}
            initial="hidden"
            animate="visible"
          />
        )}

        {/* New State Generation */}
        {isInView && (
          <motion.circle 
            cx="270" r="4" fill="var(--text-secondary)"
            variants={newStateSequence}
            initial="hidden"
            animate="visible"
          />
        )}

        {/* Encoder Box */}
        <motion.rect 
          x="80" y="110" width="240" height="90" fill="var(--bg-color)" 
          stroke="var(--text-tertiary)"
          strokeWidth="1.5"
          variants={encoderPulse}
          initial="rest"
          animate={isInView ? "pulse" : "rest"}
          style={{ transformOrigin: '200px 155px' }}
        />

        {/* Cache Box */}
        <motion.rect 
          x="80" y="290" width="240" height="80" fill="transparent" stroke="var(--text-secondary)" strokeWidth="1" strokeDasharray="2 4"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 1, delay: 1.5 }}
        />

        {/* Label Layer */}
        <motion.text x="200" y="30" fill="var(--text-secondary)" fontSize="12" fontFamily="var(--font-mono)" letterSpacing="0.04em" textAnchor="middle"
          initial={{ opacity: 0 }} animate={isInView ? { opacity: 1 } : { opacity: 0 }} transition={{ duration: 1, delay: 0.5 }}>
          AUDIO CHUNKS
        </motion.text>

        <motion.text x="200" y="149" fill="var(--text-primary)" fontSize="16" fontFamily="var(--font-mono)" letterSpacing="0.04em" textAnchor="middle"
          initial={{ opacity: 0 }} animate={isInView ? { opacity: 1 } : { opacity: 0 }} transition={{ duration: 1, delay: 1 }}>
          ENCODER
        </motion.text>
        
        <motion.text x="200" y="173" fill="var(--text-secondary)" fontSize="12" fontFamily="var(--font-mono)" letterSpacing="0.04em" textAnchor="middle"
          initial={{ opacity: 0 }} animate={isInView ? { opacity: 1 } : { opacity: 0 }} transition={{ duration: 1, delay: 1.1 }}>
          FASTCONFORMER
        </motion.text>

        <motion.text x="130" y="244" fill="var(--text-secondary)" fontSize="12" fontFamily="var(--font-mono)" letterSpacing="0.04em" textAnchor="middle"
          initial={{ opacity: 0 }} animate={isInView ? { opacity: 1 } : { opacity: 0 }} transition={{ duration: 1, delay: 1.5 }}>
          REUSED STATE
        </motion.text>
        
        <motion.text x="270" y="244" fill="var(--text-secondary)" fontSize="12" fontFamily="var(--font-mono)" letterSpacing="0.04em" textAnchor="middle"
          initial={{ opacity: 0 }} animate={isInView ? { opacity: 1 } : { opacity: 0 }} transition={{ duration: 1, delay: 1.5 }}>
          NEW STATE
        </motion.text>

        <motion.text x="200" y="335" fill="var(--text-secondary)" fontSize="14" fontFamily="var(--font-mono)" letterSpacing="0.04em" textAnchor="middle"
          initial={{ opacity: 0 }} animate={isInView ? { opacity: 1 } : { opacity: 0 }} transition={{ duration: 1, delay: 1.6 }}>
          PERSISTENT CACHE
        </motion.text>

      </svg>
    </div>
  );
};
