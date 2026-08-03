import type { Metadata } from "next";
import { WorkDeck } from "@/components/sections/WorkDeck";
import { PROJECTS } from "@/lib/content/projects";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Selected residential interior design and fitout projects by InteriorScape: villas, penthouses, kitchens and joinery across Dubai.",
};

export default function WorkPage() {
  // Sort: featured first, then by year desc
  const sorted = [...PROJECTS].sort((a, b) => {
    if (a.featured && !b.featured) return -1;
    if (!a.featured && b.featured) return 1;
    return b.year - a.year;
  });

  return (
    <>
      {/* Header */}
      <section className="pt-36 md:pt-44 pb-12 md:pb-16 bg-ink">
        <div className="container-site">
          <div className="flex flex-col gap-6 max-w-4xl">
            <span className="type-label text-gold">Work · 2022 – 2025</span>
            <h1 className="type-display-2 text-bone">
              A studio measured in homes, not square metres.
            </h1>
            <p className="type-body-lg text-bone/75 max-w-2xl mt-2">
              Each project is taken personally and finished slowly. Below is a
              selection. The rest is in the studio, available on request.
            </p>
          </div>
        </div>
      </section>

      {/* The deck — one project at a time, the rest stacked behind it */}
      <WorkDeck projects={sorted} />

      {/* End rule */}
      <section className="pb-30 bg-ink">
        <div className="container-site pt-16 border-t border-bone/10 flex flex-col md:flex-row gap-6 md:items-baseline md:justify-between">
          <p className="type-body-lg text-bone/75 max-w-xl">
            Looking for something specific, a kitchen, a wardrobe, a single
            room? The studio archive holds more.
          </p>
          <a
            href="/contact"
            className="type-label text-bone border-b border-bone/40 pb-1 hover:text-gold hover:border-gold transition-colors duration-400"
          >
            Ask the studio →
          </a>
        </div>
      </section>
    </>
  );
}
