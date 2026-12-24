"use client";

import { useEffect, useState, type RefObject } from "react";

/** Whether the element is on the screen, or closer to it than the margin. */
export function useInView(ref: RefObject<Element | null>, margin = "0px"): boolean {
  const [isInView, setIsInView] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => setIsInView(entries.at(-1)?.isIntersecting ?? false),
      { rootMargin: margin },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, margin]);
  return isInView;
}
