import type { Metadata } from "next";
import { LinkButton } from "@/components/ui/Button";
import { TheEcho } from "@/components/sections/TheEcho";
import { FounderMessage } from "@/components/sections/FounderMessage";
import { SERVICES, SITE } from "@/lib/constants";
import { FOUNDER_MESSAGE } from "@/lib/content/founder-message";
import { TESTIMONIALS } from "@/lib/content/testimonials";
import { STUDIO_IMAGES } from "@/lib/content/projects";
import { SafeImage as Image } from "@/components/ui/SafeImage";

export const metadata: Metadata = {
  title: "Studio",
  description:
    "InteriorScape is a residential interior design and fitout studio in Al Quoz, Dubai. Founded by Ankur Taneja.",
};

export default function StudioPage() {
  return (
    <>
      {/* Intro */}
      <section className="pt-36 md:pt-52 pb-22 bg-ink">
        <div className="container-site grid grid-cols-1 md:grid-cols-12 gap-y-12 gap-x-10">
          <div className="md:col-span-5">
            <span className="type-label text-gold">The studio</span>
            <h1 className="type-display-2 text-bone mt-6">
              We make homes that feel built, not decorated.
            </h1>
          </div>
          <div className="md:col-span-7 flex flex-col gap-6 max-w-2xl">
            <p className="type-body-lg text-bone/80">
              InteriorScape is a small residential design and fitout studio in
              Al Quoz, Dubai. We are designers, draughtsmen, joiners and project
              managers under one roof, and we keep it that way on purpose.
            </p>
            <p className="type-body-lg text-bone/80">
              The studio takes on a handful of projects each year. Enough to
              stay sharp. Few enough that the founder still walks every site
              every week.
            </p>
          </div>
        </div>
      </section>

      {/* The founder, in his own voice */}
      <FounderMessage
        heading="Ninety seconds, from the man who'll walk your site."
        src="/video/founder-message.mp4"
        poster={STUDIO_IMAGES.founderPortrait}
        posterAlt={`${SITE.founder.name}, founder of InteriorScape`}
        name={SITE.founder.name}
        role={SITE.founder.role}
        lines={FOUNDER_MESSAGE}
      />

      {/* Background */}
      <section className="pb-22 pt-16 bg-ink">
        <div className="container-site grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-6 md:col-start-7">
            <p className="type-body text-bone/75 leading-relaxed max-w-xl">
              Ankur Taneja has spent years building residential interiors in
              Dubai, from single kitchens to whole villas, and learned what
              scale costs a project. InteriorScape is the answer: a workshop,
              a design studio, and a project management team that fit in the
              same room.
            </p>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="section bg-ink border-t border-bone/10">
        <div className="container-site">
          <div className="flex flex-col gap-6 max-w-3xl mb-16">
            <span className="type-label text-gold">What we do</span>
            <h2 className="type-display-3 text-bone">
              One studio, one accountable team.
            </h2>
            <p className="type-body-lg text-bone/75">
              We handle the whole project under one roof. No subcontractor
              finger-pointing, no surprises at handover.
            </p>
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {SERVICES.map((s, i) => (
              <li
                key={s.title}
                className="flex flex-col gap-3 pt-6 border-t border-bone/10"
              >
                <span className="type-label text-stone-muted">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3
                  className="font-display text-bone"
                  style={{
                    fontSize: "clamp(1.375rem, 1.8vw, 1.625rem)",
                    fontWeight: 400,
                    lineHeight: 1.2,
                  }}
                >
                  {s.title}
                </h3>
                <p className="type-body text-bone/75 leading-relaxed">
                  {s.body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* The showroom — real photography */}
      <section className="pb-22 bg-ink">
        <div className="container-site">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative aspect-[4/5] bg-stone/30 overflow-hidden image-reveal md:col-span-1">
              <Image
                src={STUDIO_IMAGES.showroom1}
                alt="The InteriorScape showroom: seating and display shelving"
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-[4/5] bg-stone/30 overflow-hidden image-reveal md:col-span-1">
              <Image
                src={STUDIO_IMAGES.showroom2}
                alt="A stone-top desk in the InteriorScape showroom"
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-[4/5] bg-stone/30 overflow-hidden image-reveal md:col-span-1">
              <Image
                src={STUDIO_IMAGES.samplesFan}
                alt="Veneer and finish samples fanned on a table"
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
          <p className="type-label text-stone-muted mt-4">
            The showroom, Al Quoz · Dubai
          </p>
        </div>
      </section>

      {/* Echo */}
      <TheEcho
        eyebrow="Said about us"
        heading="The studio in a few clients' words."
        quotes={TESTIMONIALS}
      />

      {/* CTA */}
      <section className="section bg-ink">
        <div className="container-site border-t border-bone/10 pt-22 flex flex-col md:flex-row md:items-end md:justify-between gap-10">
          <div className="flex flex-col gap-6 max-w-3xl">
            <span className="type-label text-gold">Visit</span>
            <h2 className="type-display-3 text-bone">
              See the materials at full scale.
            </h2>
            <p className="type-body-lg text-bone/75">
              The showroom in Al Quoz holds the stones, veneers and finishes
              from every project on this site. Spend an hour with them, walk
              the workshop floor, and meet the team who would build your home.
            </p>
          </div>
          <LinkButton href="/contact" variant="primary" size="lg">
            Book a visit <span className="btn-arrow">→</span>
          </LinkButton>
        </div>
      </section>
    </>
  );
}
