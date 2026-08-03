"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  useNearViewport,
  useIsHydrated,
  webglSupported,
} from "@/lib/hooks/useNearViewport";

/**
 * PaletteSection — The Materials Library.
 *
 * A category bar (Wood, Stone, Metal...) and a grid of tactile swatches
 * that tilt under the pointer. Selecting a sample places it on the Stage —
 * a real-time 3D inspector where the slab turns in studio light and the
 * finish physics (clearcoat porcelain, brushed metal, satin veneer) do the
 * talking. The stage is WebGL, lazy-loaded, and skipped entirely on
 * devices that can't run it — the grid stands alone there.
 */

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// three.js loads only when the library nears the viewport.
const MaterialStage = dynamic(() => import("@/components/three/MaterialStage"), {
  ssr: false,
});

export type SwatchTexture =
  | "wood"
  | "marble"
  | "terrazzo"
  | "metal-brushed"
  | "metal-polished"
  | "metal-matte"
  | "lacquer"
  | "fabric"
  | "leather"
  | "glass";

export type PaletteSwatch = {
  name: string;
  /** Base colour of the material */
  hex: string;
  mood?: string;
  /** How the surface is rendered. Defaults to a flat lacquer. */
  texture?: SwatchTexture;
  /** Secondary colour — veins, grain, weave. */
  accent?: string;
  /** Optional real product photo; overrides the procedural surface. */
  image?: string;
};

export type PaletteCategory = {
  id: string;
  label: string;
  swatches: PaletteSwatch[];
};

type Props = {
  eyebrow?: string;
  heading: string;
  body?: string;
  categories: PaletteCategory[];
};

export function PaletteSection({ eyebrow, heading, body, categories }: Props) {
  const rootRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(categories[0]?.id);
  const [selected, setSelected] = useState<PaletteSwatch | null>(
    categories[0]?.swatches[0] ?? null
  );
  // WebGL decided after hydration (SSR-safe); the stage is additive.
  const hydrated = useIsHydrated();
  const gl = hydrated && webglSupported();
  const nearMount = useNearViewport(rootRef, "500px", true);
  const inView = useNearViewport(rootRef, "100px");

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      gsap.from(root.querySelectorAll("[data-swatch]"), {
        yPercent: 40,
        opacity: 0,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.05,
        scrollTrigger: { trigger: root, start: "top 75%", once: true },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const current = categories.find((c) => c.id === active) ?? categories[0];

  function switchCategory(id: string) {
    setActive(id);
    const cat = categories.find((c) => c.id === id);
    if (cat?.swatches[0]) setSelected(cat.swatches[0]);
  }

  const stageOn = gl && selected;

  return (
    <section ref={rootRef} className="section bg-ink">
      <div className="container-site">
        {/* Header */}
        <div className="flex flex-col gap-5 max-w-3xl">
          {eyebrow && <span className="type-label text-gold">{eyebrow}</span>}
          <h2
            className="type-display-3 text-bone"
            style={{ fontWeight: 400 }}
          >
            {heading}
          </h2>
          {body && (
            <p className="type-body-lg text-bone/75 max-w-2xl">{body}</p>
          )}
        </div>

        {/* Category bar */}
        {categories.length > 1 && (
          <div
            className="mt-10 mb-12 flex gap-2 overflow-x-auto pb-1 -mx-[var(--container-px)] px-[var(--container-px)] md:mx-0 md:px-0"
            role="tablist"
            aria-label="Material categories"
          >
            {categories.map((cat) => {
              const on = cat.id === current?.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  data-cursor="hover"
                  onClick={() => switchCategory(cat.id)}
                  className={[
                    "shrink-0 rounded-full border px-5 py-2.5 type-label transition-all duration-300",
                    on
                      ? "bg-bone text-obsidian border-bone"
                      : "bg-transparent text-bone/60 border-bone/20 hover:border-bone/50 hover:text-bone",
                  ].join(" ")}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Library — grid + (when WebGL allows) the Stage */}
        <div className={stageOn ? "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" : ""}>
          {/* The Stage — sticky on desktop, leading on mobile */}
          {stageOn && (
            <div className="lg:col-span-5 lg:order-2 lg:sticky lg:top-28">
              <div
                className="relative overflow-hidden rounded-[3px] aspect-[4/5] max-h-[560px] w-full"
                style={{
                  background:
                    "radial-gradient(115% 95% at 50% 30%, #1A1611 0%, #0D0C0A 68%, #080807 100%)",
                }}
              >
                {nearMount && (
                  <MaterialStage
                    key={selected.name}
                    swatch={selected}
                    active={inView}
                  />
                )}
                {/* Caption plate */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="type-label text-bone">{selected.name}</span>
                    {selected.mood && (
                      <span
                        className="font-display italic text-gold"
                        style={{ fontSize: "0.95rem" }}
                      >
                        {selected.mood}
                      </span>
                    )}
                  </div>
                  <span className="type-label text-bone/35 whitespace-nowrap">
                    Drag to turn
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Swatch grid — re-keyed per category so it animates in */}
          <div
            key={current?.id}
            className={
              stageOn
                ? "lg:col-span-7 lg:order-1 grid grid-cols-2 sm:grid-cols-3 gap-3 mt-8 lg:mt-0"
                : `grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 ${
                    categories.length > 1 ? "" : "mt-12"
                  }`
            }
          >
            {current?.swatches.map((swatch, i) => (
              <Swatch
                key={`${swatch.name}-${i}`}
                swatch={swatch}
                selected={stageOn ? selected?.name === swatch.name : false}
                onSelect={gl ? () => setSelected(swatch) : undefined}
              />
            ))}
          </div>
        </div>

        <p className="type-body-sm text-stone-muted mt-8 max-w-xl">
          {gl
            ? "A working selection from the studio library. Choose a sample and turn it in the light — brushed and polished answer differently. Hundreds more in store, sourced worldwide."
            : "A working selection from the studio library. Move over a sample to turn it in the light. Hundreds more in store, sourced worldwide."}
        </p>
      </div>
    </section>
  );
}

/** A single tactile, 3D-tilting material sample. */
function Swatch({
  swatch,
  selected = false,
  onSelect,
}: {
  swatch: PaletteSwatch;
  selected?: boolean;
  onSelect?: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [hover, setHover] = useState(false);

  function onMove(e: React.PointerEvent<HTMLButtonElement>) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width; // 0..1
    const py = (e.clientY - r.top) / r.height;
    const ry = (px - 0.5) * 14; // rotateY
    const rx = (0.5 - py) * 14; // rotateX
    el.style.setProperty("--rx", `${rx}deg`);
    el.style.setProperty("--ry", `${ry}deg`);
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
    setHover(true);
  }

  function onEnter() {
    setHover(true);
  }

  function onLeave() {
    const el = ref.current;
    if (!el) return;
    // Flatten the tilt, but leave --mx/--my where the cursor exited so the
    // sheen fades out in place instead of snapping back to centre.
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    setHover(false);
  }

  const surface = swatch.image
    ? `center / cover url(${swatch.image})`
    : textureCss(swatch);
  const sheen = sheenStrength(swatch.texture);
  const light = swatchText(swatch.hex) === "obsidian";

  return (
    <button
      type="button"
      ref={ref}
      data-swatch
      data-cursor="hover"
      onPointerEnter={onEnter}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onClick={onSelect}
      aria-pressed={onSelect ? selected : undefined}
      className="swatch3d aspect-[3/4] relative rounded-[3px] text-left"
      style={
        selected
          ? { outline: "1.5px solid var(--gold, #C4973A)", outlineOffset: 3 }
          : undefined
      }
      aria-label={`${swatch.name}${swatch.mood ? `, ${swatch.mood}` : ""}${onSelect ? ". Select to view in 3D" : ""}`}
    >
      <span className="swatch3d__surface" style={{ background: surface }} />
      <span
        className="swatch3d__sheen"
        style={{
          background: `radial-gradient(circle at var(--mx) var(--my), rgba(255,255,255,${sheen}) 0%, rgba(255,255,255,0) 45%)`,
          opacity: hover ? 1 : 0,
          transition:
            "transform 0.25s cubic-bezier(0.16,1,0.3,1), opacity 0.4s ease",
        }}
      />
      <span className="swatch3d__shade" />
      <span className="swatch3d__label">
        <span
          className="type-label block"
          style={{ color: light ? "#0B0B0B" : "#EDE7DC" }}
        >
          {swatch.name}
        </span>
        {swatch.mood && (
          <span
            className="font-display italic block"
            style={{
              fontSize: "0.9rem",
              color: light ? "rgba(11,11,11,0.75)" : "rgba(237,231,220,0.78)",
            }}
          >
            {swatch.mood}
          </span>
        )}
      </span>

      <style jsx>{`
        .swatch3d {
          --rx: 0deg;
          --ry: 0deg;
          --mx: 50%;
          --my: 50%;
          perspective: 720px;
          overflow: hidden;
          isolation: isolate;
          transition: box-shadow 0.5s cubic-bezier(0.16, 1, 0.3, 1);
          box-shadow: 0 1px 0 rgba(11, 11, 11, 0.06);
        }
        .swatch3d:hover {
          box-shadow: 0 26px 50px -28px rgba(11, 11, 11, 0.55);
          z-index: 2;
        }
        .swatch3d__surface,
        .swatch3d__sheen,
        .swatch3d__shade {
          position: absolute;
          inset: 0;
          border-radius: 3px;
          transform: rotateX(var(--rx)) rotateY(var(--ry));
          transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
          will-change: transform;
        }
        .swatch3d__sheen {
          mix-blend-mode: screen;
          pointer-events: none;
        }
        .swatch3d__shade {
          pointer-events: none;
          background: linear-gradient(
            180deg,
            rgba(11, 11, 11, 0) 52%,
            rgba(11, 11, 11, 0.5) 100%
          );
        }
        .swatch3d__label {
          position: absolute;
          left: 0;
          bottom: 0;
          padding: 1rem;
          z-index: 3;
          display: flex;
          flex-direction: column;
          gap: 0.1rem;
        }
        @media (prefers-reduced-motion: reduce) {
          .swatch3d__surface,
          .swatch3d__sheen,
          .swatch3d__shade {
            transform: none;
            transition: none;
          }
        }
      `}</style>
    </button>
  );
}

/** Specular brightness per surface — polished metal flares, matte barely lifts. */
function sheenStrength(t?: SwatchTexture): number {
  switch (t) {
    case "metal-polished":
      return 0.85;
    case "metal-brushed":
      return 0.4;
    case "metal-matte":
      return 0.14;
    case "lacquer":
      return 0.5;
    case "glass":
      return 0.6;
    case "marble":
      return 0.32;
    case "leather":
      return 0.18;
    case "wood":
      return 0.2;
    case "fabric":
      return 0.1;
    default:
      return 0.28;
  }
}

/** Build a CSS background that reads as the material. */
function textureCss(s: PaletteSwatch): string {
  const base = s.hex;
  const accent = s.accent ?? shade(base, -0.25);
  const lift = shade(base, 0.16);

  switch (s.texture) {
    case "wood":
      return [
        `repeating-linear-gradient(91deg, ${accent}00 0px, ${accent}22 2px, ${accent}00 5px, ${accent}1a 9px)`,
        `linear-gradient(180deg, ${lift} 0%, ${base} 45%, ${shade(base, -0.12)} 100%)`,
      ].join(", ");
    case "marble":
      return [
        `linear-gradient(118deg, transparent 38%, ${accent}55 41%, transparent 43%)`,
        `linear-gradient(126deg, transparent 60%, ${accent}33 63%, transparent 66%)`,
        `radial-gradient(120% 80% at 70% 20%, ${lift} 0%, transparent 55%)`,
        `linear-gradient(160deg, ${lift} 0%, ${base} 100%)`,
      ].join(", ");
    case "terrazzo":
      return [
        `radial-gradient(circle at 22% 30%, ${accent} 0 6px, transparent 7px)`,
        `radial-gradient(circle at 68% 22%, ${shade(base, -0.3)} 0 4px, transparent 5px)`,
        `radial-gradient(circle at 50% 64%, ${accent} 0 5px, transparent 6px)`,
        `radial-gradient(circle at 80% 72%, ${shade(base, -0.18)} 0 4px, transparent 5px)`,
        `radial-gradient(circle at 32% 82%, ${shade(base, 0.2)} 0 5px, transparent 6px)`,
        base,
      ].join(", ");
    case "metal-brushed":
      return [
        `repeating-linear-gradient(180deg, ${shade(base, 0.12)}00 0px, ${shade(base, 0.12)}30 1px, ${shade(base, -0.12)}22 2px, ${shade(base, 0.12)}00 3px)`,
        `linear-gradient(115deg, ${shade(base, -0.2)} 0%, ${lift} 45%, ${base} 60%, ${shade(base, -0.2)} 100%)`,
      ].join(", ");
    case "metal-polished":
      return [
        `linear-gradient(125deg, ${shade(base, -0.35)} 0%, ${shade(base, 0.3)} 38%, #ffffffcc 47%, ${shade(base, 0.3)} 56%, ${base} 72%, ${shade(base, -0.3)} 100%)`,
      ].join(", ");
    case "metal-matte":
      return [
        `radial-gradient(130% 100% at 35% 25%, ${lift} 0%, ${base} 55%, ${shade(base, -0.14)} 100%)`,
      ].join(", ");
    case "fabric":
      return [
        `repeating-linear-gradient(0deg, ${shade(base, -0.14)}33 0px, ${shade(base, -0.14)}33 1px, transparent 1px, transparent 4px)`,
        `repeating-linear-gradient(90deg, ${shade(base, -0.14)}33 0px, ${shade(base, -0.14)}33 1px, transparent 1px, transparent 4px)`,
        `linear-gradient(160deg, ${lift} 0%, ${base} 100%)`,
      ].join(", ");
    case "leather":
      return [
        `radial-gradient(60% 50% at 30% 30%, ${lift}88 0%, transparent 60%)`,
        `radial-gradient(50% 60% at 75% 70%, ${shade(base, -0.2)}66 0%, transparent 60%)`,
        `linear-gradient(150deg, ${base} 0%, ${shade(base, -0.12)} 100%)`,
      ].join(", ");
    case "glass":
      return [
        `repeating-linear-gradient(90deg, ${lift}88 0px, ${base}55 6px, ${shade(base, -0.2)}88 12px, ${lift}88 18px)`,
        `linear-gradient(160deg, ${lift} 0%, ${base} 100%)`,
      ].join(", ");
    case "lacquer":
    default:
      return `linear-gradient(150deg, ${lift} 0%, ${base} 55%, ${shade(base, -0.12)} 100%)`;
  }
}

/** Lighten (amt>0) or darken (amt<0) a hex colour. Returns hex. */
function shade(hex: string, amt: number): string {
  const c = hex.replace("#", "");
  if (c.length < 6) return hex;
  let r = parseInt(c.slice(0, 2), 16);
  let g = parseInt(c.slice(2, 4), 16);
  let b = parseInt(c.slice(4, 6), 16);
  const t = amt < 0 ? 0 : 255;
  const p = Math.abs(amt);
  r = Math.round((t - r) * p + r);
  g = Math.round((t - g) * p + g);
  b = Math.round((t - b) * p + b);
  const h = (n: number) => n.toString(16).padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`;
}

/** "obsidian" if a dark label reads better on this colour, else "bone". */
function swatchText(hex: string): "obsidian" | "bone" {
  const c = hex.replace("#", "");
  if (c.length < 6) return "bone";
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62 ? "obsidian" : "bone";
}
