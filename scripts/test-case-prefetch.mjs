import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const html = await readFile('dist/index.html', 'utf8');
const script = html.match(/<script>\n(\/\/ Build-only progressive enhancement[\s\S]*?)<\/script>/)[1];
const manifest = JSON.parse(script.match(/const manifest = (\{.*\});/)[1]);
assert.equal(Object.keys(manifest).length, 5);
assert.ok(Object.values(manifest).flat().every(item => !/\.(mp4|webm|mov)(\?|$)/i.test(item.url)));

function simulate(connection, { hold = false } = {}) {
  let clock = 0, id = 0, loading = true;
  const timers = new Map(), handlers = {}, calls = [];
  const origin = 'https://www.superlee.design';
  const makeLink = path => ({ href: origin + path, getBoundingClientRect: () => ({width:100,height:100,left:0,right:100,top:0,bottom:100}),
    closest: () => null, contains: () => false });
  const links = [makeLink('/work-huolala.html'), makeLink('/work-pimax.html')];
  const doc = { hidden: false, readyState: 'loading', images: [], querySelectorAll: () => links,
    addEventListener: (name, fn) => handlers[name] = fn };
  const ctx = { document: doc, navigator: {onLine:true,connection}, location: {href:origin+'/',origin}, URL, AbortController,
    innerWidth:800, innerHeight:600, performance:{now:()=>clock,getEntriesByType:()=>[]},
    setTimeout(fn, delay) { timers.set(++id,{fn,at:clock+delay}); return id; },
    clearTimeout(id) { timers.delete(id); },
    addEventListener(name,fn) {handlers[name]=fn;},
    fetch(url, options) { calls.push({url,options}); if (hold) return new Promise((resolve,reject)=>options.signal.addEventListener('abort',()=>reject(new Error('aborted')))); return Promise.resolve({ok:true,arrayBuffer:async()=>new ArrayBuffer(0)}); }
  };
  ctx.window=ctx;
  vm.runInNewContext(script,ctx);
  async function advance(ms) {
    const until=clock+ms;
    for (;;) {
      const next=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];
      if(!next || next[1].at>until) break;
      clock=next[1].at; timers.delete(next[0]); next[1].fn();
      for(let i=0;i<8;i++) await Promise.resolve();
    }
    clock=until;
  }
  return {calls,links,advance,load:()=>{loading=false;handlers.load();},hover:(index)=>handlers.pointerover({type:'pointerover',pointerType:'mouse',target:{closest:()=>links[index]}})};
}
const fast={effectiveType:'4g',downlink:15,rtt:40,saveData:false};
const s=simulate(fast);
await s.advance(5000); assert.equal(s.calls.length,0,'no requests before load');
s.load(); await s.advance(1799); assert.equal(s.calls.length,0,'no requests before quiet interval');
await s.advance(200); assert.match(s.calls[0].url,/work-huolala\.html$/);
await s.advance(10000); assert.ok(s.calls.some(c=>c.url.endsWith('work-pimax.html')));
assert.ok(s.calls.every(c=>c.options.priority==='low' && !/\.(webp|jpg|mp4)$/.test(c.url)));
s.hover(1); await s.advance(10000); assert.ok(s.calls.some(c=>c.url.endsWith('img-2-lossless.webp') && c.options.priority==='auto'));
const slow=simulate({...fast,effectiveType:'3g'});
slow.load(); await slow.advance(10000); assert.equal(slow.calls.length,0);
slow.hover(1); await slow.advance(5000); assert.equal(slow.calls.length,1); assert.match(slow.calls[0].url,/work-pimax\.html$/);
for(const connection of [{...fast,saveData:true},{...fast,effectiveType:'2g'}]){
  const off=simulate(connection); off.load(); off.hover(1); await off.advance(10000); assert.equal(off.calls.length,0);
}
const switcher=simulate(fast,{hold:true});
switcher.load(); await switcher.advance(1900); switcher.hover(1); await switcher.advance(600);
assert.ok(switcher.calls[0].options.signal.aborted,'abort lower-priority request');
assert.match(switcher.calls[1].url,/work-pimax\.html$/);
console.log('PASS: load gate, quiet delay, fast background, hover priority, image-only intent, 3G/saving data/2G, cancellation, no video.');
