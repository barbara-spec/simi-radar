import { useEffect, useState } from "react";

/** True when motion should be skipped: reduced motion asked, or the tab is hidden. */
export const prefersReducedMotion = (): boolean =>
  typeof window < "u" &&
  (window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden);

/** Counts from 0 up to `target` with an ease-out cubic, after `delay` ms, over `duration` ms. */
export function useCountUp(target: number, delay = 0, duration = 1200): number {
  const [value, setValue] = useState(() => (prefersReducedMotion() ? target : 0));

  useEffect(() => {
    if (prefersReducedMotion()) {
      setValue(target);
      return;
    }
    let frame = 0;
    let startTime = 0;
    const tick = (now: number) => {
      if (!startTime) startTime = now;
      const progress = Math.min(1, (now - startTime) / duration);
      setValue(Math.round(target * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    const timeout = setTimeout(() => {
      frame = requestAnimationFrame(tick);
    }, delay);
    return () => {
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
    };
  }, [target, delay, duration]);

  return value;
}
