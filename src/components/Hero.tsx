import React from 'react';
import { motion } from 'framer-motion';
import { Landscape } from './Landscape';
import { easeLuxury } from '../utils/animations';

export const Hero: React.FC = () => {
  const name = "Angad Sankhla".split("");
  return (
    <section style={{ minHeight: '100vh', position: 'relative' }}>
      
      <div className="grid-container hero-container" style={{ height: '100vh', alignContent: 'center', paddingBottom: '15vh', transform: 'translateY(50px)' }}>
        
        {/* Typography */}
        <div style={{ gridColumn: '2 / span 5', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '2rem' }}>
          <motion.h1 
            className="text-display" 
            style={{ letterSpacing: '-0.04em' }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.8, ease: easeLuxury }}
          >
            Angad Sankhla
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ 
              duration: 0.8, 
              ease: easeLuxury,
              delay: 1.0 + (name.length * 0.08) + 0.2 // 200ms delay after name completes
            }}
          >
            <p className="text-body-dense" style={{ color: 'var(--text-secondary)' }}>
              Software Engineer.
            </p>
          </motion.div>
        </div>

        {/* Counterweight Landscape */}
        <div className="hero-landscape-wrapper" style={{ gridColumn: '7 / span 5', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', transform: 'translateY(15px)' }}>
          <Landscape />
        </div>

      </div>
    </section>
  );
};
