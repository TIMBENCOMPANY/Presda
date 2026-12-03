import fs from 'node:fs';
const base = new URL(process.env.BASE_URL || 'http://localhost:3133');
if (!['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)) throw new Error('Run this exhaustive HTTP gate locally; use offline validation for production.');
const source = JSON.parse(fs.readFileSync('.next/seo/publishing-eligibility.json', 'utf8'));
const routes = [...Object.keys(source.incoming), '/robots.txt', '/sitemap.xml'];
let cursor = 0;
const results = [];
async function worker() {
  for (;;) {
    const route = routes[cursor++];
    if (!route) return;
    try {
      const response = await fetch(new URL(route, base), { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(30000) });
      results.push({ route, status: response.status, robots: response.headers.get('x-robots-tag'), location: response.headers.get('location') });
    } catch (error) { results.push({ route, error: error.name }); }
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
const errors = results.filter(r => r.status !== 200 || /\b(?:noindex|noimageindex|none)\b/i.test(r.robots || ''));
fs.writeFileSync('.next/seo/http-eligibility.json', JSON.stringify({ checkedAt: new Date().toISOString(), base: base.href, checked: results.length, errors, results }, null, 2));
if (errors.length) { console.error(errors.slice(0, 20)); process.exitCode = 1; }
else console.log(`PASS: ${results.length} local HTTP 200 responses, no redirects or HTTP noindex; no production requests`);
