const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash } = require('node:crypto');

// Store only recipe- and content-addressed derivatives. The public directory is
// recreated for each deploy, so an unpublished image cannot leak from the cache.
const root = path.join(__dirname, '..', '.next', 'cache', 'presda-images-v1');
const enabled = process.env.VERCEL === '1' || process.env.PRESDA_IMAGE_BUILD_CACHE === '1';
const digest = bytes => createHash('sha256').update(bytes).digest();

async function restore(url, output) {
  if (!enabled) return;
  try {
    const entry = await fs.readFile(path.join(root, url));
    const bytes = entry.subarray(32);
    if (digest(bytes).equals(entry.subarray(0, 32))) await fs.writeFile(output, bytes);
  } catch {
    // A cold, damaged or evicted cache falls back to the existing encoder.
  }
}

async function store(url, output) {
  if (!enabled) return;
  const entry = path.join(root, url);
  try {
    const bytes = await fs.readFile(output);
    await fs.mkdir(path.dirname(entry), { recursive: true });
    await fs.writeFile(entry, Buffer.concat([digest(bytes), bytes]));
  } catch {
    // The verified public output remains usable if the build cache is full.
  }
}

module.exports = { restore, store };
