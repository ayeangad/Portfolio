import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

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

  const containerVariants = {
    initial: { opacity: 0 },
    animate: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.8 // Wait for ticker to almost finish
      }
    }
  };

  const letterVariants = {
    initial: { opacity: 0, y: 10, filter: 'blur(2px)' },
    animate: { 
      opacity: 1, 
      y: 0, 
      filter: 'blur(0px)',
      transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] } 
    }
  };

  const name = "Angad Sankhla".split("");

  return (
    <section style={{ minHeight: '100vh', position: 'relative' }}>
      
      {/* Ticking Metadata */}
      <div style={{ position: 'absolute', top: '2.5rem', left: '5vw' }}>
        <span className="meta-tiny" style={{ color: ticker.includes('INIT') ? 'var(--text-tertiary)' : 'var(--text-secondary)' }}>
          {ticker}
        </span>
      </div>

      <div className="grid-container">
        
        {/* Layer 1: The Name (Assembling) */}
        <div style={{ gridColumn: '2 / span 10', marginTop: '30vh' }}>
          <motion.h1 
            className="text-display" 
            style={{ letterSpacing: '-0.04em', display: 'flex' }}
            variants={containerVariants}
            initial="initial"
            animate="animate"
          >
            {name.map((char, index) => (
              <motion.span key={index} variants={letterVariants} style={{ display: 'inline-block' }}>
                {char === " " ? "\u00A0" : char}
              </motion.span>
            ))}
          </motion.h1>
        </div>

        {/* Layer 2: The Title */}
        <div style={{ gridColumn: '8 / span 4', marginTop: '40vh' }}>
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ 
              duration: 1.2, 
              ease: [0.16, 1, 0.3, 1],
              delay: 0.8 + (name.length * 0.1) + 0.7 
            }}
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
