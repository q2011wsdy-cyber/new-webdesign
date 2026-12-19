import {directionalHover} from './directionalHover';
import {useEffect,useRef,useState} from 'react';
import {Button,Icon,NumberField} from './controls';
import {FloatingSurface} from './FloatingSurface';
import './image-size.css';

import {RatioGrid,options} from './RatioGrid';
export const defaultSize={resolution:1,ratio:'1:1'};
export function dimensions({resolution,ratio}:typeof defaultSize){
 const [w,h]=ratio.split(':').map(Number);
 const scale=resolution*1024/Math.max(w,h);
 return [Math.round(w*scale),Math.round(h*scale)];
}
export function ImageSizePicker({value,onValue}:{value:typeof defaultSize;onValue:(next:typeof defaultSize)=>void}){
 const [open,setOpen]=useState(false);
 const [free,setFree]=useState(false);
 const custom=free||!options.includes(value.ratio);
 const parts=value.ratio.split(':').map(Number);
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  if(!open)return;
  function outside(e:PointerEvent){if(!root.current?.contains(e.target as Node))setOpen(false)}
  document.addEventListener('pointerdown',outside);
  return()=>document.removeEventListener('pointerdown',outside);
 },[open]);
 return <div className="image-size-picker" ref={root} onKeyDown={e=>{
  if(open&&e.key==='Escape'){e.stopPropagation();setOpen(false);root.current?.querySelector('button')?.focus()}
 }}>
  <Button size="sm" variant="ghost" aria-expanded={open} onClick={()=>setOpen(!open)}>{value.resolution}K {custom?'自由':value.ratio}<Icon file="lucide/chevron-down.svg" size={12}/></Button>
  {open&&<FloatingSurface size="md" className="image-size-menu" onPointerOver={directionalHover}>
   <header>分辨率 <span>{dimensions(value).join(' × ')}</span></header>
   <div className="resolution-options">{[1,2,4].map(resolution=><Button className="directional-hover" key={resolution} size="sm" aria-pressed={resolution===value.resolution} variant="ghost" onClick={()=>onValue({...value,resolution})}>{resolution}K</Button>)}</div>
   <header>比例</header>
   <RatioGrid label="比例" selected={custom?'自由':value.ratio} onSelect={ratio=>{
    setFree(ratio==='自由');
    if(ratio==='自由')return;
    onValue({...value,ratio});setOpen(false);
   }}/>
   {custom&&<div className="ratio-fields">{['W','H'].map((prefix,i)=>
    <NumberField key={prefix} label={i?'比例高度':'比例宽度'} prefix={prefix} unit="" min={1} max={100} value={parts[i]} onValue={n=>{
     parts[i]=Math.max(1,Math.min(100,Math.round(n)));
     onValue({...value,ratio:parts.join(':')});
    }}/>
   )}</div>}
  </FloatingSurface>}
 </div>
}
