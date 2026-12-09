const assert=require('node:assert/strict'),Module=require('node:module');require('./register-typescript.cjs');
const file=require.resolve('../src/components/DesktopArticleHeroFit.tsx'),originalLoad=Module._load;
async function check(locale){
 const effects=[],layouts=[],frames=[],writes=[],loads=[],listeners=[],removed=[];let disconnected=0,resolveFont;
 const style={setProperty:(k,v)=>writes.push([k,v]),removeProperty:k=>writes.push([k,null])};
 const copy={textContent:'عنوان عربي Cairo',clientHeight:1000,children:[{getBoundingClientRect:()=>({height:100})}]},hero={style,querySelector:()=>copy,getBoundingClientRect:()=>({top:100})},marker={closest:()=>hero};
 global.window={innerHeight:844,scrollY:0,matchMedia:()=>({matches:true,addEventListener:(...a)=>listeners.push(a),removeEventListener:(...a)=>removed.push(a)}),addEventListener:(...a)=>listeners.push(a),removeEventListener:(...a)=>removed.push(a)};
 global.document={documentElement:{lang:locale},fonts:{ready:Promise.resolve(),load:(...a)=>{loads.push(a);return new Promise(r=>resolveFont=r)}}};
 global.getComputedStyle=()=>({rowGap:'20',paddingTop:'10',paddingBottom:'10'});global.requestAnimationFrame=fn=>(frames.push(fn),frames.length);global.cancelAnimationFrame=()=>{};
 global.ResizeObserver=class{observe(){}disconnect(){disconnected++}};
 Module._load=function(n,...a){if(n==='react')return{useRef:()=>({current:marker}),useEffect:fn=>effects.push(fn),useLayoutEffect:fn=>layouts.push(fn)};if(n==='react/jsx-runtime')return{jsx:()=>null};return originalLoad.call(this,n,...a)};
 delete require.cache[file];require(file).DesktopArticleHeroFit();Module._load=originalLoad;
 const cleanupLayout=layouts[0]();
 if(locale==='ar'){assert(writes.some(([k])=>k==='--hero-copy-scale'),'Arabic initial fit happens in the layout phase');assert.equal(loads.length,1);assert.equal(effects[0](),undefined);const before=writes.length;cleanupLayout();resolveFont();await Promise.resolve();assert.equal(writes.length,before,'Late font completion cannot update an unmounted hero');}
 else{assert.equal(writes.length,0);assert.equal(cleanupLayout,undefined);const cleanup=effects[0]();assert.equal(loads.length,0,'Other languages retain generic font readiness');assert.equal(writes.length,0,'Other languages retain deferred initial fitting');await Promise.resolve();frames.at(-1)();assert(writes.some(([k])=>k==='--hero-copy-scale'));cleanup();}
 assert.equal(disconnected,1);assert.equal(removed.length,listeners.length);
}
(async()=>{try{for(const locale of ['ar','en','fr','es'])await check(locale);
 const {fitArticleHero}=require('../src/lib/articleHeroFit.ts');let scale=1;const values={};const hero={style:{setProperty:(k,v)=>{values[k]=v;if(k==='--hero-copy-scale')scale=Number(v)},removeProperty:()=>{}},getBoundingClientRect:()=>({top:100})},copy={clientHeight:500,children:[{getBoundingClientRect:()=>({height:1000*scale})}]};
 require('node:vm').runInNewContext('('+fitArticleHero.toString()+')(hero,copy,true)',{hero,copy,window:{scrollY:0,innerHeight:844},getComputedStyle:()=>({rowGap:'20',paddingTop:'10',paddingBottom:'10'})});
 assert.equal(values['--hero-viewport-height'],'728px');assert(scale>.478&&scale<.479,'Serialized initial fit keeps the same largest-fit calculation');
 console.log('PASS: closure-free initial fit, Arabic layout timing, safe font cleanup and unchanged EN/FR/ES fitting');}finally{Module._load=originalLoad;delete require.cache[file];}})().catch(e=>{console.error(e);process.exitCode=1});
