"use client";

import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { cn } from "@/lib/utils";
import { SITE } from "@/lib/constants";

/**
 * ContactForm — a one-thing-per-screen enquiry funnel.
 *
 * Rather than confronting the visitor with six fields at once, we ask a single
 * question per screen. Momentum comes first: the opening screens are one-tap
 * chips (scope, timing, priorities, style) that cost nothing to answer, so by
 * the time we ask for a name and email the visitor is already invested. A
 * progress bar tracks how far along they are.
 *
 * Delivery is unchanged: posts to /api/contact (Resend), folding the chip
 * answers into the note, and falls back to a prefilled mailto when the mailbox
 * isn't wired yet — so an enquiry is never lost.
 */

const BUDGETS = [
  "Under 200k AED",
  "200k – 500k AED",
  "500k – 1M AED",
  "1M – 3M AED",
  "3M+ AED",
  "Not sure yet",
];

// A field step writes to `fields` (free text); a choice step writes to
// `answers` (one or more chip selections).
type FieldId = "name" | "email" | "phone" | "location" | "message";
type ChoiceId = "scope" | "stage" | "priorities" | "style" | "budget";

type Step =
  | {
      kind: "field";
      id: FieldId;
      eyebrow: string;
      headline: string;
      sub?: string;
      inputType: "text" | "email" | "tel" | "textarea";
      placeholder?: string;
      optional?: boolean;
    }
  | {
      kind: "choice";
      id: ChoiceId;
      eyebrow: string;
      headline: string;
      sub?: string;
      options: string[];
      multi?: boolean;
      optional?: boolean;
    };

// Order matters: lead with frictionless one-tap chips to build momentum,
// then ask for the project details, then contact info, then the free note.
const STEPS: Step[] = [
  {
    kind: "choice",
    id: "scope",
    eyebrow: "Your project",
    headline: "What are we working on?",
    options: ["Whole home", "Kitchen", "Wardrobes & joinery", "One room", "Not sure yet"],
  },
  {
    kind: "choice",
    id: "stage",
    eyebrow: "Timing",
    headline: "Where are you in the process?",
    options: ["Just exploring", "Planning ahead", "Ready within 3 months", "Already underway"],
  },
  {
    kind: "choice",
    id: "priorities",
    eyebrow: "Priorities",
    headline: "What matters most to you?",
    sub: "Choose any that apply.",
    options: ["Design", "Build quality", "Speed", "Budget certainty"],
    multi: true,
    optional: true,
  },
  {
    kind: "choice",
    id: "style",
    eyebrow: "Direction",
    headline: "A look you're drawn to?",
    options: ["Warm & natural", "Modern & minimal", "Classic & rich", "Still deciding"],
  },
  {
    kind: "field",
    id: "location",
    eyebrow: "Location",
    headline: "Where is the project?",
    inputType: "text",
    placeholder: "e.g. Emirates Hills, Dubai",
  },
  {
    kind: "choice",
    id: "budget",
    eyebrow: "Investment",
    headline: "An approximate budget?",
    sub: "A range is enough — it helps us shape the right proposal.",
    options: BUDGETS,
    optional: true,
  },
  {
    kind: "field",
    id: "name",
    eyebrow: "Introductions",
    headline: "And your name?",
    inputType: "text",
    placeholder: "First and last",
  },
  {
    kind: "field",
    id: "email",
    eyebrow: "Introductions",
    headline: "Where can we reach you?",
    sub: "We'll only ever use this to reply.",
    inputType: "email",
    placeholder: "you@email.com",
  },
  {
    kind: "field",
    id: "phone",
    eyebrow: "Introductions",
    headline: "A phone number?",
    sub: "Optional — it just helps us reply faster.",
    inputType: "tel",
    placeholder: "+971 50 000 0000",
    optional: true,
  },
  {
    kind: "field",
    id: "message",
    eyebrow: "In your words",
    headline: "A line or two about the space.",
    inputType: "textarea",
    placeholder:
      "Type of home, square footage, when you'd like to start, anything that's important.",
  },
];

const QUALIFIER_LABELS: Record<ChoiceId, string> = {
  scope: "What are we working on?",
  stage: "Where are you in the process?",
  priorities: "What matters most?",
  style: "A look they're drawn to?",
  budget: "Budget",
};

type Phase = "funnel" | "sending" | "success" | "error";

const emailSchema = z.string().email();

export function ContactForm() {
  const [phase, setPhase] = useState<Phase>("funnel");
  const [index, setIndex] = useState(0);
  const [fields, setFields] = useState<Record<FieldId, string>>({
    name: "",
    email: "",
    phone: "",
    location: "",
    message: "",
  });
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [stepError, setStepError] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [honeypot, setHoneypot] = useState("");
  // Set only when the mailbox isn't wired yet — a one-tap email-app fallback.
  const [mailtoHref, setMailtoHref] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const advanceTimer = useRef<number | null>(null);

  const step = STEPS[index];
  const isLast = index === STEPS.length - 1;
  const progress = Math.round(((index + 1) / STEPS.length) * 100);

  // Focus the input whenever a field step appears, so keyboard users can type
  // immediately without reaching for the mouse.
  useEffect(() => {
    if (phase === "funnel" && step.kind === "field") {
      inputRef.current?.focus();
    }
  }, [index, phase, step.kind]);

  useEffect(() => {
    return () => {
      if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    };
  }, []);

  function validate(s: Step): string | null {
    if (s.kind === "choice") {
      if (s.optional) return null;
      return (answers[s.id] ?? []).length ? null : "Please choose one to continue.";
    }
    const v = (fields[s.id] ?? "").trim();
    if (s.optional && !v) return null;
    switch (s.id) {
      case "email":
        return emailSchema.safeParse(v).success ? null : "That doesn't look like an email.";
      case "phone":
        return v.length >= 6 ? null : "That number looks a little short.";
      case "name":
        return v.length >= 2 ? null : "Please tell us your name.";
      case "location":
        return v.length >= 2 ? null : "Where is the project?";
      case "message":
        return v.length >= 10 ? null : "A line or two about the project, please.";
      default:
        return v ? null : "This one's needed to continue.";
    }
  }

  function goTo(next: number) {
    setStepError("");
    setIndex(Math.max(0, Math.min(STEPS.length - 1, next)));
  }

  function advance() {
    const err = validate(step);
    if (err) {
      setStepError(err);
      return;
    }
    if (isLast) {
      void deliver();
    } else {
      goTo(index + 1);
    }
  }

  function skip() {
    setStepError("");
    if (isLast) void deliver();
    else goTo(index + 1);
  }

  function setField(id: FieldId, value: string) {
    setStepError("");
    setFields((prev) => ({ ...prev, [id]: value }));
  }

  function pick(s: Extract<Step, { kind: "choice" }>, option: string) {
    setStepError("");
    setAnswers((prev) => {
      const cur = prev[s.id] ?? [];
      if (s.multi) {
        return {
          ...prev,
          [s.id]: cur.includes(option)
            ? cur.filter((o) => o !== option)
            : [...cur, option],
        };
      }
      return { ...prev, [s.id]: [option] };
    });
    // Single-select is a decisive tap — glide to the next screen so the funnel
    // feels effortless. Multi-select waits for an explicit Continue.
    if (!s.multi) {
      if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
      advanceTimer.current = window.setTimeout(() => {
        setIndex((i) => (i < STEPS.length - 1 ? i + 1 : i));
      }, 300);
    }
  }

  async function deliver() {
    setPhase("sending");
    setErrorMsg("");

    const qualifierLines = (["scope", "stage", "priorities", "style"] as ChoiceId[])
      .map((id) => {
        const a = answers[id];
        return a && a.length ? `${QUALIFIER_LABELS[id]} ${a.join(", ")}` : null;
      })
      .filter(Boolean);

    let message = fields.message.trim();
    if (qualifierLines.length) {
      message = `${message}\n\n— A little more about them —\n${qualifierLines.join("\n")}`;
    }

    const budget = answers.budget?.[0] ?? "";
    const payload = {
      name: fields.name.trim(),
      email: fields.email.trim(),
      phone: fields.phone.trim(),
      location: fields.location.trim(),
      budget,
      message,
      honeypot,
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Could not send. Please try again.");

      // Mailbox not wired yet — hand off to the visitor's mail client so the
      // enquiry still lands in the studio inbox.
      if (j.delivered === false) {
        const subject = `New enquiry: ${payload.name} (${payload.location})`;
        const lines = [
          `Name: ${payload.name}`,
          `Email: ${payload.email}`,
          payload.phone ? `Phone: ${payload.phone}` : "",
          `Location: ${payload.location}`,
          budget ? `Budget: ${budget}` : "",
          "",
          message,
        ].filter(Boolean);
        const href = `mailto:${SITE.leadInbox}?subject=${encodeURIComponent(
          subject
        )}&body=${encodeURIComponent(lines.join("\n"))}`;
        setMailtoHref(href);
      }

      setPhase("success");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
      setPhase("error");
    }
  }

  // ── Success ─────────────────────────────────────────────
  if (phase === "success") {
    return (
      <div className="border border-gold/40 bg-bone p-10 md:p-14">
        <span className="type-label text-gold">Thank you</span>
        <h3
          className="font-display text-obsidian mt-4"
          style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", fontWeight: 400 }}
        >
          {mailtoHref ? "One last tap." : "Your note has reached the studio."}
        </h3>
        {mailtoHref ? (
          <>
            <p className="type-body text-obsidian/75 mt-4 max-w-md">
              Your enquiry is ready. Tap below to send it from your email app —
              that's what lands it in the studio inbox.
            </p>
            <a
              href={mailtoHref}
              className="inline-block mt-6 type-label rounded-full px-9 py-4 bg-obsidian text-bone hover:bg-navy transition-all duration-400"
            >
              Send from your email app →
            </a>
            <p className="type-body-sm text-stone-muted mt-5 max-w-md">
              Or write to us directly at{" "}
              <a href={`mailto:${SITE.email}`} className="text-gold link-underline">
                {SITE.email}
              </a>
              .
            </p>
          </>
        ) : (
          <p className="type-body text-obsidian/75 mt-4 max-w-md">
            We read every message ourselves. Expect a reply within two working
            days, usually faster.
          </p>
        )}
      </div>
    );
  }

  const sending = phase === "sending";

  return (
    <div className="border border-obsidian/12 bg-bone p-8 md:p-14">
      {/* Honeypot — kept out of the step flow, invisible to real visitors. */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="absolute -left-[9999px] w-px h-px opacity-0"
      />

      {/* Progress */}
      <div className="flex flex-col gap-3 mb-10 md:mb-14">
        <div className="flex items-center justify-between">
          <span className="type-label text-stone-muted">
            Step {index + 1} of {STEPS.length}
          </span>
          <span className="type-label text-gold">{progress}%</span>
        </div>
        <div
          className="h-[3px] w-full bg-obsidian/10 overflow-hidden"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Enquiry progress"
        >
          <div
            className="h-full bg-gold transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* One question per screen. Keying on index replays the entrance. */}
      <div key={index} className="funnel-step flex flex-col gap-7 min-h-[280px]">
        <div className="flex flex-col gap-3">
          <span className="type-label text-gold">{step.eyebrow}</span>
          <h3
            className="font-display text-obsidian"
            style={{
              fontSize: "clamp(1.6rem, 3vw, 2.5rem)",
              fontWeight: 400,
              lineHeight: 1.15,
            }}
          >
            {step.headline}
          </h3>
          {step.sub && (
            <p className="type-body text-obsidian/70 max-w-lg">{step.sub}</p>
          )}
        </div>

        {step.kind === "field" ? (
          step.inputType === "textarea" ? (
            <textarea
              ref={inputRef as React.RefObject<HTMLTextAreaElement>}
              rows={5}
              value={fields[step.id]}
              placeholder={step.placeholder}
              onChange={(e) => setField(step.id, e.target.value)}
              className={cn(fieldCx, "resize-y min-h-[140px] text-lg md:text-xl")}
            />
          ) : (
            <input
              ref={inputRef as React.RefObject<HTMLInputElement>}
              type={step.inputType}
              value={fields[step.id]}
              placeholder={step.placeholder}
              autoComplete={
                step.id === "name"
                  ? "name"
                  : step.id === "email"
                    ? "email"
                    : step.id === "phone"
                      ? "tel"
                      : "off"
              }
              onChange={(e) => setField(step.id, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  advance();
                }
              }}
              className={cn(fieldCx, "text-xl md:text-2xl")}
            />
          )
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {step.options.map((opt) => {
              const on = (answers[step.id] ?? []).includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => pick(step, opt)}
                  className={cn(
                    "type-label rounded-full border px-5 py-3 transition-all duration-300",
                    on
                      ? "bg-obsidian text-bone border-obsidian"
                      : "bg-transparent text-obsidian/65 border-obsidian/20 hover:border-obsidian/50 hover:text-obsidian hover:-translate-y-0.5"
                  )}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {stepError && (
          <span className="type-body-sm text-red-700" role="alert">
            {stepError}
          </span>
        )}

        {phase === "error" && (
          <p className="type-body-sm text-red-700 border-l-2 border-red-700 pl-4">
            {errorMsg}
          </p>
        )}
      </div>

      {/* Footer navigation */}
      <div className="flex items-center justify-between gap-4 mt-10 pt-6 border-t border-obsidian/10">
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          disabled={index === 0 || sending}
          className={cn(
            "type-label text-stone-muted hover:text-obsidian transition-colors duration-300",
            (index === 0 || sending) && "opacity-0 pointer-events-none"
          )}
        >
          ← Back
        </button>

        <div className="flex items-center gap-5">
          {step.optional && (
            <button
              type="button"
              onClick={skip}
              disabled={sending}
              className="type-label text-stone-muted hover:text-obsidian transition-colors duration-300 disabled:opacity-50"
            >
              Skip
            </button>
          )}

          {/* Single-select chips advance on tap; every other step needs a
              deliberate Continue / Send press. */}
          {!(step.kind === "choice" && !step.multi) && (
            <button
              type="button"
              onClick={advance}
              disabled={sending}
              className={cn(
                "type-label rounded-full px-9 py-4 transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]",
                "bg-obsidian text-bone hover:bg-navy hover:-translate-y-0.5",
                "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              )}
            >
              {sending
                ? "Sending…"
                : phase === "error"
                  ? "Try again →"
                  : isLast
                    ? "Send to the studio →"
                    : "Continue →"}
            </button>
          )}
        </div>
      </div>

      <p className="type-body-sm text-stone-muted mt-6 max-w-md">
        We treat your project details as confidential. No newsletter, no spam.
      </p>
    </div>
  );
}

const fieldCx =
  "w-full bg-transparent border-b border-obsidian/25 px-0 py-4 font-body text-obsidian focus:outline-none focus:border-gold transition-colors duration-300 placeholder:text-obsidian/25";
