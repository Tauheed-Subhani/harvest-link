"use client";

import { useSyncExternalStore } from "react";
import { useMediaQuery, useWebGl } from "@/features/network/components/useBrowserCheck";

type Connection = { saveData?: boolean; effectiveType?: string };

const never = () => () => {};
function isSlow(): boolean {
  const { connection } = navigator as Navigator & { connection?: Connection };
  return Boolean(connection?.saveData || /2g|3g/.test(connection?.effectiveType ?? ""));
}

/** The 3D code is large, so small screens and slow connections keep the drawing. */
export function useSceneAllowed(): boolean {
  const isWide = useMediaQuery("(min-width: 1024px)");
  const canDraw = useWebGl();
  const slow = useSyncExternalStore(never, isSlow, () => true);
  return isWide && canDraw && !slow;
}
