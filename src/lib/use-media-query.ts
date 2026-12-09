"use client";

import { useSyncExternalStore } from "react";

/** true enquanto a media query bate. No servidor (e antes de hidratar) é false: o layout largo. */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
