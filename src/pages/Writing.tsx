import React from 'react';
import { motion } from 'framer-motion';

export const Writing: React.FC = () => {
  return (
    <main style={{ paddingBottom: '20vh', minHeight: '100vh', paddingTop: '15vh' }}>
      <div className="grid-container">
        
        <div style={{ gridColumn: '3 / span 8' }}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
            style={{ marginBottom: '6rem' }}
          >
            <h1 className="text-display" style={{ fontSize: '2rem', marginBottom: '1rem' }}>Writing</h1>
          </motion.div>
          
          <div style={{ borderTop: '1px solid var(--text-tertiary)', paddingTop: '4rem' }}>
            <motion.p 
              className="meta-label"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
            >
              Coming Soon.
            </motion.p>
          </div>

        </div>
      </div>
    </main>
  );
};
