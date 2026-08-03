"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";

/**
 * useNearViewport — true once the element approaches the viewport.
 *
 * Drives lazy mounting and frameloop gating for the WebGL scenes: a canvas
 * only exists (and only renders frames) while its section is near view, so
 * scrolling the rest of the site costs nothing.
 *
 * `once` keeps the value latched after first approach — used for mounting
 * (so a scene never unmounts mid-scroll) — while the live value gates the
 * render loop.
 */
export function useNearViewport<T extends Element>(
  ref: RefObject<T | null>,
  margin = "400px",
  once = false
): boolean {
  const [near, setNear] = useState(false);
  const observedRef = useRef<Element | null>(null);
  const ioRef = useRef<IntersectionObserver | null>(null);
  const latchedRef = useRef(false);

  // Deliberately no dependency array. A ref object's identity never changes,
  // so a deps-based effect would attach the observer once and keep watching
  // that first node forever — but sections here legitimately swap their root
  // element (DoorPassage renders a plain <section> until it knows the device
  // can handle WebGL, then a 300vh <div>). The observer would be left holding
  // a detached node that can never intersect, and the scene would never
  // mount. Running every render and diffing the element is what makes the
  // hook safe for a root that changes identity.
  const marginRef = useRef(margin);

  useEffect(() => {
    if (latchedRef.current) return;
    const el = ref.current;
    if (el === observedRef.current && margin === marginRef.current) return;

    ioRef.current?.disconnect();
    observedRef.current = el;
    marginRef.current = margin;
    if (!el) return;

    // No IntersectionObserver (ancient browser) → stays false; the 3D
    // layers simply never mount there. Graceful degradation, not a bug.
    if (typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          if (once) {
            latchedRef.current = true;
            io.disconnect();
          }
        } else if (!once) {
          setNear(false);
        }
      },
      { rootMargin: margin }
    );
    io.observe(el);
    ioRef.current = io;
  });

  useEffect(() => () => ioRef.current?.disconnect(), []);

  return near;
}

/** True when the device can run WebGL — the gate for progressive 3D. */
let glCache: boolean | null = null;
export function webglSupported(): boolean {
  if (typeof window === "undefined") return false;
  if (glCache !== null) return glCache;
  try {
    const c = document.createElement("canvas");
    glCache = !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    glCache = false;
  }
  return glCache;
}

const emptySubscribe = () => () => {};

/**
 * useIsHydrated — false during SSR and the hydration render, true after.
 * The lint-clean way to gate client-capability branches (WebGL, matchMedia)
 * without a setState-in-effect cascade.
 */
export function useIsHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
