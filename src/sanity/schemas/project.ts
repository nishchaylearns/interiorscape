import { defineType, defineField } from "sanity";

export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (r) => r.required().max(80),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "location",
      title: "Location",
      type: "string",
      description: "e.g. Emirates Hills · Dubai",
    }),
    defineField({
      name: "year",
      title: "Year completed",
      type: "number",
      validation: (r) => r.min(2010).max(2099),
    }),
    defineField({
      name: "typology",
      title: "Typology",
      type: "string",
      description: "Villa, Apartment, Kitchen, Wardrobe, etc.",
    }),
    defineField({
      name: "area",
      title: "Area",
      type: "string",
      description: "e.g. 8,400 sq ft",
    }),
    defineField({
      name: "excerpt",
      title: "Excerpt",
      type: "text",
      rows: 3,
      description: "One or two-line summary used in lists and as opener on the case study.",
      validation: (r) => r.max(280),
    }),
    defineField({
      name: "body",
      title: "Body",
      type: "array",
      of: [{ type: "block" }],
    }),
    defineField({
      name: "hero",
      title: "Hero image",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({ name: "alt", title: "Alt text", type: "string" }),
      ],
      validation: (r) => r.required(),
    }),
    defineField({
      name: "gallery",
      title: "Gallery",
      type: "array",
      of: [
        {
          type: "image",
          options: { hotspot: true },
          fields: [
            { name: "alt", title: "Alt text", type: "string" },
            {
              name: "aspect",
              title: "Tile aspect",
              type: "string",
              options: {
                list: ["default", "tall", "wide", "square"],
              },
            },
          ],
        },
      ],
    }),
    defineField({
      name: "palette",
      title: "Palette",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            { name: "name", title: "Name", type: "string" },
            { name: "hex", title: "Hex", type: "string" },
            { name: "mood", title: "Mood (one word)", type: "string" },
          ],
        },
      ],
    }),
    defineField({
      name: "materials",
      title: "Materials list",
      type: "array",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "featured",
      title: "Featured on homepage",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "orderRank",
      title: "Sort rank",
      type: "number",
      description: "Lower numbers come first.",
      initialValue: 100,
    }),
    defineField({
      name: "related",
      title: "Related projects",
      type: "array",
      of: [{ type: "reference", to: [{ type: "project" }] }],
      validation: (r) => r.max(3),
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "location", media: "hero" },
  },
});
