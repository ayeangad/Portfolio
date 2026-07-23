import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Landscape } from './Landscape';
import { easeLuxury } from '../utils/animations';

export const Hero: React.FC = () => {
  const [ticker, setTicker] = useState('001');

  useEffect(() => {
    const sequence = ['001', '002', '003', '005', '008', '000 — INIT ...'];
    let index = 0;
    
    const interval = setInterval(() => {
      index++;
      if (index < sequence.length) {
        setTicker(sequence[index]);
      } else {
        clearInterval(interval);
      }
    }, 120); // Fast tick

    return () => clearInterval(interval);
  }, []);

<<<<<<< HEAD
=======
  const containerVariants = {
    initial: { opacity: 0 },
    animate: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 1.0 // Wait for ticker to finish (1.0s)
      }
    }
  };

  const letterVariants = {
    initial: { opacity: 0, y: 8 },
    animate: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 1.2, ease: [0.22, 1, 0.36, 1] } 
    }
  };

  const name = "Angad Sankhla".split("");

>>>>>>> experiments
  return (
    <section style={{ minHeight: '100vh', position: 'relative' }}>
      
      {/* Ticking Metadata */}
      <div style={{ position: 'fixed', top: '2.5rem', left: '5vw', zIndex: 110 }}>
        <span className="meta-tiny" style={{ color: ticker.includes('INIT') ? 'var(--text-tertiary)' : 'var(--text-secondary)' }}>
          {ticker}
        </span>
      </div>

<<<<<<< HEAD
      <div className="grid-container hero-container" style={{ height: '100vh', alignContent: 'center', paddingBottom: '15vh' }}>
=======
      <div className="grid-container" style={{ height: '100vh', alignContent: 'center', paddingBottom: '15vh', transform: 'translateY(50px)' }}>
>>>>>>> experiments
        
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
<<<<<<< HEAD
              duration: 1.5, 
              ease: easeLuxury,
              delay: 1.2
=======
              duration: 0.8, 
              ease: [0.22, 1, 0.36, 1],
              delay: 1.0 + (name.length * 0.08) + 0.2 // 200ms delay after name completes
>>>>>>> experiments
            }}
          >
            <p className="text-body-dense" style={{ color: 'var(--text-secondary)' }}>
              Software Engineer.
            </p>
          </motion.div>
        </div>

        {/* Counterweight Landscape */}
<<<<<<< HEAD
        <div className="hero-landscape-wrapper" style={{ gridColumn: '7 / span 5', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
=======
        <div style={{ gridColumn: '7 / span 5', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', transform: 'translateY(15px)' }}>
>>>>>>> experiments
          <Landscape />
        </div>

      </div>
    </section>
  );
};
