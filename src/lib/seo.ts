import type { Metadata } from "next";
import { presdaImageCreator } from "@/lib/imageCreators";
import { getImageRights } from "@/lib/imageRights";
import { getLanguageAlternates } from "@/lib/i18n/registry";

export const siteUrl = "https://presda.com";
export const siteName = "PRESDA";
export const discoveryRobots = { index: true, follow: true, "max-image-preview": "large" as const };
// Search surfaces need an opaque background; keep the transparent UI mark separate.
export const defaultOgImage = "/favicon-dark.png";

export function absoluteUrl(path: string) {
  if (path.startsWith("http")) {
    return path;
  }

  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article" | "profile";
};

export function createPageMetadata({
  title,
  description,
  path,
  image = defaultOgImage,
  type = "website"
}: PageMetadataInput): Metadata {
  const url = absoluteUrl(path);
  const imageUrl = absoluteUrl(image);

  return {
    title,
    description,
    robots: discoveryRobots,
    alternates: {
      canonical: url,
      languages: getLanguageAlternates(path)
    },
    openGraph: {
      title,
      description,
      url,
      siteName,
      type,
      images: [
        {
          url: imageUrl,
          alt: "PRESDA red P brand mark"
        }
      ]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl]
    }
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "NewsMediaOrganization",
    "@id": `${siteUrl}/#organization`,
    name: siteName,
    url: siteUrl,
    founder: { "@type": "Person", name: "TIM BEN", "@id": absoluteUrl("/about/#founder"), url: absoluteUrl("/about/#founder") },
    publishingPrinciples: absoluteUrl("/editorial-policy/"),
    correctionsPolicy: absoluteUrl("/corrections-policy/"),
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl(defaultOgImage),
      creator: presdaImageCreator,
      ...getImageRights(defaultOgImage)
    },
    sameAs: [
      "https://www.instagram.com/presdaofficial",
      "https://pin.it/1WYOX7V6c",
      "https://flipboard.com/@PresdaOfficial",
      "https://www.facebook.com/profile.php?id=61589635535583"
    ],
    contactPoint: {
      "@type": "ContactPoint",
      email: "contact@presda.com",
      contactType: "editorial"
    }
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; url: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.url)
    }))
  };
}
