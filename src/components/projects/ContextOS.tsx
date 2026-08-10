import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { easeLuxury } from '../../utils/animations';

interface Candidate {
  id: string;
  type: 'system' | 'semantic' | 'recent';
  label: string;
  source: string;
  tokens: number;
  semanticScore: number;
  recencyScore: number;
  combinedScore: number;
  snippet: string;
}

const CANDIDATES: Candidate[] = [
  {
    id: 'c1',
    type: 'system',
    label: 'System Instructions & Tools',
    source: 'system_prompt',
    tokens: 768,
    semanticScore: 1.0,
    recencyScore: 1.0,
    combinedScore: 1.0,
    snippet: 'Role: Autonomous LLM Agent; Tools: SQL execution, pgvector search, trace log.'
  },
  {
    id: 'c2',
    type: 'semantic',
    label: 'Semantic Memory #08',
    source: 'pgvector (dense)',
    tokens: 640,
    semanticScore: 0.94,
    recencyScore: 0.65,
    combinedScore: 0.853,
    snippet: 'User query history regarding database schema migration & pgvector index tuning.'
  },
  {
    id: 'c3',
    type: 'recent',
    label: 'Turn #14 (User Prompt)',
    source: 'recent_history',
    tokens: 512,
    semanticScore: 0.62,
    recencyScore: 0.98,
    combinedScore: 0.728,
    snippet: 'How do I optimize multi-tenant memory retrieval latency under 50ms?'
  },
  {
    id: 'c4',
    type: 'semantic',
    label: 'Semantic Memory #03',
    source: 'pgcontext (hybrid)',
    tokens: 640,
    semanticScore: 0.88,
    recencyScore: 0.35,
    combinedScore: 0.721,
    snippet: 'Benchmarked pgvector vs pgcontext retrieval recall across 100,000 memories.'
  },
  {
    id: 'c5',
    type: 'recent',
    label: 'Turn #12 (Assistant Response)',
    source: 'recent_history',
    tokens: 608,
    semanticScore: 0.45,
    recencyScore: 0.85,
    combinedScore: 0.570,
    snippet: 'FastAPI backend service setup with SQLAlchemy async session pooling.'
  },
  {
    id: 'c6',
    type: 'semantic',
    label: 'Semantic Memory #15',
    source: 'bge-small-en-v1.5',
    tokens: 720,
    semanticScore: 0.71,
    recencyScore: 0.15,
    combinedScore: 0.542,
    snippet: 'OpenAI text-embedding-3-small embedding provider fallback configuration.'
  },
  {
    id: 'c7',
    type: 'recent',
    label: 'Turn #09 (User Prompt)',
    source: 'recent_history',
    tokens: 480,
    semanticScore: 0.30,
    recencyScore: 0.55,
    combinedScore: 0.375,
    snippet: 'Initial environment configuration and Docker container setup.'
  }
];

export const ContextOS: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const [budgetLimit] = useState<number>(4096);
  const [hoveredCandidate, setHoveredCandidate] = useState<Candidate | null>(null);

  const [isMobile, setIsMobile] = useState<boolean>(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const svgRef = useRef<HTMLDivElement>(null);


  // Calculate allocation under current budget limit
  let currentUsage = 0;
  const allocatedItems: { candidate: Candidate; startToken: number; endToken: number }[] = [];
  const evictedItems: Candidate[] = [];

  // Sort candidates by combined score descending (system always first)
  const sortedCandidates = [...CANDIDATES].sort((a, b) => b.combinedScore - a.combinedScore);

  sortedCandidates.forEach((c) => {
    if (currentUsage + c.tokens <= budgetLimit) {
      const start = currentUsage;
      currentUsage += c.tokens;
      allocatedItems.push({ candidate: c, startToken: start, endToken: currentUsage });
    } else {
      evictedItems.push(c);
    }
  });


  return (
    <section
      ref={containerRef}
      style={{ position: 'relative', paddingBottom: '25vh' }}
    >
      {/* Page number metadata */}
      <motion.div
        style={{ position: 'absolute', top: 0, right: '5vw' }}
        initial={{ opacity: 0, y: 6 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: easeLuxury }}
      >
        <span className="meta-tiny">001</span>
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
              001
            </motion.p>
            <div style={{ marginBottom: '0.5rem' }}>
              <motion.a
                href="https://github.com/ayeangad/ContextOS"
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
                  ContextOS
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
            <p className="meta-label">LLM Context Orchestrator</p>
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
            Token-budget-aware context orchestration for long-horizon LLM agents. Manages memory candidate ranking, semantic retrieval, and greedy token-budget allocation with explainable selection decisions.
          </motion.p>
        </div>
      </div>      {/* Context Allocation Instrument Matrix */}
      <div
        className="grid-container"
        style={{ marginTop: isMobile ? '3rem' : 'clamp(8vh, 15vh, 20vh)' }}
        ref={svgRef}
      >
        <div style={{ gridColumn: '2 / span 10', display: 'flex', flexDirection: 'column', width: '100%' }}>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0 }}
            style={{ 
              padding: isMobile ? '1rem 0' : '5rem 0',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center'
            }}
          >
            {/* The Hero: Context Window Stack */}
            <div style={{ position: 'relative', width: '100%', maxWidth: isMobile ? 'calc(100vw - 32px)' : '380px' }}>
              
              {/* Header */}
              <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                <motion.h3 
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.8, delay: 0.0, ease: easeLuxury }}
                  className="meta-tiny" 
                  style={{ letterSpacing: '0.15em', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}
                >
                  CONTEXTOS · ASSEMBLY
                </motion.h3>
                <motion.div 
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.8, delay: 0.15, ease: easeLuxury }}
                  className="text-display" 
                  style={{ fontSize: '1.6rem', fontWeight: 400 }}
                >
                  Context Window
                </motion.div>
                <motion.div 
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.8, delay: 0.3, ease: easeLuxury }}
                  className="meta-tiny" 
                  style={{ color: 'var(--text-tertiary)', marginTop: '0.5rem' }}
                >
                  4,096 TOKEN CAPACITY
                </motion.div>
              </div>

              {/* The Stack Box */}
              <motion.div 
                initial={{ opacity: 0, scaleY: 0.95 }}
                whileInView={{ opacity: 1, scaleY: 1 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.6, delay: 0.5, ease: easeLuxury }}
                style={{ 
                  border: '1px solid rgba(255,255,255,0.15)', 
                  backgroundColor: 'rgba(0,0,0,0.2)',
                  padding: '0.5rem',
                  position: 'relative',
                  boxShadow: '0 0 40px rgba(0,0,0,0.2)',
                  transformOrigin: 'top center'
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {allocatedItems.map(({ candidate }, index) => {
                    const heightPx = (candidate.tokens / budgetLimit) * 600;
                    const isHovered = hoveredCandidate?.id === candidate.id;
                    const blockDelay = 0.7 + (index * 0.18);
                    
                    return (
                      <motion.div
                        key={candidate.id}
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 'some' }}
                        transition={{ duration: 0.6, delay: blockDelay, ease: easeLuxury }}
                        onHoverStart={() => setHoveredCandidate(candidate)}
                        onHoverEnd={() => setHoveredCandidate(null)}
                        style={{
                          height: `${heightPx}px`,
                          border: '1px solid var(--text-tertiary)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '0 1.25rem',
                          cursor: 'default',
                          position: 'relative',
                          overflow: 'hidden',
                          backgroundColor: isHovered ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.02)',
                          borderColor: isHovered ? 'var(--text-primary)' : 'var(--text-tertiary)',
                          transition: 'background-color 0.2s, border-color 0.2s'
                        }}
                      >
                        {/* Subtle background fill based on score */}
                        <div style={{
                          position: 'absolute',
                          left: 0,
                          top: 0,
                          bottom: 0,
                          width: `${candidate.combinedScore * 100}%`,
                          backgroundColor: 'rgba(255,255,255,0.02)',
                          zIndex: 0
                        }} />

                        <span className="text-body-dense" style={{ fontSize: '0.85rem', zIndex: 1, letterSpacing: '0.02em', color: isHovered ? 'var(--text-primary)' : 'inherit' }}>
                          {candidate.label.toUpperCase()}
                        </span>
                        <span className="meta-tiny" style={{ zIndex: 1, opacity: isHovered ? 1 : 0.8 }}>
                          {candidate.tokens}
                        </span>
                      </motion.div>
                    );
                  })}
                  
                  {/* Free Space Block */}
                  <motion.div 
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 0.6 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.6, delay: 2.3, ease: "easeOut" }}
                    style={{
                      height: `${((budgetLimit - currentUsage) / budgetLimit) * 600}px`,
                      minHeight: '40px',
                      border: '1px dashed var(--text-tertiary)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      alignItems: 'center',
                      marginTop: '2px'
                    }}
                  >
                    <span className="text-body-dense" style={{ fontSize: '1rem', marginBottom: '0.15rem' }}>
                      {budgetLimit - currentUsage} FREE
                    </span>
                  </motion.div>
                </div>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.6, delay: 2.5, ease: "easeOut" }}
                style={{ textAlign: 'center', marginTop: '1.5rem', marginBottom: isMobile ? '2.5rem' : '0' }}
              >
                <span className="meta-tiny" style={{ color: 'var(--text-secondary)' }}>
                  {currentUsage} / {budgetLimit} TOKENS USED
                </span>
              </motion.div>

              {/* Floating Included Candidate (Desktop Left / Mobile Stacked) */}
              {allocatedItems[1] && (
                <>
                  <motion.div
                    initial={isMobile ? { opacity: 0, y: 10 } : { opacity: 0, x: -10 }}
                    whileInView={isMobile ? { opacity: 1, y: 0 } : { opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.6, delay: 1.6, ease: easeLuxury }}
                    onHoverStart={() => setHoveredCandidate(allocatedItems[1].candidate)}
                    onHoverEnd={() => setHoveredCandidate(null)}
                    style={isMobile ? {
                      position: 'relative',
                      width: '100%',
                      border: '1px solid var(--text-primary)',
                      padding: '1.25rem',
                      backgroundColor: 'var(--bg-color)',
                      marginBottom: '1rem'
                    } : {
                      position: 'absolute',
                      left: '-16rem',
                      top: '120px', // Approximately aligned with Memory #08
                      width: '180px',
                      border: hoveredCandidate?.id === allocatedItems[1].candidate.id ? '1px solid var(--text-primary)' : '1px solid rgba(255,255,255,0.2)',
                      padding: '1.25rem',
                      backgroundColor: 'var(--bg-color)',
                      zIndex: 2,
                      boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                      cursor: 'default',
                      transition: 'border-color 0.2s, box-shadow 0.2s'
                    }}
                  >
                    <div className="meta-tiny" style={{ marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.7rem' }}>
                      {allocatedItems[1].candidate.label.toUpperCase()}
                    </div>
                    <div className="meta-tiny" style={{ color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                      {allocatedItems[1].candidate.tokens} TOKENS
                    </div>
                    <div className="meta-tiny" style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                      SCORE {allocatedItems[1].candidate.combinedScore.toFixed(2)}
                    </div>
                    
                    <motion.div 
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ duration: 0.4, delay: 2.0 }}
                      style={{ borderTop: '1px solid var(--text-tertiary)', paddingTop: '0.75rem', marginTop: '0.25rem' }}
                    >
                      <div className="meta-tiny" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                        {isMobile ? '↑ SELECTED' : '✓ SELECTED'}
                      </div>
                    </motion.div>
                  </motion.div>
                  
                  {/* Connector Line (Desktop Only) */}
                  {!isMobile && (
                    <motion.div
                      initial={{ scaleX: 0, opacity: 0 }}
                      whileInView={{ scaleX: 1, opacity: hoveredCandidate?.id === allocatedItems[1].candidate.id ? 1 : 0.4 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ duration: 0.6, delay: 1.8, ease: easeLuxury }}
                      style={{
                        position: 'absolute',
                        left: '-4.75rem',
                        top: '160px',
                        width: '4.75rem',
                        height: '1px',
                        backgroundColor: 'var(--text-primary)',
                        transformOrigin: 'left center',
                        zIndex: 1,
                        transition: 'opacity 0.2s'
                      }}
                    />
                  )}
                </>
              )}

              {/* Floating Excluded Candidate (Desktop Right / Mobile Stacked) */}
              {evictedItems[0] && (
                <>
                  <motion.div
                    initial={isMobile ? { opacity: 0, y: 10 } : { opacity: 0, x: 10 }}
                    whileInView={isMobile ? { opacity: 0.5, y: 0 } : { opacity: 0.4, x: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.6, delay: 1.9, ease: easeLuxury }}
                    onHoverStart={() => setHoveredCandidate(evictedItems[0])}
                    onHoverEnd={() => setHoveredCandidate(null)}
                    style={isMobile ? {
                      position: 'relative',
                      width: '100%',
                      border: '1px solid var(--text-tertiary)',
                      padding: '1.25rem',
                      backgroundColor: 'var(--bg-color)'
                    } : {
                      position: 'absolute',
                      right: '-16rem',
                      top: '400px', // Aligned roughly near the bottom
                      width: '180px',
                      border: '1px solid var(--text-tertiary)',
                      padding: '1.25rem',
                      backgroundColor: 'var(--bg-color)',
                      zIndex: 2,
                      cursor: 'default',
                      opacity: hoveredCandidate?.id === evictedItems[0].id ? 0.7 : 0.4,
                      transition: 'opacity 0.2s'
                    }}
                  >
                    <div className="meta-tiny" style={{ marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.7rem' }}>
                      {evictedItems[0].label.toUpperCase()}
                    </div>
                    <div className="meta-tiny" style={{ color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                      {evictedItems[0].tokens} TOKENS
                    </div>
                    <div className="meta-tiny" style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                      SCORE {evictedItems[0].combinedScore.toFixed(2)}
                    </div>
                    
                    <motion.div 
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ duration: 0.4, delay: 2.3 }}
                      style={{ borderTop: '1px dashed var(--text-tertiary)', paddingTop: '0.75rem', marginTop: '0.25rem' }}
                    >
                      <div className="meta-tiny" style={{ color: 'var(--text-secondary)' }}>
                        × EXCLUDED
                      </div>
                    </motion.div>
                  </motion.div>

                  {/* Connector Line (Dashed) (Desktop Only) */}
                  {!isMobile && (
                    <motion.div
                      initial={{ scaleX: 0, opacity: 0 }}
                      whileInView={{ scaleX: 1, opacity: hoveredCandidate?.id === evictedItems[0].id ? 0.4 : 0.15 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ duration: 0.6, delay: 2.1, ease: easeLuxury }}
                      style={{
                        position: 'absolute',
                        right: '-4.75rem',
                        top: '440px',
                        width: '4.75rem',
                        height: '1px',
                        borderBottom: '1px dashed var(--text-tertiary)',
                        transformOrigin: 'right center',
                        zIndex: 1,
                        transition: 'opacity 0.2s'
                      }}
                    />
                  )}
                </>
              )}

            </div>
          </motion.div>

          <motion.div
            style={{ marginTop: isMobile ? '2rem' : '3rem', alignSelf: 'flex-start' }}
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2, ease: easeLuxury }}
          >
            <p className="meta-tiny" style={{ marginBottom: '0.5rem' }}>FIG. 1</p>
            <p className="meta-label">Token Budget Allocation & Memory Selection Matrix / 2026</p>
          </motion.div>

        </div>
      </div>
    </section>
  );
};
