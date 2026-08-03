"use client";

import { useEffect } from "react";

/**
 * ImageReveal — adds `.is-revealed` to `.image-reveal` elements when they
 * scroll into view. Pairs with the CSS in globals.css which clip-path-masks
 * the image and opens it on reveal.
 *
 * Safe: even if IO fails, the CSS has a 1.6s auto-reveal animation as
 * fallback. Images never stay hidden.
 */

export function ImageReveal() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const reveal = (el: HTMLElement) => el.classList.add("is-revealed");

    if (reduceMotion) {
      document
        .querySelectorAll<HTMLElement>(".image-reveal")
        .forEach(reveal);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            reveal(entry.target as HTMLElement);
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0, rootMargin: "200px 0px 200px 0px" }
    );

    // Observe what's currently on the page
    const observeAll = () => {
      document
        .querySelectorAll<HTMLElement>(".image-reveal:not(.is-revealed)")
        .forEach((el) => io.observe(el));
    };

    observeAll();

    // Re-observe on route changes (Next.js client navigation)
    // Use a debounced mutation observer to catch new nodes only
    let timer: ReturnType<typeof setTimeout> | null = null;
    const mo = new MutationObserver(() => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(observeAll, 200);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, []);

  return null;
}
