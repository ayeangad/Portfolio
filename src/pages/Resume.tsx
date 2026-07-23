import React from 'react';
import { motion } from 'framer-motion';

import type { Variants } from 'framer-motion';
import { easeLuxury } from '../utils/animations';

const pageVariants: Variants = {
  initial: { opacity: 0, y: 20, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 1.2, ease: easeLuxury, staggerChildren: 0.1 } },
  exit: { opacity: 0, y: -20, filter: 'blur(4px)', transition: { duration: 0.8, ease: easeLuxury } }
};

export const Resume: React.FC = () => {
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
            style={{ marginBottom: '6rem', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}
          >
            <h1 className="text-display" style={{ fontSize: '2rem' }}>Resume</h1>
            <a href="#" className="meta-tiny" style={{ transition: 'color 0.3s', color: 'var(--text-secondary)' }} onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')} onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}>
              Print Resume
            </a>
          </motion.div>

          <div style={{ borderTop: '1px solid var(--text-tertiary)', paddingTop: '4rem' }}>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1, ease: easeLuxury }}>
              <h2 className="meta-tiny" style={{ marginBottom: '2rem' }}>Summary</h2>
              <div style={{ marginBottom: '4rem' }}>
                <p className="meta-label" style={{ maxWidth: '600px', lineHeight: 1.6, fontSize: '1rem' }}>
                  Building thoughtful software for AI systems, developer tools, and modern infrastructure. Focused on creating robust, scalable backend architectures and intuitive developer experiences through iterative reasoning and meticulous systems design.
                </p>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease: easeLuxury }}>
              <h2 className="meta-tiny" style={{ marginBottom: '2rem' }}>Projects</h2>
              <div style={{ marginBottom: '4rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="text-body-dense">Retrieval Arena</span>
                  <span className="meta-tiny">2026</span>
                </div>
                <p className="meta-label" style={{ maxWidth: '600px', lineHeight: 1.6, marginBottom: '2rem' }}>
                  An experimental framework for comparing retrieval pipelines under identical conditions.
                </p>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="text-body-dense">Centralised Exchange</span>
                  <span className="meta-tiny">2026</span>
                </div>
                <p className="meta-label" style={{ maxWidth: '600px', lineHeight: 1.6, marginBottom: '2rem' }}>
                  Exploring the architecture behind modern exchanges through a spot and perpetual matching engine.
                </p>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="text-body-dense">Coding Harness</span>
                  <span className="meta-tiny">2026</span>
                </div>
                <p className="meta-label" style={{ maxWidth: '600px', lineHeight: 1.6 }}>
                  CLI coding agent built around iterative reasoning, tool use, and execution loops.
                </p>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3, ease: easeLuxury }}>
              <h2 className="meta-tiny" style={{ marginBottom: '2rem' }}>Technical Skills</h2>
              <div style={{ marginBottom: '4rem' }}>
                <p className="meta-label" style={{ maxWidth: '600px', lineHeight: 1.6 }}>
                  TypeScript, Python, React, Node, Next.js, Distributed Systems, Matching Engines, LLM Evaluation Frameworks.
                </p>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4, ease: easeLuxury }}>
              <h2 className="meta-tiny" style={{ marginBottom: '2rem' }}>Open Source & Achievements</h2>
              <div style={{ marginBottom: '4rem' }}>
                <p className="meta-label" style={{ maxWidth: '600px', lineHeight: 1.6 }}>
                  Ongoing contributions to systems architecture and RAG evaluation tooling. Focused on high-fidelity information design and open infrastructure.
                </p>
              </div>
            </motion.div>

          </div>
        </div>
      </div>
    </motion.main>
  );
};
