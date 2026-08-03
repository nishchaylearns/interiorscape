"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * ScrollReveal — drop-in wrapper that adds `.is-visible` when the element
 * enters the viewport. Pair with CSS classes that key off `.is-visible`.
 *
 *   <ScrollReveal className="reveal">
 *     <h2>Heading</h2>
 *   </ScrollReveal>
 *
 * Or with delayed/staggered children:
 *
 *   <ScrollReveal stagger>
 *     <p className="reveal">Line 1</p>
 *     <p className="reveal">Line 2</p>
 *   </ScrollReveal>
 */

type Props = {
  children: ReactNode;
  className?: string;
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
  stagger?: boolean;
  staggerMs?: number;
};

export function ScrollReveal({
  children,
  className,
  threshold = 0.18,
  rootMargin = "0px 0px -10% 0px",
  once = true,
  stagger = false,
  staggerMs = 90,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof window === "undefined") return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduceMotion) {
      el.classList.add("is-visible");
      if (stagger) {
        Array.from(el.children).forEach((child) =>
          (child as HTMLElement).classList.add("is-visible")
        );
      }
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            target.classList.add("is-visible");

            if (stagger) {
              Array.from(target.children).forEach((child, i) => {
                window.setTimeout(() => {
                  (child as HTMLElement).classList.add("is-visible");
                }, i * staggerMs);
              });
            }

            if (once) io.unobserve(target);
          } else if (!once) {
            (entry.target as HTMLElement).classList.remove("is-visible");
          }
        }
      },
      { threshold, rootMargin }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [threshold, rootMargin, once, stagger, staggerMs]);

  return (
    <div ref={ref} className={cn(className)}>
      {children}
    </div>
  );
}
