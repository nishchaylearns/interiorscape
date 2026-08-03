"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * ShowroomBeat — one "inspect a piece" chapter.
 *
 * A real 3D object on one side, copy on the other, on the dark studio stage.
 * The object is a Sketchfab embed for now (drag-to-rotate + slow auto-spin);
 * swap `embedSrc` for a self-hosted <model-viewer>/R3F scene later for full
 * scroll control. Alternating `reverse` gives the run of beats its rhythm.
 */

type Props = {
  eyebrow: string;
  headline: string;
  body: string;
  /** Sketchfab (or any) iframe embed URL. */
  embedSrc: string;
  /** Attribution — required by the model's CC licence. Keep it. */
  credit: React.ReactNode;
  /** Put the 3D object on the left instead of the right. */
  reverse?: boolean;
};

export function ShowroomBeat({
  eyebrow,
  headline,
  body,
  embedSrc,
  credit,
  reverse = false,
}: Props) {
  const rootRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const ctx = gsap.context(() => {
      gsap.from(copyRef.current?.children ?? [], {
        y: 44,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: { trigger: root, start: "top 68%", once: true },
      });
      gsap.from(stageRef.current, {
        y: 64,
        opacity: 0,
        duration: 1.2,
        ease: "power3.out",
        scrollTrigger: { trigger: root, start: "top 72%", once: true },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      className="section bg-obsidian text-bone overflow-hidden border-t border-bone/10"
    >
      <div className="container-site">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* 3D object */}
          <div
            ref={stageRef}
            className={cn("relative", reverse ? "lg:order-2" : "lg:order-1")}
          >
            {/* warm pool so the object sits in light, not a void */}
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10"
              style={{
                background:
                  "radial-gradient(60% 55% at 50% 45%, rgba(196,151,58,0.18) 0%, rgba(196,151,58,0) 70%)",
                filter: "blur(8px)",
              }}
            />
            <div className="relative w-full aspect-[4/3] rounded-[4px] overflow-hidden">
              <iframe
                title={headline}
                src={embedSrc}
                className="absolute inset-0 h-full w-full"
                frameBorder={0}
                allow="autoplay; fullscreen; xr-spatial-tracking"
                allowFullScreen
              />
            </div>
            <div className="mt-4 flex items-center justify-between gap-4">
              <span className="type-label text-bone/40">Drag to rotate</span>
              <span className="type-body-sm text-bone/25">{credit}</span>
            </div>
          </div>

          {/* Copy */}
          <div
            ref={copyRef}
            className={cn(
              "flex flex-col gap-6 max-w-xl",
              reverse ? "lg:order-1" : "lg:order-2"
            )}
          >
            <span className="type-label text-gold">{eyebrow}</span>
            <h2
              className="font-display text-bone"
              style={{
                fontSize: "clamp(2rem, 3.6vw, 3.25rem)",
                fontWeight: 300,
                lineHeight: 1.08,
                letterSpacing: "-0.01em",
              }}
            >
              {headline}
            </h2>
            <p className="type-body-lg text-bone/70">{body}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
