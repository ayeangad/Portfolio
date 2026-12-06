import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { SEO } from '../components/SEO';

const archiveProjects = [
  { name: 'Tacit Routes', desc: 'A 147k-weight model that learns how Amazon drivers really order their stops, tested against Claude Opus 5.5 in a pre-registered, hash-locked evaluation.', year: '2026', link: 'https://github.com/ayeangad/tacit-routes' },
  { name: 'Check and Retry', desc: 'Experiment on image-workflow agents: static plan checks match rendered-output checks at half the image generations.', year: '2026', link: 'https://github.com/ayeangad/check-and-retry' },
  { name: 'basediff', desc: 'Paired regression gate for model swaps: what broke, whether it beats the noise floor, and a SHIP / REVIEW / BLOCK verdict.', year: '2026', link: 'https://github.com/ayeangad/basediff' },
  { name: 'Trace-to-Specialist', desc: 'Mines AI usage traces into tasks, routes each to the cheapest adequate model, and trains SFT + GRPO specialists where volume justifies it.', year: '2026', link: 'https://github.com/ayeangad/Trace-to-Specialist' },
  { name: 'Trace Intelligence', desc: 'Turns long agent traces into current state with provenance: decisions, superseded choices, blockers and next actions.', year: '2026', link: 'https://github.com/ayeangad/Trace-Intelligence' },
  { name: 'FinRL', desc: 'Gymnasium environments with verifiable rewards for SEC Rule 605 reporting, plus a bounded-context LLM agent benchmark.', year: '2026', link: 'https://github.com/ayeangad/FinRL' },
  { name: 'CacheSpeech', desc: 'Empirical study of cache-aware streaming inference for FastConformer ASR.', year: '2026', link: 'https://github.com/ayeangad/CacheSpeech' },
  { name: 'ContextOS', desc: 'Token-budget-aware context orchestration and retrieval for long-horizon LLM agents.', year: '2026', link: 'https://github.com/ayeangad/ContextOS' },
  { name: 'Retrieval Arena', desc: 'Evaluation framework for measuring and comparing RAG retrieval pipelines.', year: '2026', link: 'https://github.com/ayeangad/Retrieval-Arena' },
  { name: 'Centralised Exchange', desc: 'Spot and perpetual futures matching engine exploring exchange architecture.', year: '2026', link: 'https://github.com/ayeangad/Centralised-Exchange' },
  { name: 'Movie Explorer', desc: 'Movie discovery interface with real-time search, debouncing, and trending content.', year: '2026', link: 'https://github.com/ayeangad/Movie-Explorer' },
  { name: 'Chat App', desc: 'Real-time messaging application built with modern web technologies.', year: '2026', link: 'https://github.com/ayeangad/chatapp' },
  { name: 'OneCompiler', desc: 'Browser-based multi-language compiler experiment.', year: '2026', link: 'https://github.com/ayeangad/OneCompiler' },
];

import type { Variants } from 'framer-motion';
import { easeLuxury } from '../utils/animations';

const pageVariants: Variants = {
  initial: { opacity: 0, y: 20, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 1.2, ease: easeLuxury, staggerChildren: 0.1 } },
  exit: { opacity: 0, y: -20, filter: 'blur(4px)', transition: { duration: 0.8, ease: easeLuxury } }
};

const ArchiveRow = ({ project, index }: { project: any, index: number }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: index * 0.05, ease: easeLuxury }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{ 
        borderBottom: '1px solid var(--text-tertiary)', 
        padding: '2.5rem 0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        position: 'relative',
        cursor: 'pointer'
      }}
    >
      <motion.div
        animate={{ x: isHovered ? 10 : 0 }}
        transition={{ duration: 0.6, ease: easeLuxury }}
      >
        <h3 className="text-display" style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{project.name}</h3>
        <motion.p 
          className="meta-label" 
          style={{ maxWidth: '400px', lineHeight: 1.5, overflow: 'hidden' }}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: isHovered ? 'auto' : 0, opacity: isHovered ? 1 : 0, marginTop: isHovered ? '0.5rem' : 0 }}
          transition={{ duration: 0.6, ease: easeLuxury }}
        >
          {project.desc}
        </motion.p>
      </motion.div>
      
      <div style={{ display: 'flex', gap: '3rem', alignItems: 'center' }}>
        <motion.span 
          className="meta-tiny"
          animate={{ x: isHovered ? -10 : 0, opacity: isHovered ? 0.5 : 1 }}
          transition={{ duration: 0.6, ease: easeLuxury }}
        >
          {project.year}
        </motion.span>
        <motion.a 
          href={project.link} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="meta-tiny" 
          style={{ color: 'var(--text-primary)' }}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: isHovered ? 1 : 0, x: isHovered ? 0 : -10 }}
          transition={{ duration: 0.6, ease: easeLuxury }}
        >
          GitHub →
        </motion.a>
      </div>
    </motion.div>
  );
};

export const Archive: React.FC = () => {
  return (
    <motion.main 
      style={{ paddingBottom: '20vh', minHeight: '100vh', paddingTop: '15vh' }}
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <SEO 
        title="Code Archive | Angad Sankhla" 
        description="A collection of open-source projects, experiments, and technical explorations by Angad Sankhla."
        url="https://ayeangad.xyz/archive"
      />
      <div className="grid-container">
        
        <div style={{ gridColumn: '3 / span 8' }}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, ease: easeLuxury }}
            style={{ marginBottom: '6rem' }}
          >
            <h1 className="text-display" style={{ fontSize: '2rem', marginBottom: '1rem' }}>Archive</h1>
            <p className="meta-tiny" style={{ color: 'var(--text-tertiary)' }}>{archiveProjects.length} Repositories</p>
          </motion.div>
          
          <div style={{ borderTop: '1px solid var(--text-tertiary)' }}>
            {archiveProjects.map((project, i) => (
              <ArchiveRow key={project.name} project={project} index={i} />
            ))}
          </div>

        </div>
      </div>
    </motion.main>
  );
};
