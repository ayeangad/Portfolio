import React from 'react';
import { motion } from 'framer-motion';

const archiveProjects = [
  { name: 'Retrieval Arena', desc: 'Evaluation framework for measuring and comparing RAG retrieval pipelines.', year: '2026', link: 'https://github.com/ayeangad/Retrieval-Arena' },
  { name: 'Centralised Exchange', desc: 'Spot and perpetual futures matching engine exploring exchange architecture.', year: '2026', link: 'https://github.com/ayeangad/Centralised-Exchange' },
  { name: 'Coding Harness', desc: 'CLI coding agent built around iterative reasoning, tool use, and execution loops.', year: '2026', link: 'https://github.com/ayeangad/Coding-Harness' },
  { name: 'Movie Explorer', desc: 'Movie discovery interface with real-time search, debouncing, and trending content.', year: '2026', link: 'https://github.com/ayeangad/Movie-Explorer' },
  { name: 'Chat App', desc: 'Real-time messaging application built with modern web technologies.', year: '2026', link: 'https://github.com/ayeangad/chatapp' },
  { name: 'OneCompiler', desc: 'Browser-based multi-language compiler experiment.', year: '2026', link: 'https://github.com/ayeangad/OneCompiler' },
];

export const Archive: React.FC = () => {
  return (
    <main style={{ paddingBottom: '20vh', minHeight: '100vh', paddingTop: '15vh' }}>
      <div className="grid-container">
        
        <div style={{ gridColumn: '3 / span 8' }}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
            style={{ marginBottom: '6rem' }}
          >
            <h1 className="text-display" style={{ fontSize: '2rem', marginBottom: '1rem' }}>Archive</h1>
            <p className="meta-tiny" style={{ color: 'var(--text-tertiary)' }}>{archiveProjects.length} Repositories</p>
          </motion.div>
          
          <div style={{ borderTop: '1px solid var(--text-tertiary)' }}>
            {archiveProjects.map((project, i) => (
              <motion.div 
                key={project.name}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: i * 0.05 }}
                style={{ 
                  borderBottom: '1px solid var(--text-tertiary)', 
                  padding: '2.5rem 0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline'
                }}
              >
                <div>
                  <h3 className="text-display" style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{project.name}</h3>
                  <p className="meta-label" style={{ maxWidth: '400px', lineHeight: 1.5 }}>{project.desc}</p>
                </div>
                
                <div style={{ display: 'flex', gap: '3rem', alignItems: 'center' }}>
                  <span className="meta-tiny">{project.year}</span>
                  <a href={project.link} target="_blank" rel="noopener noreferrer" className="meta-tiny" style={{ transition: 'color 0.3s', color: 'var(--text-secondary)' }} onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')} onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}>
                    GitHub →
                  </a>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </div>
    </main>
  );
};
