import React from 'react';
import { motion } from 'framer-motion';

const archiveProjects = [
  { name: 'Coding Harness', desc: 'Command-line coding agent with execution loop', tech: 'TypeScript, Node' },
  { name: 'Retrieval Arena', desc: 'Modular evaluation framework for RAG systems', tech: 'Python, Evaluation' },
  { name: 'Centralised Exchange', desc: 'Matching engine with spot and perpetual markets', tech: 'TypeScript, Architecture' },
  { name: 'Expense Tracker', desc: 'Financial tracking and categorization system', tech: 'React, State Management' },
  { name: 'Movie Database', desc: 'Cinematic information retrieval and UI', tech: 'Next.js, API Integration' },
  { name: 'Portfolio', desc: 'Editorial engineering studies and architecture', tech: 'React, Framer Motion' },
];

export const ProjectArchive: React.FC = () => {
  return (
    <section style={{ position: 'relative', paddingBottom: '30vh' }}>
      
      {/* Tiny page number metadata */}
      <div style={{ position: 'absolute', top: 0, right: '5vw' }}>
        <span className="meta-tiny">003</span>
      </div>

      <div className="grid-container">
        
        <div style={{ gridColumn: '2 / span 10' }}>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 2 }}
            style={{ marginBottom: '4rem' }}
          >
            <p className="meta-tiny" style={{ marginBottom: '1.5rem' }}>Project Archive</p>
          </motion.div>
          
          <div style={{ borderTop: '1px solid var(--text-tertiary)' }}>
            {archiveProjects.map((project, i) => (
              <motion.div 
                key={project.name}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-10%" }}
                transition={{ duration: 1, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                style={{ 
                  borderBottom: '1px solid var(--text-tertiary)', 
                  padding: '2rem 0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline'
                }}
                className="archive-row"
              >
                <span className="text-display" style={{ fontSize: '1.5rem' }}>{project.name}</span>
                
                <div style={{ display: 'flex', gap: '4rem', opacity: 0, transition: 'opacity 0.4s var(--ease-slow)' }} className="archive-details">
                  <span className="meta-label">{project.desc}</span>
                  <span className="meta-tiny">{project.tech}</span>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
};
