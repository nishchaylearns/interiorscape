import type { Metadata } from "next";
import { ProcessSteps } from "@/components/sections/ProcessSteps";
import { LinkButton } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Process",
  description:
    "How InteriorScape designs and builds residential interiors in Dubai: a six-step process from first conversation to keys.",
};

export default function ProcessPage() {
  return (
    <>
      {/* Header */}
      <section className="pt-36 md:pt-52 pb-22 bg-ink">
        <div className="container-site">
          <div className="flex flex-col gap-6 max-w-4xl">
            <span className="type-label text-gold">Process</span>
            <h1 className="type-display-2 text-bone">
              Six steps. One team. One timeline.
            </h1>
            <p className="type-body-lg text-bone/75 max-w-2xl mt-2">
              Every project moves through the same six stages, but each one is
              paced to the project, not the calendar. We've learned that good
              homes don't get faster the harder you push them.
            </p>
          </div>
        </div>
      </section>

      {/* Steps */}
      <ProcessSteps eyebrow="The process" heading="From first hello to keys." />

      {/* CTA */}
      <section className="section bg-ink border-t border-bone/10">
        <div className="container-site flex flex-col md:flex-row md:items-end md:justify-between gap-10">
          <div className="flex flex-col gap-6 max-w-2xl">
            <span className="type-label text-gold">Next</span>
            <h2 className="type-display-3 text-bone">
              Start with a conversation. No deck, no commitment.
            </h2>
          </div>
          <LinkButton href="/contact" variant="primary" size="lg" magnetic>
            Begin a project →
          </LinkButton>
        </div>
      </section>
    </>
  );
}
