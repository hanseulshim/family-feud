import { useEffect, useRef, useState } from "react";

// Simple count-up hook: animates from 0 to the provided value every time it changes.
export const useCountUp = (value: number, duration = 600) => {
  const [display, setDisplay] = useState(0);
  const startRef = useRef<number | null>(null);
  const targetRef = useRef(value);

  useEffect(() => {
    targetRef.current = value;
    startRef.current = null;
    setDisplay(0); // restart from 0 on each change
    let frame: number;
    const step = (ts: number) => {
      if (startRef.current === null) startRef.current = ts;
      const elapsed = ts - startRef.current;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      const next = Math.round(targetRef.current * eased);
      setDisplay(next);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return display;
};
