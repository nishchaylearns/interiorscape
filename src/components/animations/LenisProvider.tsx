"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "@studio-freight/lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Lenis smooth scroll provider.
 *
 * Lenis and ScrollTrigger both keep their own picture of the document, and
 * this site invalidates that picture constantly: the hero pin injects ~2700px
 * of scroll length seconds after load, project imagery streams in below.
 * Left unsynced they drift apart — Lenis clamps scrolling to a stale page
 * height and every ScrollTrigger start/end below the pin sits hundreds of
 * pixels early (the door swinging open while the testimonials are still on
 * screen). So this wires the canonical three-part integration:
 *
 *  1. One rAF loop. GSAP's ticker drives lenis.raf, so tweens and scroll
 *     resolve in the same frame instead of racing in two loops.
 *  2. lenis.on("scroll", ScrollTrigger.update) — ScrollTrigger reads Lenis's
 *     interpolated position, not the browser's.
 *  3. A ResizeObserver on the body re-measures both whenever the document
 *     changes height, whatever caused it.
 *
 * Disabled on touch devices and prefers-reduced-motion (native scroll feels
 * better there); ScrollTrigger then runs against native scroll unassisted,
 * which it handles on its own.
 */

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const roRef = useRef<ResizeObserver | null>(null);
  const pathname = usePathname();

  // Land every new route at the top. Next resets the native scroll position
  // on navigation, but Lenis keeps its own interpolated position and simply
  // scrolls back to it on the next frame — so following a nav link from the
  // foot of a long page dropped you at the foot of the new one.
  useEffect(() => {
    const lenis = window.__lenis;
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
    // A new route is a new document height; re-derive every trigger against
    // it rather than inheriting the previous page's measurements.
    ScrollTrigger.refresh();
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // A reload part-way down a page whose height is still being decided
    // restores a scroll position that means something different by the time
    // the pins exist — you land mid-passage with the door already swung
    // away. The hero is written to be entered from the top, so start there.
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isTouch = window.matchMedia("(hover: none) and (pointer: coarse)")
      .matches;

    if (reduceMotion || isTouch) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
      orientation: "vertical",
    });

    window.__lenis = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000); // gsap ticker is seconds
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Re-measure on any document height change: the hero pin spacer, lazily
    // decoded photography, a section swapping its static shell for its rich
    // one. Debounced to the next frame so a burst settles into one pass.
    let pending = 0;
    const remeasure = () => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => {
        lenis.resize();
        ScrollTrigger.refresh();
      });
    };

    const ro = new ResizeObserver(remeasure);
    ro.observe(document.body);
    roRef.current = ro;

    return () => {
      cancelAnimationFrame(pending);
      ro.disconnect();
      gsap.ticker.remove(tick);
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);

  return <>{children}</>;
}
