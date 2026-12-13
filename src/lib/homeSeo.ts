import type { Metadata } from "next";
import { listingMessages } from "./i18n/listing-messages";
import type { Locale } from "./i18n/routing";
import { absoluteUrl, createPageMetadata, siteName } from "./seo";

const image = { url: absoluteUrl("/presda-edition.jpg"), width: 1200, height: 630 };
const homePath = (locale: Locale) => locale === "en" ? "/" : `/${locale}/`;
const captions = {
  en: "A red and white paper globe resting on folded newspapers",
  fr: "Un globe terrestre en papier rouge et blanc posé sur des journaux pliés",
  ar: "كرة أرضية ورقية باللونين الأحمر والأبيض فوق صحف مطوية",
  es: "Un globo terráqueo de papel rojo y blanco sobre periódicos doblados"
};

export function homeMetadata(locale: Locale): Metadata {
  const { homeTitle: title, homeDescription: description } = listingMessages[locale];
  const base = createPageMetadata({ title, description, path: homePath(locale), image: image.url });
  const preview = { ...image, alt: captions[locale] };
  return {
    ...base,
    title: { absolute: title },
    openGraph: {
      ...base.openGraph,
      locale: { en: "en_US", fr: "fr_FR", es: "es_ES", ar: "ar_AR" }[locale],
      images: [{ ...preview, type: "image/jpeg" }]
    },
    twitter: { card: "summary_large_image", title, description, images: [preview] }
  };
}

export function homeJsonLd(locale: Locale) {
  const { homeTitle, homeDescription } = listingMessages[locale];
  const url = absoluteUrl(homePath(locale));
  const publisher = { "@id": absoluteUrl("/#organization") };
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": url + "#webpage",
    url, name: homeTitle, description: homeDescription, inLanguage: locale, publisher,
    isPartOf: {
      "@type": "WebSite", "@id": absoluteUrl("/#website"),
      name: siteName, url: absoluteUrl("/"), publisher,
      inLanguage: ["en", "fr", "ar", "es"]
    },
    primaryImageOfPage: {
      "@type": "ImageObject", "@id": absoluteUrl("/#edition-image"),
      ...image, contentUrl: image.url, creator: publisher
    }
  };
}
