import { groq } from "next-sanity";

export const ALL_PROJECTS_QUERY = groq`
  *[_type == "project" && defined(slug.current)] | order(orderRank asc, year desc) {
    _id,
    title,
    "slug": slug.current,
    location,
    year,
    typology,
    palette,
    excerpt,
    hero,
    featured
  }
`;

export const PROJECT_BY_SLUG_QUERY = groq`
  *[_type == "project" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    location,
    year,
    typology,
    area,
    palette,
    materials,
    excerpt,
    body,
    hero,
    gallery,
    related[]-> {
      _id,
      title,
      "slug": slug.current,
      hero
    }
  }
`;

export const FEATURED_PROJECTS_QUERY = groq`
  *[_type == "project" && featured == true] | order(orderRank asc) [0...6] {
    _id,
    title,
    "slug": slug.current,
    location,
    year,
    hero
  }
`;

export const HALO_HIGHLIGHTS_QUERY = groq`
  *[_type == "haloHighlight"] | order(orderRank asc) [0...8] {
    _id,
    label,
    detail,
    image,
    coords
  }
`;

export const ALL_TESTIMONIALS_QUERY = groq`
  *[_type == "testimonial"] | order(orderRank asc) {
    _id,
    quote,
    author,
    project,
    source
  }
`;

export const ALL_JOURNAL_QUERY = groq`
  *[_type == "journalPost" && defined(slug.current)] | order(publishedAt desc) {
    _id,
    title,
    "slug": slug.current,
    publishedAt,
    excerpt,
    cover
  }
`;

export const JOURNAL_BY_SLUG_QUERY = groq`
  *[_type == "journalPost" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    publishedAt,
    excerpt,
    body,
    cover,
    author
  }
`;

export const SITE_SETTINGS_QUERY = groq`
  *[_type == "siteSettings"][0] {
    heroVideo,
    heroPoster,
    studioPortrait,
    studioInterior,
    contactImage
  }
`;
