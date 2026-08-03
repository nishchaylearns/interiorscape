/**
 * Project data — real InteriorScape / Kitchenscape projects,
 * photographed on site. All images live in /public/images/work.
 *
 * Naming follows the studio convention: the place leads, the
 * room follows. No invented clients, no stock photography.
 */

export type WorkProject = {
  slug: string;
  title: string;
  location: string;
  year: number;
  typology: string;
  area?: string;
  excerpt: string;
  hero: string;
  heroAlt: string;
  gallery?: { src: string; alt: string; aspect?: "tall" | "wide" | "square" }[];
  palette?: { name: string; hex: string; mood?: string }[];
  materials?: string[];
  body?: string[];
  featured?: boolean;
};

const w = (slug: string, file: string) => `/images/work/${slug}/${file}`;

export const PROJECTS: WorkProject[] = [
  {
    slug: "jumeirah-park",
    title: "Villa Jumeirah Park",
    location: "Jumeirah Park, Dubai",
    year: 2022,
    typology: "Kitchen & Joinery",
    excerpt:
      "A family kitchen rebuilt around one long quartz island: waterfall edges, seating for five, and pendant light that holds the evening together.",
    hero: w("jumeirah-park", "hero.jpg"),
    heroAlt:
      "Jumeirah Park villa kitchen with book-matched quartz waterfall island and black pendant lights",
    featured: true,
    palette: [
      { name: "Calacatta Quartz", hex: "#E8E5DD", mood: "bright" },
      { name: "Ivory Lacquer", hex: "#EFEDE6", mood: "soft" },
      { name: "Smoked Walnut", hex: "#4A3526", mood: "anchored" },
      { name: "Black & Brass", hex: "#2A2722", mood: "evening" },
      { name: "Champagne", hex: "#C2A878", mood: "warm" },
    ],
    materials: [
      "Book-matched calacatta-pattern quartz, waterfall island",
      "Handle-less ivory lacquer cabinetry",
      "Smoked walnut feature wall",
      "Black-and-brass pendant trio",
      "Integrated appliance wall",
    ],
    body: [
      "The brief was a kitchen that could hold a full household: breakfast before school, friends on a Friday, and everything in between. The answer is one long island, veined stone folded over both ends, with seating that keeps the cook in the conversation.",
      "Cabinetry runs handle-less and quiet so the stone can speak. A smoked walnut wall anchors the dining side, and the pendant trio was hung low on purpose: light where the people are, not where the ceiling is.",
    ],
    gallery: [
      { src: w("jumeirah-park", "01.jpg"), alt: "Quartz counter detail with veining", aspect: "wide" },
      { src: w("jumeirah-park", "02.jpg"), alt: "Island seating and pendant lights" },
      { src: w("jumeirah-park", "03.jpg"), alt: "Kitchen run with integrated appliances" },
    ],
  },
  {
    slug: "emaar-south",
    title: "Townhouse Emaar South",
    location: "Emaar South, Dubai",
    year: 2024,
    typology: "Kitchen & Wardrobes",
    excerpt:
      "A greige kitchen with a fluted, under-lit island, fluted-glass tall units, and a shoe gallery that treats everyday objects like a collection.",
    hero: w("emaar-south", "hero.jpg"),
    heroAlt:
      "Emaar South townhouse kitchen in greige with fluted under-lit island and pendant lights",
    featured: true,
    palette: [
      { name: "Cashmere Greige", hex: "#C9C2B4", mood: "calm" },
      { name: "Fluted Brass", hex: "#B59356", mood: "warm" },
      { name: "Reeded Glass", hex: "#BFC8C6", mood: "textured" },
      { name: "Warm Oak", hex: "#B08D5F", mood: "grounded" },
      { name: "Graphite", hex: "#2E2E30", mood: "still" },
    ],
    materials: [
      "Greige matte cabinetry, handle-less",
      "Fluted island front with warm LED underglow",
      "Reeded-glass tall units, black framing",
      "Back-lit shoe and accessory display",
      "Pull-out spice and utensil internals",
    ],
    body: [
      "A townhouse kitchen that earns its keep twice over: as the working centre of the house and as the room guests see first. The island wears a fluted apron with a line of warm light underneath, so in the evening it appears to float.",
      "The tall units hide everything behind reeded glass: visible enough to feel open, soft enough to forgive a busy shelf. By the entrance, a back-lit display turns shoes and bags into the kind of object you would happily look at twice.",
    ],
    gallery: [
      { src: w("emaar-south", "01.jpg"), alt: "Back-lit display cabinet with shelving", aspect: "tall" },
      { src: w("emaar-south", "02.jpg"), alt: "Reeded glass tall units beside the kitchen run" },
      { src: w("emaar-south", "03.jpg"), alt: "Pull-out spice drawer, fully fitted" },
      { src: w("emaar-south", "04.jpg"), alt: "Living room media wall in warm neutrals", aspect: "wide" },
    ],
  },
  {
    slug: "jvc-lavender",
    title: "Lavender Residence",
    location: "Jumeirah Village Circle, Dubai",
    year: 2024,
    typology: "Apartment Fitout",
    excerpt:
      "A complete apartment fitout: stone-pattern wall panelling with fluted oak, a floating media console, and bathrooms with sculpted basins and back-lit mirrors.",
    hero: w("jvc-lavender", "hero.jpg"),
    heroAlt:
      "Lavender Residence kitchen island with calacatta surface and fluted oak side panel",
    featured: true,
    palette: [
      { name: "Calacatta", hex: "#EAE8E2", mood: "bright" },
      { name: "Fluted Oak", hex: "#A77F4E", mood: "tactile" },
      { name: "Greige Stone", hex: "#D6CEC2", mood: "soft" },
      { name: "Matte Black", hex: "#1F1F21", mood: "precise" },
      { name: "Warm LED", hex: "#E5C893", mood: "evening" },
    ],
    materials: [
      "Stone-pattern wall panelling, floor to ceiling",
      "Fluted oak slats at junctions and reveals",
      "Floating lacquered media console",
      "Sculpted stone basins, matte black fittings",
      "Organic back-lit mirrors",
    ],
    body: [
      "A full-apartment fitout where every wall earns its finish. The living room runs stone-pattern panelling broken by fluted oak, so the eye always has somewhere quiet to rest.",
      "The kitchen island carries the same logic: pale stone above, fluted timber below. In the bathrooms, sculpted basins sit on stone counters under organic back-lit mirrors, and the black fittings keep the whole composition crisp.",
    ],
    gallery: [
      { src: w("jvc-lavender", "01.jpg"), alt: "Kitchen with calacatta island and cream cabinetry", aspect: "wide" },
      { src: w("jvc-lavender", "02.jpg"), alt: "Kitchen run with integrated oven and hob" },
      { src: w("jvc-lavender", "03.jpg"), alt: "Floating media console on stone-pattern wall" },
      { src: w("jvc-lavender", "04.jpg"), alt: "Display niche with organic back-lit mirror", aspect: "tall" },
      { src: w("jvc-lavender", "05.jpg"), alt: "Vanity with sculpted basin and back-lit mirror" },
    ],
  },
  {
    slug: "private-villa",
    title: "The Graphite Villa",
    location: "Dubai",
    year: 2022,
    typology: "Villa Kitchen & Wardrobes",
    excerpt:
      "A villa finished in graphite and black quartz, warmed by a single line of brass light and an oak entrance door that softens the whole composition.",
    hero: w("private-villa", "hero.jpg"),
    heroAlt:
      "Dark graphite kitchen with black quartz island and bar stools in a Dubai villa",
    featured: true,
    palette: [
      { name: "Graphite", hex: "#3A3B3D", mood: "still" },
      { name: "Black Quartz", hex: "#1C1C1E", mood: "deep" },
      { name: "Smoked Oak", hex: "#8A6A45", mood: "warm" },
      { name: "Brass Light", hex: "#C9A35C", mood: "glow" },
      { name: "Bone Wall", hex: "#EDE7DC", mood: "open" },
    ],
    materials: [
      "Graphite matte cabinetry, full height",
      "Black quartz island and counters",
      "Recessed brass-tone light line",
      "Wide-plank oak entrance door",
      "Wardrobes with recessed black pulls and lit niche",
    ],
    body: [
      "Dark kitchens fail when they forget warmth. This one keeps it in two places: a recessed line of brass light that runs the length of the counter, and an oak door that greets you before the graphite does.",
      "The wardrobe suite carries the language upstairs: matte fronts, recessed pulls, and one lit niche in burnt orange, because a dark room deserves a single line of fire.",
    ],
    gallery: [
      { src: w("private-villa", "01.jpg"), alt: "Graphite kitchen with island and bar seating", aspect: "wide" },
      { src: w("private-villa", "02.jpg"), alt: "Kitchen in graphite with recessed lighting" },
      { src: w("private-villa", "03.jpg"), alt: "Oak entrance door in a bone-white hall", aspect: "tall" },
      { src: w("private-villa", "04.jpg"), alt: "Wardrobe with lit display niche" },
    ],
  },
  {
    slug: "dip-green-community",
    title: "Green Community West",
    location: "DIP, Dubai",
    year: 2023,
    typology: "Villa Kitchen & Wardrobes",
    excerpt:
      "A U-shaped villa kitchen in cashmere greige wrapped around a stone island, with a glass display wall and wardrobes in pale, book-matched veneer.",
    hero: w("dip-green-community", "hero.jpg"),
    heroAlt:
      "Green Community West villa kitchen in cashmere greige with stone island and garden window",
    featured: true,
    palette: [
      { name: "Cashmere", hex: "#CFC8BB", mood: "calm" },
      { name: "Calacatta Gold", hex: "#E9E4D9", mood: "bright" },
      { name: "Bronze Glass", hex: "#6E5B45", mood: "evening" },
      { name: "Pale Ash", hex: "#D9CDB9", mood: "light" },
      { name: "Matte Black", hex: "#222224", mood: "precise" },
    ],
    materials: [
      "Cashmere greige cabinetry, U-shaped run",
      "Stone-wrapped island with seamless joints",
      "Glass-front display tower, lit shelves",
      "Pale book-matched veneer wardrobes",
      "Under-cabinet task lighting throughout",
    ],
    body: [
      "A working family kitchen with a garden at its window. The greige run wraps three walls, the island holds the centre, and the lit display tower keeps glassware where the evening can find it.",
      "Upstairs, the wardrobes switch to a pale veneer, book-matched door to door, so the bedroom stays quiet even with eight doors of storage in it.",
    ],
    gallery: [
      { src: w("dip-green-community", "01.jpg"), alt: "Kitchen island with glass display tower", aspect: "wide" },
      { src: w("dip-green-community", "02.jpg"), alt: "Stone counter detail with under-light" },
      { src: w("dip-green-community", "03.jpg"), alt: "Lit glass-front cabinet" },
      { src: w("dip-green-community", "04.jpg"), alt: "Pale veneer wardrobes, book-matched", aspect: "tall" },
    ],
  },
  {
    slug: "jumeirah-heights",
    title: "Jumeirah Heights",
    location: "Jumeirah Heights, Dubai",
    year: 2022,
    typology: "Kitchen Renovation",
    excerpt:
      "A dated nineties kitchen taken back to the walls and rebuilt in charcoal and ice-grey granite, with a proper island where a peninsula used to crowd the room.",
    hero: w("jumeirah-heights", "hero.jpg"),
    heroAlt:
      "Renovated Jumeirah Heights kitchen in charcoal with grey granite island and steel hood",
    featured: true,
    palette: [
      { name: "Charcoal", hex: "#33363A", mood: "grounded" },
      { name: "Ice Granite", hex: "#DCDCD6", mood: "cool" },
      { name: "Brushed Steel", hex: "#9FA3A7", mood: "precise" },
      { name: "White Oak Floor", hex: "#C9B696", mood: "warm" },
    ],
    materials: [
      "Charcoal matte cabinetry, floor to ceiling",
      "Ice-grey granite, island and splashback",
      "Brushed steel hood and appliances",
      "Re-planned services and lighting",
    ],
    body: [
      "This was a renovation in the truest sense: the old kitchen came out to the slab, the services were re-routed, and the room was given a new logic. The peninsula that used to cut the space in half became a free-standing island you can walk all the way around.",
      "Charcoal cabinetry keeps the volume calm; the granite carries the pattern. It is the same room, and it is nothing like it.",
    ],
    gallery: [
      { src: w("jumeirah-heights", "01.jpg"), alt: "Granite splashback and steel sink run", aspect: "wide" },
      { src: w("jumeirah-heights", "02.jpg"), alt: "Charcoal island with granite top" },
    ],
  },
  {
    slug: "le-pont-la-mer",
    title: "La Mer Apartment",
    location: "Le Pont, La Mer, Jumeirah",
    year: 2024,
    typology: "Kitchen & Laundry",
    excerpt:
      "A compact coastal kitchen with a stone island lit from beneath, and a laundry tucked behind an oak-slatted screen you would happily leave open.",
    hero: w("le-pont-la-mer", "hero.jpg"),
    heroAlt:
      "Le Pont La Mer apartment kitchen with stone island and warm underglow",
    palette: [
      { name: "Calacatta", hex: "#E9E7E0", mood: "bright" },
      { name: "Soft Grey", hex: "#B9BCB8", mood: "calm" },
      { name: "Oak Slats", hex: "#A8814F", mood: "tactile" },
      { name: "Warm LED", hex: "#E2C48C", mood: "evening" },
    ],
    materials: [
      "Stone island with warm underglow",
      "Soft-grey handle-less cabinetry",
      "Oak-slatted utility screen",
      "Concealed laundry and storage wall",
    ],
    body: [
      "Sea-side apartments rarely spare space for the kitchen, so this one works in layers: a compact island that doubles as the breakfast table, a full storage wall, and a laundry that disappears behind oak slats.",
    ],
    gallery: [
      { src: w("le-pont-la-mer", "01.jpg"), alt: "Open-plan kitchen with island seating", aspect: "wide" },
      { src: w("le-pont-la-mer", "02.jpg"), alt: "Oak slat screen detail", aspect: "tall" },
    ],
  },
  {
    slug: "lavista-silicon-oasis",
    title: "LaVista Residence",
    location: "Dubai Silicon Oasis",
    year: 2022,
    typology: "Kitchen & Joinery",
    excerpt:
      "A white satin kitchen sharpened by absolute-black counters and brushed-gold hardware: proof that a modest footprint can still dress well.",
    hero: w("lavista-silicon-oasis", "hero.jpg"),
    heroAlt:
      "LaVista Residence kitchen in white satin with black counters and gold handles",
    palette: [
      { name: "White Satin", hex: "#F0EEE8", mood: "open" },
      { name: "Absolute Black", hex: "#171717", mood: "sharp" },
      { name: "Brushed Gold", hex: "#C8A35E", mood: "warm" },
      { name: "Smoke Grey", hex: "#8E8E8A", mood: "calm" },
    ],
    materials: [
      "White satin-lacquer cabinetry",
      "Absolute-black stone counters",
      "Brushed-gold bar handles",
      "Integrated laundry column",
    ],
    body: [
      "A clean white kitchen with its jewellery on: black stone counters and a line of brushed-gold pulls. The plan keeps cooking, washing and storage in one efficient lap of the room.",
    ],
    gallery: [
      { src: w("lavista-silicon-oasis", "01.jpg"), alt: "White cabinetry with gold handles", aspect: "wide" },
      { src: w("lavista-silicon-oasis", "02.jpg"), alt: "Kitchen corner with appliance run" },
    ],
  },
  {
    slug: "city-walk",
    title: "City Walk Apartment",
    location: "City Walk, Dubai",
    year: 2024,
    typology: "Kitchen & Wardrobes",
    excerpt:
      "A pure-white kitchen with a back-lit pantry wall, and a dressing corner built into the bedroom's quietest metre.",
    hero: w("city-walk", "hero.jpg"),
    heroAlt:
      "City Walk apartment kitchen in pure white with back-lit pantry",
    palette: [
      { name: "Pure White", hex: "#F4F2EC", mood: "open" },
      { name: "Oak Floor", hex: "#C5A06C", mood: "warm" },
      { name: "Amber Backlight", hex: "#DFBC82", mood: "evening" },
      { name: "Matte Black", hex: "#202022", mood: "precise" },
    ],
    materials: [
      "Pure-white handle-less cabinetry",
      "Back-lit pantry and display wall",
      "Island with integrated hob",
      "Fitted dressing table and wardrobes",
    ],
    body: [
      "White on white only works when the lines are perfect, so the cabinetry runs shadow-gap and handle-less, and the pantry glows amber behind it. In the bedroom, a fitted dressing corner makes use of the metre most apartments waste.",
    ],
    gallery: [
      { src: w("city-walk", "01.jpg"), alt: "Fitted dressing corner in white", aspect: "tall" },
    ],
  },
  {
    slug: "podium-villa",
    title: "Podium Villa",
    location: "Executive Tower, Business Bay",
    year: 2025,
    typology: "Kitchen & Wardrobes",
    excerpt:
      "Fluted bronze glass over exotic stone on one floor; soft classic wardrobes in cream on the next. One villa, two registers, one hand.",
    hero: w("podium-villa", "hero.jpg"),
    heroAlt:
      "Podium villa pantry with fluted bronze glass cabinet over exotic marble splashback",
    palette: [
      { name: "Fluted Bronze", hex: "#8A6F4D", mood: "evening" },
      { name: "Exotic Stone", hex: "#6B6F5E", mood: "wild" },
      { name: "Cream Classic", hex: "#EBE6DA", mood: "soft" },
      { name: "Warm LED", hex: "#E3C58E", mood: "glow" },
    ],
    materials: [
      "Fluted bronze-glass wall cabinets",
      "Exotic marble splashback, single slab",
      "Classic framed wardrobes in cream",
      "Integrated dresser and lit niches",
    ],
    body: [
      "Downstairs, the bar pantry plays rich: fluted bronze glass, a single slab of wild-figured stone, warm light inside the cabinet. Upstairs, the wardrobes go soft and classic in cream. Two registers, deliberately apart, finished by the same hand.",
    ],
    gallery: [
      { src: w("podium-villa", "01.jpg"), alt: "Fluted glass cabinet with lit interior", aspect: "tall" },
      { src: w("podium-villa", "02.jpg"), alt: "Classic cream wardrobes with dresser" },
    ],
  },
  {
    slug: "sidra-dubai-hills",
    title: "Villa Sidra",
    location: "Dubai Hills Estate",
    year: 2024,
    typology: "Kitchen",
    excerpt:
      "A breakfast bar in grey-figured granite, light timber tall units, and the hob facing the garden, where the cook can keep an eye on everything.",
    hero: w("sidra-dubai-hills", "hero.jpg"),
    heroAlt:
      "Villa Sidra kitchen in Dubai Hills with granite breakfast bar and light timber units",
    palette: [
      { name: "Grey Granite", hex: "#C9C9C2", mood: "cool" },
      { name: "Light Timber", hex: "#C7A876", mood: "warm" },
      { name: "Matte Black", hex: "#1E1E20", mood: "precise" },
      { name: "Glass Mosaic", hex: "#8B857A", mood: "textured" },
    ],
    materials: [
      "Grey-figured granite breakfast bar",
      "Light timber-grain tall units",
      "Black hob and ceiling-mount hood",
      "Integrated fridge column",
    ],
    body: [
      "An open kitchen for a Dubai Hills villa, planned around the sightline: the cook faces the room, the granite bar seats the audience, and the tall units keep the working wall behind the scenes.",
    ],
  },
  {
    slug: "pearl-jumeirah",
    title: "Pearl Jumeirah Villa",
    location: "Pearl Jumeirah, Dubai",
    year: 2025,
    typology: "Feature Walls & Joinery",
    excerpt:
      "A book-matched statuario wall met by fluted bronze panelling: the entrance moment of a villa that introduces itself without a word.",
    hero: w("pearl-jumeirah", "hero.jpg"),
    heroAlt:
      "Pearl Jumeirah villa entrance with book-matched statuario marble wall and fluted bronze panelling",
    palette: [
      { name: "Statuario", hex: "#EDEBE6", mood: "bright" },
      { name: "Fluted Bronze", hex: "#7A6248", mood: "evening" },
      { name: "Warm LED", hex: "#E5C893", mood: "glow" },
      { name: "Shadow Gap", hex: "#2C2A27", mood: "precise" },
    ],
    materials: [
      "Book-matched statuario feature wall",
      "Fluted bronze-tone panelling",
      "Concealed lighting at every reveal",
    ],
    body: [
      "Some rooms only need one move. Here it is a single book-matched marble wall, mirrored vein to vein, with fluted bronze panelling alongside and a thread of warm light in the reveal.",
    ],
  },
];

/** Studio, brand and section imagery — real photography, no stock. */
export const STUDIO_IMAGES = {
  heroPoster: "/images/hero/handle.jpg",
  logo: "/images/brand/logo.jpg",
  founderPortrait: "/images/studio/founder.jpg",
  showroom1: "/images/studio/showroom-1.jpg",
  showroom2: "/images/studio/showroom-2.jpg",
  showroom3: "/images/studio/showroom-3.jpg",
  samplesBox: "/images/studio/samples-1.jpg",
  samplesFan: "/images/studio/samples-2.jpg",
  brandBoard: "/images/studio/board.jpg",
  annotatedKitchen: "/images/studio/annotated-kitchen.jpg",
  brassDetail: "/images/studio/detail-brass.jpg",
};

export function getProjectBySlug(slug: string) {
  return PROJECTS.find((p) => p.slug === slug);
}

export function getFeaturedProjects() {
  return PROJECTS.filter((p) => p.featured);
}

export function getRelatedProjects(slug: string, count = 2) {
  return PROJECTS.filter((p) => p.slug !== slug).slice(0, count);
}
