// Ensure language destinations are crawlable before opening the menu.
const assert = require('node:assert/strict');
const Module = require('node:module');
require('./register-typescript.cjs');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { translationRoutes } = require('../src/lib/i18n/registry.ts');
const { languageDestination, locales } = require('../src/lib/i18n/routing.ts');
const originalLoad = Module._load;
let currentPath = '/';
Module._load = function(name, parent, isMain) {
  if (name === 'next/navigation') return { usePathname: () => currentPath };
  return originalLoad.call(this, name, parent, isMain);
};
const { LanguageSelector } = require('../src/components/LanguageSelector.tsx');
const paths = [...new Set(['/', '/about/', ...translationRoutes.flatMap(r => [r.path, r.englishPath])])];
try {
  for (const path of paths) {
    currentPath = path;
    const locale = path.match(/^\/(ar|fr|es)\//)?.[1] || 'en';
    const html = renderToStaticMarkup(React.createElement(LanguageSelector, { locale, routes: translationRoutes }));
    assert.match(html, /class="language-dropdown" hidden=""/);
    assert.match(html, /aria-expanded="false"/);
    const anchors = [...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m => m[1]);
    assert.equal(anchors.length, 4, path);
    for (const target of locales) assert(anchors.includes(languageDestination(path, target, translationRoutes)), `${path}: missing ${target}`);
  }
  const originalState = React.useState;
  let calls = 0;
  React.useState = initial => [++calls === 1 ? true : initial, () => {}];
  try {
    currentPath = '/';
    const html = renderToStaticMarkup(React.createElement(LanguageSelector, { locale: 'en', routes: translationRoutes }));
    assert.match(html, /aria-expanded="true"/);
    assert.doesNotMatch(html, /class="language-dropdown" hidden/);
  } finally { React.useState = originalState; }
  console.log(`PASS: ${paths.length} actual route contexts retain four SSR language anchors, closed hidden state, open expanded state and existing fallback URLs.`);
} finally { Module._load = originalLoad; }

require('./test-non-article-language-links.cjs');
