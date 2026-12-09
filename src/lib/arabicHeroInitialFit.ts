import "server-only";
import { fitArticleHero } from "@/lib/articleHeroFit";

// Run the same calculation while Arabic HTML is parsed, before hydration can
// introduce a second title size. Cairo is embedded, so this needs no font fetch.
export const arabicHeroInitialFitScript = `(()=>{const hero=document.currentScript.closest('.article-hero');const copy=hero&&hero.querySelector('.article-hero-content');if(!copy)return;const fit=${fitArticleHero.toString()};const run=()=>{fit(hero,copy);hero.style.removeProperty('visibility')};document.fonts.load('800 16px Cairo',copy.textContent||'العربية').then(run,run)})()`;
