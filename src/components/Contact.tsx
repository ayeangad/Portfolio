import React, { useState } from 'react';
import { motion } from 'framer-motion';

export const Contact: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText('contact.angadsankhla@gmail.com');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section style={{ position: 'relative', paddingBottom: '20vh', paddingTop: '10vh' }}>
      
      <div className="grid-container">
        
        <div style={{ gridColumn: '2 / span 10', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 2 }}
            style={{ textAlign: 'center' }}
          >
            <p className="meta-label" style={{ marginBottom: '3rem', fontSize: '1rem' }}>
              Get in touch.
            </p>
            
            <button 
              onClick={handleCopy}
              className="text-display"
              style={{ 
                background: 'none', 
                border: 'none', 
                cursor: 'pointer',
                fontSize: 'clamp(1.5rem, 3vw, 2.5rem)',
                padding: 0,
                color: 'var(--text-primary)',
                fontFamily: 'inherit',
                letterSpacing: '-0.02em',
                outline: 'none',
              }}
            >
              contact.angadsankhla@gmail.com
            </button>
            <p className="meta-tiny" style={{ marginTop: '1rem', height: '1rem', color: 'var(--text-tertiary)' }}>
              {copied ? 'COPIED TO CLIPBOARD' : ''}
            </p>

            <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center', marginTop: '10rem' }}>
              <a href="https://github.com/ayeangad" target="_blank" rel="noopener noreferrer" className="meta-tiny" style={{ transition: 'color 0.3s', color: 'var(--text-secondary)' }} onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')} onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}>GitHub</a>
              <a href="https://linkedin.com/in/angad-sankhla" target="_blank" rel="noopener noreferrer" className="meta-tiny" style={{ transition: 'color 0.3s', color: 'var(--text-secondary)' }} onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')} onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}>LinkedIn</a>
              <a href="https://x.com/ayeangad" target="_blank" rel="noopener noreferrer" className="meta-tiny" style={{ transition: 'color 0.3s', color: 'var(--text-secondary)' }} onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')} onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}>X</a>
            </div>
            
          </motion.div>

        </div>
      </div>
    </section>
  );
};
