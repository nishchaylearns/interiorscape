"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

/**
 * TheEcho — testimonials, presented one at a time.
 *
 * Not a carousel that shouts. Each voice arrives word by word, like
 * someone recalling it slowly; the pager bars fill in real time so the
 * rhythm of the rotation is visible instead of arbitrary.
 */

export type EchoQuote = {
  quote: string;
  author: string;
  project?: string;
  source?: string;
};

type Props = {
  eyebrow?: string;
  heading?: string;
  quotes: EchoQuote[];
  intervalMs?: number;
};

export function TheEcho({
  eyebrow = "The Echo",
  heading = "In our clients' words.",
  quotes,
  intervalMs = 8000,
}: Props) {
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLElement>(null);
  const slideRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Bumped on manual selection so the fill bar restarts cleanly.
  const [cycle, setCycle] = useState(0);

  // Auto-advance
  useEffect(() => {
    if (quotes.length <= 1) return;
    intervalRef.current = setInterval(() => {
      setActive((a) => (a + 1) % quotes.length);
    }, intervalMs);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [quotes.length, intervalMs, cycle]);

  function select(i: number) {
    setActive(i);
    setCycle((c) => c + 1); // restart the timer + fill from zero
  }

  // Word-by-word arrival on change
  useEffect(() => {
    const slide = slideRef.current;
    if (!slide) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const words = slide.querySelectorAll("[data-echo-word]");
    const meta = slide.querySelector("[data-echo-meta]");
    const tl = gsap.timeline();
    tl.fromTo(
      words,
      { opacity: 0, y: 14, filter: "blur(6px)" },
      {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.028,
      }
    );
    if (meta) {
      tl.fromTo(
        meta,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
        "-=0.4"
      );
    }
    return () => {
      tl.kill();
    };
  }, [active]);

  const current = quotes[active];
  if (!current) return null;

  return (
    <section ref={rootRef} className="section bg-obsidian text-bone">
      <div className="container-site">
        <div className="flex flex-col gap-12">
          {/* Header */}
          <div className="flex flex-col gap-4 max-w-2xl">
            <span className="type-label text-gold">{eyebrow}</span>
            <h2
              className="font-display text-bone"
              style={{
                fontSize: "clamp(1.75rem, 3vw, 2.5rem)",
                fontWeight: 400,
                lineHeight: 1.2,
              }}
            >
              {heading}
            </h2>
          </div>

          {/* Quote */}
          <div ref={slideRef} key={`${active}-${cycle}`} className="max-w-5xl">
            <p
              className="font-display text-bone italic"
              style={{
                fontSize: "clamp(1.75rem, 4vw, 3.25rem)",
                fontWeight: 300,
                lineHeight: 1.25,
                letterSpacing: "-0.01em",
              }}
            >
              <span className="text-gold/80 mr-2">“</span>
              {current.quote.split(" ").map((w, i) => (
                <span key={i} data-echo-word style={{ display: "inline-block", marginRight: "0.24em", willChange: "transform" }}>
                  {w}
                </span>
              ))}
              <span className="text-gold/80">”</span>
            </p>
            <div data-echo-meta className="mt-10 flex flex-col gap-1">
              <span className="type-label text-bone">{current.author}</span>
              {current.project && (
                <span className="type-body-sm text-bone/60">
                  {current.project}
                </span>
              )}
              {current.source && (
                <span className="type-label text-bone/40 mt-2">
                  via {current.source}
                </span>
              )}
            </div>
          </div>

          {/* Pager — bars fill with the rotation timer */}
          {quotes.length > 1 && (
            <div className="flex gap-3 mt-4" role="tablist" aria-label="Testimonials">
              {quotes.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-label={`Show testimonial ${i + 1}`}
                  onClick={() => select(i)}
                  className="relative h-[3px] w-12 overflow-hidden bg-bone/20 hover:bg-bone/35 transition-colors duration-300"
                >
                  {i === active && (
                    <span
                      key={cycle}
                      className="absolute inset-y-0 left-0 bg-gold"
                      style={{
                        animation: `echoFill ${intervalMs}ms linear forwards`,
                      }}
                    />
                  )}
                </button>
              ))}
              <style jsx>{`
                @keyframes echoFill {
                  from { width: 0%; }
                  to { width: 100%; }
                }
                @media (prefers-reduced-motion: reduce) {
                  span[class] { animation: none !important; width: 100%; }
                }
              `}</style>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
