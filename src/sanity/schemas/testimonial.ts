import { defineType, defineField } from "sanity";

export const testimonial = defineType({
  name: "testimonial",
  title: "Testimonial",
  type: "document",
  fields: [
    defineField({
      name: "quote",
      title: "Quote",
      type: "text",
      rows: 4,
      validation: (r) => r.required().max(500),
    }),
    defineField({
      name: "author",
      title: "Author",
      type: "string",
      validation: (r) => r.required().max(80),
    }),
    defineField({
      name: "project",
      title: "Related project (name or location)",
      type: "string",
    }),
    defineField({
      name: "source",
      title: "Source",
      type: "string",
      description: "e.g. Google Review",
    }),
    defineField({
      name: "orderRank",
      title: "Sort rank",
      type: "number",
      initialValue: 100,
    }),
  ],
  preview: {
    select: { title: "author", subtitle: "quote" },
  },
});
