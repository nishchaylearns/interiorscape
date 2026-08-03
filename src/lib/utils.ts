import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Tailwind-aware className merger.
 * Use everywhere instead of template strings.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format a phone number into a tel: link.
 */
export function telLink(phone: string) {
  return `tel:${phone.replace(/[^+\d]/g, "")}`;
}

/**
 * Strip Sanity portable-text-ish blocks to a plain excerpt.
 */
export function excerpt(text: string | undefined, len = 160) {
  if (!text) return "";
  if (text.length <= len) return text;
  return text.slice(0, len).replace(/\s\S*$/, "") + "…";
}

/**
 * Detect whether viewport supports hover (i.e. desktop).
 * For Lenis + custom cursor gating.
 */
export function isHoverDevice() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

/**
 * Reduced motion guard.
 */
export function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
