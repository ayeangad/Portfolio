import React, { useState } from 'react';
import { motion } from 'framer-motion';

import type { Variants } from 'framer-motion';
import { easeLuxury } from '../utils/animations';
import { SEO } from '../components/SEO';

const pageVariants: Variants = {
  initial: { opacity: 0, y: 20, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 1.2, ease: easeLuxury, staggerChildren: 0.1 } },
  exit: { opacity: 0, y: -20, filter: 'blur(4px)', transition: { duration: 0.8, ease: easeLuxury } }
};

const SkillRow = ({ skill, desc }: { skill: string, desc: string }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div 
      onClick={() => setIsOpen(!isOpen)}
      style={{ 
        borderBottom: '1px solid var(--text-tertiary)', 
        padding: '1.25rem 0',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="text-body-dense">{skill}</span>
        <motion.span 
          animate={{ rotate: isOpen ? 45 : 0 }} 
          transition={{ duration: 0.4, ease: easeLuxury }}
          style={{ color: 'var(--text-tertiary)', fontSize: '1.25rem', fontWeight: 300, lineHeight: 1 }}
        >
          +
        </motion.span>
      </div>
      
      <motion.div
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.6, ease: easeLuxury }}
        style={{ overflow: 'hidden' }}
      >
        <p className="meta-label" style={{ marginTop: '1rem', color: 'var(--text-secondary)', maxWidth: '600px', lineHeight: 1.6 }}>
          {desc}
        </p>
      </motion.div>
    </div>
  );
};

const SkillGroup = ({ title, skills }: { title: string, skills: {name: string, desc: string}[] }) => (
  <div style={{ marginBottom: '3rem' }}>
    <h3 className="meta-tiny" style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>{title}</h3>
    <div style={{ borderTop: '1px solid var(--text-tertiary)' }}>
      {skills.map((s, i) => (
        <SkillRow key={i} skill={s.name} desc={s.desc} />
      ))}
    </div>
  </div>
);

const skillGroups = [
  {
    title: "AI Engineering",
    skills: [
      { name: "Retrieval-Augmented Generation (RAG)", desc: "Built an evaluation-first retrieval framework comparing chunking and retrieval strategies." },
      { name: "Agentic Systems", desc: "Developed a CLI coding agent built around iterative reasoning and tool use." },
      { name: "LLM Evaluation", desc: "Created a modular platform to systematically measure and compare AI pipeline performance." },
      { name: "Context Engineering", desc: "Designed prompt structures and managed dynamic context windows for autonomous execution loops." }
    ]
  },
  {
    title: "Retrieval Systems",
    skills: [
      { name: "pgvector", desc: "Vector storage and similarity search powering retrieval experiments." },
      { name: "Hybrid Search", desc: "Combined semantic retrieval with lexical ranking for improved recall." },
      { name: "Evaluation Metrics (NDCG, MRR)", desc: "Quantified search performance using robust statistical metrics to optimize relevance." },
      { name: "LLM-as-a-Judge", desc: "Evaluated retrieval pipelines by using LLMs to score context relevance and correctness." }
    ]
  },
  {
    title: "Backend & Infrastructure",
    skills: [
      { name: "TypeScript & Node.js", desc: "Built scalable backend services, CLI tools, and type-safe architectures." },
      { name: "PostgreSQL & Redis", desc: "Designed reliable persistence layers and high-performance caching for real-time state." },
      { name: "WebSockets", desc: "Implemented real-time bidirectional communication for live orderbook updates." },
      { name: "Docker", desc: "Containerized microservices for reproducible deployment and environment isolation." }
    ]
  },
  {
    title: "Systems Engineering",
    skills: [
      { name: "Matching Engine", desc: "Order matching logic for a centralized exchange supporting spot and perpetual markets." },
      { name: "Distributed Systems", desc: "Designed backend components around scalable, event-driven architecture." },
      { name: "Event-Driven Architecture", desc: "Decoupled system components using asynchronous messaging for high throughput." }
    ]
  }
];

export const Resume: React.FC = () => {
  return (
    <motion.main 
      style={{ paddingBottom: '20vh', minHeight: '100vh', paddingTop: '15vh' }}
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <SEO 
        title="Resume | Angad Sankhla" 
        description="Applied AI Engineer and systems developer. View my experience, technical skills, and projects."
        url="https://ayeangad.xyz/resume"
      />

      <div className="grid-container">

        <div style={{ gridColumn: '3 / span 8' }}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, ease: easeLuxury }}
            style={{ marginBottom: '6rem', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}
          >
            <h1 className="text-display" style={{ fontSize: '2rem' }}>Resume</h1>
            <a 
              href="/resume/Angad_Sankhla_Resume.pdf" 
              target="_blank" 
              rel="noopener noreferrer"
              className="meta-tiny" 
              style={{ transition: 'color 0.3s', color: 'var(--text-secondary)' }} 
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')} 
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
            >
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
                {skillGroups.map((group, i) => (
                  <SkillGroup key={i} title={group.title} skills={group.skills} />
                ))}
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
