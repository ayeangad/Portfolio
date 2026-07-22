import React, { useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Landscape } from './Landscape';

export const Hero: React.FC = () => {
  const [ticker, setTicker] = useState('001');
  const { scrollYProgress } = useScroll();
  const subtitleOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);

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
        staggerChildren: 0.08,
        delayChildren: 0.8 // Wait for ticker to finish (0.8s)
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
      <div style={{ position: 'fixed', top: '2.5rem', left: '5vw', zIndex: 110 }}>
        <span className="meta-tiny" style={{ color: ticker.includes('INIT') ? 'var(--text-tertiary)' : 'var(--text-secondary)' }}>
          {ticker}
        </span>
      </div>

      <div className="grid-container hero-container" style={{ height: '100vh', alignContent: 'center', paddingBottom: '15vh' }}>
        
        {/* Typography */}
        <div style={{ gridColumn: '2 / span 5', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '2rem' }}>
          <motion.h1 
            className="text-display" 
            style={{ letterSpacing: '-0.04em', display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-start' }}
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

          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ opacity: subtitleOpacity }}
            transition={{ 
              duration: 1.5, 
              ease: [0.16, 1, 0.3, 1],
              delay: 0.8 + (name.length * 0.08) + 0.4 // 400ms delay after name completes
            }}
          >
            <p className="text-body-dense" style={{ color: 'var(--text-secondary)' }}>
              Software Engineer.
            </p>
          </motion.div>
        </div>

        {/* Counterweight Landscape */}
        <div className="hero-landscape-wrapper" style={{ gridColumn: '7 / span 5', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
          <Landscape />
        </div>

      </div>
    </section>
  );
};
