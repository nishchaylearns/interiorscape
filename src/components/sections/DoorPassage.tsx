"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { LinkButton } from "@/components/ui/Button";
import {
  useNearViewport,
  useIsHydrated,
  webglSupported,
} from "@/lib/hooks/useNearViewport";
import type { DoorProgress } from "@/components/three/DoorScene";

// three.js enters the bundle only when this section approaches the viewport.
const DoorScene = dynamic(() => import("@/components/three/DoorScene"), {
  ssr: false,
});

/**
 * DoorPassage — the closing chapter of the home page.
 *
 * The swing begins the moment the door is about half on screen, then the
 * panel sticks in frame and finishes opening over roughly a screen's worth
 * of scroll. Sticky rather than a ScrollTrigger pin: it holds the door
 * steady while it opens without re-parenting the section into a spacer div
 * behind React's back.
 *
 * Progress is measured from the wrapper's own getBoundingClientRect every
 * frame — deliberately NOT from a ScrollTrigger. Triggers here are built at
 * hydration, while the hero is still preloading the frames that will later
 * pin it and add ~2700px to the document. Measured against that shorter
 * page this section's start/end landed thousands of pixels early: the door
 * reported progress 1 while it was still shut on screen, so the final
 * invitation sat there fully lit over a door that had not moved, and the
 * actual swing was never seen. Refreshing on document change helped but
 * stayed a race. Live geometry cannot be stale — it is the position, not a
 * cached prediction of it.
 *
 * Degrades honestly: reduced-motion or no-WebGL visitors get the same
 * invitation as a quiet static section.
 */

type Props = {
  eyebrow?: string;
  headline: string;
  ctaLabel: string;
  ctaHref: string;
  microcopy?: string;
};

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export function DoorPassage({
  eyebrow = "Begin",
  headline,
  ctaLabel,
  ctaHref,
  microcopy,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const arrivalRef = useRef<HTMLDivElement>(null);
  const progress = useRef<DoorProgress>({ p: 0 });

  const hydrated = useIsHydrated();
  // Mount well ahead of arrival. The scene has to boot WebGL and decode the
  // walnut veneer before it can draw anything, and until the texture
  // resolves the Suspense boundary renders nothing — a black panel. At
  // 600px that decode was still in flight as the door came into view, so
  // the first thing you saw was blank, then the finished door appearing at
  // whatever angle the scroll had already reached.
  const mounted = useNearViewport(wrapRef, "1400px", true);
  // Generous margin on the render gate too, so the frameloop is already
  // running by the time the door is looked at.
  const inView = useNearViewport(wrapRef, "500px");

  // Undecided during SSR/hydration, then a pure capability read.
  const mode: "rich" | "static" | null = !hydrated
    ? null
    : window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        !webglSupported()
      ? "static"
      : "rich";

  useEffect(() => {
    if (mode !== "rich") return;
    const wrap = wrapRef.current;
    if (!wrap) return;

    // Overlay choreography — direct style writes, no tweens to fight.
    const apply = (p: number) => {
      progress.current.p = p;
      const arrival = arrivalRef.current;
      if (arrival) {
        const o = clamp01((p - 0.5) / 0.3);
        arrival.style.opacity = String(o);
        arrival.style.transform = `translateY(${(1 - o) * 30}px)`;
        // The CTA must stay clickable once the door has finished opening,
        // including when the section is simply parked in view.
        arrival.style.pointerEvents = o > 0.5 ? "auto" : "none";
      }
    };

    // p = 0 when the wrapper's top sits at mid-viewport (the door is about
    // half on screen); p = 1 when its bottom reaches the viewport bottom
    // (the sticky panel has finished its travel).
    const read = () => {
      const r = wrap.getBoundingClientRect();
      const half = window.innerHeight * 0.5;
      const span = r.height - half;
      if (span <= 0) return;
      // Complete the swing at 78% of the available travel. Mapped to the
      // full span the door finished opening at the exact moment the sticky
      // panel began being pushed out of frame, so the open door and its
      // invitation were never still on screen together. The last fifth is
      // dwell: door open, CTA framed, nothing moving.
      apply(clamp01((half - r.top) / (span * 0.78)));
    };

    // gsap's ticker already drives Lenis, so this reads the same frame the
    // scroll is committed on — no extra rAF loop, no ordering surprise.
    gsap.ticker.add(read);
    read();
    return () => gsap.ticker.remove(read);
  }, [mode]);

  // Static invitation — also the SSR shell, so there's no layout flash.
  if (mode !== "rich") {
    return (
      <section ref={wrapRef} className="section bg-obsidian text-bone">
        <div className="container-site flex flex-col items-start gap-8 max-w-4xl">
          <span className="type-label text-gold">{eyebrow}</span>
          <h2
            className="font-display text-bone"
            style={{
              fontSize: "clamp(2.25rem, 4.5vw, 4.25rem)",
              fontWeight: 300,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
            }}
          >
            {headline}
          </h2>
          <div className="flex flex-col gap-3 mt-2">
            <LinkButton href={ctaHref} variant="gold" size="lg" magnetic>
              {ctaLabel} <span className="btn-arrow">→</span>
            </LinkButton>
            {microcopy && (
              <span className="type-label text-bone/50">{microcopy}</span>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={wrapRef} className="relative h-[220vh] bg-obsidian">
      {/* Sticky, not pinned. The door locks in frame after its first half
          screen of travel and finishes opening there, which gives the swing
          about a full viewport of scroll instead of the ~430px a
          single-screen section allowed — that was the "it just opened
          really fast". */}
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* Atmosphere — vignette + floor gradient behind the canvas */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 90% at 50% 38%, #17130F 0%, #0B0B0B 62%, #060606 100%)",
          }}
        />

        {/* The scene */}
        {mounted && (
          <div className="absolute inset-0 pointer-events-none">
            <DoorScene progress={progress} active={inView} />
          </div>
        )}

        {/* Arrival copy — appears in the light of the opening */}
        <div
          ref={arrivalRef}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-8 text-center px-6"
          style={{
            opacity: 0,
            pointerEvents: "none",
            // The opening behind this copy is the brightest thing on the
            // page by the time the copy arrives — a soft pool of shade
            // keeps the headline readable against it without dimming the
            // spill that makes the moment work.
            background:
              "radial-gradient(58% 44% at 50% 52%, rgba(9,8,7,0.62) 0%, rgba(9,8,7,0.28) 55%, transparent 100%)",
          }}
        >
          <span className="type-label text-gold">{eyebrow}</span>
          <h2
            className="font-display text-bone max-w-3xl"
            style={{
              fontSize: "clamp(2.25rem, 4.5vw, 4.5rem)",
              fontWeight: 300,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
              textShadow: "0 2px 40px rgba(11,11,11,0.8)",
            }}
          >
            {headline}
          </h2>
          <div className="flex flex-col items-center gap-3">
            <LinkButton href={ctaHref} variant="gold" size="lg" magnetic>
              {ctaLabel} <span className="btn-arrow">→</span>
            </LinkButton>
            {microcopy && (
              <span className="type-label text-bone/50">{microcopy}</span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
