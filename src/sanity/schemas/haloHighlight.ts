import { defineType, defineField } from "sanity";

export const haloHighlight = defineType({
  name: "haloHighlight",
  title: "Halo highlight",
  type: "document",
  description:
    "A single material/detail point used in the home page Halo effect.",
  fields: [
    defineField({
      name: "label",
      title: "Label",
      type: "string",
      description: "e.g. 'Fluted oak'",
      validation: (r) => r.required().max(40),
    }),
    defineField({
      name: "detail",
      title: "Detail",
      type: "text",
      rows: 3,
      validation: (r) => r.max(280),
    }),
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "coords",
      title: "Coordinates",
      type: "object",
      description: "Position on the image, 0–100.",
      fields: [
        { name: "x", title: "X (0–100)", type: "number" },
        { name: "y", title: "Y (0–100)", type: "number" },
      ],
    }),
    defineField({
      name: "orderRank",
      title: "Sort rank",
      type: "number",
      initialValue: 100,
    }),
  ],
  preview: {
    select: { title: "label", subtitle: "detail", media: "image" },
  },
});
