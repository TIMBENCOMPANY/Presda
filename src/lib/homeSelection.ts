import type { Article } from "@/data/articles";
import type { Translation } from "@/lib/i18n/content";
import type { Locale } from "@/lib/i18n/routing";

// Homepage editorial placements only. Category selections remain independent.
export const homeBreakingSlug = "cas-morocco-senegal-afcon-2025-verdict";
export const homeHeroSlugs = [
  "achraf-hakimi-one-retail-investment-morocco",
  "michael-jordan-20-million-jordan-assist-former-players",
  "arabian-oryx-extinct-wild-conservation-comeback",
  "japan-lost-wallets-police-property-system",
  "honey-badger-anatomy-behaviour-venom-resistance",
  "nasa-roman-space-telescope-first-images-december-2026",
  "liverpool-bezos-backed-1892-holdings-regulatory-approval-2026",
  "doordash-2026-data-breach-273-million-email-addresses",
  "baf-cancer-mutations-ctcf-shared-weakness-study-2026",
  "tom-cruise-digger-golden-globes-2027-nomination-protest",
  "morocco-accuray-helix-first-cancer-patients-temara",
  "syria-liberation-day-2026-two-years-assad-fall",
  "eisenkot-government-announcement-netanyahu-knesset-2026",
  "kimi-antonelli-2026-formula-one-world-champion",
  "cristiano-ronaldo-son-ufc-fight-night-riyadh-2026",
  "finland-independence-day-2026-109-years"
] as const;

// Keep the existing latest/more feeds independent of this carousel-only change.
const homeFeedExclusionSlugs = [
  "harry-kane-ballon-dor-2026-england-25-year-wait",
  "sir-nils-olav-penguin-major-general",
  "margot-robbie-hollywood-star-powerful-producer",
  "megan-fox-subs-co-owner-tim-stokely",
  "african-safaris-wildlife-conservation-travel",
  "console-wars-playstation-xbox-nintendo",
  "extinct-animals-lost-creatures-planet",
  "isaac-newton-life-gravity-laws-motion",
  "what-happens-inside-black-hole",
  "culture-of-tattoos-ancient-rituals-modern-art",
  "animal-testing-hidden-cost-scientific-progress",
  "airplanes-wright-brothers-modern-aviation",
  "lost-library-alexandria-knowledge-vanished"
] as const;

export const homeSideSlugs = [
  "giordano-bruno-philosopher-heresy",
  "moon-landing-conspiracy-apollo-evidence",
  "area-51-aliens-myth-reality-secret-aircraft"
] as const;

export function selectHomeArticles(articles: readonly Article[], now: Date, locale: Locale = "en", translations: readonly Translation[] = []) {
  const isDue = (date: string) => Number.isFinite(Date.parse(date)) && Date.parse(date) <= now.getTime();
  const localized = new Set(translations.filter(record => record.locale === locale && record.kind === "article" && record.status === "published" && isDue(record.publishedAt)).map(record => record.englishPath));
  const eligible = articles.filter(article =>
    (article.status === undefined || article.status === "published") && article.draft !== true
    && !(article as Article & { archived?: boolean }).archived && isDue(article.date)
    && (locale === "en" || localized.has(`/articles/${article.slug}/`))
  );
  const bySlug = new Map(eligible.map(article => [article.slug, article]));
  const pick = (slugs: readonly string[]) => slugs.flatMap(slug => {
    const article = bySlug.get(slug);
    return article ? [article] : [];
  });
  const featured = pick(homeHeroSlugs);
  const editorialPicks = pick(homeSideSlugs);
  const excluded = new Set([...pick(homeFeedExclusionSlugs), ...editorialPicks].map(article => article.slug));
  const remaining = Array.from(bySlug.values()).filter(article => !excluded.has(article.slug))
    // Lead today's feed with the breaking verdict; later dates still take precedence.
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date)
      || Number(b.slug === homeBreakingSlug) - Number(a.slug === homeBreakingSlug)
      || (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
  return { featured, editorialPicks, latest: remaining.slice(0, 15), moreArticles: remaining.slice(15, 21) };
}
