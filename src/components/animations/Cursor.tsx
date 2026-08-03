"use client";

import { useEffect, useRef } from "react";

/**
 * Cursor — bespoke gold dot with magnetic hover.
 * Desktop only (hover + fine pointer). No-op otherwise.
 */

export function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const supportsHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    if (!supportsHover) return;

    document.documentElement.classList.add("has-cursor");

    const dot = dotRef.current;
    if (!dot) return;

    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    let raf = 0;

    const move = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };

    const loop = () => {
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };

    const enterLink = () => dot.classList.add("is-hover");
    const leaveLink = () => dot.classList.remove("is-hover");

    window.addEventListener("mousemove", move, { passive: true });

    // Delegate hover from a, button, [data-cursor]
    const attach = () => {
      document
        .querySelectorAll("a, button, [data-cursor='hover']")
        .forEach((el) => {
          el.addEventListener("mouseenter", enterLink);
          el.addEventListener("mouseleave", leaveLink);
        });
    };
    attach();

    // Re-attach when DOM mutates (route changes)
    const mo = new MutationObserver(() => attach());
    mo.observe(document.body, { childList: true, subtree: true });

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", move);
      mo.disconnect();
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return <div ref={dotRef} className="cursor-dot" aria-hidden="true" />;
}
