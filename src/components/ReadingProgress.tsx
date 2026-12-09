import React, { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

export const ReadingProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  const [isVisible, setIsVisible] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [percentage, setPercentage] = useState(0);

  // Hook into scrollYProgress to update the percentage display safely
  useEffect(() => {
    // `.on('change')` returns its own unsubscribe, which the effect hands back as cleanup.
    return scrollYProgress.on('change', (latest) => {
      setPercentage(Math.round(latest * 100));

      // Show indicator
      setIsVisible(true);

      // Reset timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Hide after 1.5s of inactivity
      timeoutRef.current = setTimeout(() => {
        setIsVisible(false);
      }, 1500);
    });
  }, [scrollYProgress]);

  // Initial fade-in on mount
  useEffect(() => {
    setIsVisible(true);
    timeoutRef.current = setTimeout(() => {
      setIsVisible(false);
    }, 2500);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <motion.div
      style={{
        position: 'fixed',
        right: 'clamp(12px, 3vw, 24px)',
        top: '50%',
        transform: 'translateY(-50%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.75rem',
        zIndex: 100,
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: isVisible ? 1 : 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <span
        className="meta-tiny text-mono-small"
        style={{
          color: 'var(--text-tertiary)',
          fontSize: '10px',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {percentage.toString().padStart(2, '0')}
      </span>
      <div
        style={{
          width: '2px',
          height: 'clamp(100px, 15vh, 160px)',
          backgroundColor: 'rgba(120, 115, 110, 0.15)', // Low contrast track
          borderRadius: '4px',
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        <motion.div
          style={{
            width: '100%',
            height: '100%',
            backgroundColor: 'var(--text-primary)',
            borderRadius: '4px',
            scaleY,
            transformOrigin: 'top'
          }}
        />
      </div>
    </motion.div>
  );
};
