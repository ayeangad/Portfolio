import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

import { Hero } from '../components/Hero';
import { Bio } from '../components/Bio';
import { RetrievalArena } from '../components/projects/RetrievalArena';
import { CentralisedExchange } from '../components/projects/CentralisedExchange';
import { Contact } from '../components/Contact';

export const Home: React.FC = () => {
  return (
    <main>
      <Hero />
      <div className="spacer-giant" />
      <Bio />
      
      <div className="spacer-giant" />
      
      {/* Introduction to Projects */}
      <section className="grid-container" style={{ marginBottom: '10vh' }}>
        <div style={{ gridColumn: '2 / span 10' }}>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 2 }}
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '1px solid var(--text-tertiary)', paddingBottom: '2rem' }}
          >
            <h2 className="text-display" style={{ fontSize: '2rem' }}>Selected Work</h2>
            <Link to="/archive" className="meta-tiny" style={{ transition: 'color 0.3s', color: 'var(--text-secondary)' }} onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')} onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}>
              View Archive →
            </Link>
          </motion.div>
        </div>
      </section>

      <RetrievalArena />
      <div className="spacer-huge" />
      
      <CentralisedExchange />
      <div className="spacer-giant" />

      <Contact />
    </main>
  );
};
