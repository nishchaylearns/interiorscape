"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";
import { SafeImage as Image } from "@/components/ui/SafeImage";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * ProjectTile — the building block of /work.
 *
 *  - Entrance: the frame uncovers from the bottom edge upward while the
 *    photograph inside settles down out of an oversize scale and the card
 *    itself rises. Three counter-moving parts at slightly different speeds
 *    is what separates "expensive" from "a slide transition". Neighbours
 *    stagger off `index` so a row arrives one tile at a time.
 *  - Image fills card and drifts on scroll (inner parallax), so each tile
 *    reads as a window into the home rather than a flat card.
 *  - A gold "View" chip trails the cursor inside the frame — the tile
 *    answers the pointer the way a handle answers a hand.
 *  - Whole tile is a single tap target.
 *  - Variants: "default" (4:5), "tall" (3:4), "wide" (16:10), "square".
 */

type Variant = "default" | "tall" | "wide" | "square";

const aspectClasses: Record<Variant, string> = {
  default: "aspect-[4/5]",
  tall: "aspect-[3/4]",
  wide: "aspect-[16/10]",
  square: "aspect-square",
};

type Props = {
  slug: string;
  title: string;
  image: string;
  imageAlt: string;
  location?: string;
  year?: number | string;
  typology?: string;
  variant?: Variant;
  className?: string;
  priority?: boolean;
  /** Position in the grid — drives the entrance stagger within a row. */
  index?: number;
};

export function ProjectTile({
  slug,
  title,
  image,
  imageAlt,
  location,
  year,
  typology,
  variant = "default",
  className,
  priority = false,
  index = 0,
}: Props) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const scaleRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const chipRef = useRef<HTMLSpanElement>(null);

  // Entrance. useLayoutEffect so the "from" state is painted before the
  // browser's first frame — a useEffect here would flash the finished tile
  // for one frame before hiding it again.
  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      // Row-relative delay: the grid is two columns from md up, so
      // alternating 0 / 0.22s makes a row land left-then-right rather than
      // as a pair. On a single column the tiles are already separated by
      // scroll and the offset just reads as breath.
      const delay = (index % 2) * 0.22;

      // Deliberately NOT a ScrollTrigger. These triggers are built at
      // hydration, while the hero is still preloading the frames that will
      // later pin it and add ~2700px to the document. Measured against that
      // shorter page the tiles sit well above the trigger line, so a
      // `once: true` ScrollTrigger fired them immediately — the whole
      // reveal played out while the visitor was still looking at the hero,
      // and scrolling down found four tiles already open. An
      // IntersectionObserver reports real geometric visibility and cannot
      // be wrong about it, whatever the document does afterwards.
      const tl = gsap.timeline({ defaults: { ease: "expo.out" }, paused: true, delay });

      tl.fromTo(
        frameRef.current,
        { clipPath: "inset(100% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1.45 },
        0
      )
        .fromTo(
          scaleRef.current,
          { scale: 1.16 },
          { scale: 1, duration: 1.9, ease: "power3.out" },
          0
        )
        .fromTo(card, { y: 46 }, { y: 0, duration: 1.5 }, 0)
        .fromTo(
          captionRef.current,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 1.1 },
          0.42
        );

      // No IntersectionObserver (ancient browser) → show the tile rather
      // than leave it behind a closed clip-path forever.
      if (typeof IntersectionObserver === "undefined") {
        tl.progress(1);
        return;
      }

      const io = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          io.disconnect();
          tl.play();
        },
        // Bottom margin pulled in so a tile starts opening once it is
        // properly into the viewport, not the instant its top edge clips
        // the fold — the equivalent of the old "top 88%".
        { rootMargin: "0px 0px -12% 0px" }
      );
      io.observe(card);

      return () => io.disconnect();
    }, card);
    return () => ctx.revert();
  }, [index]);

  // Inner parallax — the photo travels slower than the frame.
  useEffect(() => {
    const frame = frameRef.current;
    const inner = innerRef.current;
    if (!frame || !inner) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        inner,
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: frame,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.4,
          },
        }
      );
    }, frame);
    return () => ctx.revert();
  }, []);

  // Cursor-trailing chip — fine pointers only; touch keeps the tap target.
  useEffect(() => {
    const frame = frameRef.current;
    const chip = chipRef.current;
    if (!frame || !chip) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine) return;

    const x = gsap.quickTo(chip, "x", { duration: 0.5, ease: "power3.out" });
    const y = gsap.quickTo(chip, "y", { duration: 0.5, ease: "power3.out" });

    const onMove = (e: PointerEvent) => {
      const r = frame.getBoundingClientRect();
      x(e.clientX - r.left);
      y(e.clientY - r.top);
    };
    const onEnter = (e: PointerEvent) => {
      const r = frame.getBoundingClientRect();
      gsap.set(chip, { x: e.clientX - r.left, y: e.clientY - r.top });
      gsap.to(chip, { opacity: 1, scale: 1, duration: 0.45, ease: "expo.out" });
    };
    const onLeave = () => {
      gsap.to(chip, { opacity: 0, scale: 0.6, duration: 0.35, ease: "power2.in" });
    };

    frame.addEventListener("pointermove", onMove);
    frame.addEventListener("pointerenter", onEnter);
    frame.addEventListener("pointerleave", onLeave);
    return () => {
      frame.removeEventListener("pointermove", onMove);
      frame.removeEventListener("pointerenter", onEnter);
      frame.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <Link
      ref={cardRef}
      href={`/work/${slug}`}
      className={cn("group block", className)}
      data-cursor="hover"
    >
      <div
        ref={frameRef}
        className={cn(
          "relative overflow-hidden bg-stone/30",
          aspectClasses[variant]
        )}
      >
        {/* Oversized inner wrap gives the parallax room to travel
            without exposing the frame edges. */}
        <div ref={innerRef} className="absolute -inset-y-[8%] inset-x-0">
          {/* Separate scale layer so the entrance settle and the scroll
              parallax never write to the same transform. */}
          <div ref={scaleRef} className="absolute inset-0 will-change-transform">
            <Image
              src={image}
              alt={imageAlt}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              priority={priority}
              className={cn(
                "object-cover transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]",
                "group-hover:scale-[1.04]"
              )}
            />
          </div>
        </div>
        {/* Hover veil */}
        <div className="absolute inset-0 bg-obsidian/0 group-hover:bg-obsidian/15 transition-colors duration-500" />
        {/* Cursor-trailing chip (desktop) */}
        <span
          ref={chipRef}
          className="pointer-events-none absolute top-0 left-0 z-10 hidden md:inline-flex items-center gap-1.5 opacity-0"
          style={{ transform: "translate(-50%, -50%) scale(0.6)" }}
        >
          <span className="type-label text-obsidian bg-bone/90 backdrop-blur-sm rounded-full px-4 py-2 whitespace-nowrap shadow-[0_10px_30px_-12px_rgba(11,11,11,0.5)]">
            View →
          </span>
        </span>
        {/* Static chip (touch) */}
        <div className="md:hidden absolute bottom-4 left-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-500">
          <span className="type-label text-bone bg-obsidian/70 backdrop-blur-sm px-3 py-1.5">
            View Project →
          </span>
        </div>
      </div>

      {/* Caption */}
      <div
        ref={captionRef}
        className="mt-5 flex items-start justify-between gap-6"
      >
        <div className="flex flex-col gap-1">
          <h3
            className="font-display text-bone leading-tight"
            style={{
              fontSize: "clamp(1.25rem, 1.8vw, 1.625rem)",
              fontWeight: 400,
              letterSpacing: "-0.01em",
            }}
          >
            {title}
          </h3>
          {(location || typology) && (
            <span className="type-body-sm text-stone-muted">
              {[location, typology].filter(Boolean).join(" · ")}
            </span>
          )}
        </div>
        {year && (
          <span className="type-label text-stone-muted shrink-0 mt-1">
            {year}
          </span>
        )}
      </div>
    </Link>
  );
}
