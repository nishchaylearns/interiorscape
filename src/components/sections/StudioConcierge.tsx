"use client";

import { useEffect, useRef, useState } from "react";
import { SITE } from "@/lib/constants";

/**
 * StudioConcierge — a floating lead-qualifier chat.
 * Greets the visitor, gathers a project profile (name, contact, service,
 * design-vs-execution, scope) via /api/chat, then the studio is emailed.
 * Degrades to a direct-email prompt if the API is unavailable.
 */

type Msg = { role: "user" | "assistant"; content: string };

const GREETING: Msg = {
  role: "assistant",
  content:
    "Hello, I am the InteriorScape concierge. Tell me a little about your project and I will make sure it reaches the right hands. To begin, what should I call you?",
};

export function StudioConcierge() {
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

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

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  useEffect(() => {
    if (open && !done) inputRef.current?.focus();
  }, [open, done]);

  async function send() {
    const text = input.trim();
    if (!text || loading || done) return;

    const next: Msg[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);

    // Drop the synthetic greeting so the transcript begins with a user turn.
    const toSend = next[0]?.role === "assistant" ? next.slice(1) : next;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: toSend }),
      });
      if (!res.ok) throw new Error("bad response");
      const data: { reply: string; done?: boolean } = await res.json();
      setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
      if (data.done) setDone(true);
    } catch {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: `I am having trouble connecting just now. You can reach the studio directly at ${SITE.email}, or through the contact page, and we will reply within two working days.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div
      className="concierge"
      data-ready={ready}
      data-open={open}
      aria-hidden={!ready}
    >
      {/* Panel */}
      <div
        className="concierge-panel"
        role="dialog"
        aria-label="InteriorScape studio concierge"
      >
        <header className="flex items-center justify-between bg-obsidian text-bone px-5 py-4">
          <div className="flex flex-col gap-0.5">
            <span className="type-label text-gold">InteriorScape</span>
            <span className="font-display text-bone text-lg leading-none">
              Studio concierge
            </span>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close concierge"
            className="text-bone/70 hover:text-bone transition-colors duration-300 p-1"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        <div ref={scrollRef} className="concierge-scroll bg-bone-warm">
          {messages.map((m, i) => (
            <div
              key={i}
              className={
                m.role === "user"
                  ? "flex justify-end"
                  : "flex justify-start"
              }
            >
              <p
                className={
                  m.role === "user"
                    ? "concierge-bubble bg-obsidian text-bone"
                    : "concierge-bubble bg-bone text-obsidian border border-obsidian/10"
                }
              >
                {m.content}
              </p>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <p className="concierge-bubble bg-bone text-obsidian border border-obsidian/10">
                <span className="concierge-typing">
                  <span />
                  <span />
                  <span />
                </span>
              </p>
            </div>
          )}
        </div>

        {done ? (
          <div className="px-5 py-4 border-t border-obsidian/10 bg-bone">
            <p className="type-body-sm text-stone-muted">
              This enquiry has been sent to the studio. We reply within two
              working days.
            </p>
          </div>
        ) : (
          <div className="flex items-end gap-2 px-3 py-3 border-t border-obsidian/10 bg-bone">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              rows={1}
              placeholder="Type your message"
              aria-label="Message the studio concierge"
              className="concierge-input"
            />
            <button
              type="button"
              onClick={send}
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="concierge-send"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Launcher */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close concierge" : "Chat with the studio"}
        className="concierge-launcher"
      >
        {open ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path
              d="M4 5.5h16v10H8.5L4 19V5.5z"
              strokeLinejoin="round"
            />
            <path d="M8 9.5h8M8 12.5h5" strokeLinecap="round" />
          </svg>
        )}
      </button>

      <style jsx>{`
        .concierge {
          position: fixed;
          right: clamp(1rem, 3vw, 1.75rem);
          bottom: clamp(1rem, 3vw, 1.75rem);
          z-index: 60;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.6s ease;
        }
        .concierge[data-ready="true"] {
          opacity: 1;
          pointer-events: auto;
        }
        .concierge-launcher {
          margin-left: auto;
          width: 56px;
          height: 56px;
          border-radius: 9999px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #0b0b0b;
          color: #f5efe3;
          box-shadow: 0 10px 30px rgba(11, 11, 11, 0.28);
          border: 1px solid rgba(214, 176, 104, 0.45);
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1),
            background 0.4s ease;
        }
        .concierge-launcher:hover {
          transform: translateY(-2px);
          background: #1e3a5f;
        }
        .concierge-panel {
          position: absolute;
          right: 0;
          bottom: 72px;
          width: min(380px, calc(100vw - 2rem));
          height: min(560px, calc(100vh - 8rem));
          display: flex;
          flex-direction: column;
          overflow: hidden;
          background: #f5efe3;
          border: 1px solid rgba(11, 11, 11, 0.1);
          border-radius: 10px;
          box-shadow: 0 24px 60px rgba(11, 11, 11, 0.25);
          opacity: 0;
          transform: translateY(16px) scale(0.98);
          transform-origin: bottom right;
          pointer-events: none;
          transition: opacity 0.45s cubic-bezier(0.16, 1, 0.3, 1),
            transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .concierge[data-open="true"] .concierge-panel {
          opacity: 1;
          transform: translateY(0) scale(1);
          pointer-events: auto;
        }
        .concierge-scroll {
          flex: 1;
          overflow-y: auto;
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .concierge-bubble {
          max-width: 84%;
          padding: 0.7rem 0.95rem;
          border-radius: 12px;
          font-family: var(--font-inter), system-ui, sans-serif;
          font-size: 0.875rem;
          line-height: 1.5;
          white-space: pre-wrap;
          word-break: break-word;
        }
        .concierge-input {
          flex: 1;
          resize: none;
          max-height: 120px;
          background: transparent;
          border: 0;
          outline: none;
          padding: 0.6rem 0.5rem;
          font-family: var(--font-inter), system-ui, sans-serif;
          font-size: 0.875rem;
          color: #0b0b0b;
          line-height: 1.45;
        }
        .concierge-input::placeholder {
          color: rgba(11, 11, 11, 0.35);
        }
        .concierge-send {
          flex-shrink: 0;
          width: 40px;
          height: 40px;
          border-radius: 9999px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #0b0b0b;
          color: #f5efe3;
          transition: background 0.3s ease, opacity 0.3s ease;
        }
        .concierge-send:hover:not(:disabled) {
          background: #1e3a5f;
        }
        .concierge-send:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }
        .concierge-typing {
          display: inline-flex;
          gap: 4px;
          align-items: center;
          height: 1em;
        }
        .concierge-typing span {
          width: 6px;
          height: 6px;
          border-radius: 9999px;
          background: rgba(11, 11, 11, 0.35);
          animation: concierge-bounce 1.2s infinite ease-in-out;
        }
        .concierge-typing span:nth-child(2) {
          animation-delay: 0.15s;
        }
        .concierge-typing span:nth-child(3) {
          animation-delay: 0.3s;
        }
        @keyframes concierge-bounce {
          0%,
          80%,
          100% {
            transform: translateY(0);
            opacity: 0.4;
          }
          40% {
            transform: translateY(-4px);
            opacity: 1;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .concierge,
          .concierge-panel,
          .concierge-launcher {
            transition: opacity 0.2s ease;
          }
          .concierge-panel {
            transform: none;
          }
          .concierge-typing span {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
