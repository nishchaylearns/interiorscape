"use client";

import { useEffect, useRef, useState } from "react";
import { SITE } from "@/lib/constants";

/**
 * FloatingContact — a quiet contact speed-dial.
 *
 * One round button, bottom-right. On hover (desktop) or tap (touch) it fans
 * out the ways to reach the studio: WhatsApp, call, Instagram, the map. No
 * chatbot, no AI — just the fastest route to a real person.
 */

type Action = {
  id: string;
  label: string;
  href: string;
  bg: string;
  icon: React.ReactNode;
  external?: boolean;
};

const wa = SITE.whatsapp.replace(/[^\d]/g, "");

const ACTIONS: Action[] = [
  {
    id: "whatsapp",
    label: "WhatsApp",
    href: `https://wa.me/${wa}`,
    bg: "#25D366",
    external: true,
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.946C.16 5.335 5.495 0 12.05 0a11.817 11.817 0 018.413 3.488 11.824 11.824 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zM6.597 20.13c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.86 9.86 0 001.519 5.26l-.999 3.648 3.969-1.42zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
      </svg>
    ),
  },
  {
    id: "call",
    label: "Call us",
    href: `tel:${SITE.phone.replace(/\s/g, "")}`,
    bg: "#1E3A5F",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0122 16.92z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "instagram",
    label: "Instagram",
    href: SITE.social.instagram,
    bg: "#C13584",
    external: true,
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    id: "maps",
    label: "Find us",
    href: SITE.address.maps,
    bg: "#C4973A",
    external: true,
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  },
];

export function FloatingContact() {
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);

  // Intent, not proximity. Opening on the first pixel of hover made the
  // panel fire whenever the cursor drifted past the corner on its way
  // somewhere else; a short dwell requirement means it only opens when
  // someone actually stops on the button. Closing waits longer than it
  // opens so crossing the gap between button and icons doesn't dismiss it.
  const openAfter = (ms: number, next: boolean) => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setOpen(next), ms);
  };
  const cancelHover = () => window.clearTimeout(hoverTimer.current);

  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  // Stay hidden until the door preloader has finished.
  useEffect(() => {
    if (!document.body.classList.contains("preloading")) {
      setReady(true);
      return;
    }
    const obs = new MutationObserver(() => {
      if (!document.body.classList.contains("preloading")) {
        setReady(true);
        obs.disconnect();
      }
    });
    obs.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  // Close when tapping outside (touch devices).
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="fc"
      style={{ viewTransitionName: "floating-contact" }}
      data-ready={ready}
      data-open={open}
      aria-hidden={!ready}
      onMouseLeave={() => openAfter(260, false)}
    >
      <ul className="fc-actions" onMouseEnter={cancelHover}>
        {ACTIONS.map((a, i) => (
          <li key={a.id} style={{ transitionDelay: `${open ? i * 45 : 0}ms` }}>
            <a
              href={a.href}
              target={a.external ? "_blank" : undefined}
              rel={a.external ? "noopener noreferrer" : undefined}
              className="fc-action"
              aria-label={a.label}
            >
              <span className="fc-action__label">{a.label}</span>
              <span className="fc-action__icon" style={{ background: a.bg }}>
                {a.icon}
              </span>
            </a>
          </li>
        ))}
      </ul>

      <button
        type="button"
        className="fc-trigger"
        aria-label={open ? "Close contact options" : "Contact the studio"}
        aria-expanded={open}
        onClick={() => { cancelHover(); setOpen((o) => !o); }}
        onMouseEnter={() => openAfter(180, true)}
        onMouseLeave={cancelHover}
      >
        <svg className="fc-trigger__chat" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M4 5.5h16v10H8.5L4 19V5.5z" strokeLinejoin="round" />
          <path d="M8 9.5h8M8 12.5h5" strokeLinecap="round" />
        </svg>
        <svg className="fc-trigger__close" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
        </svg>
      </button>

      <style jsx>{`
        .fc {
          position: fixed;
          right: clamp(1rem, 3vw, 1.75rem);
          bottom: clamp(1rem, 3vw, 1.75rem);
          z-index: 60;
          /* Sized to the trigger alone. As a flex column the root also
             reserved the collapsed icon list's height, so its hover area
             was a ~260px tall strip up the side of the page — the cursor
             opened the panel while nowhere near the button. */
          width: 56px;
          height: 56px;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.6s ease;
        }
        .fc[data-ready="true"] {
          opacity: 1;
          pointer-events: auto;
        }
        .fc-actions {
          list-style: none;
          margin: 0;
          padding: 0;
          /* Out of flow, anchored above the trigger. The 12px of extra
             bottom padding bridges the visual gap so travelling from the
             button up to the icons never leaves the element. */
          position: absolute;
          right: 0;
          bottom: 100%;
          padding-bottom: 12px;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.65rem;
          pointer-events: none;
        }
        .fc[data-open="true"] .fc-actions {
          pointer-events: auto;
        }
        .fc-actions li {
          opacity: 0;
          transform: translateY(12px) scale(0.9);
          pointer-events: none;
          transition: opacity 0.35s cubic-bezier(0.16, 1, 0.3, 1),
            transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .fc[data-open="true"] .fc-actions li {
          opacity: 1;
          transform: translateY(0) scale(1);
          pointer-events: auto;
        }
        .fc-action {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          text-decoration: none;
        }
        .fc-action__label {
          font-family: var(--font-inter), system-ui, sans-serif;
          font-size: 0.72rem;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #0b0b0b;
          background: #f5efe3;
          padding: 0.4rem 0.7rem;
          border-radius: 4px;
          box-shadow: 0 8px 22px -12px rgba(11, 11, 11, 0.5);
          opacity: 0;
          transform: translateX(8px);
          transition: opacity 0.3s ease, transform 0.3s ease;
        }
        .fc-action:hover .fc-action__label {
          opacity: 1;
          transform: translateX(0);
        }
        .fc-action__icon {
          width: 46px;
          height: 46px;
          border-radius: 9999px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          box-shadow: 0 10px 26px -10px rgba(11, 11, 11, 0.5);
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .fc-action:hover .fc-action__icon {
          transform: scale(1.08);
        }
        .fc-trigger {
          position: relative;
          width: 56px;
          height: 56px;
          border-radius: 9999px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #0b0b0b;
          color: #f5efe3;
          border: 1px solid rgba(196, 151, 58, 0.5);
          box-shadow: 0 12px 32px -10px rgba(11, 11, 11, 0.5);
          cursor: pointer;
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1),
            background 0.4s ease;
        }
        .fc-trigger:hover {
          background: #1e3a5f;
          transform: translateY(-2px);
        }
        .fc-trigger__chat,
        .fc-trigger__close {
          position: absolute;
          transition: opacity 0.3s ease, transform 0.3s ease;
        }
        .fc-trigger__close {
          opacity: 0;
          transform: rotate(-45deg);
        }
        .fc[data-open="true"] .fc-trigger__chat {
          opacity: 0;
          transform: rotate(45deg);
        }
        .fc[data-open="true"] .fc-trigger__close {
          opacity: 1;
          transform: rotate(0deg);
        }
        @media (prefers-reduced-motion: reduce) {
          .fc-actions li,
          .fc-action__label,
          .fc-trigger__chat,
          .fc-trigger__close {
            transition: opacity 0.2s ease;
          }
        }
      `}</style>
    </div>
  );
}
