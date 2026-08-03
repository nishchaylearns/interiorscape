"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { SafeImage as Image } from "@/components/ui/SafeImage";

/**
 * FounderMessage — the founder speaking, with his words alongside him.
 *
 * A talking-head video is the least persuasive way to show a video. So the
 * frame stays quiet and the *words* carry the room: each line arrives out of
 * a blur as he reaches it, the line before it recedes rather than vanishing,
 * and the ones ahead sit faint enough to promise there is more coming
 * without being readable yet. The effect is closer to a poem being set than
 * to subtitles being burned in — which is the difference between "watch this
 * ad" and "listen to this person".
 *
 * The transcript is also the navigation: clicking any line seeks the video
 * to it. Someone skimming can find the sentence that matters to them and
 * hear it said, which is exactly the moment a visitor decides to book.
 *
 * Degrades honestly. Before playback the transcript is a readable pull-quote
 * block, so the section says something even to a visitor who never presses
 * play — or one whose browser can't fetch the file at all.
 */

export type TranscriptLine = {
  /** Start time in seconds. */
  t: number;
  text: string;
};

type Props = {
  eyebrow?: string;
  heading: string;
  /** Path under /public, e.g. "/video/founder-message.mp4". */
  src: string;
  poster: string;
  posterAlt: string;
  lines: TranscriptLine[];
  name: string;
  role: string;
};

export function FounderMessage({
  eyebrow = "A message from the founder",
  heading,
  src,
  poster,
  posterAlt,
  lines,
  name,
  role,
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const lineRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);

  // The source is attached on demand rather than rendered into the markup.
  // Two reasons: a studio page shouldn't spend a visitor's bandwidth on a
  // film most of them won't play, and a `src` in the server HTML starts
  // loading at parse time — so a missing file fires its error event long
  // before React can attach a listener, and the fallback never engages.
  const play = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    setStarted(true);
    if (!v.currentSrc && !v.src) {
      v.src = src;
      v.load();
    }
    v.play().catch(() => setFailed(true));
  }, [src]);

  const toggle = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) play();
    else v.pause();
  }, [play]);

  /** Seek to a line — the transcript doubles as a chapter list. */
  const seekTo = useCallback(
    (i: number) => {
      const v = videoRef.current;
      if (!v || failed) return;
      v.currentTime = lines[i].t + 0.02;
      setActiveIdx(i);
      play();
    },
    [lines, play, failed]
  );

  // Track playback → active line + progress.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const onTime = () => {
      const t = v.currentTime;
      let idx = -1;
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].t <= t) idx = i;
        else break;
      }
      setActiveIdx(idx);
      if (v.duration) setProgress(t / v.duration);
    };
    const onPlay = () => { setPlaying(true); setStarted(true); };
    const onPause = () => setPlaying(false);
    const onEnded = () => { setPlaying(false); setActiveIdx(-1); setProgress(0); };
    const onError = () => setFailed(true);

    v.addEventListener("timeupdate", onTime);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    v.addEventListener("ended", onEnded);
    v.addEventListener("error", onError);
    return () => {
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("ended", onEnded);
      v.removeEventListener("error", onError);
    };
  }, [lines]);

  // Slide the column so the spoken line holds a fixed anchor, and restyle
  // every line by its distance from it. One pass over the list keeps the
  // recede/arrive relationship exact instead of approximating it per line.
  useEffect(() => {
    if (activeIdx < 0) return;
    const list = listRef.current;
    const el = lineRefs.current[activeIdx];
    if (!list || !el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = reduced ? 0 : 0.9;

    gsap.to(list, {
      y: -el.offsetTop,
      duration: dur,
      ease: "expo.out",
      overwrite: "auto",
    });

    lineRefs.current.forEach((li, i) => {
      if (!li) return;
      const d = i - activeIdx;
      const past = d < 0;
      const far = Math.min(Math.abs(d), 4);
      gsap.to(li, {
        opacity: d === 0 ? 1 : past ? 0.2 : 0.34 - far * 0.06,
        filter: d === 0 ? "blur(0px)" : `blur(${Math.min(far * 1.6, 5)}px)`,
        x: d === 0 ? 0 : 10,
        duration: dur,
        ease: "expo.out",
        overwrite: "auto",
      });
    });
  }, [activeIdx]);

  return (
    <section className="section bg-ink border-t border-bone/10 overflow-hidden">
      <div className="container-site">
        <div className="flex flex-col gap-5 max-w-3xl mb-14">
          <span className="type-label text-gold">{eyebrow}</span>
          <h2 className="type-display-3 text-bone" style={{ fontWeight: 400 }}>
            {heading}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* ── The frame ─────────────────────────────────────── */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/5] sm:aspect-[16/11] lg:aspect-[4/5] bg-stone/20 overflow-hidden">
              <video
                ref={videoRef}
                playsInline
                preload="none"
                className="absolute inset-0 w-full h-full object-cover"
                style={{ opacity: started && !failed ? 1 : 0, transition: "opacity 700ms ease" }}
              />

              {/* Poster — holds the frame until playback actually begins,
                  and stays for good if the file never arrives. */}
              <div
                className="absolute inset-0 transition-opacity duration-700"
                style={{ opacity: started && !failed ? 0 : 1 }}
              >
                <Image
                  src={poster}
                  alt={posterAlt}
                  fill
                  sizes="(min-width: 1024px) 620px, 100vw"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(9,8,7,0.8) 0%, rgba(9,8,7,0.25) 45%, rgba(9,8,7,0.1) 100%)",
                  }}
                />
              </div>

              {/* Play / pause */}
              {!failed && (
                <button
                  type="button"
                  onClick={toggle}
                  aria-label={playing ? "Pause the message" : "Play the message"}
                  className="fm-play"
                  data-cursor="hover"
                  style={{ opacity: playing ? 0 : 1 }}
                >
                  <span className="fm-play__ring" aria-hidden="true" />
                  <span className="fm-play__glyph" aria-hidden="true">
                    {playing ? "❚❚" : "▶"}
                  </span>
                </button>
              )}

              {/* Hairline progress along the bottom of the frame */}
              {!failed && (
                <div className="absolute inset-x-0 bottom-0 h-[2px] bg-bone/12" aria-hidden="true">
                  <span
                    className="block h-full bg-gold"
                    style={{ width: `${progress * 100}%` }}
                  />
                </div>
              )}

              {/* Name plate */}
              <div className="absolute left-0 bottom-0 p-6 flex flex-col gap-1 pointer-events-none"
                   style={{ opacity: playing ? 0 : 1, transition: "opacity 500ms ease" }}>
                <span className="font-display text-bone text-2xl leading-none">{name}</span>
                <span className="type-label text-bone/55">{role}</span>
              </div>
            </div>

            {failed && (
              <p className="type-body-sm text-stone-muted mt-4">
                The film is being cut. Read his words alongside — or come and
                hear them in the showroom.
              </p>
            )}
          </div>

          {/* ── The words ─────────────────────────────────────── */}
          <div className="lg:col-span-6 relative">
            {/* Gold rule that fills with the message */}
            <div
              aria-hidden="true"
              className="absolute left-0 top-0 bottom-0 w-px bg-bone/12 hidden lg:block"
            >
              <span
                className="absolute left-0 top-0 w-px bg-gold transition-[height] duration-500 ease-linear"
                style={{ height: `${progress * 100}%` }}
              />
            </div>

            <div
              className="lg:pl-10 relative"
              style={{
                // Before play the whole script is readable; once it starts,
                // the window narrows to the spoken passage.
                height: started ? "clamp(360px, 46vh, 520px)" : "auto",
                overflow: started ? "hidden" : "visible",
                maskImage: started
                  ? "linear-gradient(to bottom, transparent 0%, #000 16%, #000 64%, transparent 100%)"
                  : undefined,
                WebkitMaskImage: started
                  ? "linear-gradient(to bottom, transparent 0%, #000 16%, #000 64%, transparent 100%)"
                  : undefined,
                transition: "height 700ms cubic-bezier(0.16,1,0.3,1)",
              }}
            >
              <ul ref={listRef} className="flex flex-col gap-7 will-change-transform"
                  style={{ paddingTop: started ? "18%" : 0, transition: "padding-top 700ms ease" }}>
                {lines.map((l, i) => (
                  <li
                    key={i}
                    ref={(el) => { lineRefs.current[i] = el; }}
                    className="will-change-transform"
                  >
                    <button
                      type="button"
                      onClick={() => seekTo(i)}
                      disabled={failed}
                      className="fm-line text-left"
                      data-cursor="hover"
                    >
                      {l.text}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {!started && (
              <button
                type="button"
                onClick={play}
                disabled={failed}
                className="type-label text-bone border-b border-bone/40 pb-1 mt-10 lg:ml-10 hover:text-gold hover:border-gold transition-colors duration-400 disabled:opacity-40"
                data-cursor="hover"
              >
                Hear him say it <span className="btn-arrow">→</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .fm-play {
          position: absolute;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          width: 96px;
          height: 96px;
          display: grid;
          place-items: center;
          background: transparent;
          border: 0;
          cursor: pointer;
          z-index: 3;
          transition: opacity 0.5s ease;
        }
        .fm-play__ring {
          position: absolute;
          inset: 0;
          border-radius: 9999px;
          border: 1px solid rgba(196, 151, 58, 0.9);
          background: rgba(11, 11, 11, 0.35);
          backdrop-filter: blur(3px);
          transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1),
            background 0.5s ease;
        }
        .fm-play:hover .fm-play__ring,
        .fm-play:focus-visible .fm-play__ring {
          transform: scale(1.12);
          background: rgba(196, 151, 58, 0.92);
        }
        .fm-play__glyph {
          position: relative;
          color: #ede7dc;
          font-size: 1.1rem;
          letter-spacing: 0.1em;
          padding-left: 0.18em;
          transition: color 0.4s ease;
        }
        .fm-play:hover .fm-play__glyph,
        .fm-play:focus-visible .fm-play__glyph {
          color: #0b0b0b;
        }
        .fm-play:focus-visible {
          outline: none;
        }
        .fm-play:focus-visible .fm-play__ring {
          outline: 2px solid var(--gold, #c4973a);
          outline-offset: 6px;
        }

        .fm-line {
          font-family: var(--font-cormorant), Georgia, serif;
          font-weight: 400;
          font-size: clamp(1.35rem, 2.1vw, 1.95rem);
          line-height: 1.32;
          letter-spacing: -0.01em;
          color: #ede7dc;
          background: none;
          border: 0;
          padding: 0;
          cursor: pointer;
          display: block;
          transition: color 0.4s ease;
        }
        .fm-line:hover:not(:disabled) {
          color: var(--gold-light, #d4aa55);
        }
        .fm-line:disabled {
          cursor: default;
        }
        .fm-line:focus-visible {
          outline: 2px solid var(--gold, #c4973a);
          outline-offset: 6px;
        }
        @media (prefers-reduced-motion: reduce) {
          .fm-play__ring {
            transition: none;
          }
        }
      `}</style>
    </section>
  );
}
