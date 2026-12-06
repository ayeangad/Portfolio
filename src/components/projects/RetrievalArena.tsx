import React, { useRef, useState, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import { easeLuxury } from '../../utils/animations';
import { ArrowUpRight } from '../ArrowUpRight';

export const RetrievalArena: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [hoveredNode, setHoveredNode] = useState<number | null>(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // SVG Line drawing triggered by inView
  const svgRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(svgRef, { once: true, margin: "-20%" });

  // A very smooth, non-snappy easing curve
  const easeSmooth = "easeInOut";

  const pipelineStages = [
    { step: 'Corpus', detail: 'Documents' },
    { step: 'Ingestion', detail: 'Chunking + Contextualization' },
    { step: 'Indexing', detail: 'Embeddings + pgvector' },
    { 
      step: 'Retrieval', 
      detail: 'Vector · BM25 · Hybrid · Optional Reranker',
      mobileDetail: (
        <>
          Vector · BM25<br />
          Hybrid · Optional Reranker
        </>
      )
    },
    { step: 'Generation', detail: 'Local / API Models' },
    { step: 'Evaluation', detail: 'LLM Judge + Metrics' }
  ];

  return (
    <section
      ref={containerRef}
      style={{ position: 'relative', paddingBottom: '25vh' }}
    >

      {/* Tiny page number metadata */}
      <motion.div
        style={{ position: 'absolute', top: 0, right: '5vw' }}
        initial={{ opacity: 0, y: 6 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: easeLuxury }}
      >
        <span className="meta-tiny">003</span>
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
              003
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
                  <ArrowUpRight size="0.75em" />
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
            <p className="meta-label">RAG Evaluation Platform</p>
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
            Measuring retrieval systems instead of guessing which architecture works best. An experimental framework for comparing retrieval pipelines under identical conditions.
          </motion.p>
        </div>

      </div>

      {/* Abstract Information Architecture (Information Design) */}
      <div className="grid-container" style={{ marginTop: 'clamp(10vh, 20vh, 25vh)' }} ref={svgRef} onClick={() => setHoveredNode(null)}>
        <div style={{ gridColumn: '2 / span 10', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', position: 'relative' }}>

          <motion.span
            className="meta-tiny"
            style={{ letterSpacing: '0.1em', marginBottom: '4rem' }}
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.15, ease: easeLuxury }}
          >
            Architecture Topology
          </motion.span>

          {!isMobile ? (
            /* Desktop SVG */
            <div style={{ position: 'relative', width: '105%', left: '-2.5%' }}>
              <svg viewBox="0 0 1200 240" style={{ overflow: 'visible', width: '100%', height: 'auto' }}>
                {/* The main growing line */}
                <motion.line 
                  x1="0" y1="80" x2="1200" y2="80" 
                  stroke="var(--text-primary)" 
                  strokeWidth="2"
                  initial={{ pathLength: 0 }}
                  animate={isInView ? { pathLength: 1 } : { pathLength: 0 }}
                  transition={{ duration: 5, ease: "linear", delay: 0.6 }}
                />
                
                {/* Nodes and Labels */}
                {pipelineStages.map((stage, i) => {
                  const pos = (1200 / (pipelineStages.length - 1)) * i;
                  
                  return (
                  <g key={i}>
                    {/* Invisible Hit Area for generous hover target */}
                    <rect 
                      x={pos - 60} y="40" width="120" height="160" 
                      fill="transparent" 
                      style={{ cursor: 'pointer' }}
                      onMouseEnter={() => setHoveredNode(i)}
                      onMouseLeave={() => setHoveredNode(null)}
                      onClick={() => setHoveredNode(hoveredNode === i ? null : i)}
                    />
                    
                    <motion.circle 
                      cx={pos} cy="80" r="6" stroke="var(--text-primary)" strokeWidth="2.5"
                      initial={{ opacity: 0, scale: 0 }}
                      animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }}
                      transition={{ duration: 0.5, delay: 0.6 + (i / (pipelineStages.length - 1)) * 5 }}
                      style={{ 
                        fill: hoveredNode === i ? "var(--text-primary)" : "var(--bg-color)", 
                        transition: "fill 0.3s ease",
                        pointerEvents: "none"
                      }}
                    />
                    
                    <motion.g
                      initial={{ opacity: 0, y: 6 }}
                      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
                      transition={{ duration: 0.8, ease: easeLuxury, delay: 0.6 + (i / (pipelineStages.length - 1)) * 5 + 0.1 }}
                    >
                      <text
                        x={pos} y="130" fill="var(--text-primary)" fontSize="17.5" fontFamily="var(--font-sans)" letterSpacing="0.02em"
                        textAnchor="middle"
                        style={{ 
                          opacity: hoveredNode !== null && hoveredNode !== i ? 0.3 : 1, 
                          transition: "opacity 0.3s ease",
                          pointerEvents: "none"
                        }}
                      >
                        {stage.step}
                      </text>
                    </motion.g>
                    
                    <motion.text
                      x={pos} y="165" fill="var(--text-secondary)" fontSize="12.5" fontFamily="var(--font-sans)" letterSpacing="0.01em"
                      textAnchor="middle"
                      initial={false}
                      animate={{ opacity: hoveredNode === i ? 1 : 0, y: hoveredNode === i ? 0 : -4 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      style={{ pointerEvents: "none" }}
                    >
                      {stage.detail}
                    </motion.text>
                  </g>
                )})}
              </svg>
            </div>
          ) : (
            /* Mobile Animated Vertical Flow (DOM) */
            <div style={{ position: 'relative', width: '100%', marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '3rem' }}>
              
              {/* The Vertical Spine */}
              <div 
                style={{ 
                  position: 'absolute', 
                  left: '3px', 
                  top: '8px', 
                  bottom: hoveredNode === pipelineStages.length - 1 ? 'calc(8px + 1.5rem)' : '8px', 
                  width: '1px',
                  transition: 'bottom 0.6s cubic-bezier(0.22, 1, 0.36, 1)'
                }}
              >
                <motion.div 
                  style={{ width: '100%', height: '100%', backgroundColor: 'var(--text-primary)', transformOrigin: 'top' }}
                  initial={{ scaleY: 0 }}
                  animate={isInView ? { scaleY: 1 } : { scaleY: 0 }}
                  transition={{ duration: 2.2, delay: 0.95, ease: easeSmooth }}
                />
              </div>

              {pipelineStages.map((stage, i) => {
                const T = 0.7 + i * 0.4;
                const nodeTotal = T + 0.30;
                const labelTotal = T + 0.30;
                return (
                <div 
                  key={i} 
                  style={{ display: 'flex', alignItems: 'flex-start', position: 'relative', zIndex: 2, cursor: 'pointer' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setHoveredNode(hoveredNode === i ? null : i);
                  }}
                >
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
                    style={{ 
                      width: '8px', height: '8px', borderRadius: '50%', 
                      border: '1.5px solid var(--text-primary)', flexShrink: 0, marginTop: '0.4rem',
                      backgroundColor: hoveredNode === i ? "var(--text-primary)" : "var(--bg-color)",
                      transition: "background-color 0.6s cubic-bezier(0.22, 1, 0.36, 1)"
                    }} 
                  />
                  <div style={{ paddingLeft: '1.5rem', margin: 0, position: 'relative' }}>
                    <motion.div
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
                    >
                      <p 
                        className="text-body-dense" 
                        style={{ 
                          margin: 0, lineHeight: 1.2,
                          opacity: hoveredNode !== null && hoveredNode !== i ? 0.3 : 1,
                          transform: hoveredNode === i ? 'translateY(-2px)' : 'translateY(0px)',
                          transition: "opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1), transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)"
                        }}
                      >
                        {stage.step}
                      </p>
                    </motion.div>
                    
                    <motion.p 
                      className="meta-label" 
                      style={{ margin: 0, marginTop: '0.25rem', lineHeight: 1.6, fontSize: '12.5px', overflow: 'hidden' }}
                      initial={false}
                      animate={{ 
                        opacity: hoveredNode === i ? 1 : 0, 
                        height: hoveredNode === i ? 'auto' : 0, 
                        y: hoveredNode === i ? 0 : 4 
                      }}
                      transition={{ 
                        height: { duration: 0.6, ease: easeLuxury },
                        opacity: { duration: 0.4, ease: easeLuxury, delay: hoveredNode === i ? 0.15 : 0 },
                        y: { duration: 0.5, ease: easeLuxury, delay: hoveredNode === i ? 0.1 : 0 }
                      }}
                    >
                      {stage.mobileDetail || stage.detail}
                    </motion.p>
                  </div>
                </div>
              )})}
            </div>
          )}

          <motion.div
            style={{ marginTop: '10rem', alignSelf: 'flex-start' }}
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2, ease: easeLuxury }}
          >
            <p className="meta-tiny" style={{ marginBottom: '0.5rem' }}>FIG. 3</p>
            <p className="meta-label">Evaluation Pipeline / 2026</p>
          </motion.div>

        </div>
      </div>
    </section>
  );
};
