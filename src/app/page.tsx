import { FrameScrubHero } from "@/components/sections/FrameScrubHero";
import { WordReveal } from "@/components/sections/WordReveal";
import { HaloEffect } from "@/components/sections/HaloEffect";
import { PaletteSection } from "@/components/sections/PaletteSection";
import { TheEcho } from "@/components/sections/TheEcho";
import { DoorPassage } from "@/components/sections/DoorPassage";
import { ProjectTile } from "@/components/sections/ProjectTile";
import { LinkButton } from "@/components/ui/Button";
import { getFeaturedProjects, STUDIO_IMAGES } from "@/lib/content/projects";
import { TESTIMONIALS } from "@/lib/content/testimonials";

export default function HomePage() {
  const featured = getFeaturedProjects().slice(0, 4);

  return (
    <>
      {/* HERO — the media wall, disassembled by scroll */}
      <FrameScrubHero />

      {/* THE WORD — scroll-narrated sentence */}
      <WordReveal
        eyebrow="A studio note"
        text="Luxury is not what catches the eye first. It's what keeps drawing you back."
      />

      {/* FEATURED WORK — first taste */}
      <section className="section bg-ink">
        <div className="container-site">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-16">
            <div className="flex flex-col gap-6 max-w-2xl">
              <span className="type-label text-gold">Recent work</span>
              <h2 className="type-display-3 text-bone">
                A small studio. A handful of homes a year.
              </h2>
            </div>
            <LinkButton href="/work" variant="secondary" size="md" magnetic>
              All projects <span className="btn-arrow">→</span>
            </LinkButton>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-16">
            {featured.map((p, i) => (
              <ProjectTile
                key={p.slug}
                slug={p.slug}
                title={p.title}
                image={p.hero}
                imageAlt={p.heroAlt}
                location={p.location}
                year={p.year}
                typology={p.typology}
                variant={i % 3 === 0 ? "tall" : "default"}
                priority={i < 2}
                index={i}
              />
            ))}
          </div>
        </div>
      </section>

      {/* THE HALO — labelled detail moment, on a real project photo */}
      <HaloEffect
        eyebrow="The detail"
        heading="Where the eye lands, the hand follows."
        image={STUDIO_IMAGES.annotatedKitchen}
        imageAlt="A completed kitchen with a long stone island and pendant lighting"
        points={[
          {
            id: "stone",
            x: 34,
            y: 64,
            label: "Stone island",
            detail:
              "Veined slab folded over the edge, joints matched so the pattern walks around the corner.",
            align: "tr",
          },
          {
            id: "light",
            x: 56,
            y: 18,
            label: "Pendant line",
            detail:
              "Warm 2700K, hung low over the prep zone. Light where the people are, not where the ceiling is.",
            align: "br",
          },
          {
            id: "joinery",
            x: 80,
            y: 46,
            label: "Handle-less runs",
            detail:
              "Shadow-gap cabinetry from our Al Quoz workshop, scribed to the wall within a millimetre.",
            align: "bl",
          },
        ]}
      />

      {/* THE PALETTE — material library (real studio stock) */}
      <PaletteSection
        eyebrow="The Library"
        heading="The materials, and how they catch the light."
        body="A fraction of the working library in our Al Quoz studio — natural veneers from London and Dubai, Italian porcelain slabs, and metal in nine finishes, with hundreds more on the racks behind them. Turn a sample in the light to feel the difference between brushed and polished, matte and mirror."
        categories={[
          {
            id: "wood",
            label: "Wood Veneers",
            swatches: [
              { name: "Walnut Crown", hex: "#8A6B4D", mood: "classic", texture: "wood", accent: "#5C452E", image: "/images/materials/wood/walnut-crown.jpg" },
              { name: "Walnut Half Crown", hex: "#97795B", mood: "calm", texture: "wood", accent: "#6B543C", image: "/images/materials/wood/walnut-half-crown.jpg" },
              { name: "Walnut", hex: "#A08258", mood: "honeyed", texture: "wood", accent: "#74593A", image: "/images/materials/wood/walnut.jpg" },
              { name: "Random Smoked Walnut", hex: "#5B4A3C", mood: "rich", texture: "wood", accent: "#382C22", image: "/images/materials/wood/random-smoked-walnut.jpg" },
              { name: "Pewter Oak Crown", hex: "#4A4038", mood: "smoked", texture: "wood", accent: "#2C2620", image: "/images/materials/wood/pewter-oak-crown.jpg" },
              { name: "Wenge", hex: "#4F4136", mood: "deep", texture: "wood", accent: "#2E251D", image: "/images/materials/wood/wenge.jpg" },
              { name: "Dark Wenge", hex: "#38302A", mood: "midnight", texture: "wood", accent: "#1F1A16", image: "/images/materials/wood/dark-wenge.jpg" },
              { name: "West Indies Palm Tree", hex: "#55422E", mood: "wild", texture: "wood", accent: "#241C14", image: "/images/materials/wood/west-indies-palm-tree.jpg" },
              { name: "Ebony Dark Green", hex: "#3B382C", mood: "rare", texture: "wood", accent: "#8A7A4A", image: "/images/materials/wood/ebony-dark-green.jpg" },
              { name: "Balinese Brown Vine", hex: "#5F4B39", mood: "sculptural", texture: "wood", accent: "#E4CFA4", image: "/images/materials/wood/balinese-brown-vine.jpg" },
              { name: "Midnight Birch", hex: "#6B635D", mood: "moody", texture: "wood", accent: "#453F3A", image: "/images/materials/wood/midnight-birch.jpg" },
              { name: "Metallic Grey Silkwood", hex: "#6E6862", mood: "silked", texture: "wood", accent: "#49443F", image: "/images/materials/wood/metallic-grey-silkwood.jpg" },
              { name: "Romano Grigio Dark", hex: "#9B8D7C", mood: "roman", texture: "wood", accent: "#6E6252", image: "/images/materials/wood/romano-grigio-dark.jpg" },
              { name: "Stormy Grey", hex: "#7A6D5F", mood: "weathered", texture: "wood", accent: "#514740", image: "/images/materials/wood/stormy-grey.jpg" },
            ],
          },
          {
            id: "stone",
            label: "Stone & Porcelain",
            swatches: [
              { name: "Statuario Reale", hex: "#EBE9E4", mood: "regal", texture: "marble", accent: "#A9AFB5", image: "/images/materials/stone/statuario-reale.jpg" },
              { name: "Calacatta Oro", hex: "#EFEBE0", mood: "gilded", texture: "marble", accent: "#C6A25E", image: "/images/materials/stone/calacatta-oro.jpg" },
              { name: "Calacatta Viola", hex: "#ECE7E3", mood: "dramatic", texture: "marble", accent: "#7E5A6E", image: "/images/materials/stone/calacatta-viola.jpg" },
              { name: "Sahara Noir", hex: "#201D1A", mood: "bold", texture: "marble", accent: "#C9A25E", image: "/images/materials/stone/sahara-noir.jpg" },
              { name: "Taj Mahal", hex: "#E2D8C6", mood: "serene", texture: "marble", accent: "#BCA98B", image: "/images/materials/stone/taj-mahal.jpg" },
              { name: "Dubai Gold", hex: "#D9C093", mood: "opulent", texture: "marble", accent: "#A6763B", image: "/images/materials/stone/dubai-gold.jpg" },
              { name: "Breccia Argentum", hex: "#D5CFC4", mood: "storied", texture: "marble", accent: "#8F8779", image: "/images/materials/stone/breccia-argentum.jpg" },
              { name: "Patagonia", hex: "#CDC2AA", mood: "raw", texture: "marble", accent: "#6E5B41", image: "/images/materials/stone/patagonia.jpg" },
              { name: "Macchia Antica", hex: "#B4A493", mood: "antique", texture: "marble", accent: "#6B5645", image: "/images/materials/stone/macchia-antica.jpg" },
              { name: "Panda White", hex: "#F1EFEA", mood: "graphic", texture: "marble", accent: "#2E2D2B", image: "/images/materials/stone/panda-white.jpg" },
              { name: "Absolute Black", hex: "#17181A", mood: "still", texture: "marble", accent: "#33343A" },
              { name: "Metal Corten", hex: "#8A5A3C", mood: "industrial", texture: "metal-matte", image: "/images/materials/stone/metal-corten.jpg" },
            ],
          },
          {
            id: "metal",
            label: "Metal Finishes",
            swatches: [
              { name: "Gold", hex: "#C4973A", mood: "mirror", texture: "metal-polished", image: "/images/materials/metal/gold.jpg" },
              { name: "Champagne Gold", hex: "#D7C39A", mood: "pale", texture: "metal-brushed", image: "/images/materials/metal/champagne-gold.jpg" },
              { name: "Brushed Gold", hex: "#B9964B", mood: "soft sheen", texture: "metal-brushed", image: "/images/materials/metal/brushed-gold.jpg" },
              { name: "Rose Gold", hex: "#C79B82", mood: "blush", texture: "metal-polished", image: "/images/materials/metal/rose-gold.jpg" },
              { name: "Bronze", hex: "#7A5C3E", mood: "aged", texture: "metal-matte", image: "/images/materials/metal/bronze.jpg" },
              { name: "Gunmetal Grey", hex: "#4A4E54", mood: "moody", texture: "metal-brushed", image: "/images/materials/metal/gunmetal-grey.jpg" },
              { name: "Brushed Stainless Steel", hex: "#AEB2B5", mood: "crisp", texture: "metal-brushed", image: "/images/materials/metal/brushed-stainless-steel.jpg" },
              { name: "Matte Black", hex: "#1D1D1F", mood: "still", texture: "metal-matte", image: "/images/materials/metal/matte-black.jpg" },
              { name: "Polished Black", hex: "#121214", mood: "sharp", texture: "metal-polished", image: "/images/materials/metal/polished-black.jpg" },
            ],
          },
        ]}
      />

      {/* THE ECHO — testimonials */}
      <TheEcho quotes={TESTIMONIALS} />

      {/* THE THRESHOLD — the door opens onto the final ask */}
      <DoorPassage
        eyebrow="Begin"
        headline="If you have a space, a vision, or just a quiet idea, we'd like to hear it."
        ctaLabel="Begin a project"
        ctaHref="/contact"
        microcopy="Replies within two working days"
      />
    </>
  );
}
