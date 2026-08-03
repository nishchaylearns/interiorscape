/**
 * InteriorScape — site-wide constants.
 * Edit here, not scattered through components.
 */

export const SITE = {
  name: "InteriorScape",
  tagline: "Residential interiors, made to be lived in.",
  url: "https://interiorscape.ae",
  description:
    "InteriorScape is a Dubai-based residential interior design and fitout studio building homes you can feel before you see them.",
  email: "studio@interiorscape.ae",
  // Where contact-form enquiries are delivered. Temporary inbox for testing;
  // switch back to `email` (or set CONTACT_TO_EMAIL) when the studio mailbox
  // is live.
  leadInbox: "nishchay.3012@gmail.com",
  phone: "+971 58 588 0060",
  phoneDisplay: "+971 58 588 0060",
  whatsapp: "+971585880060",
  address: {
    line1: "Al Quoz",
    line2: "Behind Tesla Showroom",
    city: "Dubai",
    country: "United Arab Emirates",
    maps: "https://www.google.com/maps/place/Signature+Spaces+Trading+LLC/@25.1273719,55.2129567,17z/data=!4m2!3m1!1s0x3e5f6b2a36eba9d3:0x26fc27aa4e27c2ab",
  },
  social: {
    instagram: "https://www.instagram.com/interiorscape.ae/",
    instagramHandle: "@interiorscape.ae",
  },
  founder: {
    name: "Ankur Taneja",
    role: "Founder & Principal",
  },
} as const;

export const NAV = [
  { label: "Work", href: "/work" },
  { label: "Studio", href: "/studio" },
  { label: "Process", href: "/process" },
  { label: "Contact", href: "/contact" },
] as const;

export const SERVICES = [
  {
    title: "Full Residential Fitout",
    body: "Turn-key transformation from empty shell to handover: structural, joinery, finishes, lighting, soft styling.",
  },
  {
    title: "Kitchens & Wardrobes",
    body: "Custom millwork built in our Al Quoz workshop. Lacquered, veneered, fluted, hand-finished.",
  },
  {
    title: "Living & Bedroom Design",
    body: "Quiet rooms with the right ratio of stillness to detail. Where the eye lands, the hand follows.",
  },
  {
    title: "Lighting Design",
    body: "Three layers of light: ambient, task, accent. Engineered before a wall is closed.",
  },
  {
    title: "FF&E & Soft Styling",
    body: "Furniture, fixtures, equipment. Sourced, curated, placed. The last 10% that makes a house a home.",
  },
  {
    title: "Project Management",
    body: "One studio, one accountable team, one timeline. No subcontractor finger-pointing.",
  },
] as const;

export const PROCESS_STEPS = [
  {
    n: "01",
    label: "Discovery",
    title: "We listen before we draw.",
    body: "An unhurried first conversation in your space, or ours. We map how you live now, and how you want to.",
  },
  {
    n: "02",
    label: "Concept",
    title: "A single, considered direction.",
    body: "Mood, plan, palette, light. Presented in person, no committee renders.",
  },
  {
    n: "03",
    label: "Detail Design",
    title: "Every joint, every reveal.",
    body: "Joinery drawings, material samples, lighting schedules. Built before it's built.",
  },
  {
    n: "04",
    label: "Sourcing",
    title: "From the workshop and the world.",
    body: "Custom millwork in-house. Furniture and finishes sourced globally, edited locally.",
  },
  {
    n: "05",
    label: "Build",
    title: "Our team, on your site.",
    body: "One project manager. One foreman. Daily reports. Weekly walkthroughs.",
  },
  {
    n: "06",
    label: "Handover",
    title: "Keys, on a tray, with a story.",
    body: "Final styling, owner walkthrough, care guide. The last day on site is the first day at home.",
  },
] as const;
