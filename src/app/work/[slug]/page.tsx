import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PROJECTS, getProjectBySlug, getRelatedProjects } from "@/lib/content/projects";
import { ProjectTile } from "@/components/sections/ProjectTile";
import { PaletteSection } from "@/components/sections/PaletteSection";
import { SafeImage as Image } from "@/components/ui/SafeImage";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(
  props: PageProps<"/work/[slug]">
): Promise<Metadata> {
  const { slug } = await props.params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Project not found" };
  return {
    title: `${project.title} · ${project.location}`,
    description: project.excerpt,
  };
}

export default async function ProjectPage(props: PageProps<"/work/[slug]">) {
  const { slug } = await props.params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const related = getRelatedProjects(slug, 2);

  return (
    <>
      {/* Hero — full bleed */}
      <section className="relative w-full h-[88vh] min-h-[600px] bg-obsidian overflow-hidden image-reveal">
        <Image
          src={project.hero}
          alt={project.heroAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(11,11,11,0.35) 0%, rgba(11,11,11,0.05) 35%, rgba(11,11,11,0.7) 100%)",
          }}
        />
        <div className="absolute inset-x-0 bottom-0 pb-14 md:pb-22">
          <div className="container-site flex flex-col gap-3">
            <span className="type-label text-gold">
              {project.typology} · {project.location}
            </span>
            <h1 className="type-display-1 text-bone" style={{ fontWeight: 300 }}>
              {project.title}
            </h1>
          </div>
        </div>
      </section>

      {/* Project meta strip */}
      <section className="py-12 md:py-18 bg-ink border-b border-bone/10">
        <div className="container-site grid grid-cols-2 md:grid-cols-4 gap-y-8 gap-x-6">
          <Meta label="Year" value={String(project.year)} />
          <Meta label="Location" value={project.location} />
          <Meta label="Typology" value={project.typology} />
          {project.area && <Meta label="Area" value={project.area} />}
        </div>
      </section>

      {/* Excerpt / body */}
      <section className="section bg-ink">
        <div className="container-site grid grid-cols-1 md:grid-cols-12 gap-y-10 gap-x-10">
          <div className="md:col-span-5">
            <span className="type-label text-gold">The project</span>
          </div>
          <div className="md:col-span-7 max-w-2xl flex flex-col gap-6">
            <p
              className="font-display text-bone"
              style={{
                fontSize: "clamp(1.5rem, 2.2vw, 2rem)",
                fontWeight: 400,
                lineHeight: 1.3,
                letterSpacing: "-0.01em",
              }}
            >
              {project.excerpt}
            </p>
            {project.body?.map((p, i) => (
              <p key={i} className="type-body-lg text-bone/80">
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* Materials list */}
      {project.materials && project.materials.length > 0 && (
        <section className="section bg-ink border-t border-bone/10">
          <div className="container-site grid grid-cols-1 md:grid-cols-12 gap-y-10 gap-x-10">
            <div className="md:col-span-5">
              <span className="type-label text-gold">Materials</span>
              <h2
                className="font-display text-bone mt-4"
                style={{
                  fontSize: "clamp(1.75rem, 2.8vw, 2.5rem)",
                  fontWeight: 400,
                }}
              >
                Specified, not styled.
              </h2>
            </div>
            <ul className="md:col-span-7 flex flex-col gap-4 max-w-xl">
              {project.materials.map((m, i) => (
                <li
                  key={i}
                  className="flex items-baseline gap-4 pb-4 border-b border-bone/10"
                >
                  <span
                    className="type-label text-stone-muted shrink-0"
                    style={{ width: "2.5rem" }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="type-body text-bone">{m}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Palette */}
      {project.palette && project.palette.length > 0 && (
        <PaletteSection
          eyebrow="The Palette"
          heading={`${project.title}, in ${project.palette.length} materials.`}
          categories={[
            {
              id: "palette",
              label: "Materials",
              swatches: project.palette.map((s) => ({
                name: s.name,
                hex: s.hex,
                mood: s.mood,
              })),
            },
          ]}
        />
      )}

      {/* Gallery (if present) */}
      {project.gallery && project.gallery.length > 0 && (
        <section className="section bg-ink">
          <div className="container-site">
            <span className="type-label text-gold mb-12 block">Gallery</span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {project.gallery.map((img, i) => (
                <div
                  key={i}
                  className={`relative overflow-hidden bg-stone/30 ${
                    img.aspect === "tall"
                      ? "aspect-[3/4]"
                      : img.aspect === "wide"
                      ? "aspect-[16/10] md:col-span-2"
                      : "aspect-[4/5]"
                  }`}
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Related */}
      {related.length > 0 && (
        <section className="section bg-ink border-t border-bone/10">
          <div className="container-site">
            <div className="flex items-end justify-between mb-12">
              <span className="type-label text-gold">Continue</span>
              <Link
                href="/work"
                className="type-label text-bone/70 hover:text-bone link-underline"
              >
                All projects →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-16">
              {related.map((p) => (
                <ProjectTile
                  key={p.slug}
                  slug={p.slug}
                  title={p.title}
                  image={p.hero}
                  imageAlt={p.heroAlt}
                  location={p.location}
                  year={p.year}
                  typology={p.typology}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="type-label text-stone-muted">{label}</span>
      <span className="type-body text-bone">{value}</span>
    </div>
  );
}
