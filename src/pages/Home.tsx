import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';

import { SEO } from '../components/SEO';
import { Hero } from '../components/Hero';
import { Bio } from '../components/Bio';
import { TacitRoutes } from '../components/projects/TacitRoutes';
import { Basediff } from '../components/projects/Basediff';
import { TraceToSpecialist } from '../components/projects/TraceToSpecialist';
import { CacheSpeech } from '../components/projects/CacheSpeech';
import { CentralisedExchange } from '../components/projects/CentralisedExchange';
import { Contact } from '../components/Contact';
import { WorkDivider } from '../components/projects/WorkDivider';
import { CheckAndRetry } from '../components/projects/CheckAndRetry';
import { easeLuxury } from '../utils/animations';

const pageVariants: Variants = {
  initial: { opacity: 0, y: 20, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' }, transition: { duration: 1.2, ease: easeLuxury, staggerChildren: 0.1 } },
  exit: { opacity: 0, y: -20, filter: 'blur(4px)', transition: { duration: 0.8, ease: easeLuxury } }
};

export const Home: React.FC = () => {
  return (
    <motion.main
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <SEO 
        title="Angad Sankhla — Engineer" 
        description="Engineer specializing in Retrieval Systems, AI Infrastructure, and LLM Evaluation. Explore my portfolio, projects, writing, and resume."
        url="https://ayeangad.xyz/" 
        keywords={['Angad Sankhla', 'Engineer', 'Retrieval Systems', 'LLM Evaluation', 'AI Infrastructure']}
        includePersonSchema={true}
      />

      <Hero />
      <div className="spacer-giant" />
      <Bio />
      
      <div className="spacer-giant" />
      
      {/* Introduction to Projects */}
      <section className="grid-container" style={{ marginBottom: '5vh', marginTop: '-40px' }}>
        <div style={{ gridColumn: '2 / span 10' }}>
          
          <div className="mobile-divider" />
          
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 2 }}
            style={{ 
              display: 'flex', 
              flexWrap: 'wrap', 
              justifyContent: 'space-between', 
              alignItems: 'baseline', 
              borderBottom: '1px solid var(--text-tertiary)', 
              paddingBottom: '2rem',
              gap: '1rem' 
            }}
          >
            <h2 className="text-display selected-work-title" style={{ fontSize: '2.5rem' }}>Selected Work</h2>
            <Link to="/archive" className="meta-tiny" style={{ transition: 'color 0.3s', color: 'var(--text-secondary)' }} onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')} onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}>
              View Archive →
            </Link>
          </motion.div>
        </div>
      </section>

      <TacitRoutes />
      <WorkDivider />
      
      <Basediff />
      <WorkDivider />

      <TraceToSpecialist />
      <WorkDivider />

      <CheckAndRetry />
      <WorkDivider />

      <CacheSpeech />
      <WorkDivider />

      <CentralisedExchange />
      <div className="spacer-large" />

      <Contact />
    </motion.main>
  );
};
