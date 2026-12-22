import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useReport } from './room';

const touch = window.matchMedia('(pointer: coarse)').matches;
const clock = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

/** The board under the landscape: who is on the slope, and where they've got to. */
export const SlopeReport: React.FC = () => {
  const { rows, more, today } = useReport();
  const [time, setTime] = useState(clock);
  useEffect(() => {
    const id = setInterval(() => setTime(clock()), 5000);
    return () => clearInterval(id);
  }, []);
  if (!rows.length) return null;

  return (
    <motion.section className="slope-report" aria-label="Who is on the page" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, delay: 1 }}>
      <header>
        <span>Slope report</span>
        <span>{time}</span>
      </header>
      <ul>
        <AnimatePresence initial={false}>
          {rows.map((r) => (
            <motion.li
              key={r.id}
              className={`is-${r.kind}`}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.45 }}
            >
              <i style={{ background: r.color }} aria-hidden />
              <b>{r.kind === 'me' ? 'You' : r.name}</b>
              <motion.span key={r.place} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
                {r.place}
              </motion.span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <footer>
        <span>{more > 0 ? `and ${more} more here` : today === null ? 'Fresh snow' : today === 0 ? 'Nobody down yet today' : `${today} skied down today`}</span>
        <span>{touch ? 'Tap' : 'Click'} to throw a snowball</span>
      </footer>
    </motion.section>
  );
};
