import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import './index.css';

import { Navigation } from './components/Navigation';
import { Home } from './pages/Home';
import { Archive } from './pages/Archive';
import { Resume } from './pages/Resume';
import { Writing } from './pages/Writing';
import { NotFound } from './pages/NotFound';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const App: React.FC = () => {
  return (
    <Router>
      <ScrollToTop />
      <div className="noise-overlay" />
      <Navigation />
      
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/archive" element={<Archive />} />
        <Route path="/resume" element={<Resume />} />
        <Route path="/writing" element={<Writing />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
};

export default App;
