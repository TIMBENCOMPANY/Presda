import { getPublishedArticles } from "@/data/articles";

export type AuthorProfile = {
  name: string;
  slug: string;
  role: string;
  bio: string;
};

export function toAuthorSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getAuthorProfiles(): AuthorProfile[] {
  const articles = getPublishedArticles();
  const names = Array.from(new Set(articles.map((article) => article.author))).sort();

  return names.map((name) => ({
    name,
    slug: toAuthorSlug(name),
    role: name === "PRESDA Editorial" ? "Shared editorial byline" : "Shared sports byline",
    bio:
      name === "PRESDA Editorial"
        ? "PRESDA Editorial is the publication’s shared byline for sourced reporting summaries, explainers and editorial analysis. PRESDA is independently owned and operated. Its Publisher & Editor-in-Chief is responsible for editorial decisions. Sources and update dates appear on articles; sourcing questions and corrections can be sent to contact@presda.com."
        : "PRESDA Sport is a shared publication byline for sports coverage, not an individual contributor. Editorial responsibility rests with PRESDA’s Publisher & Editor-in-Chief. Sources and publication dates appear on articles. Readers can send sourcing questions and corrections to contact@presda.com."
  }));
}

export function getAuthorProfile(slug: string) {
  return getAuthorProfiles().find((author) => author.slug === slug);
}

/** These are named editorial desks, not individual people. */
export function getAuthorSchemaType(name: string): "Organization" | "Person" {
  return name === "PRESDA Editorial" || name === "PRESDA Sport" ? "Organization" : "Person";
}
