/* Prevent retired photographs or their rights metadata from returning. */
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict'),sharp=require('sharp');
require('./register-typescript.cjs');
const {getImageRights}=require('../src/lib/imageRights.ts');
const {getImageCreator}=require('../src/lib/imageCreators.ts');
const entries=require('../docs/editorial/adsense-rights-clearance/replacements.json');
(async()=>{for(const e of entries){
 const bytes=fs.readFileSync(e.path),source=fs.readFileSync(e.source,'utf8'),meta=await sharp(bytes).metadata();
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),e.sha256,'Reviewed replacement bytes');
 assert(!/<image\b|(?:href|xlink:href)\s*=/.test(source),'No embedded or linked third-party image');
 assert.equal(meta.width,e.width);assert.equal(meta.height,e.height);
 for(const field of ['exif','iptc','xmp'])assert.equal(meta[field],undefined,'No retired photographic metadata');
 assert.deepEqual(getImageCreator(e.path.replace(/^public/,'')),{'@type':'Organization',name:'PRESDA'});
 assert.deepEqual(getImageRights(e.path.replace(/^public/,'')),{creditText:'PRESDA editorial graphic'},'No invented licence or copyright');
}console.log('PASS: two original replacement graphics; reviewed bytes, retained dimensions, no embedded photos or retired rights claims.');})().catch(e=>{console.error(e);process.exitCode=1;});
