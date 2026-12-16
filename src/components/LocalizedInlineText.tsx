import Link from "next/link";
import type { Locale } from "@/lib/i18n/routing";
import { articleReferenceHref, languageDestination } from "@/lib/i18n/routing";
import { translationRoutes } from "@/lib/i18n/registry";

/** Editorial markdown links only. React escapes text; no HTML is accepted. */
export function LocalizedInlineText({ text, locale }: { text: string; locale: Locale }) {
  return text.split(/(\[[^\]]+\]\((?:[^()]|\([^()]*\))+\)|\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
    const match = part.match(/^\[([^\]]+)\]\(((?:[^()]|\([^()]*\))+)\)$/);
    if (!match) return part;
    const [, label, original] = match;
    const target = original.startsWith("https://presda.com/articles/")
      ? articleReferenceHref(original, locale, translationRoutes)
      : original;
    if (target.startsWith("/") && !target.startsWith("//")) {
      const [path, fragment] = target.split("#", 2);
      const destination = languageDestination(path, locale, translationRoutes);
      const href = fragment ? `${destination}#${fragment}` : destination;
      return <Link key={index} prefetch={false} href={href} hrefLang={destination.startsWith(`/${locale}/`) ? locale : "en"} className="font-bold text-[#FF1A1A] underline decoration-[#FF1A1A]/35 underline-offset-4 transition hover:decoration-[#FF1A1A]">{label}</Link>;
    }
    if (/^https:\/\//.test(target)) return <a key={index} href={target} className="font-bold text-[#FF1A1A] underline decoration-[#FF1A1A]/35 underline-offset-4 transition hover:decoration-[#FF1A1A]">{label}</a>;
    return label;
  });
}
