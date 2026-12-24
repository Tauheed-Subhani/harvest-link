"use client";

import { useLocale } from "next-intl";
import { useEffect } from "react";

/**
 * Brings every [data-reveal] block in when it is scrolled into view. Only blocks that are
 * still below the screen are hidden, so nothing that people already read disappears.
 */
export function Reveals() {
  const locale = useLocale();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          (target as HTMLElement).dataset.reveal = "in";
          observer.unobserve(target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    for (const block of document.querySelectorAll<HTMLElement>("[data-reveal]")) {
      if (block.getBoundingClientRect().top < window.innerHeight) continue;
      block.dataset.reveal = "wait";
      observer.observe(block);
    }
    return () => observer.disconnect();
  }, [locale]);
  return null;
}
