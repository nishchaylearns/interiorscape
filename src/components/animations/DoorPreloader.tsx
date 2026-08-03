"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

/**
 * DoorPreloader — cinematic key-in-door reveal.
 *
 * Choreography (~2.6s total):
 *   0.0s  Black screen + wordmark fade-in
 *   0.4s  Gold keyhole outline draws
 *   1.0s  Key slides up into keyhole
 *   1.5s  Key turns 45°
 *   1.8s  Gold seam splits screen; doors slide apart
 *   2.6s  Preloader fades out; body scroll unlocks
 *
 * Always renders the DOM. Visibility controlled by CSS class — avoids
 * unmount races in React strict mode that caused earlier no-show bug.
 * Once per browser session — gated by sessionStorage.
 */

const SESSION_KEY = "interiorscape:preloader-shown";

export function DoorPreloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const initRef = useRef(false);

  useEffect(() => {
    // Guard against React strict mode double-invoke
    if (initRef.current) return;
    initRef.current = true;

    const root = rootRef.current;
    if (!root) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const alreadyShown = sessionStorage.getItem(SESSION_KEY) === "1";

    // Skip preloader: hide instantly, unlock scroll, exit
    if (reduceMotion || alreadyShown) {
      root.style.display = "none";
      document.body.classList.remove("preloading");
      return;
    }

    // Lock body scroll
    document.body.classList.add("preloading");

    // Find DOM nodes (avoid refs through React for robustness)
    const leftPanel = root.querySelector<HTMLDivElement>("[data-panel='left']");
    const rightPanel = root.querySelector<HTMLDivElement>("[data-panel='right']");
    const keyhole = root.querySelector<SVGPathElement>("[data-key='hole']");
    const keyG = root.querySelector<SVGGElement>("[data-key='shaft']");
    const seam = root.querySelector<HTMLDivElement>("[data-key='seam']");
    const wordmark = root.querySelector<HTMLDivElement>("[data-key='word']");

    if (!leftPanel || !rightPanel || !keyhole || !keyG || !seam || !wordmark) {
      console.warn("[DoorPreloader] missing DOM nodes; skipping");
      root.style.display = "none";
      document.body.classList.remove("preloading");
      return;
    }

    // Pre-state
    const len = keyhole.getTotalLength();
    gsap.set(keyhole, {
      strokeDasharray: len,
      strokeDashoffset: len,
      opacity: 1,
    });
    gsap.set(keyG, { y: 240, rotate: 0, opacity: 0, transformOrigin: "50% 80%" });
    gsap.set(seam, { scaleY: 0, opacity: 0, transformOrigin: "center" });
    gsap.set(wordmark, { opacity: 0, y: 14 });

    // Failsafe: if the timeline can't run (throttled tab, webview
    // without rAF), never leave the page locked behind the doors.
    const failsafe = window.setTimeout(() => {
      sessionStorage.setItem(SESSION_KEY, "1");
      document.body.classList.remove("preloading");
      root.style.display = "none";
    }, 7000);

    const tl = gsap.timeline({
      defaults: { ease: "power4.out" },
      onComplete: () => {
        window.clearTimeout(failsafe);
        sessionStorage.setItem(SESSION_KEY, "1");
        document.body.classList.remove("preloading");
        // Final fade
        gsap.to(root, {
          opacity: 0,
          duration: 0.4,
          onComplete: () => {
            root.style.display = "none";
          },
        });
      },
    });

    tl.to(wordmark, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" })
      .to(
        keyhole,
        { strokeDashoffset: 0, duration: 0.95, ease: "power2.inOut" },
        "<0.15"
      )
      .to(
        keyG,
        { y: 0, opacity: 1, duration: 0.75, ease: "power3.out" },
        "-=0.3"
      )
      .to(keyG, {
        rotate: 45,
        duration: 0.42,
        ease: "power2.inOut",
      })
      .to(
        seam,
        { scaleY: 1, opacity: 1, duration: 0.35, ease: "power2.out" },
        "-=0.1"
      )
      .to(
        [leftPanel, rightPanel],
        {
          xPercent: (i: number) => (i === 0 ? -101 : 101),
          duration: 1.15,
          ease: "expo.inOut",
        },
        "+=0.08"
      )
      .to(seam, { opacity: 0, duration: 0.45 }, "<")
      .to([wordmark, keyG, keyhole], { opacity: 0, duration: 0.4 }, "<");

    return () => {
      // Don't revert — let the animation finish naturally
    };
  }, []);

  return (
    <div ref={rootRef} className="door-root" aria-hidden="true">
      {/* Door panels */}
      <div data-panel="left" className="door-panel door-panel--left" />
      <div data-panel="right" className="door-panel door-panel--right" />

      {/* Gold seam (between doors) */}
      <div
        data-key="seam"
        className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-px pointer-events-none"
        style={{
          background: "#C4973A",
          boxShadow: "0 0 32px rgba(196,151,58,0.7)",
        }}
      />

      {/* Center plate */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <div data-key="word" className="mb-12">
          <span
            style={{
              fontFamily: "var(--font-inter), system-ui",
              fontSize: "0.6875rem",
              textTransform: "uppercase",
              letterSpacing: "0.42em",
              color: "rgba(237,231,220,0.7)",
              fontWeight: 500,
            }}
          >
            INTERIORSCAPE
          </span>
        </div>

        <svg width="140" height="200" viewBox="0 0 140 200" fill="none">
          <path
            data-key="hole"
            d="M70 38 a18 18 0 1 1 -0.001 0 z M62 56 L58 102 L82 102 L78 56 Z"
            stroke="#C4973A"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <g data-key="shaft">
            <circle
              cx="70"
              cy="160"
              r="14"
              stroke="#C4973A"
              strokeWidth="1.4"
              fill="none"
            />
            <circle cx="70" cy="160" r="4" fill="#C4973A" />
            <line
              x1="70"
              y1="146"
              x2="70"
              y2="58"
              stroke="#C4973A"
              strokeWidth="1.4"
            />
            <path
              d="M70 80 L78 80 L78 86 L70 86 M70 92 L75 92 L75 96 L70 96"
              stroke="#C4973A"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <circle cx="70" cy="58" r="2" fill="#C4973A" />
          </g>
        </svg>
      </div>
    </div>
  );
}
