"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROCESS_STEPS } from "@/lib/constants";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * ProcessSteps — the 6-step studio process.
 *
 * Each step is a row: large number | label/title/body.
 * Hairlines between. On scroll, content fades in row by row.
 * A vertical gold rule scrubs down the page beside the numbers.
 */

type Props = {
  eyebrow?: string;
  heading?: string;
  body?: string;
};

export function ProcessSteps({
  eyebrow = "How we work",
  heading = "From first hello to handover.",
  body,
}: Props) {
  const rootRef = useRef<HTMLElement>(null);
  const rowRefs = useRef<HTMLDivElement[]>([]);
  const ruleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      // Fade rows in
      rowRefs.current.forEach((row) => {
        gsap.from(row, {
          opacity: 0,
          y: 32,
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: {
            trigger: row,
            start: "top 80%",
            once: true,
          },
        });
      });

      // Scrub vertical gold rule
      if (ruleRef.current) {
        gsap.from(ruleRef.current, {
          scaleY: 0,
          transformOrigin: "top center",
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top 50%",
            end: "bottom 70%",
            scrub: 0.5,
          },
        });
      }
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} className="section bg-ink">
      <div className="container-site">
        {/* Header */}
        <div className="flex flex-col gap-6 mb-22 max-w-3xl">
          <span className="type-label text-gold">{eyebrow}</span>
          <h2 className="type-display-3 text-bone">{heading}</h2>
          {body && (
            <p className="type-body-lg text-bone/75 mt-2">{body}</p>
          )}
        </div>

        {/* Steps grid */}
        <div className="relative grid grid-cols-[auto_1fr] gap-x-8 md:gap-x-16">
          {/* Gold rule beside numbers */}
          <div
            ref={ruleRef}
            className="absolute left-[3.25rem] md:left-[5rem] top-0 bottom-0 w-px bg-gold/30 pointer-events-none"
            aria-hidden="true"
          />

          {PROCESS_STEPS.map((step, i) => (
            <div
              key={step.n}
              ref={(el) => {
                if (el) rowRefs.current[i] = el;
              }}
              className="contents"
            >
              {/* Number column */}
              <div className="py-10 md:py-14 border-t border-bone/10 flex items-start">
                <span
                  className="font-display text-bone/30"
                  style={{
                    fontSize: "clamp(1.25rem, 2vw, 1.75rem)",
                    fontWeight: 400,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {step.n}
                </span>
              </div>

              {/* Body column */}
              <div className="py-10 md:py-14 border-t border-bone/10 flex flex-col gap-3 md:flex-row md:gap-12">
                <div className="md:w-40 shrink-0">
                  <span className="type-label text-gold">{step.label}</span>
                </div>
                <div className="flex-1 flex flex-col gap-3 max-w-2xl">
                  <h3
                    className="font-display text-bone"
                    style={{
                      fontSize: "clamp(1.5rem, 2.4vw, 2rem)",
                      fontWeight: 400,
                      lineHeight: 1.2,
                    }}
                  >
                    {step.title}
                  </h3>
                  <p className="type-body text-bone/75 leading-relaxed">
                    {step.body}
                  </p>
                </div>
              </div>
            </div>
          ))}

          {/* Bottom border */}
          <div className="col-span-2 border-t border-bone/10" />
        </div>
      </div>
    </section>
  );
}
