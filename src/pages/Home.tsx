import React from 'react';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';

import { SEO } from '../components/SEO';
import { Hero } from '../components/Hero';
import { Thesis } from '../components/Thesis';
import { Contact } from '../components/Contact';
import { easeLuxury } from '../utils/animations';
import { PinnedWorkPreview } from '../components/projects/PinnedWork';
import { SLOPE_ON } from '../components/slope/room';
import { Slope } from '../components/slope/Slope';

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
      <Thesis />

      <div className="spacer-giant" />

      <PinnedWorkPreview />
      <div className="spacer-large" />

      <Contact />
      {SLOPE_ON && <Slope />}
    </motion.main>
  );
};
