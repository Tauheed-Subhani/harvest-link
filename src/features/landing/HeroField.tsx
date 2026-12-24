"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/features/network/components/useBrowserCheck";
import { useInView } from "./useInView";
import { useSceneAllowed } from "./useSceneAllowed";

const FieldScene = dynamic(
  () => import("./FieldScene").then((module) => module.FieldScene),
  { ssr: false },
);

/** The living field over the drawn one. It loads after the page itself is ready. */
export function HeroField() {
  const box = useRef<HTMLDivElement>(null);
  const isInView = useInView(box);
  const isAllowed = useSceneAllowed();
  const isStill = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [isSlow, setIsSlow] = useState(false);
  const [isIdle, setIsIdle] = useState(false);
  useEffect(() => {
    // Safari has no requestIdleCallback.
    const timer = setTimeout(() => setIsIdle(true), 300);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div ref={box} aria-hidden className="absolute inset-0">
      {isAllowed && isIdle && (
        <FieldScene
          isActive={isInView}
          isStill={isStill || isSlow}
          onSlow={() => setIsSlow(true)}
        />
      )}
    </div>
  );
}
