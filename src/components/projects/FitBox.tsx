import React, { useLayoutEffect, useRef, useState } from 'react';

/**
 * Renders a figure at its natural width and scales it to fit the box. `fluid` (phones) renders it
 * at the box's own width instead, so its type stays full size, and only scales down to fit the height.
 */
// The width figures are laid out at on desktop: about the figure column's own width (the hero
// landscape's box), so they rarely need shrinking.
const DESIGN_W = 640;

export const FitBox: React.FC<{ children: React.ReactNode; fluid?: boolean; /** hang from the top edge instead of centring */ top?: boolean }> = ({
  children,
  fluid,
  top,
}) => {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ scale: 1, width: DESIGN_W });

  useLayoutEffect(() => {
    const measure = () => {
      if (!outer.current || !inner.current) return;
      const { width, height } = outer.current.getBoundingClientRect();
      const w = fluid ? width : DESIGN_W;
      const h = inner.current.offsetHeight || 1;
      // Desktop figures may grow a little on wide screens; phones (fluid) never scale up.
      setFit({ width: w, scale: Math.min(fluid ? 1 : 1.25, width / w, height / h) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(outer.current!);
    ro.observe(inner.current!);
    return () => ro.disconnect();
  }, [fluid]);

  return (
    <div ref={outer} className="pw-fit">
      <div
        ref={inner}
        className="pw-fit-inner"
        style={
          top
            ? { width: fit.width, top: 0, transformOrigin: 'top center', transform: `translateX(-50%) scale(${fit.scale})` }
            : { width: fit.width, transform: `translate(-50%, -50%) scale(${fit.scale})` }
        }
      >
        {children}
      </div>
    </div>
  );
};
