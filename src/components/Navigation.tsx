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
        whileHover={{ opacity: 1, y: -1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.span>
    </Link>
  );
};

const LogoLink = ({ to }: { to: string }) => {
  return (
    <Link to={to} className="nav-link" aria-label="Home" style={{ display: 'flex', alignItems: 'center' }}>
      <motion.span
        style={{ color: 'var(--text-primary)', display: 'inline-block', opacity: 0.5 }}
        whileHover={{ opacity: 1, y: -1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        <svg
          className="logo-svg"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="-8 10 80 54"
          style={{ display: 'block' }}
        >
          <defs>
            <mask id="gap-nav">
              <rect x="-20" y="0" width="120" height="100" fill="white" />
              <polygon points="12,64 42,18 72,64" fill="black" stroke="black" strokeWidth="4" strokeLinejoin="round" />
            </mask>
          </defs>
          <polygon fill="currentColor" points="-8,64 18,10 52,64" mask="url(#gap-nav)" />
          <polygon fill="currentColor" points="12,64 42,18 72,64" />
        </svg>
      </motion.span>
    </Link>
  );
};

const ExternalNavLink = ({ href, children, className }: { href: string, children: React.ReactNode, className?: string }) => {
  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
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
        justifyContent: 'flex-start',
        gap: '2rem',
        alignItems: 'center',
        zIndex: 100,
        background: 'linear-gradient(to bottom, var(--bg-color) 40%, transparent)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
        transition: 'background 0.8s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
      className="main-nav"
    >
      {/* Left Navigation Logo */}
      <LogoLink to="/" />

      {/* Nav Links Cluster */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }} className="nav-links-cluster">
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }} className="nav-internal-links">
          <NavLink to="/resume">Resume</NavLink>
          <NavLink to="/archive">Code</NavLink>
          <NavLink to="/writing">Writing</NavLink>
        </div>

        <div style={{ width: '1px', height: '12px', backgroundColor: 'var(--text-tertiary)' }} className="nav-divider" />

        <ExternalNavLink href="https://github.com/ayeangad" className="desktop-only">Github</ExternalNavLink>
      </div>

      {/* Theme Toggle Cluster */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }} className="nav-toggle-cluster">
        <div style={{ width: '1px', height: '12px', backgroundColor: 'var(--text-tertiary)' }} className="desktop-only" />

        <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
          <button
            onClick={(e) => toggleTheme(e)}
            className="theme-toggle"
            aria-label="Toggle theme"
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
              viewTransitionName: 'theme-toggle'
            }}
          >
            <motion.div
              style={{ position: 'absolute', display: 'flex', marginTop: '-1px' }}
              initial={false}
              animate={{
                opacity: theme === 'light' ? 1 : 0,
                rotate: theme === 'light' ? 0 : 10
              }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <Sun size={15} strokeWidth={1.5} opacity={0.4} />
            </motion.div>

            <motion.div
              style={{ position: 'absolute', display: 'flex', marginTop: '-1px' }}
              initial={false}
              animate={{
                opacity: theme === 'dark' ? 1 : 0,
                rotate: theme === 'dark' ? 0 : -10
              }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <Moon size={15} strokeWidth={1.5} opacity={0.4} />
            </motion.div>
          </button>
        </div>
      </div>
    </motion.nav>
  );
};
