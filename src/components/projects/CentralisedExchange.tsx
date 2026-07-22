import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export const CentralisedExchange: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const spreadValue = useTransform(scrollYProgress, [0.4, 0.7], [0, 1]);

  return (
    <section style={{ position: 'relative', paddingBottom: '30vh' }}>
      
      {/* Tiny page number metadata */}
      <div style={{ position: 'absolute', top: 0, right: '5vw' }}>
        <span className="meta-tiny">002</span>
      </div>

      <div className="grid-container">
        
        <div style={{ gridColumn: '2 / span 4' }}>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 2 }}
          >
            <p className="meta-tiny" style={{ marginBottom: '1.5rem' }}>02</p>
            <h2 className="text-display" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
              Centralised Exchange
            </h2>
            <p className="meta-label">Matching Engine</p>
            <p className="meta-tiny" style={{ marginTop: '2.5rem', color: 'var(--text-tertiary)' }}>2026</p>
          </motion.div>
        </div>

        <div style={{ gridColumn: '7 / span 5' }}>
          <motion.p 
            className="text-body-dense" 
            style={{ color: 'var(--text-secondary)' }}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 2, delay: 0.2 }}
          >
            Exploring the architecture behind modern exchanges through a spot and perpetual matching engine.
          </motion.p>
        </div>

      </div>

      {/* Abstract Information Architecture */}
      <div className="grid-container" style={{ marginTop: '35vh' }}>
        <div style={{ gridColumn: '2 / span 10', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          
          <div style={{ display: 'flex', gap: '4rem', justifyContent: 'center', width: '100%', position: 'relative', height: '140px' }}>
            
            {/* Center Engine */}
            <div style={{ position: 'absolute', top: '50%', transform: 'translateY(-50%)', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
               
               <span className="meta-tiny" style={{ letterSpacing: '0.1em' }}>
                 Core Engine
               </span>
               <div style={{ height: '40px', width: '1px', backgroundColor: 'var(--text-primary)', margin: '1rem 0' }} />
               <div style={{ display: 'flex', gap: '0.2rem' }}>
                 <div style={{ width: '4px', height: '4px', backgroundColor: 'var(--text-primary)', borderRadius: '50%' }} />
                 <div style={{ width: '4px', height: '4px', backgroundColor: 'var(--text-primary)', borderRadius: '50%' }} />
                 <div style={{ width: '4px', height: '4px', backgroundColor: 'var(--text-primary)', borderRadius: '50%' }} />
               </div>
            </div>

            {/* Left spreading components */}
            <motion.div 
              style={{ position: 'absolute', top: '50%', right: '50%', y: '-50%', x: useTransform(spreadValue, v => `-${v * 180}px`), zIndex: 1, opacity: spreadValue }}
            >
               <span className="meta-label">Spot Market</span>
            </motion.div>
            <motion.div 
              style={{ position: 'absolute', top: '50%', right: '50%', y: '-50%', x: useTransform(spreadValue, v => `-${v * 320}px`), zIndex: 1, opacity: spreadValue }}
            >
               <span className="meta-label">Risk Engine</span>
            </motion.div>

            {/* Right spreading components */}
            <motion.div 
              style={{ position: 'absolute', top: '50%', left: '50%', y: '-50%', x: useTransform(spreadValue, v => `${v * 180}px`), zIndex: 1, opacity: spreadValue }}
            >
               <span className="meta-label">Perpetual</span>
            </motion.div>
            <motion.div 
              style={{ position: 'absolute', top: '50%', left: '50%', y: '-50%', x: useTransform(spreadValue, v => `${v * 320}px`), zIndex: 1, opacity: spreadValue }}
            >
               <span className="meta-label">Settlement</span>
            </motion.div>

          </div>

          <motion.div 
            style={{ marginTop: '10rem', textAlign: 'center' }}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 2 }}
          >
            <p className="meta-tiny" style={{ marginBottom: '0.5rem' }}>Figure 2</p>
            <p className="meta-label">Separation of Concerns / 2026</p>
          </motion.div>

        </div>
      </div>
    </section>
  );
};
