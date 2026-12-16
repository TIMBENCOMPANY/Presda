import type { Article } from "@/data/articles";
import { presdaImageCreator } from "@/lib/imageCreators";
import { getImageRights } from "@/lib/imageRights";
import { articleImageJsonLd, articleImagePage } from "@/lib/articleImageSeo";
import { getAuthorProfile, getAuthorSchemaType, toAuthorSlug } from "@/lib/authors";
import { categoryLabels } from "@/lib/categories";
import { absoluteUrl, defaultOgImage, siteName, siteUrl } from "@/lib/seo";

export type ArticleSection = {
  id: string;
  title: string;
  level: 2 | 3;
};

export type ArticleFaq = {
  question: string;
  answer: string;
};

export type ArticleReference = {
  name: string;
  url?: string;
};

export type ArticleContentBlock = {
  block: string;
  originalIndex: number;
};

export function articleSectionId(index: number) {
  return `section-${index}`;
}

export function getArticleLastUpdated(article: Article) {
  return article.lastUpdated ?? article.date;
}

export function getArticleSections(article: Article): ArticleSection[] {
  return getArticleContentWithoutInlineFaq(article).flatMap(({ block, originalIndex: index }) => {
    if (!block.startsWith("## ") && !block.startsWith("### ")) {
      return [];
    }

    const level = block.startsWith("### ") ? 3 : 2;
    const title = block.replace(/^#{2,3}\s+/, "");

    if (title.toLowerCase() === "faq" || title.toLowerCase() === "source references") {
      return [];
    }

    return [
      {
        id: articleSectionId(index),
        title,
        level
      }
    ];
  });
}

export function getArticleFaqs(article: Article): ArticleFaq[] {
  if (hasArticleSpecificFaqs(article)) {
    return article.faq;
  }

  const faqIndex = article.content.findIndex((block) => block.trim().toLowerCase() === "## faq");

  if (faqIndex !== -1) {
    const faqs: ArticleFaq[] = [];

    for (let index = faqIndex + 1; index < article.content.length; index += 1) {
      const block = article.content[index];

      if (block.startsWith("## ")) {
        break;
      }

      if (block.startsWith("### ")) {
        const answer = article.content[index + 1];

        if (answer && !answer.startsWith("#")) {
          faqs.push({
            question: block.replace(/^###\s+/, ""),
            answer
          });
          index += 1;
        }
      }
    }

    if (faqs.length) {
      return faqs;
    }
  }

  return [];
}

export function hasArticleSpecificFaqs(article: Article): article is Article & { faq: ArticleFaq[] } {
  return Boolean(article.faq?.length);
}

export function getArticleSchemaType(article: Article) {
  if (article.schemaType) return article.schemaType;

  if (article.category === "World" || article.category === "Paparazzi" || article.category === "Sport" || article.category === "World Cup 2026") {
    return "NewsArticle";
  }

  return "Article";
}

export function getArticleReferences(article: Article): ArticleReference[] {
  if (article.references?.length) {
    return article.references;
  }

  if (article.source?.url && !article.source.url.includes("example.com")) {
    return [article.source];
  }

  return [];
}

// SourceBox already lists the complete bibliography in all four locales.
// Keep the author's note and any distinct annotation. Preserve original indices
// for links to headings, embedded graphics and localized tables.
export function withoutRepeatedBibliography(article: Article, blocks: ArticleContentBlock[]): ArticleContentBlock[] {
  const refs = getArticleReferences(article).filter(ref => ref.url);
  if (refs.length < 3 || blocks.length < refs.length + 2) return blocks;
  const urls = new Set(refs.map(ref => ref.url));
  if (urls.size !== refs.length) return blocks;
  const start = blocks.length - refs.length;
  const previous = blocks[start - 1].block;
  if (!previous.trim() || /^(?:#|\[)/.test(previous)) return blocks;
  const tail = blocks.slice(start);
  for (const { block } of tail) {
    const match = /^\[[^\]\n]+\]\((https?:\/\/\S+)\)$/.exec(block);
    if (!match || !urls.delete(match[1])) return blocks;
  }
  const exact = new Set(refs.map(ref => `[${ref.name}](${ref.url})`));
  return [...blocks.slice(0, start), ...tail.filter(({ block }) => !exact.has(block))];
}

export function getArticleContentWithoutInlineFaq(article: Article): ArticleContentBlock[] {
  const faqIndex = article.content.findIndex((block) => block.trim().toLowerCase() === "## faq");
  const withOriginalIndex = article.content.map((block, originalIndex) => ({ block, originalIndex }));

  if (faqIndex === -1) {
    return withOriginalIndex;
  }

  const nextSectionIndex = article.content.findIndex((block, index) => index > faqIndex && block.startsWith("## "));

  if (nextSectionIndex === -1) {
    return withOriginalIndex.slice(0, faqIndex);
  }

  return [...withOriginalIndex.slice(0, faqIndex), ...withOriginalIndex.slice(nextSectionIndex)];
}

export function articleJsonLd(article: Article) {
  const url = `${siteUrl}/articles/${article.slug}/`;
  const image = articleImageJsonLd(article.coverImage, article.coverAlt, url);
  const authorUrl = `${siteUrl}/authors/${toAuthorSlug(article.author)}/`;

  return {
    "@context": "https://schema.org",
    "@type": getArticleSchemaType(article),
    "@id": `${url}#article`,
    url,
    inLanguage: "en",
    headline: article.title,
    description: article.excerpt,
    image,
    datePublished: article.date,
    dateModified: getArticleLastUpdated(article),
    articleSection: categoryLabels[article.category],
    keywords: article.tags.join(", "),
    citation: getArticleReferences(article).map((reference) => reference.url ?? reference.name),
    author: {
      "@type": getAuthorSchemaType(article.author),
      name: article.author,
      url: authorUrl
    },
    publisher: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: siteName,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl(defaultOgImage),
        creator: presdaImageCreator,
        ...getImageRights(defaultOgImage)
      }
    },
    mainEntityOfPage: articleImagePage(url)
  };
}

export function authorJsonLd(article: Article) {
  const author = getAuthorProfile(toAuthorSlug(article.author));

  if (getAuthorSchemaType(article.author) === "Organization") {
    return {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: article.author,
      url: `${siteUrl}/authors/${toAuthorSlug(article.author)}/`,
      description: author?.bio,
      parentOrganization: {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: siteName
      }
    };
  }

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: article.author,
    url: `${siteUrl}/authors/${toAuthorSlug(article.author)}/`,
    jobTitle: author?.role,
    description: author?.bio,
    worksFor: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: siteName
    }
  };
}

export function faqJsonLd(faqs: ArticleFaq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer
      }
    }))
  };
}
