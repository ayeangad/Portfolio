import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import './index.css';

import { Navigation } from './components/Navigation';
import { Home } from './pages/Home';
import { Archive } from './pages/Archive';
import { Resume } from './pages/Resume';
import { Writing } from './pages/Writing';
import { RetrievalArena } from './pages/writing/RetrievalArena';
import { ContextOS } from './pages/writing/ContextOS';
import { NotFound } from './pages/NotFound';

import { ThemeProvider } from './components/ThemeContext';
import { PetalStorm } from './components/PetalStorm';
import { printConsoleNote } from './utils/consoleNote';
import { currentOccasion } from './components/particles';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/archive" element={<Archive />} />
        <Route path="/resume" element={<Resume />} />
        <Route path="/writing" element={<Writing />} />
        <Route path="/writing/context-os" element={<ContextOS />} />
        <Route path="/writing/retrieval-arena" element={<RetrievalArena />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
};

const App: React.FC = () => {
  useEffect(() => {
    printConsoleNote();
    const occasion = currentOccasion();
    if (occasion) document.documentElement.dataset.occasion = occasion;
  }, []);

  return (
    <ThemeProvider>
      <Router>
        <ScrollToTop />
        <div className="noise-overlay" />
        <Navigation />
        <PetalStorm />
        <main>
          <AnimatedRoutes />
        </main>
      </Router>
    </ThemeProvider>
  );
};

export default App;
