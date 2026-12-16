const assert = require('node:assert/strict');
require('./register-typescript.cjs');
const { accurateImageCandidates } = require('../src/lib/responsiveImage.ts');
const manifest = require('../src/lib/image-manifest.generated.json');
const coverage = require('./check-image-coverage.cjs').check();
assert.equal(coverage.issues.length,0,'Run prepare-images on the complete asset tree. First gaps '+JSON.stringify(coverage.issues.slice(0,3)));
let tested = 0;
for (const variants of Object.values(manifest)) {
  const [width, src] = variants.at(-1);
  const result = accurateImageCandidates(`${src} 2560w, ${src} 3840w`, '100vw');
  assert.equal(result.srcSet, `${src} ${width}w`);
  assert.equal(result.sizes, '100vw');
  assert.equal(accurateImageCandidates(`${src} 1x, ${src} 2x`, undefined, 100).sizes, '100px');
  tested++;
}
assert.equal(accurateImageCandidates(undefined).srcSet, undefined);
assert.equal(accurateImageCandidates('/unknown.png 2x').srcSet, '/unknown.png 2x');
const StaticImage = require('../src/components/StaticImage.tsx').default;
let loaded = 0, failed = 0;
const onLoad = () => { loaded++; }, onError = () => { failed++; };
const image = StaticImage({src: '/articles/test.png', alt: 'Editorial illustration', width: 100, height: 50, unoptimized: true, priority: true, onLoad, onError});
const img = image;
assert.equal(img.type, 'img');
const target = { src: '/articles/test.png' };
img.props.onLoad({ currentTarget: target });
img.props.onLoad({ currentTarget: target });
assert.equal(loaded, 1, 'one carousel ready-state callback per source');
assert.equal(img.props.onError, onError, 'preserve home source fallback');
assert.equal(img.props.alt, 'Editorial illustration');
assert.equal(img.props.fetchpriority, 'high');
const cached = { src: '/articles/cached.png', complete: true, naturalWidth: 100, isConnected: true, dispatchEvent(event) { if (event.type === 'load') img.props.onLoad({ currentTarget: this }); } };
const broken = { src: '/articles/broken.png', complete: true, naturalWidth: 0, isConnected: true, dispatchEvent(event) { if (event.type === 'error') img.props.onError({ currentTarget: this }); } };
img.ref(cached);
img.ref(broken);
queueMicrotask(() => {
  assert.equal(loaded, 2, 'cached image invokes callback after hydration');
  assert.equal(failed, 1, 'pre-hydration error still invokes source fallback');
  console.log(`PASS: accurate width descriptors and deduplication for ${tested} static image sources; cached load/error replay and one load callback per source`);
});
