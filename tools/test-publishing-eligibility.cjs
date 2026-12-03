// Offline production gate: every published edition, with no production crawl.
process.env.NODE_ENV = 'production';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
require('./register-typescript.cjs');
const { getPublishedArticles } = require('../src/data/articles.ts');
const { publishedTranslations, getLanguageAlternates } = require('../src/lib/i18n/registry.ts');
const sitemap = require('../src/app/sitemap.ts').default;
const manifest = require('../src/lib/image-manifest.generated.json');
const root = path.resolve(__dirname, '..'), built = path.join(root, '.next/server/app');
const decode = value => value.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(m => [m[1].toLowerCase(), decode(m[2])]));
const urlFor = route => new URL(route, 'https://presda.com').href;
const fileFor = route => path.join(built, route === '/' ? 'index.html' : decodeURIComponent(route).replace(/^\//, '').replace(/\/$/, '.html'));
const editions = [...getPublishedArticles().map(a => `/articles/${a.slug}/`), ...publishedTranslations.filter(r => r.kind === 'article').map(r => r.path)];
const errors = [], incoming = new Map(editions.map(p => [p, new Set()]));
const check = (ok, message) => { if (!ok) errors.push(message); };
const entries = sitemap(), urls = entries.map(e => urlFor(e.url)), sitemapSet = new Set(urls);
check(urls.length === sitemapSet.size, 'Duplicate sitemap URLs');
for (const entry of entries) check(new URL(entry.url).origin === 'https://presda.com', `Sitemap host: ${entry.url}`);
for (const route of editions) check(sitemapSet.has(urlFor(route)), `Sitemap omission: ${route}`);
const widths = new Map(Object.values(manifest).flat().map(([w, src]) => [src, w]));
const files = fs.readdirSync(built, { recursive: true }).filter(f => f.endsWith('.html') && !f.startsWith('_'));
let links = 0, images = 0;
const checkedDestinations = new Map();
for (const file of files) {
  const route = file === 'index.html' ? '/' : `/${file.replaceAll(path.sep, '/').replace(/\.html$/, '')}/`;
  const html = fs.readFileSync(path.join(built, file), 'utf8');
  for (const m of html.matchAll(/<a\b[^>]*href="([^"]+)"/g)) {
    const href = decode(m[1]);
    if (/^(mailto:|tel:|javascript:|#)/.test(href)) continue;
    let target; try { target = new URL(href, urlFor(route)); } catch { check(false, `${route}: invalid href ${href}`); continue; }
    if (target.origin !== 'https://presda.com') continue;
    const destination = decodeURIComponent(target.pathname);
    if (!checkedDestinations.has(destination)) {
      const routePath = destination.endsWith('/') ? destination : `${destination}/`;
      const exists = fs.existsSync(fileFor(routePath)) || fs.existsSync(path.join(root, 'public', destination)) || fs.existsSync(path.join(built, destination.replace(/^\//, '') + '.body'));
      checkedDestinations.set(destination, exists);
    }
    check(checkedDestinations.get(destination), `${route}: broken internal destination ${destination}`);
    if (!/^\/(?:fr\/|ar\/|es\/)?articles\/[^/]+\/$/.test(destination)) continue;
    check(fs.existsSync(fileFor(destination)), `${route}: broken article link ${destination}`);
    if (incoming.has(destination) && route !== destination) incoming.get(destination).add(route);
    links++;
  }
  if (!incoming.has(route)) continue;
  const tags = [...html.matchAll(/<(?:meta|link)\b[^>]*>/g)].map(m => attrs(m[0]));
  const canonical = tags.filter(t => t.rel === 'canonical');
  check(canonical.length === 1 && canonical[0].href === urlFor(route), `${route}: exact self-canonical`);
  check(tags.filter(t => t.hreflang).length === Object.keys(getLanguageAlternates(route)).length, `${route}: no duplicate or extra hreflang`);
  for (const [language, href] of Object.entries(getLanguageAlternates(route))) check(tags.some(t => t.hreflang === language && urlFor(t.href) === urlFor(href)), `${route}: ${language} hreflang URL`);
  check(/<title>[^<]+<\/title>/.test(html), `${route}: title`);
  check(tags.some(t => t.name === 'description' && t.content?.trim()), `${route}: description`);
  check([...html.matchAll(/<h1\b/g)].length === 1, `${route}: exactly one H1`);
  for (const t of tags.filter(t => ['robots', 'googlebot'].includes(t.name))) check(!/\b(?:noindex|noimageindex|none)\b/i.test(t.content), `${route}: indexing directive`);
  const schemas = [];
  for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) { try { schemas.push(JSON.parse(m[1])); } catch { check(false, `${route}: invalid JSON-LD`); } }
  const breadcrumbs = schemas.filter(s => s['@type'] === 'BreadcrumbList');
  check(schemas.filter(s => s['@type'] === 'FAQPage').length <= 1, `${route}: no duplicate FAQ schema`);
  check(breadcrumbs.length === 1, `${route}: exactly one BreadcrumbList`);
  if (breadcrumbs.length === 1) {
    const items = breadcrumbs[0].itemListElement;
    check(items?.length >= 3 && items.every((item, i) => item.position === i + 1 && item.name?.trim() && new URL(item.item).origin === 'https://presda.com'), `${route}: valid breadcrumb trail`);
    check(items?.at(-1)?.item && urlFor(items.at(-1).item) === urlFor(route), `${route}: breadcrumb article URL`);
  }
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    const image = attrs(m[0]); images++;
    check(image.alt !== undefined, `${route}: missing alt attribute`);
    for (const candidate of [image.src, ...(image.srcset || '').split(',').map(v => v.trim().split(/\s+/)[0])].filter(Boolean)) {
      if (candidate.startsWith('/') && !candidate.startsWith('//')) check(fs.existsSync(path.join(root, 'public', decodeURIComponent(candidate.split('?')[0]))), `${route}: missing image ${candidate}`);
    }
    for (const candidate of (image.srcset || '').split(',').filter(Boolean)) {
      const [src, descriptor] = candidate.trim().split(/\s+/);
      if (descriptor?.endsWith('w') && widths.has(src)) check(Number(descriptor.slice(0, -1)) === widths.get(src), `${route}: incorrect srcset ${candidate}`);
    }
  }
}
const localeOf = route => route.match(/^\/(ar|es|fr)\//)?.[1] || 'en';
for (const [route, sources] of incoming) check([...sources].some(source => localeOf(source) === localeOf(route)), `${route}: orphan article edition in its own language`);
const output = { checkedAt: new Date().toISOString(), editions: editions.length, sitemapUrls: urls.length, internalDestinations: checkedDestinations.size, internalArticleLinks: links, images, errors: [...new Set(errors)], incoming: Object.fromEntries([...incoming].map(([p, refs]) => [p, [...refs]])) };
fs.mkdirSync(path.join(root, '.next/seo'), { recursive: true });
fs.writeFileSync(path.join(root, '.next/seo/publishing-eligibility.json'), JSON.stringify(output, null, 2));
if (output.errors.length) console.error(output.errors.slice(0, 80).join('\n'));
assert.equal(output.errors.length, 0, `${output.errors.length} publishing eligibility failures; see .next/seo/publishing-eligibility.json`);
console.log(`PASS: ${editions.length} editions, ${urls.length} sitemap URLs, ${links} internal article links, ${images} rendered images; no orphan editions, invalid hosts, broken article links or incorrect width descriptors`);
