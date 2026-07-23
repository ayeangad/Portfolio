import React from 'react';
import { motion } from 'framer-motion';

export const CodingHarness: React.FC = () => {
<<<<<<< HEAD
=======
  const { scrollYProgress } = useScroll();
  const easeLuxury = [0.22, 1, 0.36, 1];
  // Surprise: The steps fade in sequentially based on scroll depth to simulate the loop
  const stepOpacity1 = useTransform(scrollYProgress, [0.3, 0.4], [0.2, 1]);
  const stepOpacity2 = useTransform(scrollYProgress, [0.4, 0.5], [0.2, 1]);
  const stepOpacity3 = useTransform(scrollYProgress, [0.5, 0.6], [0.2, 1]);
  const stepOpacity4 = useTransform(scrollYProgress, [0.6, 0.7], [0.2, 1]);
  const stepOpacity5 = useTransform(scrollYProgress, [0.7, 0.8], [0.2, 1]);

>>>>>>> experiments
  return (
    <section style={{ position: 'relative', paddingBottom: '40vh' }}>
      
      <motion.div 
        style={{ position: 'absolute', top: 0, right: '5vw' }}
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: easeLuxury }}
      >
        <span className="meta-tiny">003</span>
      </motion.div>

      <div className="grid-container">
        
        <div style={{ gridColumn: '2 / span 4' }}>
          <motion.div
<<<<<<< HEAD
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 1 }}
=======
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 0.8, ease: easeLuxury }}
>>>>>>> experiments
          >
            <p className="meta-tiny" style={{ marginBottom: '1rem' }}>Study No. 03</p>
            <div style={{ marginBottom: '0.5rem' }}>
              <motion.a 
                href="https://github.com/angadsankhla" 
                target="_blank" 
                rel="noopener noreferrer"
                style={{ 
                  textDecoration: 'none', 
                  color: 'var(--text-primary)',
                  display: 'inline-flex',
                  alignItems: 'baseline',
                  position: 'relative',
                  cursor: 'pointer'
                }}
                whileHover="hover"
                initial="rest"
                animate="rest"
              >
                <motion.h2 
                  className="text-display" 
                  style={{ fontSize: '2rem', margin: 0 }}
                  variants={{ 
                    rest: { y: 0, filter: "brightness(1)" }, 
                    hover: { y: -1, filter: "brightness(1.15)" } 
                  }}
                  transition={{ duration: 0.2, ease: easeLuxury }}
                >
                  Coding Harness
                </motion.h2>
                <motion.span 
                  variants={{ rest: { opacity: 0 }, hover: { opacity: 1 } }} 
                  transition={{ duration: 0.2, ease: easeLuxury }}
                  style={{ fontSize: '1.25rem', marginLeft: '0.5rem', fontWeight: 300, y: -2 }}
                >
                  ↗
                </motion.span>
              </motion.a>
            </div>
            <p className="meta-label">Agent Runtime</p>
            <p className="meta-tiny" style={{ marginTop: '2rem', color: 'var(--text-tertiary)' }}>2026</p>
          </motion.div>
        </div>

        <div style={{ gridColumn: '7 / span 5' }}>
          <motion.p 
            className="text-body-dense" 
            style={{ color: 'var(--text-secondary)' }}
<<<<<<< HEAD
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 1, delay: 0.2 }}
=======
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 0.8, delay: 0.1, ease: easeLuxury }}
>>>>>>> experiments
          >
            A command-line coding agent designed to execute software engineering tasks through an iterative reasoning and tool-use loop. The complexity lies in orchestrating an agent that can safely reason about a repository, recover from failures, and maintain coherent progress without losing context.
          </motion.p>
        </div>

      </div>

      {/* Information Sculpture: The Reasoning Loop */}
      <div className="grid-container" style={{ marginTop: '30vh' }}>
        <div style={{ gridColumn: '5 / span 4', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          
          <motion.div
<<<<<<< HEAD
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
=======
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: easeLuxury }}
>>>>>>> experiments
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
<<<<<<< HEAD
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
=======
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: easeLuxury }}
>>>>>>> experiments
          >
            <p className="meta-tiny" style={{ marginBottom: '0.25rem' }}>Figure 3</p>
            <p className="meta-label">Iterative Reasoning</p>
          </motion.div>

        </div>
      </div>
    </section>
  );
};
