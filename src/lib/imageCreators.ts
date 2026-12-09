import suppliedAiHeroCredits from "@/data/suppliedAiHeroCredits.json";
export type ImageCreator = { "@type": "Person" | "Organization"; name: string };

// The brand mark and illustrations explicitly credited as PRESDA productions.
// Evidence: docs/image-creator-metadata.md and docs/image-rights-metadata.md.
export const presdaImageCreator: ImageCreator = { "@type": "Organization", name: "PRESDA" };

const verifiedCreators: Record<string, ImageCreator> = {
  "/articles/business-oct25-skims-hero.jpg": presdaImageCreator,
  "/favicon-dark.png": presdaImageCreator,
  "/articles/extinct-2026-hero.jpg": presdaImageCreator,
  "/articles/tartaria-2026-hero.jpg": presdaImageCreator,
  "/articles/supermarket-2026-hero.png": presdaImageCreator,
  "/articles/bee-hero.png": presdaImageCreator,
  "/articles/dna-hero.png": presdaImageCreator,
  "/articles/brain-hero.png": presdaImageCreator,
  "/articles/bacteria-hero.png": presdaImageCreator,
  "/articles/universe-presda-hero.png": presdaImageCreator,
  "/articles/solar-hero.png": presdaImageCreator,
  "/articles/rj-mitte-gage-skidmore-2018.jpg": { "@type": "Person", name: "Gage Skidmore" },
  "/images/editorial/yassine-bounou.jpg": presdaImageCreator
};

/** Unknown sources have no default creator, including AI or supplied artwork. */
export function getImageCreator(source: string): ImageCreator | undefined {
  if (Object.prototype.hasOwnProperty.call(suppliedAiHeroCredits, source)) return presdaImageCreator;
  if (["/articles/bryan-johnson-blueprint-lab.png","/articles/epstein-island-little-st-james-investigation.png","/articles/mafia-history-organized-crime-empire.png","/articles/megan-fox-subs-ai-editorial-illustration.png","/articles/sarco-capsule-assisted-dying-switzerland.png","/articles/sex-education-hero.png","/images/articles/travel-hidden-gems-2026.webp","/images/articles/thumbnails/travel-hidden-gems-2026.webp","/images/articles/valuable-companies-2026.webp","/images/articles/thumbnails/valuable-companies-2026.webp"].includes(source)) return presdaImageCreator;
  if (["/images/articles/saad-lamjarred-french-court-cases.jpg","/images/articles/thumbnails/saad-lamjarred-french-court-cases.webp"].includes(source)) return presdaImageCreator;
  if (["/images/editorial/jon-snow-morocco.jpg","/images/editorial/achraf-hakimi-trophies.jpg"].includes(source)) return presdaImageCreator;
  if (["/articles/peter-margaret-dolphin-pool-telephone-approved.jpg","/articles/palmeiras-libertadores-trophy-archive.webp"].includes(source)) return presdaImageCreator;
  return Object.prototype.hasOwnProperty.call(verifiedCreators, source) ? verifiedCreators[source] : undefined;
}

/** Separate the photographer from the archive/agency retained in creditText. */
export function getPhenomenonImageCreator(number: number, creditedAuthor: string): ImageCreator | undefined {
  // The source identifies a book and uploader, not the illustrator.
  if (number === 11) return undefined;
  const photographers: Record<number, string> = { 4: "R. Hadian", 8: "Peter Rejcek", 12: "Chris Ratzlaff" };
  if (photographers[number]) return { "@type": "Person", name: photographers[number] };
  return { "@type": creditedAuthor === "NASA" ? "Organization" : "Person", name: creditedAuthor };
}
