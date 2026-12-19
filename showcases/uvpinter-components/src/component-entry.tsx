import React,{useState,useEffect,useRef} from 'react';import{createRoot}from'react-dom/client';
import{ComponentDemo}from'./catalog/ComponentDemo';import{AssistantAvatar}from'./assistant/AssistantAvatar';import{avatarStates}from'./assistant/avatar-engine';
import './style.css';import './AiImagePanel.css';import './catalog/catalog.css';import './component-embed.css';
// Demonstrate a real hover hit-test using the macOS AppKit arrow artwork.
function RailsShowcase(){
  const root=useRef<HTMLDivElement>(null);
  const cursor=useRef<HTMLImageElement>(null);
  const [autoHovered,setAutoHovered]=useState(false);
  useEffect(()=>{
    const host=root.current;
    const entry=host?.querySelector<HTMLElement>('.ai-entry-rail');
    const pointer=cursor.current;
    if(!host||!entry||!pointer)return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let elapsed=0,last=0,raf=0,visible=false,hovered=false;
    const ease=(p:number)=>p*p*(3-2*p);
    const clamp=(p:number)=>Math.max(0,Math.min(1,p));
    const render=()=>{
      if(reduced.matches)return;
      const rect=entry.getBoundingClientRect();
      const origin=host.getBoundingClientRect();
      const radius=rect.width/2;
      const phase=elapsed%5400;
      const approach=ease(clamp((phase-900)/720));
      const departure=ease(clamp((phase-3740)/720));
      const near=approach*(1-departure);
      const dx=radius*(2.4-1.84*near);
      const dy=radius*(1.55-1.18*near);
      const x=rect.left-origin.left+radius+dx;
      const y=rect.top-origin.top+rect.height/2+dy;
      // The original 16-point arrow is anchored at its top-left tip.
      pointer.style.transform=`translate3d(${x}px,${y}px,0)`;
      const inside=dx*dx+dy*dy<=radius*radius;
      if(inside!==hovered){hovered=inside;setAutoHovered(inside);}
    };
    const tick=(now:number)=>{
      if(last)elapsed+=Math.min(now-last,50);
      last=now;
      render();
      raf=requestAnimationFrame(tick);
    };
    const update=()=>{
      cancelAnimationFrame(raf);
      last=0;
      pointer.hidden=reduced.matches;
      if(reduced.matches){hovered=false;setAutoHovered(false);return;}
      render();
      if(visible&&!document.hidden)raf=requestAnimationFrame(tick);
    };
    const observer=new IntersectionObserver(([event])=>{visible=event.isIntersecting;update();});
    observer.observe(host);
    reduced.addEventListener('change',update);
    document.addEventListener('visibilitychange',update);
    window.addEventListener('resize',render);
    update();
    return()=>{
      cancelAnimationFrame(raf);
      observer.disconnect();
      reduced.removeEventListener('change',update);
      document.removeEventListener('visibilitychange',update);
      window.removeEventListener('resize',render);
    };
  },[]);
  return <div ref={root} className="rails-showcase">
    <ComponentDemo id="rails" overview railHoverOnly railPreviewHovered={autoHovered}/>
    <img ref={cursor} className="rail-demo-pointer" src="/assets/works/uvpinter/components/assets/macos-arrow.png" alt="" aria-hidden="true" draggable={false}/>
  </div>;
}
function App(){useEffect(()=>{const resize=()=>document.documentElement.style.setProperty('--rail-scale',String(innerWidth/230));resize();addEventListener('resize',resize);return()=>removeEventListener('resize',resize)},[]);const avatar=new URLSearchParams(location.search).get('view')==='avatar';const[index,setIndex]=useState(0);useEffect(()=>{if(!avatar||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const timer=setTimeout(()=>setIndex(i=>(i+1)%avatarStates.length),avatarStates[index].duration*700);return()=>clearTimeout(timer)},[index,avatar]);return <main className={'component-embed '+(avatar?'embed-avatar':'embed-rails')}>{avatar?<div className="avatar-expression"><AssistantAvatar state={avatarStates[index].id} size={140} follow/><span className="avatar-expression-name">{avatarStates[index].name}</span></div>:<RailsShowcase/>}</main>}
createRoot(document.getElementById('root')!).render(<App/>);
