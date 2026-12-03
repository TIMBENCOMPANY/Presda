// Negative fixtures operate only on generated build artifacts and restore bytes.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const target = '.next/server/app/articles/world-most-expensive-watches-2026.html';
const original = fs.readFileSync(target);
const run = () => spawnSync(process.execPath, ['tools/test-publishing-eligibility.cjs'], { encoding: 'utf8', timeout: 120000 });
try {
  const html = original.toString().replace('<link rel="canonical" href="https://presda.com/', '<link rel="canonical" href="https://example.invalid/').replace('</body>', '<a href="/articles/seo-validation-intentional-missing/">Test fixture</a></body>');
  assert.notEqual(html, original.toString(), 'Fixture must change generated HTML');
  fs.writeFileSync(target, html);
  const result = run();
  assert.equal(result.status, 1, 'Invalid generated page must fail publishing');
  assert.match(result.stderr, /exact self-canonical/);
  assert.match(result.stderr, /broken internal destination/);
} finally { fs.writeFileSync(target, original); }
const restored = run();
assert.equal(restored.status, 0, restored.stderr);
console.log('PASS: wrong canonical hosts and broken article destinations rejected; original build restored and all editions pass');
