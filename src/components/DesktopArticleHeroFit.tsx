"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { fitArticleHero } from "@/lib/articleHeroFit";

/** Keep the existing fitting calculation and responsive resize behavior. */
function observeHeroFit(marker: HTMLSpanElement | null, arabicInitialFit = false) {
    const hero = marker?.closest<HTMLElement>(".article-hero");
    const copy = hero?.querySelector<HTMLElement>(".article-hero-content");
    if (!hero || !copy) return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    let frame = 0;
    let disposed = false;

    const fit = () => {
      if (disposed) return;
      fitArticleHero(hero, copy, desktop.matches);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(hero);
    window.addEventListener("resize", schedule);
    desktop.addEventListener("change", schedule);
    if (arabicInitialFit) {
      // Cairo is embedded in Arabic HTML. Fit when that face is ready, without
      // waiting for unrelated fonts or deferring its first fit another frame.
      const reveal = () => {
        if (disposed) return;
        fit();
        hero.style.removeProperty("visibility");
      };
      document.fonts.load("800 16px Cairo", copy.textContent || "العربية").then(reveal, reveal);
      fit();
    } else {
      document.fonts.ready.then(schedule);
      schedule();
    }
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", schedule);
      desktop.removeEventListener("change", schedule);
    };
}

/** Keep the shared desktop frame fixed while accommodating translated headlines. */
export function DesktopArticleHeroFit() {
  const marker = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (document.documentElement.lang === "ar") return observeHeroFit(marker.current, true);
  }, []);
  useEffect(() => {
    if (document.documentElement.lang !== "ar") return observeHeroFit(marker.current);
  }, []);

  return <span ref={marker} hidden aria-hidden="true" />;
}
