const fs = require('node:fs')
const path = require('node:path')

// Check the requested sources, including ones that never made it into the manifest.
// The loader's fallback to src is intentional and cannot prove a variant exists.
function gaps(sources, dimensions, manifest, exists) {
  const issues = []
  for (const [src, requested] of sources) {
    const flags = []
    const width = dimensions[src]?.width
    const pairs = manifest[src]
    if (!exists(src)) flags.push('original absent locally')
    if (!Number.isInteger(width) || width <= 0) flags.push('intrinsic width missing')
    if (!Array.isArray(pairs) || !pairs.length) flags.push('manifest entry absent')
    else {
      const expected = [...new Set(requested.map(w => Math.min(w,width)))]
      if (expected.length !== pairs.length || expected.some((w,i) => pairs[i]?.[0] !== w))
        flags.push('candidate widths differ from recipe')
      for (const [w,url] of pairs) {
        if (url === src ? w !== width : !/^\/image-assets\/[a-f0-9]{20}\/\d+\.webp$/.test(url) || !url.endsWith('/'+w+'.webp'))
          flags.push('invalid candidate URL')
        else if (!exists(url)) flags.push('candidate file absent locally')
      }
    }
    if (flags.length) issues.push({src,flags:[...new Set(flags)]})
  }
  return issues
}

function check() {
  const sources = require('./image-sources.cjs').imageSources()
  const dimensions = require('../src/lib/image-dimensions.generated.json')
  const manifest = require('../src/lib/image-manifest.generated.json')
  const issues = gaps(sources,dimensions,manifest,url=>fs.existsSync(path.join(__dirname,'../public',url)))
  return {requested:sources.size,issues}
}
if (require.main === module) {
  const result=check()
  if (process.argv[2]) fs.writeFileSync(process.argv[2],JSON.stringify(result,null,2))
  console.log(result.requested,'requested sources,',result.issues.length,'with local coverage gaps')
  if (result.issues.length) process.exitCode=1
}
module.exports={gaps,check}
