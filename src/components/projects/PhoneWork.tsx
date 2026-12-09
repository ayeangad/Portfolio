import React, { useEffect, useRef, useState } from 'react';
import { PROJECTS, type Project } from './workData';
import { FitBox } from './FitBox';

/*
 * Selected Work on phones: the page scrolls freely, with nothing pinned to the page and no snapping.
 * Each project is a chapter: its name, its headline, then its figure, which sticks near the top
 * while the chapter's few sentences scroll past beneath it at the reader's own pace. The figure
 * takes its next step as each sentence reaches the reading line, and rewinds when scrolled back.
 */

/*
 * A sentence becomes current as its top crosses this line, low on the screen, just as it comes into
 * view below the figure; sentences are spaced so it stays in view until the next one arrives.
 */
const READING_LINE = 0.9;
/** How far below the stuck figure's edge a sentence must still reach to count as visible (its fade). */
const FADE_PX = 56;

export const PhoneWork: React.FC = () => {
  const projects = PROJECTS.filter((p) => !p.intro);
  const intro = PROJECTS.find((p) => p.intro);

  // Land with the chapter's name just below the navigation, not the chapter's empty top margin.
  const goTo = (i: number) => {
    document.querySelector(`#work-${projects[i].index} .ph-name`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="ph" aria-label="Selected work">
      <header className="ph-intro">
        <p className="ph-label">002</p>
        <h2>Selected Work</h2>
        {intro && <p className="ph-lede">{intro.beats[0]}</p>}
        <ol className="ph-contents">
          {projects.map((p, i) => (
            <li key={p.index}>
              <button type="button" onClick={() => goTo(i)}>
                <em>{p.index}</em>
                {p.title}
              </button>
            </li>
          ))}
        </ol>
      </header>

      {projects.map((p) => (
        <Chapter key={p.index} p={p} />
      ))}
    </section>
  );
};

const Chapter: React.FC<{ p: Project }> = ({ p }) => {
  const stepsRef = useRef<HTMLDivElement>(null);
  const figRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  // While the figure is stuck, it hides the sentences sliding up beneath it (see .is-stuck).
  const [stuck, setStuck] = useState(false);

  // Which sentence is being read: the last one whose top has passed the reading line.
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const el = stepsRef.current;
      if (!el) return;
      const line = window.innerHeight * READING_LINE;
      const steps = [...el.querySelectorAll<HTMLElement>('.ph-step')].map((s) => s.getBoundingClientRect());
      let k = 0;
      steps.forEach((r, i) => {
        if (r.top < line) k = i;
      });
      // Never highlight a sentence that has already slid under the figure: move on to the next.
      const cover = (figRef.current?.getBoundingClientRect().bottom ?? 0) + FADE_PX;
      while (k < steps.length - 1 && steps[k].bottom < cover) k++;
      setStep((prev) => (prev === k ? prev : k));
      const fig = figRef.current;
      if (fig) {
        const top = parseFloat(getComputedStyle(fig).top) || 0;
        const r = fig.getBoundingClientRect();
        const isStuck = r.top <= top + 0.5 && r.bottom > 0;
        setStuck((prev) => (prev === isStuck ? prev : isStuck));
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const Figure = p.Figure;

  return (
    <article className="ph-chapter" id={`work-${p.index}`} aria-labelledby={`work-${p.index}-title`}>
      <p className="ph-name">
        <em>{p.index}</em>
        <span>{p.title}</span>
        {p.href && (
          <a href={p.href} target="_blank" rel="noopener noreferrer">
            Code ↗<span className="sr-only"> for {p.title}</span>
          </a>
        )}
      </p>
      <h3 id={`work-${p.index}-title`} className="ph-headline">
        {p.headline}
      </h3>

      <div className="ph-story">
        {Figure && (
          <div ref={figRef} className={`ph-figure ${stuck ? 'is-stuck' : ''}`} aria-hidden>
            <FitBox fluid>
              <Figure step={step} narrow />
            </FitBox>
          </div>
        )}
        <div className="ph-steps" ref={stepsRef}>
          {p.beats.map((text, i) => (
            <p key={i} className={`ph-step ${i === step ? 'is-current' : i < step ? 'is-past' : ''}`}>
              {text}
            </p>
          ))}
        </div>
      </div>
    </article>
  );
};
