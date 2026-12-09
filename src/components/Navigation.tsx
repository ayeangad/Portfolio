import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from './ThemeContext';
import { scrollToTop } from '../utils/scrollToTop';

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
  const { pathname } = useLocation();
  // Already home: the logo takes you back to the top instead of reloading the page.
  const onClick = (e: React.MouseEvent) => {
    if (pathname !== to || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    scrollToTop();
  };
  return (
    <Link to={to} onClick={onClick} className="nav-link" aria-label="Home" style={{ display: 'flex', alignItems: 'center' }}>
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
          {/* Christmas: a Santa hat on the left peak */}
          <g className="logo-hat">
            <path d="M11.6 21.6 Q14.4 13.2 18.4 9.4 Q26.2 10.2 30.8 14.6 Q26.4 16.8 25.8 21.6 Z" fill="var(--holly)" />
            <rect x="11.2" y="20.4" width="15.4" height="3.6" rx="1.8" fill="#fbf7f0" />
            <circle cx="31" cy="14.8" r="2.3" fill="#fbf7f0" />
          </g>
          {/* New Year: two gold sparkles in the sky above the peaks */}
          <g className="logo-party">
            <path d="M55 10.0 Q55.88 14.62 60.5 15.5 Q55.88 16.38 55 21.0 Q54.12 16.38 49.5 15.5 Q54.12 14.62 55 10.0 Z" fill="var(--candle)" />
            <path d="M30.5 10.3 Q31.012 12.988 33.7 13.5 Q31.012 14.012 30.5 16.7 Q29.988 14.012 27.3 13.5 Q29.988 12.988 30.5 10.3 Z" fill="var(--candle)" />
          </g>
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
