// Keep the exact licensed Cairo files and Unicode coverage. Deliver them with
// Arabic HTML so a slow font request cannot cause a fallback-to-Cairo reflow.
const fs=require('node:fs'),path=require('node:path');
const css=fs.readFileSync('src/app/cairo-font.css','utf8').replaceAll('font-display: swap','font-display: block').replace(/url\((\/fonts\/cairo\/[^)]+)\)/g,(_,url)=>'url(data:font/woff2;base64,'+fs.readFileSync(path.join('public',url)).toString('base64')+')');
fs.writeFileSync('src/lib/arabic-critical-font.generated.json',JSON.stringify(css)+'\n');
console.log('Prepared existing Cairo faces as Arabic-only critical font CSS');
