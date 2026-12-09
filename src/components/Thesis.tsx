import React from 'react';
import { motion } from 'framer-motion';
import { easeLuxury } from '../utils/animations';

/*
 * The thesis as an epigraph: one line, from the original bio, set quietly with a lot of room around
 * it, so the work that follows does the talking.
 */
export const Thesis: React.FC = () => (
  <section className="grid-container thesis" aria-labelledby="thesis-label">
    <motion.p
      id="thesis-label"
      className="thesis-label"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: '-25%' }}
      transition={{ duration: 1.6, ease: easeLuxury }}
    >
      001 — Thesis
    </motion.p>

    <motion.p
      className="thesis-line"
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-25%' }}
      transition={{ duration: 1.8, delay: 0.25, ease: easeLuxury }}
    >
      I believe the best software is intentional.
    </motion.p>
  </section>
);
