/*
 * Back to the top of the page.
 *
 * Phones (and anyone who prefers less motion handled below): a plain smooth scroll.
 * Desktop: the work section is a pinned stage that steps on scroll, so a smooth scroll up would
 * replay every step on the way. Instead the page fades out, jumps, and fades back in.
 */
const NARROW = '(max-width: 900px)';
const FADE_OUT_MS = 220;
const FADE_IN_MS = 420;

let busy = false;

export const scrollToTop = () => {
  if (busy || window.scrollY === 0) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (window.matchMedia(NARROW).matches) {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    return;
  }
  if (reduce) {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    return;
  }

  const main = document.querySelector('main') as HTMLElement | null;
  if (!main) {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    return;
  }
  busy = true;
  const prev = main.style.transition;
  main.style.transition = `opacity ${FADE_OUT_MS}ms ease`;
  main.style.opacity = '0';
  window.setTimeout(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    requestAnimationFrame(() => {
      main.style.transition = `opacity ${FADE_IN_MS}ms ease`;
      main.style.opacity = '1';
      window.setTimeout(() => {
        main.style.transition = prev;
        main.style.opacity = '';
        busy = false;
      }, FADE_IN_MS);
    });
  }, FADE_OUT_MS);
};
