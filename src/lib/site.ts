export const siteConfig = {
  name: "SBU Reselling Platform",
  description:
    "A campus marketplace for verified Stony Brook students with secure listings, direct messaging, and AI-assisted selling workflows.",
  highlights: [
    "Student verification",
    "Role-based access control",
    "AI-assisted listings",
  ],
  foundationAreas: [
    {
      eyebrow: "Architecture",
      title: "Modular from the start",
      description:
        "The codebase starts as a clean Next.js app with shared validation and room to split services later without rewriting the core domain logic.",
    },
    {
      eyebrow: "Validation",
      title: "Schema-first contracts",
      description:
        "Zod schemas define the request and domain boundaries early so forms, API handlers, and database workflows can stay aligned.",
    },
    {
      eyebrow: "Roadmap",
      title: "Built for marketplace flows",
      description:
        "The next phase adds Prisma models, authentication, and listing management so the marketplace can move from scaffold to usable product.",
    },
  ],
} as const;
