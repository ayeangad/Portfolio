import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from './ThemeContext';

const NavLink = ({ to, children }: { to: string, children: React.ReactNode }) => {
  return (
    <Link to={to} className="nav-link" style={{ position: 'relative', display: 'inline-block' }}>
      <motion.span 
        className="text-mono-small" 
        style={{ color: 'var(--text-primary)', display: 'inline-block', opacity: 0.5 }}
        whileHover={{ opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.span>
    </Link>
  );
};

const ExternalNavLink = ({ href, children }: { href: string, children: React.ReactNode }) => {
  return (
    <motion.a 
      href={href} 
      target="_blank" 
      rel="noopener noreferrer"
      style={{ position: 'relative', display: 'inline-block', textDecoration: 'none' }}
    >
      <motion.span 
        className="text-mono-small" 
        style={{ color: 'var(--text-primary)', display: 'inline-block', opacity: 0.5 }}
        whileHover={{ opacity: 1, y: -1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.span>
    </motion.a>
  );
};

export const Navigation: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <motion.nav 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1, delay: 1.5, ease: [0.16, 1, 0.3, 1] }}
      style={{ 
        position: 'fixed', 
        top: 0, 
        left: 0,
        width: '100%',
        padding: '2.5rem 5vw',
        display: 'flex', 
        justifyContent: 'flex-end',
        gap: '2rem',
        zIndex: 100,
        alignItems: 'center',
        background: 'linear-gradient(to bottom, var(--bg-color) 40%, transparent)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
        transition: 'background 0.8s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
    >
      {/* Left Navigation Group */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }} className="nav-links-group">
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }} className="nav-internal-links">
          <NavLink to="/">Index</NavLink>
          <NavLink to="/resume">Resume</NavLink>
          <NavLink to="/archive">Code</NavLink>
          <NavLink to="/writing">Writing</NavLink>
        </div>
        
        <div style={{ width: '1px', height: '12px', backgroundColor: 'var(--text-tertiary)' }} className="nav-divider" />
        
        <ExternalNavLink href="https://github.com/ayeangad">Github</ExternalNavLink>
      </div>
      
      {/* Desktop Only Divider between Nav and Theme Toggle */}
      <div style={{ width: '1px', height: '12px', backgroundColor: 'var(--text-tertiary)' }} className="desktop-only" />

      {/* Right Theme Toggle Group */}
      <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
        <button 
          onClick={toggleTheme}
          className="text-mono-small theme-toggle desktop-only"
          style={{ 
            background: 'none', 
            border: 'none', 
            cursor: 'pointer', 
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            outline: 'none',
            fontFamily: 'var(--font-mono)'
          }}
        >
          <motion.span 
            style={{ color: 'var(--text-primary)' }}
            animate={{ opacity: theme === 'light' ? 1 : 0.3 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            {theme === 'light' ? '●' : '○'} L
          </motion.span>
          <span style={{ color: 'var(--text-tertiary)', opacity: 0.5 }}>/</span>
          <motion.span 
            style={{ color: 'var(--text-primary)' }}
            animate={{ opacity: theme === 'dark' ? 1 : 0.3 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            {theme === 'dark' ? '●' : '○'} D
          </motion.span>
        </button>

        {/* Mobile Icon Toggle */}
        <button 
          onClick={toggleTheme}
          className="theme-toggle mobile-only"
          style={{ 
            background: 'none', 
            border: 'none', 
            cursor: 'pointer',
            outline: 'none',
            color: 'var(--text-primary)',
            position: 'relative',
            width: '24px',
            height: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <motion.div
            style={{ position: 'absolute', display: 'flex' }}
            initial={false}
            animate={{ 
              opacity: theme === 'light' ? 1 : 0, 
              scale: theme === 'light' ? 1 : 0.9 
            }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <Sun size={18} strokeWidth={1.5} opacity={0.5} />
          </motion.div>
          
          <motion.div
            style={{ position: 'absolute', display: 'flex' }}
            initial={false}
            animate={{ 
              opacity: theme === 'dark' ? 1 : 0, 
              scale: theme === 'dark' ? 1 : 0.9 
            }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <Moon size={18} strokeWidth={1.5} opacity={0.5} />
          </motion.div>
        </button>
      </div>
    </motion.nav>
  );
};
