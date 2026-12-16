import { listingRoutes } from "@/lib/i18n/listing-routes";
import { articleSitemapImages } from "@/lib/articleImageSeo";
import { articleEditorialSitemapImages } from "@/lib/articleEditorialImages";
import type { MetadataRoute } from "next";
import { publishedTranslations, getLanguageAlternates } from "@/lib/i18n/registry";
import { isEnglishPage } from "@/lib/i18n/english";
import { categories, getPublishedArticles } from "@/data/articles";
import { getArticleLastUpdated } from "@/lib/articleSeo";
import { getArticleCanonicalUrl } from "@/lib/articleValidation";
import { getAuthorProfiles } from "@/lib/authors";
import { toCategorySlug } from "@/lib/categories";
import { siteUrl } from "@/lib/seo";

const staticRouteDates: Record<string, string> = {
  "/ai-transparency/": "2026-12-16",
  "/about/": "2026-12-16",
  "/contact/": "2026-12-16",
  "/authors/": "2026-12-16",
  "/editorial-policy/": "2026-12-16",
  "/corrections-policy/": "2026-12-16",
  "/newsletter/": "2026-06-26",
  "/privacy-policy/": "2026-12-16",
  "/cookie-policy/": "2026-12-16",
  "/terms/": "2026-12-16"
};

function latestArticleUpdate(articles: ReturnType<typeof getPublishedArticles>) {
  return articles.reduce((latest, article) => {
    const updated = getArticleLastUpdated(article);
    return updated > latest ? updated : latest;
  }, "2026-12-16");
}

export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getPublishedArticles();
  const latestPublishedUpdate = latestArticleUpdate(articles);
  const publicRoutes = [
    "/",
    "/articles/",
    "/about/",
    "/ai-transparency/",
    "/contact/",
    "/authors/",
    "/editorial-policy/",
    "/corrections-policy/",
    "/newsletter/",
    "/trending/",
    "/privacy-policy/",
    "/cookie-policy/",
    "/terms/"
  ];

  for (const record of publishedTranslations) {
    if (!isEnglishPage(record.englishPath)) throw new Error(`Missing English source: ${record.path}`);
  }
  return [
    ...listingRoutes.map(route => ({ url: `${siteUrl}${route.path}`, lastModified: new Date(latestPublishedUpdate), alternates: { languages: getLanguageAlternates(route.path) } })),
    ...publishedTranslations.map((record) => ({
      url: `${siteUrl}${record.path}`,
      lastModified: new Date(record.updatedAt),
      ...(record.kind === "article" && record.image ? { images: [...articleSitemapImages(record.image.src), ...articleEditorialSitemapImages(record.englishPath.split("/").filter(Boolean).at(-1)!, record.locale)] } : {}),
      alternates: { languages: getLanguageAlternates(record.path) }
    })),
    ...publicRoutes.map((route) => ({
      url: route === "/" ? `${siteUrl}/` : `${siteUrl}${route}`,
      alternates: { languages: getLanguageAlternates(route) },
      lastModified: new Date(staticRouteDates[route] ?? latestPublishedUpdate),
      changeFrequency: route === "/" || route === "/articles/" || route === "/trending/" ? "daily" as const : "monthly" as const,
      priority: route === "/" ? 1 : route === "/articles/" || route === "/trending/" ? 0.85 : 0.65
    })),
    ...articles.map((article) => ({
      url: getArticleCanonicalUrl(article.slug),
      images: [...articleSitemapImages(article.coverImage), ...articleEditorialSitemapImages(article.slug)],
      alternates: { languages: getLanguageAlternates(`/articles/${article.slug}/`) },
      lastModified: new Date(getArticleLastUpdated(article)),
      changeFrequency: "weekly" as const,
      priority: 0.8
    })),
    ...categories.map((category) => ({
      url: `${siteUrl}/category/${toCategorySlug(category)}/`,
      alternates: { languages: getLanguageAlternates(`/category/${toCategorySlug(category)}/`) },
      lastModified: new Date(
        latestArticleUpdate(articles.filter((article) => article.category === category)) || latestPublishedUpdate
      ),
      changeFrequency: "daily" as const,
      priority: 0.75
    })),
    ...getAuthorProfiles().map((author) => ({
      url: `${siteUrl}/authors/${author.slug}/`,
      alternates: { languages: getLanguageAlternates(`/authors/${author.slug}/`) },
      lastModified: new Date(latestPublishedUpdate),
      changeFrequency: "monthly" as const,
      priority: 0.55
    }))
  ];
}
