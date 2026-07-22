import React from 'react';
import { Link } from 'react-router-dom';

export const Navigation: React.FC = () => {
  return (
    <nav style={{ 
      position: 'fixed', 
      top: '2.5rem', 
      right: '5vw', 
      display: 'flex', 
      gap: '1.5rem',
      zIndex: 100
    }}>
      <Link to="/" className="text-mono-small" style={{ color: 'var(--text-secondary)', transition: 'color 0.4s var(--ease-slow)' }} onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')} onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}>Index</Link>
      <Link to="/resume" className="text-mono-small" style={{ color: 'var(--text-secondary)', transition: 'color 0.4s var(--ease-slow)' }} onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')} onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}>Resume</Link>
      <Link to="/archive" className="text-mono-small" style={{ color: 'var(--text-secondary)', transition: 'color 0.4s var(--ease-slow)' }} onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')} onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}>Code</Link>
      <Link to="/writing" className="text-mono-small" style={{ color: 'var(--text-secondary)', transition: 'color 0.4s var(--ease-slow)' }} onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')} onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}>Writing</Link>
      <a href="https://x.com/ayeangad" target="_blank" rel="noopener noreferrer" className="text-mono-small" style={{ color: 'var(--text-secondary)', transition: 'color 0.4s var(--ease-slow)' }} onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')} onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}>X</a>
    </nav>
  );
};
