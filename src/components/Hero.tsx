import React from 'react';
import { motion } from 'framer-motion';

export const Hero: React.FC = () => {
  return (
    <section style={{ minHeight: '100vh', position: 'relative' }}>
      
      {/* Tiny Metadata top left to anchor the page */}
      <div style={{ position: 'absolute', top: '2.5rem', left: '5vw' }}>
        <span className="meta-tiny">000 — INIT</span>
      </div>

      <div className="grid-container">
        
        {/* Layer 1: The Name */}
        <div style={{ gridColumn: '2 / span 6', marginTop: '25vh' }}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 2, ease: "easeOut" }}
          >
            <h1 className="text-display" style={{ letterSpacing: '-0.04em' }}>
              Angad Sankhla
            </h1>
          </motion.div>
        </div>

        {/* Layer 2: The Title (connected, but still restrained) */}
        <div style={{ gridColumn: '8 / span 4', marginTop: '40vh' }}>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-10%" }}
            transition={{ duration: 2, delay: 0.2 }}
          >
            <p className="text-body-dense" style={{ color: 'var(--text-secondary)' }}>
              Software Engineer.
            </p>
          </motion.div>
        </div>

      </div>
    </section>
  );
};
