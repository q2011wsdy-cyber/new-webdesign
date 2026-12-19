import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {FabricImage} from 'fabric';
import {ToolRails} from './ToolRails';
import {IconButton} from './ui/controls';
import {ChatResponseActions} from './chat/ChatResponseActions';
import {ImageToolbar} from './ImageToolbar';
import './style.css';
import './chat/chat-demo.css';
import './hover-directions.css';

const english=new URLSearchParams(location.search).get('lang')==='en';
const directions=[[-1,-1],[1,-1],[1,1],[-1,1]];
const directionNames=english?['From upper left','From upper right','From lower right','From lower left']:['左上移入','右上移入','右下移入','左下移入'];

function ImageActions(){
  const [image,setImage]=useState<FabricImage|null>(null);
  useEffect(()=>{const element=new Image();element.width=400;element.height=300;const object=new FabricImage(element);setImage(object);return()=>{object.dispose();};},[]);
  return image?<ImageToolbar image={image} onCommit={()=>{}} onDuplicate={()=>{}} onDelete={()=>{}} notify={()=>{}}/>:null;
}

function App(){
  const root=useRef<HTMLDivElement>(null);
  const [paused,setPaused]=useState(false);
  useEffect(()=>{
    const host=root.current;if(!host)return;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const panels=[...host.querySelectorAll<HTMLElement>('.motion-panel')];
    let visible=false,frame=0,last=0,elapsed=0,previousCycle=-1;
    const active=new Map<HTMLElement,Element>();
    const point=(element:Element,x:number,y:number,related:Element|null=null)=>new PointerEvent('pointermove',{bubbles:true,pointerType:'mouse',clientX:x,clientY:y,relatedTarget:related});
    const leave=(panel:HTMLElement)=>{
      const old=active.get(panel);if(!old)return;
      old.classList.remove('demo-hover');
      for(const selector of ['.tool-rails','[role="toolbar"]'])panel.querySelector(selector)?.dispatchEvent(new PointerEvent('pointerout',{bubbles:true,pointerType:'mouse',relatedTarget:panel}));
      old.dispatchEvent(new PointerEvent('pointerout',{bubbles:true,pointerType:'mouse',relatedTarget:panel}));
      active.delete(panel);
    };
    const tick=(now:number)=>{
      frame=0;
      if(last)elapsed+=Math.min(now-last,50);last=now;
      const cycle=Math.floor(elapsed/3600),phase=elapsed%3600;
      const direction=cycle%4;
      if(cycle!==previousCycle){panels.forEach(leave);previousCycle=cycle;}
      for(const panel of panels){
        const controls=[...panel.querySelectorAll<HTMLButtonElement>('.component-stage button')];
        const valid=controls.filter(b=>!b.disabled&&!!b.offsetWidth);
        const count=panel.dataset.kind==='image'?Math.min(valid.length,4):valid.length;
        const button=valid[(cycle+1)%count];if(!button)continue;
        const rect=button.getBoundingClientRect(),bounds=panel.getBoundingClientRect();
        const scale=bounds.width/panel.offsetWidth;
        const [dx,dy]=directions[direction];
        const ease=(v:number)=>{const p=Math.max(0,Math.min(1,v));return p*p*(3-2*p);};
        const progress=ease((phase-450)/900);
        const exit=ease((phase-2350)/650);
        const distance=(1-progress)*65+exit*65;
        const cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
        const x=cx+dx*distance*scale,y=cy+dy*distance*scale;
        const px=(x-bounds.left)/scale,py=(y-bounds.top)/scale;
        const cursor=panel.querySelector<HTMLElement>('.demo-cursor');
        if(cursor){cursor.hidden=reduce.matches;cursor.style.transform=`translate(${px}px,${py}px)`;}
        const path=panel.querySelector<HTMLElement>('.entry-path');
        const startX=(cx-bounds.left)/scale+dx*65,startY=(cy-bounds.top)/scale+dy*65;
        const endX=(cx-bounds.left)/scale,endY=(cy-bounds.top)/scale;
        if(path){const lineX=endX-startX,lineY=endY-startY;path.style.left=startX+'px';path.style.top=startY+'px';path.style.width=Math.hypot(lineX,lineY)+'px';path.style.transform=`rotate(${Math.atan2(lineY,lineX)}rad)`;path.style.opacity=phase>350&&phase<2350?'.6':'0';}
        const label=panel.querySelector<HTMLElement>('.entry-label');if(label)label.textContent=phase>=2400?(english?'Return to idle':'移出后归位'):directionNames[direction];
        const inside=x>=rect.left&&x<=rect.right&&y>=rect.top&&y<=rect.bottom&&phase<2350;
        if(inside){
          if(active.get(panel)!==button){
            leave(panel);active.set(panel,button);button.classList.add('demo-hover');
            button.dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse',clientX:x,clientY:y,relatedTarget:panel}));
          }
          button.dispatchEvent(point(button,x,y));
        }else leave(panel);
      }
      if(visible&&!paused&&!reduce.matches&&!document.hidden)frame=requestAnimationFrame(tick);
    };
    const schedule=()=>{cancelAnimationFrame(frame);frame=0;last=0;panels.forEach(leave);if(visible&&!paused&&!reduce.matches&&!document.hidden)frame=requestAnimationFrame(tick);};
    const resize=()=>{host.style.setProperty('--motion-scale',String(innerWidth/940));};
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();});observer.observe(host);
    const changed=()=>{panels.forEach(panel=>{const cursor=panel.querySelector<HTMLElement>('.demo-cursor');if(cursor)cursor.hidden=reduce.matches;});schedule();};
    resize();window.addEventListener('resize',resize);document.addEventListener('visibilitychange',schedule);reduce.addEventListener('change',changed);schedule();
    return()=>{cancelAnimationFrame(frame);panels.forEach(leave);observer.disconnect();window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',schedule);reduce.removeEventListener('change',changed);};
  },[paused]);
  const decorations=<><span className="entry-path" aria-hidden="true"/><img className="demo-cursor" src="/assets/works/uvpinter/components/assets/macos-arrow.png" alt="" aria-hidden="true"/><span className="entry-label">{directionNames[0]}</span></>;
  return <div className="motion-board" ref={root}>
    <section className="motion-panel tools" data-kind="tools"><h2>{english?'Tool navigation':'工具导航'}</h2><div className="component-stage"><ToolRails><nav className="rail">{[['移动','47845.svg'],['上传','21875.svg'],['文字','8db56.svg'],['模板','lucide/rail-sticker.svg']].map(([label,file])=><IconButton key={label} label={label} file={file} tooltip={label} onClick={()=>{}}/>)}</nav></ToolRails></div>{decorations}</section>
    <section className="motion-panel responses" data-kind="responses"><h2>{english?'Response actions':'回答操作'}</h2><div className="component-stage"><ChatResponseActions text="Atomform" onRetry={()=>{}}/></div>{decorations}</section>
    <section className="motion-panel images" data-kind="image"><h2>{english?'Image toolbar':'图片操作'}</h2><div className="component-stage"><ImageActions/></div>{decorations}</section>
    <button className="demo-pause" onClick={()=>setPaused(value=>!value)} aria-label={paused?(english?'Play demo':'播放演示'):(english?'Pause demo':'暂停演示')}>{paused?'▶':'Ⅱ'}</button>
  </div>;
}
createRoot(document.getElementById('root')!).render(<App/>);
