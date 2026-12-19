import {projectedEyes} from './eye-projection';
import {forwardRef,memo,useEffect,useImperativeHandle,useLayoutEffect,useId,useRef,useState,type CSSProperties} from 'react';
import {AvatarEngine,avatarStates,eyeLineWeight,sampleAvatar,type AvatarFrame,type AvatarState} from './avatar-engine';
import './assistant-avatar.css';
export type AssistantAvatarHandle={getTime:()=>number;getSvg:()=>string};
export type AssistantAvatarProps={state?:AvatarState;size?:number;color?:string;handColor?:string;playing?:boolean;speed?:number;energy?:number;frozenAt?:number;follow?:boolean;hoverGesture?:AvatarState;replayKey?:number;onTime?:(time:number)=>void;className?:string};
function applyFrame(svg:SVGSVGElement,f:AvatarFrame){
 const set=(name:string,attr:string,value:string)=>svg.querySelector(`[data-part="${name}"]`)?.setAttribute(attr,value);
 const b=f.body;set('body','transform',`translate(${b.x} ${b.y}) translate(60 54) rotate(${b.angle}) scale(${b.sx} ${b.sy}) translate(-60 -54)`);
 for(const name of ['left','right'] as const){const hand=f[name];set(name,'transform',`translate(${hand.x} ${hand.y}) scale(${hand.scale})`);
  const depth=hand.z;
  // Only rear-facing hands are occluded; ease in the silhouette near
  // the side crossing so a front hand is never cut into a crescent.
  const radius=depth>=0?0:36*Math.min(1,-depth/8);
  set(name+'-occluder','r',String(radius));
  set(name+'-occluder','transform',`translate(${b.x} ${b.y}) translate(60 54) rotate(${b.angle}) scale(${b.sx} ${b.sy}) translate(-60 -54)`);}
 const projections=projectedEyes(f);
 f.eyes.forEach((eye,index)=>{const p=projections[index];set('eye'+index,'d',p.outline);set('eye'+index,'opacity',String(p.visibility*(1-f.heart)*(1-eyeLineWeight(eye))));set('lid'+index,'d',p.lid);set('lid'+index,'opacity',String(p.visibility*(1-f.heart)*eyeLineWeight(eye)));set('heart'+index,'transform',p.heartTransform);set('heart'+index,'opacity',String(f.heart*p.heartVisibility))});
}
export const AssistantAvatar=memo(forwardRef<AssistantAvatarHandle,AssistantAvatarProps>(function AssistantAvatar({state='idle',size=120,color='#00aeff',handColor='#70d2ff',playing=true,speed=1,energy=1,frozenAt,follow=false,hoverGesture,replayKey=0,onTime,className=''},ref){
 const maskId=useId().replace(/:/g,'');
 const root=useRef<HTMLSpanElement>(null),svg=useRef<SVGSVGElement>(null),clock=useRef(0),engine=useRef(new AvatarEngine(state)),gaze=useRef({x:0,y:0}),gazeTarget=useRef({x:0,y:0}),lastElapsed=useRef(0),options=useRef({gaze:gaze.current,energy}),callback=useRef(onTime),[hovered,setHovered]=useState(false);options.current={gaze:gaze.current,energy};callback.current=onTime;
 const active=hovered&&hoverGesture?hoverGesture:state;
 const draw=(frame:AvatarFrame)=>{if(svg.current)applyFrame(svg.current,frame)};
 useImperativeHandle(ref,()=>({getTime:()=>lastElapsed.current,getSvg:()=>{if(!svg.current)return '';const clone=svg.current.cloneNode(true) as SVGSVGElement;clone.setAttribute('xmlns','http://www.w3.org/2000/svg');clone.setAttribute('width','512');clone.setAttribute('height',String(512*112/120));clone.removeAttribute('class');return new XMLSerializer().serializeToString(clone)}}),[]);
 useLayoutEffect(()=>{engine.current.setState(active,clock.current,options.current);lastElapsed.current=0;draw(engine.current.sample(clock.current,options.current))},[active,replayKey]);
 useLayoutEffect(()=>{if(frozenAt!==undefined){engine.current.seek(frozenAt,clock.current);lastElapsed.current=frozenAt;draw(sampleAvatar(active,frozenAt,options.current))}},[active,frozenAt,color,handColor,energy]);
 useEffect(()=>{
  if(frozenAt!==undefined)return;const reduced=matchMedia('(prefers-reduced-motion: reduce)');let raf=0,last=0,lastReport=0,visible=true;
  const tick=(now:number)=>{if(!visible||document.hidden||!playing||reduced.matches)return;const dt=last?Math.min((now-last)/1000,.05):0;last=now;const ease=1-Math.exp(-dt*10);gaze.current.x+=(gazeTarget.current.x-gaze.current.x)*ease;gaze.current.y+=(gazeTarget.current.y-gaze.current.y)*ease;clock.current+=dt*Math.max(.1,Math.min(2,speed));draw(engine.current.sample(clock.current,options.current));lastElapsed.current=engine.current.elapsed(clock.current);if(now-lastReport>100){callback.current?.(lastElapsed.current);lastReport=now}raf=requestAnimationFrame(tick)};
  const resume=()=>{cancelAnimationFrame(raf);last=0;if(reduced.matches)draw(sampleAvatar(active,.8,options.current));else if(visible&&!document.hidden&&playing)raf=requestAnimationFrame(tick)};
  const observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;resume()});if(root.current)observer.observe(root.current);document.addEventListener('visibilitychange',resume);reduced.addEventListener('change',resume);resume();return()=>{cancelAnimationFrame(raf);observer.disconnect();document.removeEventListener('visibilitychange',resume);reduced.removeEventListener('change',resume)};
 },[active,playing,speed,frozenAt]);
 useEffect(()=>{if(!follow)return;const move=(event:PointerEvent)=>{if(event.pointerType==='touch')return;const bounds=root.current?.getBoundingClientRect();if(!bounds?.width)return;gazeTarget.current.x=Math.max(-1,Math.min(1,(event.clientX-bounds.left-bounds.width/2)/Math.max(100,bounds.width)));gazeTarget.current.y=Math.max(-1,Math.min(1,(event.clientY-bounds.top-bounds.height/2)/Math.max(100,bounds.height)))};const leave=()=>{gazeTarget.current.x=0;gazeTarget.current.y=0};window.addEventListener('pointermove',move,{passive:true});document.documentElement.addEventListener('pointerleave',leave);return()=>{leave();window.removeEventListener('pointermove',move);document.documentElement.removeEventListener('pointerleave',leave)}},[follow]);
 const initial=sampleAvatar(active,frozenAt??0),initialEyes=projectedEyes(initial);return <span ref={root} className={'assistant-avatar '+className} style={{width:size,height:size*112/120} as CSSProperties} onPointerEnter={e=>{if(e.pointerType!=='touch')setHovered(true)}} onPointerLeave={()=>setHovered(false)}><svg ref={svg} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 112" width={size} height={size*112/120} role="img" aria-label={'AI 助手：'+avatarStates.find(s=>s.id===active)?.name}>
 <defs>{(['left','right'] as const).map(name=><mask key={name} id={maskId+name} maskUnits="userSpaceOnUse" x="-30" y="-30" width="180" height="180"><rect x="-30" y="-30" width="180" height="180" fill="white"/><circle data-part={name+'-occluder'} cx="60" cy="54" r="0" fill="black"/></mask>)}</defs>
 <g data-part="body"><circle cx="60" cy="54" r="36" fill={color}/></g><g>{initial.eyes.map((eye,i)=><g key={i}><path data-part={'eye'+i} d={initialEyes[i].outline} fill="#fff" opacity={1-eyeLineWeight(eye)}/><path data-part={'lid'+i} d={initialEyes[i].lid} fill="none" stroke="#fff" strokeWidth="5.2" strokeLinecap="round" opacity={eyeLineWeight(eye)}/><path data-part={'heart'+i} d="M0 8C-19-3-11-14-3-9L0-6 3-9C11-14 19-3 0 8Z" fill="#fff" opacity="0"/></g>)}</g>
 <g mask={`url(#${maskId}left)`}><g data-part="left" transform={`translate(${initial.left.x} ${initial.left.y})`}><circle r="13.2" fill={handColor}/></g></g><g mask={`url(#${maskId}right)`}><g data-part="right" transform={`translate(${initial.right.x} ${initial.right.y})`}><circle r="8.9" fill={handColor}/></g></g>
 </svg></span>
}));
