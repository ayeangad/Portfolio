import React from 'react';
import { motion } from 'framer-motion';

export const Hero: React.FC = () => {
  const containerVariants = {
    initial: { opacity: 0 },
    animate: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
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
      
      {/* Tiny Metadata top left to anchor the page */}
      <div style={{ position: 'absolute', top: '2.5rem', left: '5vw' }}>
        <motion.span 
          className="meta-tiny"
          initial={{ opacity: 0, filter: 'blur(2px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
        >
          000 — INIT ...
        </motion.span>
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

        {/* Layer 2: The Title (Appearing with confidence 700ms after name assembles) */}
        <div style={{ gridColumn: '8 / span 4', marginTop: '40vh' }}>
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ 
              duration: 1.2, 
              ease: [0.16, 1, 0.3, 1],
              delay: 0.2 + (name.length * 0.1) + 0.7 // name start delay + stagger total + 700ms 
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
