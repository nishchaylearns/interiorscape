import type { Image, PortableTextBlock } from "sanity";

export type SanityImage = Image & {
  alt?: string;
  asset?: {
    _ref: string;
    _type: "reference";
  };
};

export type Project = {
  _id: string;
  title: string;
  slug: string;
  location?: string;
  year?: number;
  typology?: string;
  area?: string;
  palette?: { hex: string; name?: string }[];
  materials?: string[];
  excerpt?: string;
  body?: PortableTextBlock[];
  hero?: SanityImage;
  gallery?: SanityImage[];
  featured?: boolean;
  related?: Pick<Project, "_id" | "title" | "slug" | "hero">[];
};

export type HaloHighlight = {
  _id: string;
  label: string;
  detail?: string;
  image: SanityImage;
  coords?: { x: number; y: number };
};

export type Testimonial = {
  _id: string;
  quote: string;
  author: string;
  project?: string;
  source?: string;
};

export type JournalPost = {
  _id: string;
  title: string;
  slug: string;
  publishedAt: string;
  excerpt?: string;
  body?: PortableTextBlock[];
  cover?: SanityImage;
  author?: string;
};

export type SiteSettings = {
  heroVideo?: { url: string };
  heroPoster?: SanityImage;
  studioPortrait?: SanityImage;
  studioInterior?: SanityImage;
  contactImage?: SanityImage;
};
