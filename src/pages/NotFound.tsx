import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SEO } from '../components/SEO';

export const NotFound: React.FC = () => {
  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
      <SEO 
        title="404: Page Not Found | Angad Sankhla" 
        description="The requested architecture could not be found."
        url="https://ayeangad.xyz/404"
        is404={true}
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        style={{ textAlign: 'center' }}
      >
        <h1 className="text-display" style={{ fontSize: 'clamp(4rem, 10vw, 8rem)', marginBottom: '1rem', letterSpacing: '-0.04em' }}>404</h1>
        <p className="meta-label" style={{ marginBottom: '3rem' }}>The requested architecture could not be found.</p>
        <Link to="/" className="meta-tiny" style={{ transition: 'color 0.3s', color: 'var(--text-secondary)' }} onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')} onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}>
          Return to Index →
        </Link>
      </motion.div>
    </main>
  );
};
