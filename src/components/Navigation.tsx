import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from './ThemeContext';

const NavLink = ({ to, children }: { to: string, children: React.ReactNode }) => {
  return (
    <Link to={to} style={{ position: 'relative', display: 'inline-block' }}>
      <motion.span 
        className="text-mono-small" 
        style={{ color: 'var(--text-secondary)', display: 'inline-block' }}
        whileHover={{ 
          color: 'var(--text-primary)', 
          letterSpacing: '0.06em', 
          opacity: 1 
        }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.span>
    </Link>
  );
};

export const Navigation: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <nav style={{ 
      position: 'fixed', 
      top: '2.5rem', 
      right: '5vw', 
      display: 'flex', 
      gap: '1.5rem',
      zIndex: 100,
      alignItems: 'center'
    }}>
      <NavLink to="/">Index</NavLink>
      <NavLink to="/resume">Resume</NavLink>
      <NavLink to="/archive">Code</NavLink>
      
      <div style={{ width: '1px', height: '12px', backgroundColor: 'var(--text-tertiary)', margin: '0 0.5rem' }} />

      <button 
        onClick={toggleTheme}
        className="text-mono-small"
        style={{ 
          background: 'none', 
          border: 'none', 
          cursor: 'pointer', 
          padding: 0,
          color: 'var(--text-secondary)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          outline: 'none'
        }}
      >
        <motion.span 
          animate={{ color: theme === 'dark' ? 'var(--text-primary)' : 'var(--text-secondary)' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          {theme === 'light' ? '●' : '○'} LIGHT
        </motion.span>
        <span style={{ color: 'var(--text-tertiary)' }}>/</span>
        <motion.span 
          animate={{ color: theme === 'dark' ? 'var(--text-secondary)' : 'var(--text-primary)' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          DARK {theme === 'dark' ? '●' : '○'}
        </motion.span>
      </button>
    </nav>
  );
};
