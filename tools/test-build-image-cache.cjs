const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

test('restore only requested, intact derivatives into a fresh deployment', async t => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'presda-cache-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const tools = path.join(root, 'tools');
  await fs.mkdir(tools);
  const helper = path.join(tools, 'build-image-cache.cjs');
  await fs.copyFile(require.resolve('./build-image-cache.cjs'), helper);
  process.env.PRESDA_IMAGE_BUILD_CACHE = '1';
  const cache = require(helper);
  const url = '/image-assets/fixture/256.webp';
  const source = path.join(root, 'source');
  const output = path.join(root, 'fresh-output');
  await fs.writeFile(source, 'encoded artwork');
  await cache.store(url, source);
  await cache.restore('/image-assets/changed-recipe/256.webp', output);
  await assert.rejects(fs.stat(output), { code: 'ENOENT' });
  await cache.restore(url, output);
  assert.deepEqual(await fs.readFile(output), await fs.readFile(source));
  await fs.unlink(output);
  await fs.writeFile(path.join(root, '.next/cache/presda-images-v1', url), 'truncated');
  await cache.restore(url, output);
  await assert.rejects(fs.stat(output), { code: 'ENOENT' });
});
