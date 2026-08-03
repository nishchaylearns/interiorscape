"use client";

import { useEffect, useRef } from "react";

/**
 * Grain — procedural film-grain canvas overlay.
 *
 * Sits over the entire viewport at low opacity. Regenerates noise every
 * few frames so it feels alive — the texture you see on cartier.com and
 * unveil.fr. Fixed position, pointer-events none, z-index just below nav.
 */

export function Grain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (typeof window === "undefined") return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 200;
    const H = 200;
    canvas.width = W;
    canvas.height = H;

    let frame = 0;
    let raf = 0;

    const render = () => {
      // Only redraw every 3rd frame for perf
      if (frame % 3 === 0) {
        const imageData = ctx.createImageData(W, H);
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
          const v = Math.random() * 255;
          data[i] = v;
          data[i + 1] = v;
          data[i + 2] = v;
          data[i + 3] = 20; // alpha — subtle
        }
        ctx.putImageData(imageData, 0, 0);
      }
      frame++;
      raf = requestAnimationFrame(render);
    };

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) {
      // Static noise — render once
      const imageData = ctx.createImageData(W, H);
      const data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        const v = Math.random() * 255;
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 18;
      }
      ctx.putImageData(imageData, 0, 0);
    } else {
      raf = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 40,
        opacity: 0.5,
        mixBlendMode: "overlay",
        imageRendering: "pixelated",
      }}
    />
  );
}
