"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useIsHydrated } from "@/lib/hooks/useNearViewport";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * FrameScrubHero — the AI-rendered disassembly, scrubbed by scroll.
 *
 * A pinned canvas steps through a pre-rendered frame sequence (the Seedance
 * clip of the media wall coming apart) as the visitor scrolls — the Apple
 * product-page technique. Because every frame is a complete render, the
 * pieces separate with true perspective, lighting and shadow.
 *
 * Craft details:
 *  • Inter-frame blending — the scrub position falls between two frames and
 *    the canvas draws both with proportional alpha, so 25 renders read as
 *    continuous motion, not steps.
 *  • Lerp-smoothed progress — the canvas trails the scroll slightly
 *    (luxury lag), decoupled from scroll-event jitter.
 *  • All frames preload before the pin engages; a hairline gold progress
 *    bar shows while they arrive. Until then the poster (frame 0) stands.
 *  • Copy: eyebrow + headline rise on load, hand off to the gold subline
 *    as the unit comes apart. Reduced-motion visitors get poster + copy.
 */

const FRAME_COUNT = 61;
const src = (i: number) =>
  `/showroom/sequence/frame-${String(i).padStart(3, "0")}.webp`;

export function FrameScrubHero() {
  const pinRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const sublineRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const framesRef = useRef<HTMLImageElement[]>([]);
  const targetP = useRef(0);
  const drawnP = useRef(-1);
  const [ready, setReady] = useState(false);

  // null during SSR/hydration, then a pure capability read.
  const hydrated = useIsHydrated();
  const reduced: boolean | null = !hydrated
    ? null
    : window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Preload every frame; the pinned scrub only engages when all are in.
  useEffect(() => {
    if (reduced !== false) return;
    let loaded = 0;
    let cancelled = false;
    const imgs: HTMLImageElement[] = [];
    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.src = src(i);
      img.onload = img.onerror = () => {
        if (cancelled) return;
        loaded++;
        if (barRef.current) {
          barRef.current.style.transform = `scaleX(${loaded / FRAME_COUNT})`;
        }
        if (loaded === FRAME_COUNT) setReady(true);
      };
      imgs.push(img);
    }
    framesRef.current = imgs;
    return () => {
      cancelled = true;
    };
  }, [reduced]);

  // Canvas draw loop — cover-fit, inter-frame alpha blend, lerp smoothing.
  useEffect(() => {
    if (!ready) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const fit = () => {
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      drawnP.current = -1; // force redraw
    };
    fit();
    window.addEventListener("resize", fit, { passive: true });

    const draw = (p: number) => {
      const imgs = framesRef.current;
      const first = imgs[0];
      if (!first?.naturalWidth) return;
      const cw = canvas.width;
      const ch = canvas.height;
      const iw = first.naturalWidth;
      const ih = first.naturalHeight;
      const s = Math.max(cw / iw, ch / ih);
      const dw = iw * s;
      const dh = ih * s;
      const dx = (cw - dw) / 2;
      const dy = (ch - dh) / 2;

      const f = p * (FRAME_COUNT - 1);
      const i0 = Math.floor(f);
      const i1 = Math.min(i0 + 1, FRAME_COUNT - 1);
      const mix = f - i0;

      ctx.clearRect(0, 0, cw, ch);
      ctx.globalAlpha = 1;
      ctx.drawImage(imgs[i0], dx, dy, dw, dh);
      if (i1 !== i0 && mix > 0.001) {
        ctx.globalAlpha = mix;
        ctx.drawImage(imgs[i1], dx, dy, dw, dh);
        ctx.globalAlpha = 1;
      }
    };

    let raf = 0;
    const loop = () => {
      const target = targetP.current;
      const cur = drawnP.current < 0 ? target : drawnP.current;
      const next = cur + (target - cur) * 0.14; // luxury lag
      if (Math.abs(next - (drawnP.current < 0 ? -1 : drawnP.current)) > 0.0004) {
        draw(next);
        drawnP.current = next;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", fit);
    };
  }, [ready]);

  // Scroll: pin + progress into the ref; copy choreography.
  // useLayoutEffect, NOT useEffect: pinning re-parents the section into a
  // ScrollTrigger spacer div. Passive-effect cleanup runs after React has
  // already removed nodes on unmount (→ removeChild NotFoundError when
  // navigating away); layout-effect cleanup runs before, so revert() puts
  // the DOM back exactly as React expects to find it.
  useLayoutEffect(() => {
    if (!ready) return;
    const pin = pinRef.current;
    if (!pin) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: pin,
        start: "top top",
        end: "+=280%",
        pin: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          targetP.current = self.progress;

          const title = titleRef.current;
          const eyebrow = eyebrowRef.current;
          const sub = sublineRef.current;
          const cue = cueRef.current;
          const p = self.progress;
          if (title) {
            const o = Math.max(0, 1 - p / 0.14);
            title.style.opacity = String(o);
            title.style.transform = `translateY(${(1 - o) * -30}px)`;
          }
          if (eyebrow) {
            const o = Math.max(0, 1 - p / 0.12);
            eyebrow.style.opacity = String(o);
            eyebrow.style.transform = `translateY(${(1 - o) * -20}px)`;
          }
          if (sub) {
            const o = Math.min(1, Math.max(0, (p - 0.52) / 0.16));
            sub.style.opacity = String(o);
            sub.style.transform = `translateY(${(1 - o) * 26}px)`;
          }
          if (cue) {
            cue.style.opacity = String(Math.max(0, 1 - p / 0.08));
          }
        },
      });
    }, pin);
    // The pin mounts late (after frame preload) and adds ~280vh of scroll
    // length — recompute every other section's trigger positions against it,
    // and re-measure Lenis so its scroll limit isn't stuck at the pre-pin
    // page height. LenisProvider's ResizeObserver would catch this a frame
    // later anyway; doing it here closes the window where a fast scroller
    // hits a stale limit.
    window.__lenis?.resize();
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [ready]);

  // Load-in for the copy (once, on arrival).
  // fromTo + revert, NOT from + kill: a killed `from` tween leaves its
  // start values (opacity 0) as inline styles, and a re-run then records
  // them as the END state — the headline stays invisible on return visits
  // (React dev double-mounts effects). Explicit end values are immune.
  useEffect(() => {
    if (reduced !== false) return;
    const title = titleRef.current;
    const eyebrow = eyebrowRef.current;
    if (!title || !eyebrow) return;
    const tl = gsap.timeline({ delay: 0.15 });
    tl.fromTo(
      eyebrow,
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.0, ease: "power3.out" }
    ).fromTo(
      title.children,
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.1, ease: "power3.out", stagger: 0.14 },
      0.2
    );
    return () => {
      tl.revert();
    };
  }, [reduced]);

  return (
    <section ref={pinRef} className="fsh-pin">
      {/* Poster stands until frames are in (and for reduced-motion) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="fsh-poster"
        src="/showroom/sequence/poster.jpg"
        alt="A backlit marble and walnut media wall, floating in a dark room"
        style={{ opacity: ready ? 0 : 1 }}
      />
      <canvas ref={canvasRef} className="fsh-canvas" />

      {/* Lower-third scrim — gives the copy a dark ground to sit on so it
          never fights the lit furniture behind it */}
      <div className="fsh-scrim" aria-hidden="true" />

      {/* Eyebrow — sits on the TV screen, its own moment */}
      <div ref={eyebrowRef} className="fsh-eyebrow-slot">
        <span className="fsh-eyebrow">A Dubai Design Studio</span>
      </div>

      {/* Copy */}
      <div className="fsh-copy-slot">
        <div ref={titleRef} className="fsh-copy">
          <h1 className="fsh-headline">
            We don&rsquo;t make your room fit&nbsp;in.
            <br />
            We make it stand&nbsp;out.
          </h1>
        </div>
        <div ref={sublineRef} className="fsh-copy fsh-sub">
          <p className="fsh-subline">
            Come apart, and every element still earns its place.
          </p>
        </div>
      </div>

      {/* Preload bar (hairline, gold) */}
      {!ready && reduced === false && (
        <div className="fsh-load" aria-hidden="true">
          <div ref={barRef} className="fsh-load-bar" />
        </div>
      )}

      {/* Scroll cue */}
      <div ref={cueRef} className="fsh-cue" aria-hidden="true">
        <span className="fsh-cue-line" />
        <span className="fsh-cue-label">Scroll</span>
      </div>

      <style jsx>{`
        .fsh-pin {
          position: relative;
          height: 100vh;
          background: #0c0b0a;
          overflow: hidden;
        }
        .fsh-poster,
        .fsh-canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: opacity 0.6s ease;
        }
        .fsh-scrim {
          position: absolute;
          inset-inline: 0;
          bottom: 0;
          height: 46%;
          z-index: 5;
          pointer-events: none;
          background: linear-gradient(
            to top,
            rgba(9, 8, 7, 0.9) 0%,
            rgba(9, 8, 7, 0.62) 38%,
            rgba(9, 8, 7, 0.22) 70%,
            transparent 100%
          );
        }
        .fsh-copy-slot {
          position: absolute;
          inset: 0;
          z-index: 10;
          display: grid;
          place-items: end center;
          padding: 0 1.5rem clamp(4.5rem, 11vh, 7.5rem);
          pointer-events: none;
        }
        .fsh-copy {
          grid-area: 1 / 1;
          text-align: center;
          will-change: transform, opacity;
        }
        .fsh-sub {
          opacity: 0;
        }
        .fsh-eyebrow-slot {
          position: absolute;
          inset-inline: 0;
          /* the TV screen sits around here in the cover-fit frame; no CSS
             transform — GSAP owns this element's transform for the fades */
          top: 40.5%;
          z-index: 10;
          text-align: center;
          pointer-events: none;
          will-change: transform, opacity;
        }
        .fsh-eyebrow {
          display: block;
          font-family: var(--font-inter), system-ui;
          font-size: clamp(0.7rem, 0.85vw, 0.8rem);
          font-weight: 600;
          letter-spacing: 0.3em;
          text-indent: 0.3em; /* recentre tracked caps */
          text-transform: uppercase;
          color: var(--gold-light, #d4aa55);
          text-shadow: 0 2px 18px rgba(0, 0, 0, 0.8);
        }
        .fsh-headline {
          font-family: var(--font-cormorant), Georgia, serif;
          font-weight: 400;
          font-size: clamp(2.5rem, 4.9vw, 4.75rem);
          line-height: 1.05;
          letter-spacing: -0.01em;
          color: #f2ede2;
          text-shadow: 0 3px 30px rgba(0, 0, 0, 0.55);
          text-wrap: balance;
        }
        .fsh-subline {
          font-family: var(--font-cormorant), Georgia, serif;
          font-weight: 400;
          font-style: italic;
          font-size: clamp(1.65rem, 3vw, 2.75rem);
          line-height: 1.18;
          color: var(--gold-light, #d4aa55);
          text-shadow: 0 3px 30px rgba(0, 0, 0, 0.6);
        }
        .fsh-load {
          position: absolute;
          left: 50%;
          bottom: 4.5rem;
          transform: translateX(-50%);
          width: min(280px, 50vw);
          height: 1px;
          background: rgba(237, 231, 220, 0.14);
          z-index: 11;
        }
        .fsh-load-bar {
          height: 100%;
          background: var(--gold, #c4973a);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.25s ease;
        }
        .fsh-cue {
          position: absolute;
          bottom: 1.6rem;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.6rem;
          z-index: 11;
        }
        .fsh-cue-line {
          width: 1px;
          height: 38px;
          background: linear-gradient(180deg, rgba(196, 151, 58, 0.8), transparent);
          animation: fshCue 2.4s ease-in-out infinite;
          transform-origin: top;
        }
        .fsh-cue-label {
          font-family: var(--font-inter), system-ui;
          font-size: 0.56rem;
          letter-spacing: 0.3em;
          text-transform: uppercase;
          color: rgba(237, 231, 220, 0.4);
        }
        @keyframes fshCue {
          0%,
          100% {
            transform: scaleY(0.4);
            opacity: 0.4;
          }
          50% {
            transform: scaleY(1);
            opacity: 1;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .fsh-cue-line {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
