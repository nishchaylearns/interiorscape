"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * ExplodedShowroom — a pinned, scroll-driven depth explosion where every
 * layer is cut from the hero photograph itself.
 *
 * Frame 1 is the literal photo: a background plate plus 13 transparent-PNG
 * cutouts sitting at their native positions (recomposition verified pixel-
 * equivalent in the extraction script). There is no source-swap anywhere —
 * on scroll the pieces simply lift off the photograph onto their own depth
 * planes and drift to exploded seats while the plate dims away to black.
 * What remains at the end reads like the exploded studio reference, built
 * from the exact pixels the visitor was just looking at.
 *
 * Motion: transform-only (translate3d + scale), perspective 1800px,
 * scrub:1 for eased catch-up, staggered starts, will-change on layers.
 * prefers-reduced-motion: no pin, no scrub — the assembled photo stands.
 */

const BASE_W = 1536;
const BASE_H = 1024;

type Layer = {
  id: string;
  /** native centre from manifest.json (fractions of frame) */
  cx: number;
  cy: number;
  /** native cutout width (fraction of frame width) */
  w: number;
  /** exploded displacement in design px + forward depth */
  dx: number;
  dy: number;
  z: number;
  scale?: number;
  /** paint order at rest (coplanar) */
  zi: number;
  /** timeline offset — staggered cascade */
  at: number;
};

// Geometry (cx/cy/w) comes from public/showroom/layers/manifest.json.
// Displacements follow the exploded reference: TV + marble straight out,
// slats outward, shelf left, plant right, furniture settling apart.
const LAYERS: Layer[] = [
  { id: "curtain", cx: 0.9759, cy: 0.3145, w: 0.0482, dx: 80,   dy: 0,   z: 35,  zi: 2,  at: 0.16 },
  { id: "rug",     cx: 0.4997, cy: 0.8271, w: 0.7194, dx: 0,    dy: 150, z: 18,  zi: 3,  at: 0.10 },
  { id: "slatsL",  cx: 0.2018, cy: 0.3369, w: 0.1003, dx: -250, dy: 0,   z: 45,  zi: 4,  at: 0.07 },
  { id: "slatsR",  cx: 0.8262, cy: 0.3169, w: 0.1029, dx: 250,  dy: 0,   z: 45,  zi: 4,  at: 0.07 },
  { id: "shelf",   cx: 0.0986, cy: 0.4043, w: 0.1022, dx: -180, dy: -12, z: 65,  zi: 5,  at: 0.12 },
  { id: "marble",  cx: 0.5199, cy: 0.3169, w: 0.5241, dx: 0,    dy: -12, z: 180, zi: 6,  at: 0.04 },
  { id: "plant",   cx: 0.8997, cy: 0.3848, w: 0.1471, dx: 140,  dy: -40, z: 130, zi: 7,  at: 0.12 },
  { id: "cabinet", cx: 0.5026, cy: 0.6597, w: 0.7096, dx: 0,    dy: 70,  z: 150, zi: 8,  at: 0.08 },
  { id: "props",   cx: 0.5153, cy: 0.5723, w: 0.3379, dx: 0,    dy: 72,  z: 168, zi: 9,  at: 0.08 },
  { id: "tv",      cx: 0.5111, cy: 0.3794, w: 0.3333, dx: 0,    dy: -6,  z: 250, scale: 1.04, zi: 10, at: 0.0 },
  { id: "sofa",    cx: 0.1136, cy: 0.8584, w: 0.2272, dx: -170, dy: 70,  z: 105, zi: 11, at: 0.14 },
  { id: "ottoman", cx: 0.8932, cy: 0.8877, w: 0.2135, dx: 170,  dy: 55,  z: 98,  zi: 11, at: 0.14 },
  { id: "table",   cx: 0.5143, cy: 0.9116, w: 0.3763, dx: 0,    dy: 85,  z: 200, zi: 12, at: 0.05 },
];

export function ExplodedShowroom() {
  const pinRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLImageElement>(null);
  const darkRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const sublineRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);

  // Fit the fixed design frame into the viewport (cover, like the photo).
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const fit = () => {
      const s = Math.max(window.innerWidth / BASE_W, window.innerHeight / BASE_H);
      frame.style.setProperty("--fit", String(s));
    };
    fit();
    window.addEventListener("resize", fit, { passive: true });
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    const pin = pinRef.current;
    const frame = frameRef.current;
    if (!pin || !frame) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power1.inOut", duration: 0.95 },
        scrollTrigger: {
          trigger: pin,
          start: "top top",
          end: "+=260%",
          pin: true,
          // 1s eased catch-up — the luxurious lag that keeps scrub silky.
          scrub: 1,
          anticipatePin: 1,
        },
      });

      // Every piece lifts off the photograph toward its exploded seat.
      for (const L of LAYERS) {
        const el = frame.querySelector<HTMLElement>(`[data-layer="${L.id}"]`);
        if (!el) continue;
        tl.to(
          el,
          { x: L.dx, y: L.dy, z: L.z, scale: L.scale ?? 1, force3D: true },
          L.at
        );
      }

      // The room itself recedes into the exploded-view black.
      if (plateRef.current) {
        tl.to(plateRef.current, { opacity: 0.04, duration: 0.7, ease: "power1.in" }, 0.08);
      }
      if (darkRef.current) {
        tl.to(darkRef.current, { opacity: 1, duration: 0.8, ease: "power1.in" }, 0.1);
      }
      // Eyebrow + headline own the load state, then hand off to the subline
      // once the pieces are visibly underway — the subline is the payoff
      // for the separation, not a caption sitting alongside it.
      if (titleRef.current) {
        tl.to(titleRef.current, { y: -34, opacity: 0, duration: 0.32, ease: "power2.in" }, 0.14);
      }
      if (sublineRef.current) {
        gsap.set(sublineRef.current, { y: 26 });
        tl.to(sublineRef.current, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, 0.5);
      }
      if (cueRef.current) {
        tl.to(cueRef.current, { opacity: 0, duration: 0.2, ease: "power1.in" }, 0);
      }
    }, pin);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={pinRef} className="xs-pin">
      <div className="xs-stage">
        {/* Exploded-view black, revealed as the plate dims */}
        <div ref={darkRef} className="xs-dark" aria-hidden="true" />

        <div ref={frameRef} className="xs-frame">
          {/* The room shell — footprints pre-dimmed so departures leave a
              recess, not a ghost. Under the cutouts this IS the photo. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={plateRef}
            className="xs-plate"
            src="/showroom/layers/plate.jpg"
            alt="A completed InteriorScape media wall — marble panel, floating walnut console and TV"
          />

          {/* The 13 pieces of the photograph */}
          {LAYERS.map((L) => (
            <div
              key={L.id}
              className="xs-layer"
              style={{
                left: `${L.cx * 100}%`,
                top: `${L.cy * 100}%`,
                width: `${L.w * BASE_W}px`,
                zIndex: L.zi,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img data-layer={L.id} src={`/showroom/layers/${L.id}.png`} alt="" draggable={false} />
            </div>
          ))}

        </div>
      </div>

      {/* Copy + cue live OUTSIDE the 3D stage. The pieces travel toward the
          camera on translateZ, so anything sharing their 3D context gets
          overtaken by them regardless of z-index — that's what put the words
          behind the TV. Out here they're a flat 2D overlay, always on top. */}
      <div className="xs-copy-slot">
        <div ref={titleRef} className="xs-copy">
          <span className="xs-eyebrow">A Dubai Design Studio</span>
          <h1 className="xs-headline">
            We don&rsquo;t make your room fit in. We make it stand out.
          </h1>
        </div>
        <div ref={sublineRef} className="xs-copy xs-subline-wrap">
          <p className="xs-subline">
            Come apart, and every element still earns its place.
          </p>
        </div>
      </div>

      {/* Scroll cue */}
      <div ref={cueRef} className="xs-cue" aria-hidden="true">
        <span className="xs-cue-line" />
        <span className="xs-cue-label">Scroll to disassemble</span>
      </div>

      <style jsx>{`
        .xs-pin {
          position: relative;
          height: 100vh;
          background: #0b0b0b;
          overflow: hidden;
        }
        .xs-stage {
          position: absolute;
          inset: 0;
          z-index: 1;
          perspective: 1800px;
          perspective-origin: 50% 44%;
          transform-style: preserve-3d;
          background: radial-gradient(120% 100% at 50% 40%, #241b15 0%, #16110d 48%, #0b0a08 100%);
        }
        .xs-dark {
          position: absolute;
          inset: 0;
          opacity: 0;
          background: radial-gradient(120% 100% at 50% 42%, #14110d 0%, #090807 55%, #050505 100%);
          z-index: 0;
          pointer-events: none;
        }
        .xs-frame {
          --fit: 1;
          position: absolute;
          left: 50%;
          top: 50%;
          width: ${BASE_W}px;
          height: ${BASE_H}px;
          transform: translate(-50%, -50%) scale(var(--fit));
          transform-style: preserve-3d;
          z-index: 1;
        }
        .xs-plate {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          z-index: 1;
          will-change: opacity;
        }
        .xs-layer {
          position: absolute;
          transform: translate(-50%, -50%);
          transform-style: preserve-3d;
          pointer-events: none;
          user-select: none;
        }
        .xs-layer img {
          display: block;
          width: 100%;
          height: auto;
          will-change: transform;
          backface-visibility: hidden;
        }
        /* Centred over the scene (off the furniture, so it stops reading as
           a label on the console) and screen-anchored via the pin. */
        .xs-copy-slot {
          position: absolute;
          inset: 0;
          z-index: 20;
          padding-inline: 1.5rem;
          display: grid;
          place-items: center;
          pointer-events: none;
        }
        .xs-copy-slot::before {
          content: "";
          position: absolute;
          left: 50%;
          top: 50%;
          width: min(1040px, 88vw);
          height: min(440px, 56vh);
          transform: translate(-50%, -50%);
          background: radial-gradient(ellipse at center, rgba(6, 5, 4, 0.66) 0%, rgba(6, 5, 4, 0) 68%);
          pointer-events: none;
        }
        .xs-copy {
          position: relative;
          grid-area: 1 / 1;
          text-align: center;
          will-change: transform, opacity;
        }
        .xs-subline-wrap {
          opacity: 0;
          pointer-events: none;
        }
        .xs-subline {
          font-family: var(--font-cormorant), Georgia, serif;
          font-weight: 400;
          font-style: italic;
          font-size: clamp(1.5rem, 2.8vw, 2.5rem);
          line-height: 1.2;
          letter-spacing: -0.005em;
          color: var(--gold, #c4973a);
          text-shadow: 0 4px 40px rgba(0, 0, 0, 0.9);
        }
        .xs-eyebrow {
          display: block;
          font-family: var(--font-inter), system-ui;
          font-size: 14px;
          font-weight: 500;
          letter-spacing: 0.42em;
          text-transform: uppercase;
          color: var(--gold, #c4973a);
          margin-bottom: 22px;
          text-shadow: 0 2px 24px rgba(0, 0, 0, 0.9);
        }
        .xs-headline {
          max-width: 26ch;
          margin: 0 auto;
          font-family: var(--font-cormorant), Georgia, serif;
          font-weight: 300;
          font-size: clamp(1.9rem, 3.5vw, 3.15rem);
          line-height: 1.08;
          letter-spacing: -0.01em;
          color: #ede7dc;
          text-shadow: 0 4px 44px rgba(0, 0, 0, 0.9);
        }
        .xs-cue {
          position: absolute;
          bottom: 26px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          z-index: 62;
        }
        .xs-cue-line {
          width: 1px;
          height: 40px;
          background: linear-gradient(180deg, rgba(196, 151, 58, 0.8), transparent);
          animation: xsCue 2.4s ease-in-out infinite;
          transform-origin: top;
        }
        .xs-cue-label {
          font-family: var(--font-inter), system-ui;
          font-size: 9px;
          letter-spacing: 0.28em;
          text-transform: uppercase;
          color: rgba(237, 231, 220, 0.4);
        }
        @keyframes xsCue {
          0%, 100% { transform: scaleY(0.4); opacity: 0.4; }
          50% { transform: scaleY(1); opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          .xs-cue-line { animation: none; }
        }
      `}</style>
    </section>
  );
}
