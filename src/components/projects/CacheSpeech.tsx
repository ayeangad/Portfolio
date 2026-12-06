import React, { useRef, useState, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { easeLuxury } from '../../utils/animations';
import { ProjectHeader } from './ProjectHeader';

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
      className="work-section" style={{ position: 'relative' }}
    >
      
      <ProjectHeader
        index="005"
        title="CacheSpeech"
        href="https://github.com/ayeangad/CacheSpeech"
        kicker="Cache-Aware Streaming ASR"
        metrics={[
          { value: '75–98%', label: 'ENCODED-FRAME REDUCTION' },
          { value: '1.07–1.25×', label: 'MEASURED SPEEDUP' },
        ]}
      >
        An empirical study of cache-aware streaming inference for FastConformer ASR. Investigates how much redundant computation can be
        eliminated by reusing encoder state across streaming chunks, and how much of that reduction translates into real-world inference
        speedup.
      </ProjectHeader>

      {/* Dynamic Information Architecture */}
      <div className="grid-container work-figure" style={{ marginTop: 'clamp(8vh, 15vh, 20vh)' }} ref={svgRef}>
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
            <p className="meta-tiny" style={{ marginBottom: '0.5rem' }}>FIG. 5</p>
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
  // Mobile single authoritative sequence - 4 second deterministic cycle

  const masterSequence: Variants = {
    hidden: { opacity: 0 },
    visible: {
      x: [191, 191, 191, 191.5, 191.5, 191.5, 191.5, 191.5, 206.5, 211.5, 206.5, 191.5, 191.5],
      y: [55, 65, 120, 186.5, 266.5, 266.5, 266.5, 266.5, 246.5, 226.5, 206.5, 186.5, 186.5],
      width: [8, 8, 8, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7],
      height: [14, 14, 14, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7],
      rx: [2, 2, 2, 3.5, 3.5, 3.5, 3.5, 3.5, 3.5, 3.5, 3.5, 3.5, 3.5],
      fill: [
        "var(--text-primary)", 
        "var(--text-primary)", 
        "var(--text-primary)", 
        "var(--text-secondary)", 
        "var(--text-secondary)", 
        "var(--text-secondary)", 
        "var(--text-secondary)",
        "var(--text-secondary)",
        "var(--text-secondary)",
        "var(--text-secondary)",
        "var(--text-secondary)",
        "var(--text-secondary)",
        "var(--text-secondary)"
      ],
      opacity: [0, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 0],
      transition: { 
        duration: 4, 
        repeat: Infinity, 
        times: [0, 0.05, 0.2, 0.25, 0.5, 0.501, 0.624, 0.625, 0.72, 0.81, 0.9, 0.99, 1], 
        ease: "linear" 
      }
    }
  };

  const newLabelSequence: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: [0, 0, 1, 1, 0, 0],
      transition: { duration: 4, repeat: Infinity, times: [0, 0.24, 0.25, 0.5, 0.51, 1], ease: "linear" }
    }
  };

  const reusedLabelSequence: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: [0, 0, 1, 1, 0, 0],
      transition: { duration: 4, repeat: Infinity, times: [0, 0.624, 0.625, 0.99, 1, 1], ease: "linear" }
    }
  };

  const encoderPulse: Variants = {
    rest: { scale: 1, borderColor: "var(--text-tertiary)" },
    pulse: { 
      scale: [1, 1.02, 1],
      borderColor: ["var(--text-tertiary)", "var(--text-primary)", "var(--text-tertiary)"],
      transition: { duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.8 }
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: '390px', margin: '0 auto' }}>
      <svg viewBox="0 0 390 420" style={{ overflow: 'visible', width: '100%', height: 'auto' }}>
        
        {/* Stream line */}
        <motion.path 
          d="M 195 55 L 195 120" 
          stroke="var(--text-tertiary)" strokeWidth="1" strokeDasharray="2 4"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 0.3 } : { pathLength: 0, opacity: 0 }}
          transition={{ duration: 1.5, ease: "easeInOut" }} 
        />

        {/* State downward connection */}
        <motion.path 
          d="M 195 190 L 195 270" 
          stroke="var(--text-tertiary)" strokeWidth="1" strokeDasharray="2 4"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 0.3 } : { pathLength: 0, opacity: 0 }}
          transition={{ duration: 1.5, ease: "easeInOut", delay: 0.5 }} 
        />

        {/* State reuse connection (subtle curve) */}
        <motion.path 
          d="M 195 270 Q 235 230 195 190" 
          fill="none" stroke="var(--text-tertiary)" strokeWidth="1" strokeDasharray="2 4"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 0.3 } : { pathLength: 0, opacity: 0 }}
          transition={{ duration: 1.5, ease: "easeInOut", delay: 0.5 }} 
        />

        {/* Master Animated Loop Object */}
        {isInView && (
          <motion.rect 
            variants={masterSequence}
            initial="hidden"
            animate="visible"
          />
        )}

        {/* Encoder Box */}
        <motion.rect 
          x="105" y="120" width="180" height="70" fill="var(--bg-color)" 
          stroke="var(--text-tertiary)"
          strokeWidth="1.5"
          variants={encoderPulse}
          initial="rest"
          animate={isInView ? "pulse" : "rest"}
          style={{ transformOrigin: '195px 155px' }}
        />

        {/* Cache Box */}
        <motion.rect 
          x="115" y="270" width="160" height="60" fill="transparent" 
          stroke="var(--text-secondary)" strokeWidth="1" strokeDasharray="2 4"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
        />

        {/* Static Labels */}
        <motion.text x="195" y="35" fill="var(--text-secondary)" fontSize="11" fontFamily="var(--font-mono)" letterSpacing="0.04em" textAnchor="middle"
          initial={{ opacity: 0 }} animate={isInView ? { opacity: 1 } : { opacity: 0 }} transition={{ duration: 1, delay: 0.2 }}>
          AUDIO CHUNKS
        </motion.text>

        <motion.text x="195" y="160" fill="var(--text-primary)" fontSize="14" fontFamily="var(--font-mono)" letterSpacing="0.06em" textAnchor="middle"
          initial={{ opacity: 0 }} animate={isInView ? { opacity: 1 } : { opacity: 0 }} transition={{ duration: 1, delay: 0.5 }}>
          FASTCONFORMER
        </motion.text>
        
        <motion.text x="195" y="305" fill="var(--text-secondary)" fontSize="12" fontFamily="var(--font-mono)" letterSpacing="0.04em" textAnchor="middle"
          initial={{ opacity: 0 }} animate={isInView ? { opacity: 1 } : { opacity: 0 }} transition={{ duration: 1, delay: 0.8 }}>
          PERSISTENT CACHE
        </motion.text>

        {/* Animated State Labels */}
        {isInView && (
          <>
            <motion.text x="150" y="234" fill="var(--text-secondary)" fontSize="10" fontFamily="var(--font-mono)" letterSpacing="0.04em" textAnchor="end"
              variants={newLabelSequence} initial="hidden" animate="visible">
              NEW STATE
            </motion.text>
            
            <motion.text x="240" y="234" fill="var(--text-secondary)" fontSize="10" fontFamily="var(--font-mono)" letterSpacing="0.04em" textAnchor="start"
              variants={reusedLabelSequence} initial="hidden" animate="visible">
              REUSED STATE
            </motion.text>
          </>
        )}

      </svg>
    </div>
  );
};
