import { listingEnglishPaths, listingPath } from "./listing-routes";

export const locales = ["en", "ar", "fr", "es"] as const;
export type Locale = (typeof locales)[number];
export type TranslationLocale = Exclude<Locale, "en">;
export const languageNames: Record<Locale, string> = { en: "English", ar: "العربية", fr: "Français", es: "Español" };
export type TranslationRoute = { locale: TranslationLocale; englishPath: string; path: string };

export function isTranslationLocale(value: string): value is TranslationLocale {
  return value === "ar" || value === "fr" || value === "es";
}

export function normalizePath(path: string) {
  let clean = path.split(/[?#]/)[0];
  try { clean = decodeURI(clean); } catch { /* Keep malformed input for the 404 path. */ }
  return clean === "/" ? "/" : `/${clean.split("/").filter(Boolean).join("/")}/`;
}

export function englishPathFor(path: string, routes: readonly TranslationRoute[]) {
  const normalized = normalizePath(path);
  const translation = routes.find((route) => route.path === normalized);
  return translation?.englishPath ?? (normalized.replace(/^\/(ar|fr|es)(?=\/)/, "") || "/");
}

export function languageDestination(path: string, locale: Locale, routes: readonly TranslationRoute[]) {
  // Listing editions exist independently of article translation records. The
  // homepage may hydrate with its internal /index/ alias on the production host.
  const listingSource = normalizePath(path).replace(/^\/(ar|fr|es)(?=\/)/, "")
    .replace(/\/index(?:\.html)?\/$/, "/") || "/";
  const listing = listingEnglishPaths.find((candidate) => candidate === listingSource
    || (candidate.startsWith("/category/") && candidate.replace("/category/", "/") === listingSource));
  if (listing) return listingPath(listing, locale);

  const englishPath = englishPathFor(path, routes);
  return locale === "en" ? englishPath : routes.find((route) => route.englishPath === englishPath && route.locale === locale)?.path ?? englishPath;
}

// Resolve plain article references at display time. Keep the stored source URL
// and any citation pointing at a particular document fragment unchanged.
export function articleReferenceHref(url: string, locale: Locale, routes: readonly TranslationRoute[]) {
  const match = /^(?:https:\/\/presda\.com)?(\/articles\/[a-z0-9-]+\/?)$/.exec(url);
  if (locale === "en" || !match) return url;
  const source = normalizePath(match[1]);
  return routes.find(route => route.englishPath === source && route.locale === locale)?.path ?? url;
}

export function languageAlternates(path: string, routes: readonly TranslationRoute[]) {
  const englishPath = englishPathFor(path, routes);
  return Object.fromEntries([
    ["en", `https://presda.com${englishPath}`],
    ...routes.filter((route) => route.englishPath === englishPath).map((route) => [route.locale, `https://presda.com${route.path}`]),
    ["x-default", `https://presda.com${englishPath}`]
  ]);
}
