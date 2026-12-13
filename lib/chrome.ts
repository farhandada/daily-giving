"use client";

import { useEffect } from "react";

// While a green screen (the front page, the finale) is up, the page behind it
// and the browser's theme color go green too, so a phone's status bar and
// toolbar area match the screen instead of showing white bands.
export function useGreenChrome() {
  useEffect(() => {
    const root = document.documentElement;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const before = meta?.content;
    root.classList.add("green-screen");
    if (meta) meta.content = "#14432f";
    return () => {
      root.classList.remove("green-screen");
      if (meta && before) meta.content = before;
    };
  }, []);
}
