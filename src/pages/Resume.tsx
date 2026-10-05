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

const SkillGroup = ({ title, skills }: { title: string, skills: { name: string, desc: string }[] }) => (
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
    title: "Applied AI & LLM Systems",
    skills: [
      { name: "Context Orchestration", desc: "Built end-to-end context orchestration for LLM conversations, managing retrieval and memory selection." },
      { name: "Token Budgeting", desc: "Implemented greedy token-budget allocation with explainable selection decisions for LLM execution." },
      { name: "Agentic Systems", desc: "Developed a CLI coding agent built around iterative reasoning and tool use." },
      { name: "Inference Optimization", desc: "Evaluated cache-aware streaming approaches for FastConformer models, measuring encoder computation reduction and runtime speedup." }
    ]
  },
  {
    title: "Retrieval Systems",
    skills: [
      { name: "Semantic & Hybrid Retrieval", desc: "Implemented semantic and recency memory scoring, combining vector search with lexical ranking." },
      { name: "pgvector & pgcontext", desc: "Implemented and benchmarked pgvector and pgcontext retrieval backends." },
      { name: "Embeddings", desc: "Integrated OpenAI text-embedding-3-small and local BAAI/bge-small-en-v1.5 embedding providers." }
    ]
  },
  {
    title: "Evaluation & Observability",
    skills: [
      { name: "Trajectory Evaluation", desc: "Built an agent trajectory evaluation framework combining deterministic evaluation with an LLM-based judge for measuring task correctness and trajectory quality." },
      { name: "Evaluation Harnesses", desc: "Built deterministic evaluation harnesses supporting repeated large-scale retrieval benchmarking." },
      { name: "Retrieval Metrics", desc: "Evaluated retrieval using Recall, Precision, MRR, NDCG and latency distributions (p50/p95/mean/std)." },
      { name: "Execution Tracing", desc: "Built observability for retrieval, planning, embedding latency, and token consumption." }
    ]
  },
  {
    title: "Backend & Infrastructure",
    skills: [
      { name: "Python & FastAPI", desc: "Built modular orchestration backends, observability pipelines, and evaluation servers." },
      { name: "PostgreSQL & SQLAlchemy", desc: "Designed reliable persistence layers and schema migrations using Alembic." },
      { name: "TypeScript & Node.js", desc: "Developed CLI tooling and rich interactive web interfaces for benchmarking." },
      { name: "Docker", desc: "Containerized data stores and microservices for reproducible deployment." }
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
        description="Engineer and systems developer. View my experience, technical skills, and projects."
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
              <h2 className="meta-tiny" style={{ marginBottom: '2rem' }}>Experience</h2>
              <div style={{ marginBottom: '4rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <span className="text-body-dense" style={{ fontWeight: 500 }}>
                      GenAI Software Engineer Intern
                    </span>
                    <a 
                      href="https://urumi.ai/" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      style={{ fontSize: '0.95rem', fontWeight: 400, color: 'var(--text-primary)', transition: 'color 0.3s' }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
                      onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
                    >
                      Urumi AI
                    </a>
                  </div>
                  <span className="meta-tiny" style={{ marginTop: '0.25rem' }}>Sep 2026 - Present</span>
                </div>
                <ul className="meta-label" style={{ maxWidth: '600px', lineHeight: 1.6, paddingLeft: '1.25rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>Contributing to the core development of the Otta.sh open-source repository.</li>
                  <li>Designing and building AI systems and intelligent features.</li>
                </ul>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3, ease: easeLuxury }}>
              <h2 className="meta-tiny" style={{ marginBottom: '2rem' }}>Projects</h2>
              <div style={{ marginBottom: '4rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="text-body-dense">CacheSpeech</span>
                  <span className="meta-tiny">2026</span>
                </div>
                <ul className="meta-label" style={{ maxWidth: '600px', lineHeight: 1.6, marginBottom: '2rem', paddingLeft: '1.25rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>An empirical study of cache-aware streaming inference for FastConformer ASR.</li>
                  <li style={{ marginBottom: '0.5rem' }}>Investigated redundant computation elimination by reusing encoder state across streaming chunks.</li>
                  <li>Measured runtime speedup and encoded-frame reduction, identifying lookahead Pareto trade-offs.</li>
                </ul>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="text-body-dense">ContextOS</span>
                  <span className="meta-tiny">2026</span>
                </div>
                <ul className="meta-label" style={{ maxWidth: '600px', lineHeight: 1.6, marginBottom: '2rem', paddingLeft: '1.25rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>Built an end-to-end context orchestration pipeline for LLM conversations, managing semantic retrieval, token-budget planning, and execution.</li>
                  <li style={{ marginBottom: '0.5rem' }}>Implemented semantic and recency memory scoring alongside greedy token-budget allocation with explainable decisions.</li>
                  <li style={{ marginBottom: '0.5rem' }}>Integrated and benchmarked pgvector and pgcontext retrieval backends using local BGE and OpenAI embedding providers.</li>
                  <li>Built observability tracing for retrieval, planning, embedding, token consumption, and latency metrics.</li>
                </ul>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="text-body-dense">Retrieval Arena</span>
                  <span className="meta-tiny">2026</span>
                </div>
                <ul className="meta-label" style={{ maxWidth: '600px', lineHeight: 1.6, marginBottom: '2rem', paddingLeft: '1.25rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>An experimental framework for comparing retrieval pipelines under identical conditions.</li>
                  <li style={{ marginBottom: '0.5rem' }}>Evaluated retrieval using Recall, Precision, MRR, NDCG and latency distributions.</li>
                  <li>Built a deterministic evaluation harness supporting repeated retrieval benchmarking at scale.</li>
                </ul>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="text-body-dense">Trace Eval</span>
                  <span className="meta-tiny">2026</span>
                </div>
                <ul className="meta-label" style={{ maxWidth: '600px', lineHeight: 1.6, marginBottom: '2rem', paddingLeft: '1.25rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>Built an agent trajectory evaluation framework to measure both task correctness and trajectory quality.</li>
                  <li style={{ marginBottom: '0.5rem' }}>Combined deterministic evaluation with an LLM-based trajectory judge to evaluate an agent on both what it achieved and how it got there.</li>
                  <li>Evaluated whether agents recovered from incorrect decisions, took unnecessary actions, retried failed operations, or violated safety constraints.</li>
                </ul>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="text-body-dense">Centralised Exchange</span>
                  <span className="meta-tiny">2026</span>
                </div>
                <ul className="meta-label" style={{ maxWidth: '600px', lineHeight: 1.6, marginBottom: '2rem', paddingLeft: '1.25rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>Exploring the architecture behind modern exchanges through a spot and perpetual matching engine.</li>
                  <li style={{ marginBottom: '0.5rem' }}>Built a spot and perpetual futures market.</li>
                  <li>Load tested to ~2600 orders/sec.</li>
                </ul>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="text-body-dense">Coding Harness</span>
                  <span className="meta-tiny">2026</span>
                </div>
                <ul className="meta-label" style={{ maxWidth: '600px', lineHeight: 1.6, paddingLeft: '1.25rem' }}>
                  <li>CLI coding agent built around iterative reasoning, tool use, and execution loops.</li>
                </ul>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4, ease: easeLuxury }}>
              <h2 className="meta-tiny" style={{ marginBottom: '2rem' }}>Technical Skills</h2>
              <div style={{ marginBottom: '4rem' }}>
                {skillGroups.map((group, i) => (
                  <SkillGroup key={i} title={group.title} skills={group.skills} />
                ))}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5, ease: easeLuxury }}>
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
