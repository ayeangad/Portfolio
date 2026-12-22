import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PeekingElf, ChristmasSignoff } from './christmas/ChristmasBits';
import { ChampagneToast, NewYearSignoff } from './christmas/NewYearBits';
import { scrollToTop } from '../utils/scrollToTop';
import { SLOPE_ON } from './slope/room';

// With the slope on, the way back up is the chairlift (unless motion is turned down).
const hasLift = () => SLOPE_ON && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const Contact: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText('contact.angadsankhla@gmail.com');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section style={{ height: '100vh', display: 'flex', alignItems: 'center', width: '100%', position: 'relative' }}>
      
      <div className="grid-container" style={{ width: '100%' }}>
        
        <div style={{ gridColumn: '2 / span 10', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 2 }}
            style={{ textAlign: 'center', width: '100%' }}
          >
            {/* Subtle editorial divider */}
            <div data-slope="cabin" style={{ position: 'relative', marginBottom: '5rem' }}>
              <PeekingElf />
              <ChampagneToast />
              <div style={{ width: '100%', height: '1px', backgroundColor: 'var(--text-tertiary)', opacity: 0.2 }} />
            </div>

            <p className="meta-label" style={{ marginBottom: '2.5rem', fontSize: '1rem' }}>
              Let's build something meaningful.
            </p>
            
            <button 
              onClick={handleCopy}
              className="text-display email-break"
              style={{ 
                background: 'none', 
                border: 'none', 
                cursor: 'pointer',
                fontSize: 'clamp(1.5rem, 3vw, 2.5rem)',
                padding: 0,
                color: 'var(--text-primary)',
                fontFamily: 'inherit',
                letterSpacing: '-0.02em',
              }}
            >
              contact.angadsankhla<br className="mobile-break" />@gmail.com
            </button>
            <p className="meta-tiny" style={{ marginTop: '1rem', height: '1rem', color: 'var(--text-tertiary)' }}>
              {copied ? 'COPIED TO CLIPBOARD' : ''}
            </p>

            <div className="contact-links" style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '6rem', alignItems: 'center' }}>
              <a href="https://github.com/ayeangad" target="_blank" rel="noopener noreferrer" className="meta-tiny" style={{ transition: 'color 0.3s', color: 'var(--text-secondary)' }} onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')} onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}>GitHub</a>
              <span className="meta-tiny" style={{ color: 'var(--text-tertiary)' }}>·</span>
              <a href="https://linkedin.com/in/angad-sankhla" target="_blank" rel="noopener noreferrer" className="meta-tiny" style={{ transition: 'color 0.3s', color: 'var(--text-secondary)' }} onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')} onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}>LinkedIn</a>
              <span className="meta-tiny" style={{ color: 'var(--text-tertiary)' }}>·</span>
              <a href="https://x.com/ayeangad" target="_blank" rel="noopener noreferrer" className="meta-tiny" style={{ transition: 'color 0.3s', color: 'var(--text-secondary)' }} onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')} onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}>X</a>
            </div>

            <ChristmasSignoff />
            <NewYearSignoff />
            
          </motion.div>

        </div>
      </div>
      {/* Outside the centred block, so the email stays in the middle of the screen */}
      <button type="button" className="meta-tiny back-to-top" onClick={() => (hasLift() ? window.dispatchEvent(new Event('slope-lift')) : scrollToTop())}>
        {hasLift() ? 'Take the lift up' : 'Back to top'} <span aria-hidden>↑</span>
      </button>
    </section>
  );
};
