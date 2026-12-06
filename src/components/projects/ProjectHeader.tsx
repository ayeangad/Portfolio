import React from 'react';
import { motion } from 'framer-motion';
import { easeLuxury } from '../../utils/animations';

const reveal = (delay: number) => ({
  initial: { opacity: 0, y: 6 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-20%' },
  transition: { duration: 0.8, delay, ease: easeLuxury },
});

interface Metric {
  value: string;
  label: string;
}

interface ProjectHeaderProps {
  index: string;
  title: string;
  href: string;
  kicker: string;
  year?: string;
  children: React.ReactNode;
  metrics?: Metric[];
}

/** Title block shared by the Selected Work sections: index, linked title, kicker, blurb and two figures. */
export const ProjectHeader: React.FC<ProjectHeaderProps> = ({ index, title, href, kicker, year = '2026', children, metrics }) => (
  <>
    <motion.div
      style={{ position: 'absolute', top: 0, right: '5vw' }}
      initial={{ opacity: 0, y: 6 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: easeLuxury }}
    >
      <span className="meta-tiny">{index}</span>
    </motion.div>

    <div className="grid-container">
      <div style={{ gridColumn: '2 / span 4', position: 'relative' }}>
        <motion.div {...reveal(0)}>
          <p className="meta-tiny" style={{ position: 'absolute', left: '-3rem', top: '0.5rem' }}>{index}</p>
          <div style={{ marginBottom: '0.5rem' }}>
            <motion.a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'none', color: 'var(--text-primary)', display: 'inline-flex', alignItems: 'baseline', position: 'relative', cursor: 'pointer' }}
              whileHover="hover"
              initial="rest"
              animate="rest"
            >
              <motion.h2
                className="text-display"
                style={{ fontSize: '2rem', margin: 0 }}
                variants={{ rest: { y: 0, filter: 'brightness(1)' }, hover: { y: -1, filter: 'brightness(1.15)' } }}
                transition={{ duration: 0.2, ease: easeLuxury }}
              >
                {title}
              </motion.h2>
              <motion.span
                variants={{ rest: { opacity: 0 }, hover: { opacity: 1 } }}
                transition={{ duration: 0.2, ease: easeLuxury }}
                style={{ fontSize: '1.25rem', marginLeft: '0.5rem', fontWeight: 300, y: -2 }}
              >
                ↗
              </motion.span>
            </motion.a>
          </div>
        </motion.div>
        <motion.div {...reveal(0.05)}>
          <p className="meta-label">{kicker}</p>
          <p className="meta-tiny" style={{ marginTop: '2.5rem', color: 'var(--text-tertiary)' }}>{year}</p>
        </motion.div>
      </div>

      <div style={{ gridColumn: '7 / span 5' }}>
        <motion.p className="text-body-dense" style={{ color: 'var(--text-secondary)' }} {...reveal(0.1)}>
          {children}
        </motion.p>
      </div>
    </div>

    {metrics && (
      <div className="grid-container" style={{ marginTop: '4rem' }}>
        <div style={{ gridColumn: '7 / span 5' }}>
          <motion.div {...reveal(0.2)} style={{ display: 'flex', gap: '3rem', flexWrap: 'wrap' }}>
            {metrics.map((m, i) => (
              <div key={m.label} style={{ display: 'flex', flexDirection: 'column' }}>
                <span className="text-display" style={{ fontSize: '2.5rem', color: i === 0 ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                  {m.value}
                </span>
                <span className="meta-tiny" style={{ letterSpacing: '0.05em', color: i === 0 ? undefined : 'var(--text-tertiary)' }}>{m.label}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    )}
  </>
);

/** "FIG. n" caption, centred under the figure like the other Selected Work sections. */
export const FigCaption: React.FC<{ n: number; children: React.ReactNode }> = ({ n, children }) => (
  <motion.div
    style={{ marginTop: '2.5rem', textAlign: 'center' }}
    initial={{ opacity: 0, y: 6 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.8, delay: 0.2, ease: easeLuxury }}
  >
    <p className="meta-tiny" style={{ marginBottom: '0.5rem' }}>FIG. {n}</p>
    <p className="meta-label" style={{ margin: '0 auto', maxWidth: '52ch', textWrap: 'balance' }}>{children}</p>
  </motion.div>
);

/** Understated segmented control: small caps labels with a sliding hairline under the active one. */
export function QuietTabs<K extends string>({
  id,
  items,
  active,
  onPick,
  label,
}: {
  id: string;
  items: { key: K; label: string }[];
  active: K;
  onPick: (k: K) => void;
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} style={{ display: 'flex', justifyContent: 'center', gap: '1.75rem', flexWrap: 'wrap' }}>
      {items.map((it) => {
        const on = it.key === active;
        return (
          <button
            key={it.key}
            role="tab"
            aria-selected={on}
            onClick={() => onPick(it.key)}
            className="meta-tiny quiet-tab"
            style={{
              background: 'none',
              border: 'none',
              padding: '0.35rem 0',
              cursor: 'pointer',
              position: 'relative',
              color: on ? 'var(--text-primary)' : 'var(--text-tertiary)',
              letterSpacing: '0.08em',
              transition: 'color 0.3s',
            }}
          >
            {it.label}
            {on && (
              <motion.span
                layoutId={`${id}-tab`}
                style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 1, background: 'var(--text-primary)' }}
                transition={{ duration: 0.5, ease: easeLuxury }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

export const useIsMobile = () => {
  const [isMobile, setIsMobile] = React.useState<boolean>(() => typeof window !== 'undefined' && window.innerWidth <= 768);
  React.useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  return isMobile;
};
