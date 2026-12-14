const assert = require('node:assert/strict');
const Module = require('node:module');
require('./register-typescript.cjs');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { listingEnglishPaths, listingPath } = require('../src/lib/i18n/listing-routes.ts');
const { middlewareTranslationRoutes } = require('../src/lib/i18n/route-index.ts');
const { languageDestination, englishPathFor, languageAlternates, locales } = require('../src/lib/i18n/routing.ts');
const articleRoutes = middlewareTranslationRoutes.filter(r => r.englishPath.startsWith('/articles/') && r.englishPath !== '/articles/');
const oldDestination = (path, locale, routes) => { const en = englishPathFor(path, routes); return locale === 'en' ? en : routes.find(r => r.englishPath === en && r.locale === locale)?.path ?? en; };
const originalLoad = Module._load;
let currentPath = '/';
Module._load = function(name, parent, isMain) { if (name === 'next/navigation') return { usePathname: () => currentPath }; return originalLoad.call(this, name, parent, isMain); };
// Reload the component so this test owns its pathname mock even after another SSR test.
delete require.cache[require.resolve('../src/components/LanguageSelector.tsx')];
const { LanguageSelector } = require('../src/components/LanguageSelector.tsx');
let listingChecks = 0, articleChecks = 0;
try {
  for (const base of listingEnglishPaths) for (const sourceLocale of locales) {
    const canonical = listingPath(base, sourceLocale);
    const aliases = new Set([canonical, canonical.replace(/\/$/, '') || '/', canonical + 'index/', canonical + 'index.html/']);
    if (base.startsWith('/category/')) aliases.add(listingPath(base.replace('/category/', '/'), sourceLocale));
    for (const input of aliases) for (const routes of [[], articleRoutes, middlewareTranslationRoutes]) {
      for (const target of locales) { assert.equal(languageDestination(input, target, routes), listingPath(base, target), input + ':' + target); listingChecks++; }
      currentPath = input;
      const html = renderToStaticMarkup(React.createElement(LanguageSelector, { locale: sourceLocale, routes }));
      assert(!html.includes('Translations will appear') && !html.includes('English. Translations'), input + ': false fallback');
      const hrefs = [...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m => m[1]);
      assert.deepEqual(hrefs, locales.map(l => listingPath(base, l)));
      assert.match(html, /class="language-dropdown" hidden=""/);
    }
  }
  for (const r of articleRoutes) for (const input of [r.path, r.englishPath]) for (const locale of locales) {
    assert.equal(languageDestination(input, locale, articleRoutes), oldDestination(input, locale, articleRoutes)); articleChecks++;
  }
  for (const input of ['/about/', '/contact/', '/articles/unpublished-edition/', '/ar/articles/unpublished-edition/']) for (const locale of locales) assert.equal(languageDestination(input, locale, articleRoutes), oldDestination(input, locale, articleRoutes));
  for (const input of ['/', '/ar/', '/articles/', '/category/history/', ...articleRoutes.map(r => r.path)]) {
    const en = englishPathFor(input, middlewareTranslationRoutes);
    const expected = Object.fromEntries([['en', 'https://presda.com' + en], ...middlewareTranslationRoutes.filter(r => r.englishPath === en).map(r => [r.locale, 'https://presda.com' + r.path]), ['x-default', 'https://presda.com' + en]]);
    assert.deepEqual(languageAlternates(input, middlewareTranslationRoutes), expected);
  }
  console.log('PASS: ' + listingChecks + ' listing/alias destinations including production /index/, empty/article-only manifests and all categories; ' + articleChecks + ' article switches unchanged; dropdown markup/fallback and hreflang contracts preserved.');
} finally { Module._load = originalLoad; }
