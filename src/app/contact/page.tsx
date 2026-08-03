import type { Metadata } from "next";
import { ContactForm } from "@/components/sections/ContactForm";
import { SITE } from "@/lib/constants";
import { STUDIO_IMAGES } from "@/lib/content/projects";
import { telLink } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Start a project with InteriorScape: Dubai residential interior design and fitout studio.",
};

export default function ContactPage() {
  return (
    <>
      {/* Header */}
      <section className="pt-36 md:pt-52 pb-16 md:pb-22 bg-ink">
        <div className="container-site grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-7 flex flex-col gap-6 max-w-3xl">
            <span className="type-label text-gold">Begin</span>
            <h1 className="type-display-2 text-bone">
              A line about your home is enough.
            </h1>
            <p className="type-body-lg text-bone/80 max-w-2xl mt-2">
              Tell us a little about the space, the brief, or the feeling you
              are after. We'll come back to you within two working days, usually
              by the next morning.
            </p>
          </div>

          {/* Quick-contact card — light, hairline, gold accents */}
          <aside className="md:col-span-4 md:col-start-9 bg-bone/[0.045] border border-bone/10 p-8 md:p-10 flex flex-col gap-8 self-start">
            <div className="flex flex-col gap-2">
              <span className="type-label text-gold">Studio</span>
              <p className="type-body text-bone">
                {SITE.address.line1}
                <br />
                {SITE.address.line2}
                <br />
                {SITE.address.city}, {SITE.address.country}
              </p>
              <a
                href={SITE.address.maps}
                target="_blank"
                rel="noopener noreferrer"
                className="type-label text-gold hover:text-gold-dim transition-colors duration-300 mt-1 link-underline"
              >
                Open in Maps →
              </a>
            </div>

            <div className="flex flex-col gap-2 pt-6 border-t border-bone/10">
              <span className="type-label text-gold">Direct</span>
              <a
                href={telLink(SITE.phone)}
                className="type-body text-bone hover:text-gold transition-colors duration-300"
              >
                {SITE.phoneDisplay}
              </a>
              <a
                href={`mailto:${SITE.email}`}
                className="type-body text-bone hover:text-gold transition-colors duration-300"
              >
                {SITE.email}
              </a>
            </div>

            <div className="flex flex-col gap-2 pt-6 border-t border-bone/10">
              <span className="type-label text-gold">Visit</span>
              <p className="type-body-sm text-bone/70 leading-relaxed">
                Saturday to Thursday, 10am to 7pm.
                <br />
                Appointment preferred.
              </p>
            </div>
          </aside>
        </div>
      </section>

      {/* Form */}
      <section className="section bg-ink border-t border-bone/10">
        <div className="container-site max-w-2xl">
          <div className="flex flex-col gap-3 mb-14 text-center">
            <span className="type-label text-gold">A note to the studio</span>
            <h2
              className="font-display text-bone"
              style={{
                fontSize: "clamp(1.75rem, 3vw, 2.5rem)",
                fontWeight: 400,
                lineHeight: 1.2,
              }}
            >
              One question at a time. No autoresponder.
            </h2>
          </div>

          <ContactForm />
        </div>
      </section>

      {/* Visit banner — the showroom, linking to Maps */}
      <section className="pb-22 bg-ink">
        <div className="container-site">
          <a
            href={SITE.address.maps}
            target="_blank"
            rel="noopener noreferrer"
            className="block relative aspect-[21/9] bg-stone/30 overflow-hidden group"
          >
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-[1.02]"
              style={{
                backgroundImage: `url(${STUDIO_IMAGES.showroom3})`,
              }}
            />
            <div className="absolute inset-0 bg-obsidian/35 group-hover:bg-obsidian/20 transition-colors duration-500" />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="type-label text-bone border border-bone/40 bg-obsidian/60 backdrop-blur-sm px-6 py-3 group-hover:border-gold group-hover:text-gold transition-colors duration-400">
                Visit the showroom in Al Quoz →
              </span>
            </div>
          </a>
        </div>
      </section>
    </>
  );
}
