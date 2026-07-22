import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export const RetrievalArena: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const lineScale = useTransform(scrollYProgress, [0.3, 0.6], [0, 1]);

  return (
    <section style={{ position: 'relative', paddingBottom: '30vh' }}>
      
      {/* Tiny page number metadata */}
      <div style={{ position: 'absolute', top: 0, right: '5vw' }}>
        <span className="meta-tiny">001</span>
      </div>

      <div className="grid-container">
        
        <div style={{ gridColumn: '2 / span 4' }}>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 2 }}
          >
            <p className="meta-tiny" style={{ marginBottom: '1.5rem' }}>01</p>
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
          >
            Measuring retrieval systems instead of guessing which architecture works best. An experimental framework for comparing retrieval pipelines under identical conditions.
          </motion.p>
        </div>

      </div>

      {/* Abstract Information Architecture (Information Design) */}
      <div className="grid-container" style={{ marginTop: '35vh' }}>
        <div style={{ gridColumn: '3 / span 8', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          
          <motion.span 
            className="meta-tiny" 
            style={{ letterSpacing: '0.1em' }}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 2 }}
          >
            Architecture Topology
          </motion.span>
          
          <motion.div 
            style={{ 
              height: '1px', 
              backgroundColor: 'var(--text-primary)',
              width: '100%',
              marginTop: '1.5rem',
              marginBottom: '5rem',
              scaleX: lineScale,
              transformOrigin: 'left'
            }} 
          />

          <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', paddingRight: '2rem' }}>
            <motion.div className="meta-label" initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10%" }} transition={{ duration: 1.5, delay: 0.2 }}>Chunking</motion.div>
            <motion.div className="meta-tiny" style={{ color: 'var(--text-tertiary)' }} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1.5, delay: 0.4 }}>↓</motion.div>
            <motion.div className="meta-label" initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10%" }} transition={{ duration: 1.5, delay: 0.6 }}>Embedding</motion.div>
            <motion.div className="meta-tiny" style={{ color: 'var(--text-tertiary)' }} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1.5, delay: 0.8 }}>↓</motion.div>
            <motion.div className="meta-label" initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10%" }} transition={{ duration: 1.5, delay: 1.0 }}>Hybrid Search</motion.div>
            <motion.div className="meta-tiny" style={{ color: 'var(--text-tertiary)' }} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1.5, delay: 1.2 }}>↓</motion.div>
            <motion.div className="meta-label" initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10%" }} transition={{ duration: 1.5, delay: 1.4 }}>Evaluation</motion.div>
          </div>

          <motion.div 
            style={{ marginTop: '10rem', alignSelf: 'flex-start' }}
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
