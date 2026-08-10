import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

import type { Variants } from 'framer-motion';
import { easeLuxury } from '../utils/animations';
import { SEO } from '../components/SEO';

import retrievalArenaRaw from './writing/RetrievalArena?raw';
import contextOsRaw from './writing/ContextOS?raw';

function getReadingTimeFromRaw(rawString: string) {
  let content = rawString.split('<div className="article-content"')[1] || '';
  content = content.replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, '');
  content = content.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, '');
  content = content.replace(/<figcaption\b[^>]*>[\s\S]*?<\/figcaption>/gi, '');
  content = content.replace(/<[^>]+>/g, ' ');
  
  const words = content.trim().split(/\s+/).filter(word => word.length > 0).length;
  return Math.ceil(words / 235);
}

const retrievalArenaReadingTime = getReadingTimeFromRaw(retrievalArenaRaw);
const contextOsReadingTime = getReadingTimeFromRaw(contextOsRaw);

const pageVariants: Variants = {
  initial: { opacity: 0, y: 20, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 1.2, ease: easeLuxury, staggerChildren: 0.1 } },
  exit: { opacity: 0, y: -20, filter: 'blur(4px)', transition: { duration: 0.8, ease: easeLuxury } }
};

export const Writing: React.FC = () => {
  return (
    <motion.main 
      style={{ paddingBottom: '20vh', minHeight: '100vh', paddingTop: '15vh' }}
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <SEO 
        title="Writing | Angad Sankhla" 
        description="Technical articles and research notes on Retrieval Systems, Agentic Systems, and AI Engineering."
        url="https://ayeangad.xyz/writing"
      />

      <div className="grid-container">
        
        <div style={{ gridColumn: '3 / span 8' }}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, ease: easeLuxury }}
            style={{ marginBottom: '6rem' }}
          >
            <h1 className="text-display" style={{ fontSize: '2rem', marginBottom: '1rem' }}>Writing</h1>
          </motion.div>
          
          <div className="editorial-index">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1, ease: easeLuxury }}
            >
              <div className="editorial-section">Research Notes</div>
              
              <Link to="/writing/context-os" className="editorial-entry">
                <div className="editorial-content">
                  <h3>ContextOS</h3>
                  <p>Building a hybrid retrieval and planning pipeline to actually understand context engineering.</p>
                  <span className="editorial-meta">August 2026 • {contextOsReadingTime} min read</span>
                </div>
                <div className="editorial-arrow">→</div>
              </Link>

              <Link to="/writing/retrieval-arena" className="editorial-entry">
                <div className="editorial-content">
                  <h3>Retrieval Arena</h3>
                  <p>Measuring retrieval systems instead of guessing which architecture works best.</p>
                  <span className="editorial-meta">July 2026 • {retrievalArenaReadingTime} min read</span>
                </div>
                <div className="editorial-arrow">→</div>
              </Link>
              
            </motion.div>
          </div>

        </div>
      </div>
    </motion.main>
  );
};
