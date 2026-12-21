import React, { useEffect, useRef, useState } from "react";

// Animates a real number counting up when it scrolls into view, and
// re-animates from the current value whenever the target changes
// (live stats often arrive after first paint, e.g. open matches 0 -> 3).
// Honours prefers-reduced-motion by jumping straight to the final value.
export const CountUp = ({ value = 0, suffix = "", duration = 1200 }) => {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);
  const displayRef = useRef(0);
  const visibleRef = useRef(false);
  const rafRef = useRef(null);

  useEffect(() => {
    displayRef.current = display;
  }, [display]);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const animateTo = (nextTarget) => {
      cancelAnimationFrame(rafRef.current);
      const from = displayRef.current;
      if (reduced || from === nextTarget) {
        displayRef.current = nextTarget;
        setDisplay(nextTarget);
        return;
      }
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(from + (nextTarget - from) * eased);
        displayRef.current = current;
        setDisplay(current);
        if (progress < 1) rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    };

    if (visibleRef.current) {
      // Already on screen: count to the new target right away.
      animateTo(target);
      return () => cancelAnimationFrame(rafRef.current);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          visibleRef.current = true;
          animateTo(target);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafRef.current);
    };
  }, [target, duration]);

  return (
    <span ref={ref}>
      {display.toLocaleString()}
      {suffix}
    </span>
  );
};
