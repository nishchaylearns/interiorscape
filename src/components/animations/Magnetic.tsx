"use client";

import { useEffect, useRef } from "react";

/**
 * Magnetic — a pointer-attracted wrapper for CTAs and pill buttons.
 *
 * Within its bounds the child leans toward the cursor; on leave it eases
 * home on a soft spring. The pull is deliberately shallow (a few px) —
 * furniture-hardware weight, not a fairground magnet. Desktop pointers
 * only; a no-op for touch and prefers-reduced-motion.
 */

type Props = {
  children: React.ReactNode;
  /** 0..1 — how far the child leans toward the cursor. */
  strength?: number;
  className?: string;
};

export function Magnetic({ children, strength = 0.25, className }: Props) {
  const wrapRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduceMotion) return;

    let raf = 0;
    let tx = 0, ty = 0; // target
    let cx = 0, cy = 0; // current

    const loop = () => {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
      if (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = 0;
      }
    };

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = (e.clientX - (r.left + r.width / 2)) * strength;
      ty = (e.clientY - (r.top + r.height / 2)) * strength;
      kick();
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      kick();
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [strength]);

  return (
    <span ref={wrapRef} className={className} style={{ display: "inline-block", willChange: "transform" }}>
      {children}
    </span>
  );
}
