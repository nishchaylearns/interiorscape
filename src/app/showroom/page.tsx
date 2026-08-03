import type { Metadata } from "next";
import { FrameScrubHero } from "@/components/sections/FrameScrubHero";
import { LinkButton } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "The Anatomy of a Room",
  description:
    "A scroll-driven disassembly of an InteriorScape media wall — every element earns its place.",
};

export default function ShowroomPage() {
  return (
    <>
      {/* Scroll-scrubbed disassembly hero */}
      <FrameScrubHero />

      {/* Landing after the disassembly */}
      <section className="section bg-ink">
        <div className="container-site flex flex-col md:flex-row md:items-end md:justify-between gap-10">
          <div className="flex flex-col gap-6 max-w-2xl">
            <span className="type-label text-gold">Built as one</span>
            <h2 className="type-display-3 text-bone">
              Every element you just saw come apart, we detail, source and
              install as a single composition.
            </h2>
          </div>
          <LinkButton href="/contact" variant="gold" size="lg" magnetic>
            Begin a project <span className="btn-arrow">→</span>
          </LinkButton>
        </div>
      </section>
    </>
  );
}
