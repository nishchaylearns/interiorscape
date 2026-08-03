import type { TranscriptLine } from "@/components/sections/FounderMessage";

/**
 * The founder's message, cut into spoken lines.
 *
 * `t` is the second each line is reached in /public/video/founder-message.mp4.
 * Re-time these against the finished edit — play the file, note where each
 * sentence starts, and update the numbers. Nothing else needs to change: the
 * transcript, the seek-on-click chapters and the progress rule all read from
 * this one array.
 *
 * Written to be *said*, not performed. Every line is one short sentence with
 * one idea in it, so it can be delivered plainly and still land — no line
 * depends on a pause, a change of tone, or an ironic turn to work. Full
 * stops do the work that an actor's timing would otherwise have to. Read
 * any line flat and it still means the right thing.
 *
 * The shot each line is cut against is in /public/video/README.md.
 */
export const FOUNDER_MESSAGE: TranscriptLine[] = [
  { t: 0, text: "I started this studio with a dream." },
  { t: 4, text: "To help people build a home they love." },
  { t: 9, text: "Without long delays." },
  { t: 12, text: "Without losing quality." },
  { t: 15, text: "And without paying too much for it." },

  { t: 20, text: "Hi. My name is Ankur Taneja." },
  { t: 25, text: "Welcome to InteriorScape." },

  { t: 30, text: "We are a small studio in Al Quoz, Dubai." },
  { t: 35, text: "We design your home. Then we build it ourselves." },
  { t: 41, text: "The workshop is ours. The joiners are ours." },
  { t: 47, text: "So you pay for the work, not for the middlemen." },
  { t: 53, text: "That is how a luxury home can cost less." },

  { t: 58, text: "We take only a few homes every year." },
  { t: 63, text: "So I can visit every site, every week." },

  { t: 68, text: "Please come and see our showroom." },
  { t: 73, text: "Touch the stone. Open a drawer." },
  { t: 78, text: "Feel the difference between brushed and polished." },
  { t: 84, text: "Bring your floor plan, or bring nothing at all." },
  { t: 90, text: "Sit with us, have a cup of tea, and tell us your idea." },
];
