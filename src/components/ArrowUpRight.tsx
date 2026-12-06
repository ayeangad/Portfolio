import React from 'react';

/**
 * A thin up-right arrow, drawn as SVG. The "↗" character renders as a colour emoji on some phones,
 * so external-link arrows use this instead. It sizes with the surrounding text and takes its colour.
 */
export const ArrowUpRight: React.FC<{ size?: string; style?: React.CSSProperties }> = ({ size = '0.62em', style }) => (
  <svg
    aria-hidden
    viewBox="0 0 12 12"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth={1.3}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ display: 'inline-block', verticalAlign: 'baseline', ...style }}
  >
    <path d="M3 9 L9 3 M4.2 3 H9 V7.8" />
  </svg>
);
