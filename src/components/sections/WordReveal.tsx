"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * WordReveal — The Word.
 *
 * A single, full-bleed sentence that reveals one word at a time as
 * you scroll. Each word goes from low-opacity dim to full ink.
 * Inspired by Locomotive / Bruno Simon style scroll narration.
 */

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

type Props = {
  eyebrow?: string;
  text: string;
  className?: string;
};

export function WordReveal({ eyebrow, text, className = "" }: Props) {
  const rootRef = useRef<HTMLElement>(null);
  const wordRefs = useRef<HTMLSpanElement[]>([]);

  const words = text.split(" ");

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const els = wordRefs.current.filter(Boolean);
      const n = els.length;
      gsap.set(els, { opacity: 0.15 });

      // Scroll-driven, word-by-word reveal — the sentence "comes in" as you
      // scroll. We track the furthest progress each word has reached so it
      // only ever brightens; scrolling back up never dims it away again.
      const peak = new Array(n).fill(0);
      const FLOOR = 0.15;
      const window = 0.6; // each word fades in over this share of the scrub

      gsap.to(
        {},
        {
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top 78%",
            end: "bottom 62%",
            scrub: 0.4,
            onUpdate: (self) => {
              const p = self.progress;
              for (let i = 0; i < n; i++) {
                const startAt = n > 1 ? (i / n) * (1 - window) : 0;
                let local = (p - startAt) / window;
                local = local < 0 ? 0 : local > 1 ? 1 : local;
                if (local > peak[i]) {
                  peak[i] = local;
                  els[i].style.opacity = String(FLOOR + peak[i] * (1 - FLOOR));
                }
              }
            },
          },
        }
      );
    }, root);

    return () => ctx.revert();
  }, [text]);

  return (
    <section
      ref={rootRef}
      className={`section bg-ink ${className}`}
    >
      <div className="container-site">
        {eyebrow && (
          <span className="type-label text-stone-muted block mb-12">
            {eyebrow}
          </span>
        )}
        <h2
          className="font-display max-w-6xl text-bone"
          style={{
            fontSize: "clamp(2.5rem, 6vw, 6.5rem)",
            fontWeight: 300,
            lineHeight: 1.08,
            letterSpacing: "-0.02em",
          }}
        >
          {words.map((word, i) => (
            <span
              key={`${word}-${i}`}
              ref={(el) => {
                if (el) wordRefs.current[i] = el;
              }}
              style={{
                display: "inline-block",
                marginRight: "0.28em",
              }}
            >
              {word}
            </span>
          ))}
        </h2>
      </div>
    </section>
  );
}
