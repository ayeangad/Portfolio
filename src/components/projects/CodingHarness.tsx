import React from 'react';
import { motion } from 'framer-motion';

export const CodingHarness: React.FC = () => {
  return (
    <section style={{ position: 'relative', paddingBottom: '40vh' }}>
      
      {/* Tiny page number metadata */}
      <div style={{ position: 'absolute', top: 0, right: '5vw' }}>
        <span className="meta-tiny">003</span>
      </div>

      <div className="grid-container">
        
        <div style={{ gridColumn: '2 / span 4' }}>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 1 }}
          >
            <p className="meta-tiny" style={{ marginBottom: '1rem' }}>Study No. 03</p>
            <h2 className="text-display" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
              Coding Harness
            </h2>
            <p className="meta-label">Agent Runtime</p>
            <p className="meta-tiny" style={{ marginTop: '2rem', color: 'var(--text-tertiary)' }}>2026</p>
          </motion.div>
        </div>

        <div style={{ gridColumn: '7 / span 5' }}>
          <motion.p 
            className="text-body-dense" 
            style={{ color: 'var(--text-secondary)' }}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            A command-line coding agent designed to execute software engineering tasks through an iterative reasoning and tool-use loop. The complexity lies in orchestrating an agent that can safely reason about a repository, recover from failures, and maintain coherent progress without losing context.
          </motion.p>
        </div>

      </div>

      {/* Information Sculpture: The Reasoning Loop */}
      <div className="grid-container" style={{ marginTop: '30vh' }}>
        <div style={{ gridColumn: '5 / span 4', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            style={{ marginBottom: '4rem', textAlign: 'center' }}
          >
             <p className="meta-tiny" style={{ letterSpacing: '0.1em' }}>Execution Loop</p>
          </motion.div>

          {/* The vertical reasoning pipeline */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3rem' }}>
            
            <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0 }} className="meta-label">Observe</motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.2 }} className="meta-tiny">↓</motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.2 }} className="meta-label">Plan</motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.4 }} className="meta-tiny">↓</motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.4 }} className="meta-label">Execute</motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.6 }} className="meta-tiny">↓</motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.6 }} className="meta-label">Observe</motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.8 }} className="meta-tiny">↓</motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.8 }} className="meta-label">Plan</motion.div>

          </div>

          <motion.div 
            style={{ marginTop: '8rem', textAlign: 'center' }}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
          >
            <p className="meta-tiny" style={{ marginBottom: '0.25rem' }}>Figure 3</p>
            <p className="meta-label">Iterative Reasoning</p>
          </motion.div>

        </div>
      </div>
    </section>
  );
};
