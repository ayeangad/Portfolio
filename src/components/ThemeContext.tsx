import React, { createContext, useContext, useState, useRef } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: (e?: React.MouseEvent) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const getInitialTheme = (): Theme => {
  if (typeof document !== 'undefined') {
    return (document.documentElement.getAttribute('data-theme') as Theme) || 'light';
  }
  return 'light';
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const transitionRef = useRef<any>(null);

  const toggleTheme = (e?: React.MouseEvent) => {
    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const performToggle = () => {
      setTheme(prev => {
        const newTheme = prev === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        document.documentElement.style.colorScheme = newTheme;
        localStorage.setItem('theme', newTheme);
        return newTheme;
      });
    };

    if (!document.startViewTransition || isReducedMotion) {
      performToggle();
      return;
    }

    if (transitionRef.current) {
      try {
        transitionRef.current.skipTransition();
      } catch {}
    }

    if (e) {
      const x = e.clientX;
      const y = e.clientY;
      document.documentElement.style.setProperty('--click-x', `${x}px`);
      document.documentElement.style.setProperty('--click-y', `${y}px`);
    } else {
      document.documentElement.style.setProperty('--click-x', '50%');
      document.documentElement.style.setProperty('--click-y', '50%');
    }

    transitionRef.current = document.startViewTransition(performToggle);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
};
