import React from 'react';
import { motion } from 'framer-motion';

export const Bio: React.FC = () => {
  return (
    <section className="grid-container" style={{ paddingBottom: '30vh', position: 'relative' }}>

      {/* Editorial Marker */}
      <div style={{ gridColumn: '2 / span 2', display: 'flex', alignItems: 'flex-start' }}>
        <motion.span
          className="meta-tiny"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 2 }}
        >
          001 — THESIS
        </motion.span>
      </div>

      <div style={{ gridColumn: '5 / span 6' }}>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1.5, ease: [0.25, 1, 0.4, 1] }}
        >
          <p className="text-body-dense" style={{ marginBottom: '3rem', fontSize: '1.125rem' }}>
            I'm interested in building systems where correctness, clarity, and thoughtful architecture matter. The problems that excite me most are the ones beneath the surface like how information flows, how components interact, and how small engineering decisions compound into software that is reliable, extensible, and easy to reason about. Recently, that curiosity has led me toward AI infrastructure, retrieval systems, developer tooling, and distributed systems.
          </p>
          <p className="text-body-dense" style={{ color: 'var(--text-secondary)', fontSize: '1.125rem' }}>
            I believe the best software is intentional. Every abstraction should earn its place, every interface should reduce complexity rather than hide it, and every system should be understandable by the next engineer who reads it. I enjoy building from first principles, questioning assumptions, and refining ideas until both the implementation and the reasoning behind it are equally strong.
          </p>
        </motion.div>
      </div>
    </section>
  );
};
