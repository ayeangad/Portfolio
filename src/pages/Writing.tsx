import React from 'react';
import { motion } from 'framer-motion';

import type { Variants } from 'framer-motion';
import { easeLuxury } from '../utils/animations';

const pageVariants: Variants = {
  initial: { opacity: 0, y: 20, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 1.2, ease: easeLuxury, staggerChildren: 0.1 } },
  exit: { opacity: 0, y: -20, filter: 'blur(4px)', transition: { duration: 0.8, ease: easeLuxury } }
};

export const Writing: React.FC = () => {
  return (
    <motion.main 
      style={{ paddingBottom: '20vh', minHeight: '100vh', paddingTop: '15vh' }}
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <div className="grid-container">
        
        <div style={{ gridColumn: '3 / span 8' }}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, ease: easeLuxury }}
            style={{ marginBottom: '6rem' }}
          >
            <h1 className="text-display" style={{ fontSize: '2rem', marginBottom: '1rem' }}>Writing</h1>
          </motion.div>
          
          <div style={{ borderTop: '1px solid var(--text-tertiary)', paddingTop: '4rem' }}>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1, ease: easeLuxury }}
            >
              <p className="text-body-dense" style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
                I'm slowly building a collection of notes.
              </p>
              <p className="text-body-dense" style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
                Most of my writing starts as Obsidian notes—<br />
                ideas about software engineering, retrieval systems,<br />
                architecture, AI, and things I'm learning.
              </p>
              <p className="text-body-dense" style={{ marginBottom: '2.5rem', color: 'var(--text-secondary)' }}>
                The garden is still growing.
              </p>
              <p className="meta-label">
                Coming soon.
              </p>
            </motion.div>
          </div>

        </div>
      </div>
    </motion.main>
  );
};
