"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { SafeImage as Image } from "@/components/ui/SafeImage";
import type { WorkProject } from "@/lib/content/projects";

/**
 * WorkDeck — the portfolio as a deck of full-height cards.
 *
 * One project holds the screen at a time. The rest sit behind it in real
 * perspective, each pushed further back and dimmed, so the depth of the
 * archive is visible without a second of it being legible — you can see
 * there is more without being asked to read it.
 *
 * Motion notes:
 *  • Cards are placed by a single `place()` function that maps a card's
 *    offset from the active index to a transform. Advancing just re-runs it
 *    with tweens, so a fast click never leaves a card stranded between two
 *    states the way chained per-transition animations do.
 *  • The front card tilts toward the pointer (rotateX/rotateY, damped).
 *    Small — 5 degrees at the corners — because the point is to suggest the
 *    card is a physical object, not to spin it.
 *  • Photography counter-parallaxes inside its frame as the card moves, so
 *    the image reads as seen *through* the card rather than printed on it.
 *
 * Every project renders a real <Link> at all times — the deck is a
 * presentation layer over a plain list, so crawlers and keyboard users get
 * the whole archive regardless of which card is forward.
 */

type Props = { projects: WorkProject[] };

/** How many cards stay visible behind the active one. */
const DEPTH = 3;

export function WorkDeck({ projects }: Props) {
  const [active, setActive] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imgRefs = useRef<(HTMLDivElement | null)[]>([]);
  const copyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reducedRef = useRef(false);

  const count = projects.length;
  const go = useCallback(
    (dir: number) =>
      setActive((a) => Math.min(count - 1, Math.max(0, a + dir))),
    [count]
  );

  /**
   * Resolve a card's resting transform from its distance to the active
   * card. Cards already passed drop downward and out; cards further back
   * than DEPTH park at the last visible slot so they fade in from depth
   * rather than popping into existence.
   */
  const place = useCallback(
    (offset: number) => {
      const behind = Math.min(Math.max(offset, 0), DEPTH);
      const passed = offset < 0;
      return {
        z: passed ? 240 : -behind * 190,
        y: passed ? 110 : behind * 34,
        scale: passed ? 1.06 : 1 - behind * 0.07,
        opacity: passed || offset > DEPTH ? 0 : 1 - behind * 0.26,
        // Sibling elements are painted in DOM order, not depth order — a
        // translateZ of -570px does not put a card behind its neighbour
        // unless the stack is explicitly ordered. Without this the last
        // project in the list paints on top of the first and every card's
        // title reads through every other one.
        //
        // A card that has been passed travels *toward* the viewer as it
        // fades, so it belongs above the whole stack for the duration of
        // that move, not below it.
        zIndex: passed ? 200 : 100 - behind,
        // Only the front card takes pointer events; the stack behind it is
        // scenery, and a hidden link there would be a keyboard trap.
        pointer: offset === 0,
      };
    },
    []
  );

  // Lay the deck out on mount without animating — the first paint should be
  // the finished arrangement, not a stack collapsing into place.
  useLayoutEffect(() => {
    reducedRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    cardRefs.current.forEach((card, i) => {
      if (!card) return;
      const p = place(i - active);
      gsap.set(card, {
        xPercent: -50,
        yPercent: -50,
        z: p.z,
        y: p.y,
        scale: p.scale,
        opacity: p.opacity,
        zIndex: p.zIndex,
        pointerEvents: p.pointer ? "auto" : "none",
      });
      const copy = copyRefs.current[i];
      if (copy) gsap.set(copy, { opacity: i === active ? 1 : 0 });
    });
    // Intentionally mount-only: subsequent moves are animated below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Animate to the new arrangement whenever the active card changes.
  useEffect(() => {
    const reduced = reducedRef.current;
    cardRefs.current.forEach((card, i) => {
      if (!card) return;
      const offset = i - active;
      const p = place(offset);
      // Stacking order is a discrete fact, not something to interpolate —
      // tweening it would walk the card through fractional z-indexes and
      // briefly stack the deck wrong mid-move. Reorder first, then animate.
      gsap.set(card, { zIndex: p.zIndex });
      gsap.to(card, {
        xPercent: -50,
        yPercent: -50,
        z: p.z,
        y: p.y,
        scale: p.scale,
        opacity: p.opacity,
        pointerEvents: p.pointer ? "auto" : "none",
        duration: reduced ? 0 : 0.95,
        ease: "expo.out",
        // Cards closer to the front lead; the ones behind follow a beat
        // later, which is what makes the stack read as a stack settling
        // rather than a single object sliding.
        delay: reduced ? 0 : Math.min(Math.abs(offset), DEPTH) * 0.045,
        overwrite: "auto",
      });

      // Only the front card shows its title and excerpt. The cards behind
      // contribute depth, not information — leaving their copy up stacks
      // four headlines on top of each other.
      const copy = copyRefs.current[i];
      if (copy) {
        gsap.to(copy, {
          opacity: offset === 0 ? 1 : 0,
          duration: reduced ? 0 : offset === 0 ? 0.7 : 0.3,
          delay: reduced ? 0 : offset === 0 ? 0.3 : 0,
          ease: "power2.out",
          overwrite: "auto",
        });
      }

      // Counter-parallax on the photograph.
      const img = imgRefs.current[i];
      if (img) {
        gsap.to(img, {
          yPercent: offset === 0 ? 0 : offset > 0 ? -4 : 4,
          duration: reduced ? 0 : 1.1,
          ease: "expo.out",
          overwrite: "auto",
        });
      }
    });
  }, [active, place]);

  // Pointer tilt on the front card.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const card = cardRefs.current[active];
    if (!card) return;

    const rx = gsap.quickTo(card, "rotationX", { duration: 0.9, ease: "power3.out" });
    const ry = gsap.quickTo(card, "rotationY", { duration: 0.9, ease: "power3.out" });

    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      ry(nx * 9);
      rx(-ny * 5.5);
    };
    const onLeave = () => {
      ry(0);
      rx(0);
    };

    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    return () => {
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      gsap.to(card, { rotationX: 0, rotationY: 0, duration: 0.5 });
    };
  }, [active]);

  // Keyboard: arrows walk the deck.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); go(1); }
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); go(-1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  // Horizontal drag / swipe.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let startX = 0;
    let down = false;

    const onDown = (e: PointerEvent) => {
      // Let the CTA inside the card handle its own clicks.
      if ((e.target as HTMLElement).closest("a,button")) return;
      down = true;
      startX = e.clientX;
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 70) go(dx < 0 ? 1 : -1);
    };

    stage.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      stage.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [go]);

  const current = projects[active];

  return (
    <section
      className="relative bg-ink select-none"
      aria-roledescription="carousel"
      aria-label="Selected projects"
    >
      <div
        ref={stageRef}
        className="relative h-[78vh] min-h-[520px] md:h-[82vh]"
        style={{ perspective: "1700px", perspectiveOrigin: "50% 42%" }}
      >
        {projects.map((p, i) => {
          const offset = i - active;
          return (
            <div
              key={p.slug}
              ref={(el) => { cardRefs.current[i] = el; }}
              // Centring is GSAP's job, not Tailwind's: a `-translate-y-1/2`
              // class is part of the same `transform` property GSAP rewrites
              // for `y`, so the class would be silently dropped on the first
              // tween. xPercent/yPercent compose with x/y instead of fighting.
              className="absolute left-1/2 top-1/2 w-[min(88vw,1080px)] h-[min(64vh,660px)]"
              style={{ transformStyle: "preserve-3d", willChange: "transform, opacity" }}
              aria-hidden={offset !== 0}
              // Cards behind the front one are decorative duplicates of the
              // list below; hiding them from AT keeps the deck to one
              // announced item at a time.
              inert={offset !== 0 ? true : undefined}
            >
              <div className="relative w-full h-full overflow-hidden bg-stone/20 shadow-[0_60px_120px_-40px_rgba(0,0,0,0.85)]">
                <div
                  ref={(el) => { imgRefs.current[i] = el; }}
                  className="absolute -inset-y-[6%] inset-x-0 will-change-transform"
                >
                  <Image
                    src={p.hero}
                    alt={p.heroAlt}
                    fill
                    sizes="(min-width: 1024px) 1080px, 90vw"
                    priority={i < 2}
                    className="object-cover"
                  />
                </div>

                {/* Legibility scrim, weighted to the lower third */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(9,8,7,0.92) 0%, rgba(9,8,7,0.5) 32%, rgba(9,8,7,0.05) 62%, transparent 100%)",
                  }}
                />

                {/* Card copy */}
                <div
                  ref={(el) => { copyRefs.current[i] = el; }}
                  className="absolute inset-x-0 bottom-0 p-7 md:p-11 flex flex-col gap-4"
                >
                  <span className="type-label text-gold">
                    {p.location} · {p.year}
                  </span>
                  <h2
                    className="font-display text-bone"
                    style={{
                      fontSize: "clamp(1.9rem, 4vw, 3.4rem)",
                      fontWeight: 400,
                      lineHeight: 1.04,
                      letterSpacing: "-0.02em",
                      textShadow: "0 3px 34px rgba(0,0,0,0.6)",
                    }}
                  >
                    {p.title}
                  </h2>
                  <p className="type-body text-bone/75 max-w-xl leading-relaxed hidden md:block">
                    {p.excerpt}
                  </p>
                  <Link
                    href={`/work/${p.slug}`}
                    data-cursor="hover"
                    className="type-label text-bone border-b border-bone/40 pb-1 self-start mt-2 hover:text-gold hover:border-gold transition-colors duration-400"
                  >
                    View project <span className="btn-arrow">→</span>
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="container-site pb-20 md:pb-28 -mt-2">
        <div className="flex items-center justify-between gap-8">
          <div className="flex items-baseline gap-3 tabular-nums">
            <span className="font-display text-gold text-3xl md:text-4xl leading-none">
              {String(active + 1).padStart(2, "0")}
            </span>
            <span className="type-label text-stone-muted">
              / {String(count).padStart(2, "0")}
            </span>
          </div>

          {/* Progress rule — where you are in the archive, at a glance */}
          <div className="hidden md:block flex-1 h-px bg-bone/12 mx-4 relative overflow-hidden">
            <span
              className="absolute inset-y-0 left-0 bg-gold transition-[width] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ width: `${((active + 1) / count) * 100}%` }}
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => go(-1)}
              disabled={active === 0}
              aria-label="Previous project"
              className="deck-nav"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              disabled={active === count - 1}
              aria-label="Next project"
              className="deck-nav"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>

        <p className="type-body-sm text-stone-muted mt-6">
          {current?.typology}
          <span className="mx-2 text-bone/20">·</span>
          Drag, use the arrows, or press ← →
        </p>
      </div>

      <style jsx>{`
        .deck-nav {
          width: 54px;
          height: 54px;
          border-radius: 9999px;
          border: 1px solid rgba(237, 231, 220, 0.22);
          color: #ede7dc;
          font-size: 1.1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          background: transparent;
          cursor: pointer;
          transition: background 0.4s ease, border-color 0.4s ease,
            color 0.4s ease, opacity 0.3s ease, transform 0.4s ease;
        }
        .deck-nav:hover:not(:disabled) {
          background: var(--gold, #c4973a);
          border-color: var(--gold, #c4973a);
          color: #0b0b0b;
          transform: scale(1.06);
        }
        .deck-nav:focus-visible {
          outline: 2px solid var(--gold, #c4973a);
          outline-offset: 3px;
        }
        .deck-nav:disabled {
          opacity: 0.25;
          cursor: default;
        }
      `}</style>
    </section>
  );
}
