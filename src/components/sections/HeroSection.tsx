"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * HeroSection — the door-handle scene.
 *
 * A real bronze lever on dark timber, photographed with light
 * raking in from the right. The headline sits high over the dark
 * band, the tagline and actions sit low, and a soft gold halo
 * breathes behind the handle. On scroll the halo travels along
 * the lever and slips off the bottom of the frame.
 */

type Props = {
  eyebrow?: string;
  word: string;
  tagline: string;
  image?: string;
};

export function HeroSection({
  eyebrow = "Residential Interiors · Dubai",
  word,
  tagline,
  image = "/images/hero/handle.jpg",
}: Props) {
  const rootRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const topBoxRef = useRef<HTMLDivElement>(null);
  const bottomBoxRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let cleanupPointer: (() => void) | undefined;

    const ctx = gsap.context(() => {
      // Intro reveal — runs once the preloader has left
      const start = () => {
        if (reduceMotion) return;
        gsap.set([topBoxRef.current, bottomBoxRef.current, cueRef.current], {
          opacity: 0,
        });
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.from(photoRef.current, { scale: 1.07, duration: 2.4 })
          .from(haloRef.current, { opacity: 0, duration: 1.8 }, "-=2.0")
          .to(topBoxRef.current, { opacity: 1, duration: 1.2 }, "-=1.8")
          .from(
            topBoxRef.current?.children ?? [],
            { y: 26, opacity: 0, duration: 1.1, stagger: 0.12 },
            "<"
          )
          .to(bottomBoxRef.current, { opacity: 1, duration: 1.1 }, "-=0.7")
          .from(
            bottomBoxRef.current?.children ?? [],
            { y: 20, opacity: 0, duration: 1.0, stagger: 0.12 },
            "<"
          )
          .to(cueRef.current, { opacity: 1, duration: 0.8 }, "-=0.5");
      };

      if (!document.body.classList.contains("preloading")) {
        start();
      } else {
        const observer = new MutationObserver(() => {
          if (!document.body.classList.contains("preloading")) {
            observer.disconnect();
            start();
          }
        });
        observer.observe(document.body, {
          attributes: true,
          attributeFilter: ["class"],
        });
      }

      if (reduceMotion) return;

      // Slow breathing on the halo — light, not neon
      gsap.to(haloRef.current, {
        scale: 1.07,
        opacity: 0.9,
        duration: 3.8,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });

      // On scroll: the halo walks along the lever (right and down)
      // and leaves the frame; the photo drifts; the text lifts away.
      gsap.fromTo(
        haloRef.current,
        { top: "51%", left: "29%" },
        {
          top: "135%",
          left: "36%",
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        }
      );

      gsap.to(photoRef.current, {
        yPercent: 7,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });

      // Mouse-depth parallax — the photo, halo and type sit on different
      // planes, so the scene has physical depth before you even scroll.
      // quickTo keeps it on GSAP's ticker; xPercent/xy don't fight the
      // scroll tweens above because they animate different properties.
      const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      if (fine) {
        const photoX = gsap.quickTo(photoRef.current, "x", { duration: 1.1, ease: "power3.out" });
        const photoY2 = gsap.quickTo(photoRef.current, "y", { duration: 1.1, ease: "power3.out" });
        const haloX = gsap.quickTo(haloRef.current, "x", { duration: 0.9, ease: "power3.out" });
        const haloY = gsap.quickTo(haloRef.current, "y", { duration: 0.9, ease: "power3.out" });
        const topX = gsap.quickTo(topBoxRef.current, "x", { duration: 1.4, ease: "power3.out" });
        const bottomX = gsap.quickTo(bottomBoxRef.current, "x", { duration: 1.4, ease: "power3.out" });

        const onPointer = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5; // -0.5..0.5
          const ny = e.clientY / window.innerHeight - 0.5;
          photoX(nx * -14);
          photoY2(ny * -10);
          haloX(nx * 26);
          haloY(ny * 20);
          topX(nx * 8);
          bottomX(nx * 5);
        };
        window.addEventListener("pointermove", onPointer, { passive: true });
        // gsap.context cleanup won't remove window listeners — do it ourselves
        cleanupPointer = () => window.removeEventListener("pointermove", onPointer);
      }

      // Scrub both ways: explicit from/to endpoints so the text fades
      // out on the way down AND returns on the way up. immediateRender
      // false keeps the intro fade-in from being clobbered at load.
      gsap.fromTo(
        [topBoxRef.current, bottomBoxRef.current],
        { yPercent: 0, opacity: 1 },
        {
          yPercent: -16,
          opacity: 0,
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom 35%",
            scrub: 0.6,
          },
        }
      );
    }, root);

    return () => {
      cleanupPointer?.();
      ctx.revert();
    };
  }, []);

  return (
    <section ref={rootRef} className="hero-scene">
      {/* The photograph */}
      <div ref={photoRef} className="hero-photo">
        <Image
          src={image}
          alt="A bronze door lever on dark timber, lit by warm light from the right"
          fill
          priority
          sizes="100vw"
          quality={88}
        />
      </div>

      {/* Scrims & warm light */}
      <div className="hero-scrim" />
      <div className="hero-light" />

      {/* Travelling gold halo, breathing behind the lever */}
      <div ref={haloRef} className="hero-halo" />

      {/* Content — headline high, tagline low */}
      <div
        className="container-site relative z-[6] min-h-[100svh] flex flex-col justify-between text-center"
        style={{
          paddingTop: "calc(var(--nav-h) + clamp(3.5rem, 9vh, 7rem))",
          paddingBottom: "clamp(7rem, 16vh, 10rem)",
        }}
      >
        <div ref={topBoxRef} className="hero-box flex flex-col items-center gap-5">
          <span className="type-label text-gold">{eyebrow}</span>
          <h1
            className="type-display-1 text-bone max-w-4xl mx-auto"
            style={{ fontWeight: 300 }}
          >
            {word}
          </h1>
        </div>

        <div
          ref={bottomBoxRef}
          className="hero-box flex flex-col items-center gap-7"
        >
          <p className="type-body-lg text-bone/80 max-w-xl mx-auto">{tagline}</p>
        </div>
      </div>

      {/* Scroll cue — mouse icon with dropping dot; hidden on short screens */}
      <div
        ref={cueRef}
        className="hero-cue absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex-col items-center gap-3"
      >
        {/* Mouse outline */}
        <div style={{
          width: 22,
          height: 35,
          border: "1px solid rgba(237,231,220,0.3)",
          borderRadius: 11,
          display: "flex",
          justifyContent: "center",
          paddingTop: 6,
          flexShrink: 0,
        }}>
          {/* Dropping dot */}
          <div style={{
            width: 2,
            height: 7,
            background: "var(--gold)",
            borderRadius: 1,
            animation: "mouseDot 2.2s ease-in-out infinite",
          }} />
        </div>
        <span style={{
          fontFamily: "var(--font-body)",
          fontSize: "0.55rem",
          letterSpacing: "0.28em",
          textTransform: "uppercase",
          color: "rgba(237,231,220,0.35)",
        }}>
          Scroll
        </span>
      </div>

    </section>
  );
}
