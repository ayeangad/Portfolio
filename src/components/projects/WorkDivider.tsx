import React from 'react';
import { motion } from 'framer-motion';
import { easeLuxury } from '../../utils/animations';
import { ChristmasLights } from '../christmas/ChristmasLights';
import { NewYearFuse } from '../christmas/NewYearBits';

/**
 * A hairline between Selected Work entries. It draws outward from the centre as it scrolls into
 * view and fades to nothing at both ends, so it reads as a pause rather than a rule.
 */
let dividerCount = 0;

export const WorkDivider: React.FC = () => {
  const [seed] = React.useState(() => ++dividerCount);
  return (
  <div className="grid-container" aria-hidden style={{ height: 'clamp(10vh, 20vh, 200px)' }}>
    <div style={{ gridColumn: '2 / span 10', position: 'relative', alignSelf: 'start' }}>
      <ChristmasLights seed={seed} />
      <NewYearFuse />
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 1.6, ease: easeLuxury }}
        style={{
          height: 1,
          transformOrigin: 'center',
          background:
            'linear-gradient(to right, transparent, color-mix(in srgb, var(--text-tertiary) 70%, transparent) 18%, color-mix(in srgb, var(--text-tertiary) 70%, transparent) 82%, transparent)',
        }}
      />
    </div>
  </div>
);
};
