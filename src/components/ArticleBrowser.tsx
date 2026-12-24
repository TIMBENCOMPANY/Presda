"use client";

import type { Locale } from "@/lib/i18n/routing";
import { listingDate, listingMessages } from "@/lib/i18n/listing-messages";
import Link from "next/link";
import { localizedCategories, messages } from "@/lib/i18n/messages";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { ArticleCategory } from "@/data/articles";
import type { ArticleListRecord } from "@/lib/articleCards";
import { ArticleCard } from "@/components/ArticleCard";
import { articleMatchesSearch } from "@/lib/articleSearch";

type ArticleBrowserProps = {
  locale?: Locale;
  articles: ArticleListRecord[];
  categories: ArticleCategory[];
  initialCategory?: ArticleCategory | "ALL";
  initialQuery?: string;
  compact?: boolean;
};

export function ArticleBrowser({ articles, categories, initialCategory = "ALL", initialQuery = "", compact = false, locale = "en" }: ArticleBrowserProps) {
  const t = listingMessages[locale];
  const categoryLabels = localizedCategories[locale];
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<ArticleCategory | "ALL">(initialCategory);
  const [sort, setSort] = useState("latest");

  const filtered = useMemo(() => {
    return articles
      .filter((article) => category === "ALL" || article.category === category)
      .filter((article) => articleMatchesSearch(article, query))
      .sort((a, b) => {
        if (sort === "oldest") return new Date(a.date).getTime() - new Date(b.date).getTime();
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      });
  }, [articles, category, query, sort]);

  return (
    <section>
      <div className={`${compact ? "mb-3 p-3" : "mb-4 p-2 sm:p-3"} grid min-w-0 gap-2 rounded-lg border border-[color:var(--border)] bg-[color:var(--card)] sm:grid-cols-[minmax(0,1fr)_auto_auto]`}>
        <label className="relative min-w-0">
          <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--muted)]" strokeWidth={1.5} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={messages[locale].searchPlaceholder}
            aria-label={messages[locale].search}
            className="min-h-11 w-full rounded-lg border border-[color:var(--border)] bg-[color:var(--bg)] ps-11 pe-4 text-sm outline-none transition focus:border-[#FF1A1A]"
          />
        </label>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value as ArticleCategory | "ALL")}
          className="min-h-11 w-full min-w-0 rounded-lg border border-[color:var(--border)] bg-[color:var(--bg)] px-4 text-sm outline-none transition focus:border-[#FF1A1A] sm:w-auto"
          aria-label={t.filter}
        >
          <option value="ALL">{t.allCategories}</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {categoryLabels[item]}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          className="min-h-11 w-full min-w-0 rounded-lg border border-[color:var(--border)] bg-[color:var(--bg)] px-4 text-sm outline-none transition focus:border-[#FF1A1A] sm:w-auto"
          aria-label={t.sort}
        >
          <option value="latest">{t.newest}</option>
          <option value="oldest">{t.oldest}</option>
        </select>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.slice(0, 24).map((article) => (
          <ArticleCard locale={locale} key={article.id} article={article} />
        ))}
      </div>

      {filtered.length > 24 && (
        <section className="mt-8">
          <h2 className="mb-3 border-t border-[#FF1A1A]/45 pt-4 font-display text-xl font-bold">{t.more}</h2>
          <ul className="grid gap-x-8 md:grid-cols-2">
            {filtered.slice(24).map(article => (
              <li key={article.id} className="min-w-0 border-b border-[color:var(--border)]">
                <Link href={article.href ?? `/articles/${article.slug}/`} prefetch={false}
                  className="block py-4 font-semibold leading-snug hover:underline">
                  <span className="mb-1 block text-xs font-normal text-[color:var(--muted)]">
                    {categoryLabels[article.category]} · <time dateTime={article.date}>{listingDate(article.date, locale)}</time>
                  </span>
                  {article.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {filtered.length === 0 ? (
        <div className="rounded-lg border border-[color:var(--border)] bg-[color:var(--card)] p-8 text-center text-[color:var(--muted)]">
          {t.empty}
        </div>
      ) : null}
    </section>
  );
}
