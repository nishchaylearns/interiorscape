"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn, telLink } from "@/lib/utils";
import { NAV, SITE } from "@/lib/constants";

/**
 * Nav — top fixed bar.
 *  - Hides on scroll down, reveals on scroll up.
 *  - Goes solid (warm bone, blurred) once scrolled.
 *  - Over the dark home hero it switches to light-on-dark type
 *    with translucent hover pills, so it never melts into the
 *    photograph.
 *  - Mobile: hamburger → full-screen overlay.
 *  - Page links slide the site left/right via the native View
 *    Transitions API, driven manually (see slideNavigate) — the
 *    direction follows the menu order, like moving between rooms.
 */

/** Page order for directional transitions — logo/home first, then the menu. */
const PAGE_ORDER = ["/", "/work", "/studio", "/process", "/contact"];

function pageIndex(path: string | null): number {
  if (!path) return 0;
  if (path === "/") return 0;
  const i = PAGE_ORDER.findIndex(
    (p) => p !== "/" && (path === p || path.startsWith(p + "/"))
  );
  return i === -1 ? 0 : i;
}

/** Slide toward the clicked item: right of current → forward, left → back. */
function navDirection(from: string | null, to: string): "forward" | "back" {
  return pageIndex(to) >= pageIndex(from) ? "forward" : "back";
}

type DocWithVT = Document & {
  startViewTransition?: (update: () => Promise<void>) => {
    ready: Promise<void>;
    updateCallbackDone: Promise<void>;
    finished: Promise<void>;
  };
};

export function Nav() {
  const pathname = usePathname();
  const router = useRouter();

  /**
   * Navigate with a directional slide. We drive the View Transitions
   * API ourselves: snapshot the page, push the route, resolve once the
   * new pathname has committed and painted. The direction is tagged on
   * <html data-page-slide> and picked up by the CSS in globals.css.
   */
  const slideNavigate = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      // Let the browser handle modified clicks (new tab etc.)
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
        return;
      e.preventDefault();
      if (pathname === href) return;

      const doc = document as DocWithVT;
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (!doc.startViewTransition || reduceMotion) {
        router.push(href);
        return;
      }

      document.documentElement.dataset.pageSlide = navDirection(
        pathname,
        href
      );

      const vt = doc.startViewTransition(async () => {
        router.push(href);
        // Resolve once the route has committed — Next syncs the URL
        // right after React commits the new tree, so pathname flipping
        // means the DOM is ready to capture. IMPORTANT: rendering is
        // suppressed while this callback is pending, so rAF never
        // fires here — timers only. Bail after 2.2s so a slow fetch
        // can never wedge the transition.
        await new Promise<void>((resolve) => {
          const t0 = performance.now();
          const tick = () => {
            if (location.pathname === href) {
              setTimeout(resolve, 30); // let the commit fully settle
            } else if (performance.now() - t0 > 2200) {
              resolve();
            } else {
              setTimeout(tick, 16);
            }
          };
          tick();
        });
      });

      const cleanup = () => {
        delete document.documentElement.dataset.pageSlide;
      };
      // ALL THREE transition promises reject when the browser aborts the
      // transition (throttled/background tabs, rapid double-nav) — any one
      // left un-handled surfaces as an unhandled rejection in the dev
      // overlay. Navigation itself still completes fine, so swallow them.
      vt.ready.catch(() => {});
      vt.updateCallbackDone.catch(() => {});
      vt.finished.finally(cleanup).catch(() => {});
      // Safety net in case `finished` never settles (throttled tabs)
      setTimeout(cleanup, 3000);
    },
    [pathname, router]
  );
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const lastYRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y < 80) {
        setHidden(false);
      } else if (y > lastYRef.current + 6) {
        setHidden(true);
      } else if (y < lastYRef.current - 6) {
        setHidden(false);
      }
      lastYRef.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Lock body scroll when menu open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // The whole site now lives on the ink ground — the bar always speaks in
  // light type; scrolling swaps transparency for dark glass.
  const onDark = true;

  return (
    <>
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-50 transition-all duration-500",
          scrolled
            ? "bg-[#141110]/85 backdrop-blur-md border-b border-bone/10"
            : "bg-transparent border-b border-transparent",
          hidden && !menuOpen ? "-translate-y-full" : "translate-y-0"
        )}
        style={{
          ["--nav-h" as string]: "72px",
          viewTransitionName: "site-header",
        }}
      >
        {/* Soft top scrim over the dark hero — taller than the bar so it
            fades into the photo with no hard edge */}
        {onDark && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-obsidian/60 via-obsidian/20 to-transparent"
          />
        )}
        <div className="container-site relative z-10 flex items-center justify-between h-[72px]">
          {/* Wordmark */}
          <Link
            href="/"
            className="group flex items-baseline gap-2"
            aria-label="InteriorScape, Home"
            onClick={(e) => slideNavigate(e, "/")}
          >
            <span
              className={cn(
                "font-display text-[1.75rem] tracking-tight transition-colors duration-500",
                onDark ? "text-bone" : "text-navy"
              )}
              style={{ fontWeight: 500 }}
            >
              Interior<span className="text-gold">Scape</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-2" aria-label="Primary">
            {NAV.map((item) => {
              const active =
                pathname === item.href ||
                pathname?.startsWith(item.href + "/") === true;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={(e) => slideNavigate(e, item.href)}
                  className={cn(
                    "type-label rounded-full px-4 py-2 transition-all duration-300",
                    active
                      ? "text-gold"
                      : onDark
                      ? "text-bone/85 hover:text-bone hover:bg-bone/10 hover:backdrop-blur-sm"
                      : "text-obsidian/75 hover:text-obsidian hover:bg-obsidian/[0.06]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right — phone + CTA */}
          <div className="hidden lg:flex items-center gap-5">
            <a
              href={telLink(SITE.phone)}
              className={cn(
                "type-label transition-colors duration-300 link-underline",
                onDark
                  ? "text-bone/70 hover:text-bone"
                  : "text-obsidian/70 hover:text-obsidian"
              )}
            >
              {SITE.phoneDisplay}
            </a>
            <Link
              href="/contact"
              onClick={(e) => slideNavigate(e, "/contact")}
              className={cn(
                "btn-lux type-label px-5 py-2.5 border transition-all duration-300",
                onDark
                  ? "border-bone/35 text-bone hover:bg-bone/10 hover:border-bone/60 hover:backdrop-blur-sm"
                  : "border-obsidian/30 text-obsidian hover:bg-obsidian hover:text-bone hover:border-obsidian"
              )}
            >
              Book a Visit
            </Link>
          </div>

          {/* Mobile menu trigger */}
          <button
            type="button"
            className="lg:hidden flex flex-col items-end gap-1.5 p-2 -mr-2"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span
              className={cn(
                "block h-px transition-all duration-300",
                onDark && !menuOpen ? "bg-bone" : "bg-obsidian",
                menuOpen ? "w-6 translate-y-[3px] rotate-45" : "w-6"
              )}
            />
            <span
              className={cn(
                "block h-px transition-all duration-300",
                onDark && !menuOpen ? "bg-bone" : "bg-obsidian",
                menuOpen ? "w-6 -translate-y-[4px] -rotate-45" : "w-4"
              )}
            />
          </button>
        </div>
      </header>

      {/* Mobile overlay */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-obsidian text-bone lg:hidden",
          "transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
          menuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        )}
        aria-hidden={!menuOpen}
      >
        <div className="container-site pt-[120px] pb-12 h-full flex flex-col">
          <nav className="flex-1 flex flex-col gap-6" aria-label="Mobile">
            {NAV.map((item, i) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => slideNavigate(e, item.href)}
                className={cn(
                  "type-display-3 text-bone hover:text-gold transition-colors",
                  "border-b border-bone/12 pb-4"
                )}
                style={{
                  transitionDelay: menuOpen ? `${i * 60}ms` : "0ms",
                  transform: menuOpen ? "translateY(0)" : "translateY(24px)",
                  opacity: menuOpen ? 1 : 0,
                  transitionProperty: "transform, opacity, color",
                  transitionDuration: "700ms",
                  transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)",
                }}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-8 space-y-3 text-bone/70">
            <a
              href={telLink(SITE.phone)}
              className="block type-body-sm tracking-wide"
            >
              {SITE.phoneDisplay}
            </a>
            <a
              href={`mailto:${SITE.email}`}
              className="block type-body-sm tracking-wide"
            >
              {SITE.email}
            </a>
            <p className="type-label text-bone/50">
              {SITE.address.line1} · {SITE.address.city}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
