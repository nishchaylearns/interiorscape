"use client";

import { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SafeImage as Image } from "@/components/ui/SafeImage";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * HaloEffect — "the detail".
 *
 * A clean project photograph with a few numbered markers on the points of
 * interest. Hover lifts a marker; clicking it opens a small card with the
 * detail, positioned beside the marker. Only one card is open at a time, so
 * the cards never collide on top of the photo.
 */

export type HaloPoint = {
  id: string;
  x: number; // % from left
  y: number; // % from top
  label: string;
  detail?: string;
  align?: "tl" | "tr" | "bl" | "br";
};

type Props = {
  eyebrow?: string;
  heading: string;
  image: string | StaticImageData;
  imageAlt: string;
  points: HaloPoint[];
};

export function HaloEffect({
  eyebrow,
  heading,
  image,
  imageAlt,
  points,
}: Props) {
  const rootRef = useRef<HTMLElement>(null);
  const imgWrapRef = useRef<HTMLDivElement>(null);
  const markerRefs = useRef<HTMLButtonElement[]>([]);
  const [openId, setOpenId] = useState<string | null>(points[0]?.id ?? null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      // Markers are VISIBLE by default (see CSS). We only hide-then-reveal
      // them via `from` with immediateRender:false — so the pre-hidden state
      // is applied at the moment the trigger fires, never before. If the
      // trigger misfires (the pinned 280vh hero above shifts ScrollTrigger's
      // scroll math), the markers simply stay visible instead of being
      // stuck at scale 0 forever. Enhancement, not a gate.
      gsap.from(markerRefs.current, {
        scale: 0,
        opacity: 0,
        duration: 0.7,
        ease: "back.out(1.7)",
        stagger: 0.14,
        immediateRender: false,
        scrollTrigger: { trigger: root, start: "top 75%", once: true },
      });

      // Gentle, restrained parallax on the image only.
      gsap.to(imgWrapRef.current, {
        yPercent: -5,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8,
        },
      });
    }, root);

    return () => ctx.revert();
  }, [points]);

  return (
    <section ref={rootRef} className="section bg-ink">
      <div className="container-site">
        {(eyebrow || heading) && (
          <div className="flex flex-col gap-5 mb-14 max-w-3xl">
            {eyebrow && <span className="type-label text-gold">{eyebrow}</span>}
            <h2
              className="type-display-3 text-bone"
              style={{ fontWeight: 400 }}
            >
              {heading}
            </h2>
          </div>
        )}

        {/* Stage: image is clipped + parallaxed; markers/cards live in an
            un-clipped overlay so an open card never gets cut off. */}
        <div className="relative w-full aspect-[16/10]">
          <div
            ref={imgWrapRef}
            className="absolute inset-0 overflow-hidden bg-stone/30 will-change-transform"
          >
            <Image
              src={image}
              alt={imageAlt}
              fill
              sizes="(min-width: 1024px) 1200px, 100vw"
              className="object-cover"
            />
          </div>

          <div className="absolute inset-0">
            {points.map((p, i) => {
              const open = openId === p.id;
              const align = p.align ?? "tr";
              const off = 30;
              const xOff = align.includes("r") ? off : -off;
              const yOff = align.includes("b") ? off : -off;
              const tX = align.includes("r") ? "0%" : "-100%";
              const tY = align.includes("b") ? "0%" : "-100%";

              return (
                <div key={p.id}>
                  {/* Marker */}
                  <button
                    type="button"
                    ref={(el) => {
                      if (el) markerRefs.current[i] = el;
                    }}
                    onClick={() => setOpenId(open ? null : p.id)}
                    aria-expanded={open}
                    aria-label={`${p.label} — show detail`}
                    className={`halo-marker ${open ? "is-open" : ""}`}
                    style={{ left: `${p.x}%`, top: `${p.y}%` }}
                  >
                    <span className="halo-marker__num">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </button>

                  {/* Card — only the open one renders */}
                  {open && p.detail && (
                    <div
                      className="halo-card"
                      style={{
                        left: `${p.x}%`,
                        top: `${p.y}%`,
                        marginLeft: `${xOff}px`,
                        marginTop: `${yOff}px`,
                        transform: `translate(${tX}, ${tY})`,
                      }}
                    >
                      <span className="halo-card__index">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div className="flex flex-col gap-2">
                        <span className="type-label text-gold">{p.label}</span>
                        {/* The card is light paper — its body text stays dark
                            even on the dark site theme */}
                        <span className="type-body-sm text-obsidian/80 leading-relaxed">
                          {p.detail}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <p className="type-body-sm text-stone-muted mt-6">
          Tap a marker to read the detail.
        </p>
      </div>

      <style jsx>{`
        .halo-marker {
          position: absolute;
          transform: translate(-50%, -50%);
          width: 40px;
          height: 40px;
          border-radius: 9999px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(11, 11, 11, 0.55);
          border: 1px solid rgba(196, 151, 58, 0.85);
          backdrop-filter: blur(2px);
          cursor: pointer;
          z-index: 4;
          transition: background 0.3s ease, transform 0.3s ease,
            box-shadow 0.3s ease;
        }
        .halo-marker:hover,
        .halo-marker:focus-visible {
          background: var(--gold);
          box-shadow: 0 0 0 6px rgba(196, 151, 58, 0.18);
          outline: none;
        }
        .halo-marker:hover .halo-marker__num,
        .halo-marker:focus-visible .halo-marker__num {
          color: #0b0b0b;
        }
        .halo-marker.is-open {
          background: var(--gold);
          box-shadow: 0 0 0 6px rgba(196, 151, 58, 0.22);
        }
        .halo-marker.is-open .halo-marker__num {
          color: #0b0b0b;
        }
        .halo-marker__num {
          font-family: var(--font-inter), system-ui, sans-serif;
          font-size: 0.8rem;
          font-weight: 500;
          letter-spacing: 0.04em;
          color: #f5efe3;
          transition: color 0.3s ease;
        }
        .halo-card {
          position: absolute;
          z-index: 5;
          display: flex;
          gap: 1rem;
          align-items: flex-start;
          width: max-content;
          max-width: 300px;
          background: rgba(248, 245, 240, 0.96);
          backdrop-filter: blur(10px);
          padding: 1.25rem 1.45rem 1.35rem;
          border-radius: 4px;
          box-shadow: 0 22px 50px -24px rgba(11, 11, 11, 0.6),
            0 1px 0 rgba(196, 151, 58, 0.45);
          animation: haloCardIn 420ms cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        @keyframes haloCardIn {
          from {
            opacity: 0;
            transform-origin: center;
          }
        }
        .halo-card__index {
          font-family: var(--font-display);
          font-size: 1.7rem;
          line-height: 1;
          color: var(--gold);
          font-weight: 400;
          padding-top: 0.05rem;
        }
      `}</style>
    </section>
  );
}
