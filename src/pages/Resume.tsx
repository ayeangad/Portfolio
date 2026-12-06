import React, { useState } from 'react';
import { motion } from 'framer-motion';

import type { Variants } from 'framer-motion';
import { easeLuxury } from '../utils/animations';
import { SEO } from '../components/SEO';
import { ArrowUpRight } from '../components/ArrowUpRight';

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
    title: "Evaluation & Experiment Design",
    skills: [
      { name: "Pre-registered Evaluation", desc: "Locked arms, win rules and scorers by hash before opening answers; scored once and logged every deviation." },
      { name: "Paired Statistics", desc: "Paired bootstrap intervals, McNemar and sign tests, Holm correction and seed-noise floors for model comparisons." },
      { name: "Regression Gating", desc: "Item-level old-vs-new model diffs with failure attribution and SHIP / REVIEW / BLOCK release gates." },
      { name: "Agent Verification", desc: "Static plan checks and output checks for agents, measured against independent evaluators." },
      { name: "Retrieval Metrics", desc: "Recall, Precision, MRR, NDCG and latency distributions (p50/p95/mean/std)." }
    ]
  },
  {
    title: "Model Training & Specialization",
    skills: [
      { name: "Small Specialist Models", desc: "Trained a 147k-weight PyTorch pointer network that beats a frontier model on a structured prediction task at a fraction of the cost." },
      { name: "SFT & GRPO", desc: "Fine-tuned Qwen models with LoRA SFT and environment-based GRPO using Transformers, TRL and PEFT." },
      { name: "RL Environments", desc: "Gymnasium and TRL-compatible environments with deterministic, verifiable rewards; PPO and REINFORCE baselines." },
      { name: "Model Routing", desc: "Routed tasks to the cheapest adequate model from per-task benchmarks over mined usage traces." }
    ]
  },
  {
    title: "Applied AI & LLM Systems",
    skills: [
      { name: "Context Orchestration", desc: "Token-budgeted context selection and bounded conversation windows for long-horizon agents." },
      { name: "Hybrid Retrieval", desc: "Dense vector search, BM25 and reciprocal rank fusion over pgvector and pgcontext backends." },
      { name: "Trace Intelligence", desc: "Turned raw agent traces into current state with provenance: decisions, superseded choices, blockers and next actions." },
      { name: "Inference Optimization", desc: "Cache-aware streaming inference for FastConformer ASR, separating compute saved from wall-clock speedup." }
    ]
  },
  {
    title: "Optimization & Systems",
    skills: [
      { name: "Combinatorial Optimization", desc: "Beam search, exact Held–Karp and OR-Tools guided local search for routing problems." },
      { name: "Python & PyTorch", desc: "Research pipelines, models, evaluation harnesses and stdlib-only CLIs." },
      { name: "TypeScript & Node.js", desc: "CLI tooling, matching engines and interactive web interfaces." },
      { name: "PostgreSQL, FastAPI & Docker", desc: "Persistence layers, Alembic migrations, services and reproducible deployments." }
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
                  <span className="text-body-dense">Tacit Routes</span>
                  <span className="meta-tiny">2026</span>
                </div>
                <ul className="meta-label" style={{ maxWidth: '600px', lineHeight: 1.6, marginBottom: '2rem', paddingLeft: '1.25rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>Trained a 147k-weight pointer network on 5,762 Amazon Last Mile routes to predict the stop order drivers actually choose, using beam search over zones and exact Held–Karp within them.</li>
                  <li style={{ marginBottom: '0.5rem' }}>Beat Claude Opus 5.5 used as the model on 500 unseen routes (−0.0023, 95% CI −0.0042 to −0.0005) at roughly 8,000× lower inference cost.</li>
                  <li>Pre-registered every comparison, hash-locked predictions and scored once; reported the loss to Opus-written programs and traced the gap to zone ordering.</li>
                </ul>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="text-body-dense">Check and Retry</span>
                  <span className="meta-tiny">2026</span>
                </div>
                <ul className="meta-label" style={{ maxWidth: '600px', lineHeight: 1.6, marginBottom: '2rem', paddingLeft: '1.25rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>Measured what self-checking and retrying does for image-workflow agents on real ComfyUI, across 111 paired runs per condition.</li>
                  <li style={{ marginBottom: '0.5rem' }}>Showed a static brief-contract check on the workflow graph matches checking the rendered output (88% vs 88% briefs met) at half the image generations.</li>
                  <li>Found ComfyUI's validator passed 142 of 142 brief-violating workflows; the plan checker caught 94% of violations with no false alarms.</li>
                </ul>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="text-body-dense">basediff</span>
                  <span className="meta-tiny">2026</span>
                </div>
                <ul className="meta-label" style={{ maxWidth: '600px', lineHeight: 1.6, marginBottom: '2rem', paddingLeft: '1.25rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>Built a dependency-free CLI that pairs old and new model outputs item by item to find what a model swap breaks and fixes.</li>
                  <li style={{ marginBottom: '0.5rem' }}>Gates releases against a seed-noise floor with McNemar tests, bootstrap intervals and Holm-corrected slice analysis, returning SHIP / REVIEW / BLOCK.</li>
                  <li>Explains each regression (wrong tool, missing call, wrong argument) and renders a standalone HTML report.</li>
                </ul>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="text-body-dense">Trace-to-Specialist</span>
                  <span className="meta-tiny">2026</span>
                </div>
                <ul className="meta-label" style={{ maxWidth: '600px', lineHeight: 1.6, marginBottom: '2rem', paddingLeft: '1.25rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>Mined AI usage traces into a task distribution, benchmarked models per task and routed each to the cheapest adequate model.</li>
                  <li style={{ marginBottom: '0.5rem' }}>Trained LoRA SFT and GRPO specialists (Qwen 0.8B–3B) in a tool-using financial extraction environment; the 3B specialist reached 96% success on unseen companies.</li>
                  <li>Identified a capacity floor below which neither SFT nor RL helped.</li>
                </ul>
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
                  <li>Integrated and benchmarked pgvector and pgcontext retrieval backends using local BGE and OpenAI embedding providers.</li>
                </ul>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="text-body-dense">Retrieval Arena</span>
                  <span className="meta-tiny">2026</span>
                </div>
                <ul className="meta-label" style={{ maxWidth: '600px', lineHeight: 1.6, marginBottom: '2rem', paddingLeft: '1.25rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>An experimental framework for comparing retrieval pipelines under identical conditions.</li>
                  <li>Evaluated retrieval using Recall, Precision, MRR, NDCG and latency distributions.</li>
                </ul>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="text-body-dense">Centralised Exchange</span>
                  <span className="meta-tiny">2026</span>
                </div>
                <ul className="meta-label" style={{ maxWidth: '600px', lineHeight: 1.6, paddingLeft: '1.25rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>Built a spot and perpetual futures matching engine exploring the architecture behind modern exchanges.</li>
                  <li>Load tested to ~2600 orders/sec.</li>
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
              <h2 className="meta-tiny" style={{ marginBottom: '2rem' }}>Open Source</h2>
              <div style={{ marginBottom: '4rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', gap: '1rem' }}>
                  <a
                    href="https://github.com/UrumiAI/otta.sh"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-body-dense"
                    style={{ color: 'var(--text-primary)', transition: 'color 0.3s' }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
                  >
                    Otta.sh <ArrowUpRight size="0.6em" style={{ marginLeft: '0.2em' }} />
                  </a>
                  <span className="meta-tiny" style={{ marginTop: '0.25rem', whiteSpace: 'nowrap' }}>179 merged PRs · Sep – Dec 2026</span>
                </div>
                <ul className="meta-label" style={{ maxWidth: '600px', lineHeight: 1.6, paddingLeft: '1.25rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>Second-largest contributor to Otta, an MIT-licensed, open-source commerce layer (the WooCommerce equivalent) for Cloudflare's EmDash CMS, written in TypeScript.</li>
                  <li style={{ marginBottom: '0.5rem' }}>Built payments and order safety: cash on delivery as an offline payment method, an every-minute sweep that prevents late charges and issues refunds, and a checkout that survives double clicks, bad input and abandoned claims.</li>
                  <li style={{ marginBottom: '0.5rem' }}>Shipped one-click Cloudflare deploy by packaging the store as an Astro integration (<code style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9em' }}>@urumi.ai/otta-store</code>), and Otta Core, a sandboxed EmDash plugin edition for the registry.</li>
                  <li style={{ marginBottom: '0.5rem' }}>Built the storefront theme registry with six runtime-selected themes, and a Themes screen with admin-only live preview in the React console.</li>
                  <li>Added WooCommerce-style tax settings, money handling for 49 currencies (including Stripe zero-decimal), paid downloads from a private R2 bucket, and monthly and per-product reports that stay within Workers query budgets.</li>
                </ul>
              </div>
            </motion.div>

          </div>
        </div>
      </div>
    </motion.main>
  );
};
