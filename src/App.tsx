import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import './index.css';

import { Navigation } from './components/Navigation';
import { Home } from './pages/Home';
const Archive = lazy(() => import('./pages/Archive').then((m) => ({ default: m.Archive })));
const Resume = lazy(() => import('./pages/Resume').then((m) => ({ default: m.Resume })));
const Writing = lazy(() => import('./pages/Writing').then((m) => ({ default: m.Writing })));
const RetrievalArena = lazy(() => import('./pages/writing/RetrievalArena').then((m) => ({ default: m.RetrievalArena })));
const ContextOS = lazy(() => import('./pages/writing/ContextOS').then((m) => ({ default: m.ContextOS })));
const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })));

import { ThemeProvider } from './components/ThemeContext';
import { PetalStorm } from './components/PetalStorm';
import { printConsoleNote } from './utils/consoleNote';
import { currentOccasion } from './components/particles';
import { registerWebMCPTools } from './utils/webmcp';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const AgentTools = () => {
  const navigate = useNavigate();
  useEffect(() => {
    registerWebMCPTools(navigate);
    // Register once; navigate is stable for the router's lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
};

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={null} key={location.pathname}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/archive" element={<Archive />} />
        <Route path="/resume" element={<Resume />} />
        <Route path="/writing" element={<Writing />} />
        <Route path="/writing/context-os" element={<ContextOS />} />
        <Route path="/writing/retrieval-arena" element={<RetrievalArena />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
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
        <AgentTools />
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
