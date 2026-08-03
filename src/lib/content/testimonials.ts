/**
 * Testimonial data — drawn from real Google reviews of
 * KitchenScape (sister company, same founder and team).
 *
 * Quotes are tidied verbatim excerpts: the reviewers' own words and
 * voice, trimmed to their strongest lines for the large display and
 * lightly cleaned of typos/text-speak. Reviewers are anonymized with
 * project descriptors rather than names, for privacy.
 */

export type Testimonial = {
  quote: string;
  author: string;
  project?: string;
  source?: string;
};

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "A professional, knowledgeable team, and work that is genuinely spotless. The quality came out even better than I expected — on par with luxury furniture houses.",
    author: "Private residence",
    project: "Dubai",
    source: "Google Reviews",
  },
  {
    quote:
      "Professional, accommodating, and patient with every last detail. The quality of work is excellent, and we would recommend them to anyone.",
    author: "Villa owner",
    project: "Mudon, Dubai",
    source: "Google Reviews",
  },
  {
    quote:
      "They designed our kitchen, wardrobe, vanity and cabinetry, and every piece looks beautiful. We searched many companies — theirs was the only quality we truly trusted.",
    author: "Apartment owner",
    project: "Dubai",
    source: "Google Reviews",
  },
  {
    quote:
      "I needed a precise, bespoke design for our entrance, and Ankur stayed patient to the very last detail. They don't consider the work done until the client is completely satisfied.",
    author: "Private residence",
    project: "Dubai",
    source: "Google Reviews",
  },
];
