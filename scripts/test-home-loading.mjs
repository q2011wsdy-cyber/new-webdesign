import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
const source=await readFile('components/HomeLoading.js','utf8');
function scenario({weak=false,stall=false,fail=false}={}){
  let clock=0,id=0,ready=false,removed=false,progress;
  const events=[],timers=new Map(),requests=[];
  const counter={textContent:'00'};
  const values=[], phases=[];
  const overlay={querySelector:s=>s.includes('previous')?null:counter,setAttribute:(k,v)=>{if(k==='aria-valuenow'){progress=v;values.push(Number(v));}},classList:{add:v=>phases.push(v)},remove:()=>{removed=true;}};
  let resolveImage;
  const img={complete:!stall,naturalWidth:fail?0:100,decode:()=>stall?new Promise(r=>{resolveImage=r;}):Promise.resolve()};
  const v={dataset:{homePreviewSrc:'/preview.mp4'},isConnected:true,readyState:2};
  const root={inert:true,querySelector:()=>true,querySelectorAll:s=>s.includes('video')?[v]:[img]};
  const document={getElementById:n=>n==='root'?root:overlay,fonts:{ready:Promise.resolve()},documentElement:{removeAttribute:()=>{}}};
  const context={document,navigator:{connection:{effectiveType:weak?'3g':'4g'}},matchMedia:()=>({matches:false}),AbortController,
    URL:{createObjectURL:()=> 'blob:preview',revokeObjectURL:()=>{}},Event:class{constructor(type){this.type=type;}},
    performance:{now:()=>clock},setTimeout(fn,delay){timers.set(++id,{fn,at:clock+delay});return id;},clearTimeout(i){timers.delete(i);},
    addEventListener(){},dispatchEvent(event){events.push(event.type);ready=true;},__homeLoadingActive:true,
    fetch(url){requests.push(url);return Promise.resolve({ok:true,blob:async()=>({size:10})});}};
  context.window=context;
  vm.runInNewContext(source,context);
  async function advance(ms){
    const end=clock+ms;
    await new Promise(resolve=>setImmediate(resolve));
    for(;;){const next=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>end)break;clock=next[1].at;timers.delete(next[0]);next[1].fn();await new Promise(resolve=>setImmediate(resolve));}
    clock=end;
  }
  return {advance,requests,root,counter,events,values,phases,video:v,ready:()=>ready,removed:()=>removed,progress:()=>progress,resolveImage:()=>resolveImage?.()};
}
const fast=scenario();
await fast.advance(500);
assert.equal(fast.root.inert,true);assert.ok(Number(fast.counter.textContent)<100);
await fast.advance(700);
assert.equal(fast.counter.textContent,'100');assert.equal(fast.root.inert,false);assert.equal(fast.video.src,'blob:preview');assert.deepEqual(fast.requests,['/preview.mp4']);assert.equal(fast.events.length,1);
assert.ok(fast.values.every((v,i,a)=>i===0||v>=a[i-1]));assert.deepEqual(fast.phases,['is-exiting','is-done']);
await fast.advance(500);assert.equal(fast.removed(),true);
const weak=scenario({weak:true});await weak.advance(1200);assert.equal(weak.requests.length,0);assert.equal(weak.ready(),true);
const fail=scenario({fail:true});await fail.advance(1000);assert.notEqual(fail.counter.textContent,'100');assert.equal(fail.root.inert,false);
const timeout=scenario({stall:true});await timeout.advance(13000);assert.equal(timeout.ready(),false);await timeout.advance(2000);assert.equal(timeout.ready(),true);assert.equal(timeout.root.inert,false);assert.notEqual(timeout.counter.textContent,'100');assert.equal(timeout.requests.length,0);
console.log('PASS: actual asset completion, video blob, weak network, failure, watchdog, single reveal.');
