// Public HTTPS references only. No credentials, no cookies, no automatic URL rewrites.
const fs = require('node:fs'), https = require('node:https'), dns = require('node:dns').promises
const {report} = require('./citation-response.cjs')
const file = process.argv[2], output = process.argv[3]
if (!file || !output) throw Error('Usage: node tools/source-health.cjs url-list.json results.jsonl')
const finished = new Set(fs.existsSync(output) ? fs.readFileSync(output,'utf8').split(/\r?\n/).filter(Boolean).map(s=>JSON.parse(s).url) : [])
const queues = new Map()
for (const url of new Set(JSON.parse(fs.readFileSync(file,'utf8')))) {
  if (finished.has(url) || !URL.canParse(url)) continue
  const host = new URL(url).hostname
  if (!queues.has(host)) queues.set(host,[])
  queues.get(host).push(url)
}
const locks = new Map(), sleep = ms=>new Promise(r=>setTimeout(r,ms))
async function check(url,hops=0) {
  const u = new URL(url)
  if(u.protocol!=='https:'||u.username||u.password||u.port||!u.hostname.includes('.')||hops>5) throw Error('manual check')
  const {address} = await dns.lookup(u.hostname,{family:4})
  if(/^(0|10|127|169\.254|192\.168|172\.(1[6-9]|2\d|3[01])|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])|19[28]\.0|198\.1[89]|22[4-9]|23\d|24\d|25\d)\./.test(address)) throw Error('reserved address')
  const result = await new Promise((resolve,reject)=>{
    const req=https.get(u,{family:4,agent:false,lookup:(_host,_opts,cb)=>cb(null,address,4),signal:AbortSignal.timeout(9500),headers:{'user-agent':'PRESDA citation integrity check/1.0 (+https://presda.com/contact/)','accept':'text/html,application/pdf,*/*'}},res=>{
      const status=res.statusCode, location=res.headers.location, mime=res.headers['content-type']
      let buf=''
      function finish(){
        resolve({status,location,mime,final:u.href,title:buf.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1].replace(/\s+/g,' ').trim().slice(0,240)})
        res.destroy()
      }
      if(!mime?.includes('html')||status!==200)return finish()
      res.setEncoding('utf8')
      res.on('data',s=>{buf+=s;if(buf.length>65536||/<\/title>/i.test(buf))finish()})
      res.on('end',finish).on('error',reject)
    });req.on('error',reject)
  })
  return result.status>=300&&result.status<400&&result.location?check(new URL(result.location,u).href,hops+1):result
}
async function worker(){
  while(queues.size){
    const pair=[...queues].find(([h])=>(locks.get(h)||0)<Date.now())
    if(!pair){await sleep(250);continue}
    const [host,urls]=pair,url=urls.shift();locks.set(host,Infinity)
    if(!urls.length)queues.delete(host)
    const result=await check(url).catch(e=>({error:e.code||e.message}))
    fs.appendFileSync(output,JSON.stringify({url,at:new Date().toISOString(),...report(url,result)})+'\n')
    if(result.status===429){
      console.warn('Rate limit, deferred remaining URLs for',host)
      queues.delete(host)
    }
    locks.set(host,Date.now()+1200)
  }
}
Promise.all(Array.from({length:12},worker)).then(()=>console.log('Reference checks finished'))
