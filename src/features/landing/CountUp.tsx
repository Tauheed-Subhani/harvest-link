"use client";

import { useEffect, useRef, useState } from "react";
import { figure } from "@/components/shared/figure";
import { Money } from "@/components/shared/Money";

const DURATION = 1400;

/** Counts to the value when it comes into view. Screen readers hear only the result. */
export function CountUp({
  value,
  isMoney = false,
}: {
  value: number;
  isMoney?: boolean;
}) {
  const box = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const element = box.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const step = (now: number) => {
        const part = Math.min(1, (now - start) / DURATION);
        setShown(Math.round(value * (1 - Math.pow(1 - part, 3))));
        if (part < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);
  const render = (amount: number) =>
    isMoney ? <Money amount={amount} /> : figure(amount);
  return (
    <span ref={box}>
      <span aria-hidden>{render(shown)}</span>
      <span className="sr-only">{render(value)}</span>
    </span>
  );
}
