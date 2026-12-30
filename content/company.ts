export const company = {
  name: "Heavens Inc.",
  tagline: "[TAGLINE]",
  location: "[CITY, COUNTRY]",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com",
  contact: {
    email: "[CONTACT DETAILS]",
    phone: "[CONTACT DETAILS]",
    whatsapp: "[CONTACT DETAILS]",
  },
  logo: "/heavens-logo-transparent.png",
  brandColors: {
    blue: "#1EA0EB",
    orange: "#FE7F2D",
    green: "#007E21",
  },
  team: "[TO BE PROVIDED]",
  history: "[TO BE PROVIDED]",
  completedProjects: "[TO BE PROVIDED]",
} as const;
