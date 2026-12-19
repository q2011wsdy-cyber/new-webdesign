import './image-model-picker.css';
import {useEffect,useRef,useState} from 'react';
import {CheckIcon,Icon} from '../ui/controls';
import {FloatingSurface} from '../ui/FloatingSurface';
import {MenuItem} from '../ui/MenuItem';
export const imageModels=[
 {id:'auto',name:'Auto',provider:'自动选择'},
 {id:'gpt-image',name:'GPT Image',provider:'OpenAI'},
 {id:'nano-banana',name:'Nano Banana',provider:'Google · Gemini Image'},
 {id:'imagen',name:'Imagen',provider:'Google'},
 {id:'flux',name:'FLUX',provider:'Black Forest Labs'},
 {id:'ideogram',name:'Ideogram',provider:'Ideogram'},
 {id:'seedream',name:'Seedream',provider:'字节跳动'},
 {id:'midjourney',name:'Midjourney',provider:'Midjourney'},
];
export function ImageModelPicker({value,onValue}:{value:string;onValue:(value:string)=>void}){
 const [open,setOpen]=useState(false),root=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null);
 const current=imageModels.find(m=>m.id===value)??imageModels[0];
 useEffect(()=>{if(!open)return;root.current?.querySelector<HTMLButtonElement>('[aria-selected=true]')?.focus();const outside=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false)};document.addEventListener('pointerdown',outside);return()=>document.removeEventListener('pointerdown',outside)},[open]);
 return <div ref={root} className="chat-image-model-picker" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();setOpen(false);trigger.current?.focus()}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!open){setOpen(true);return}const items=[...root.current!.querySelectorAll<HTMLButtonElement>('[role=option]')],index=items.indexOf(document.activeElement as HTMLButtonElement);items[(index+(e.key==='ArrowDown'?1:-1)+items.length)%items.length]?.focus()}}}><button ref={trigger} type="button" className="ai-model-button" aria-label="选择图片模型" aria-haspopup="listbox" aria-expanded={open} onClick={()=>setOpen(!open)}><span>{current.name}</span><Icon file="lucide/chevron-down.svg" size={12}/></button>{open&&<FloatingSurface size="sm" elevation="low" className="chat-image-model-menu" role="listbox" aria-label="生图模型">{imageModels.map(model=><MenuItem key={model.id} role="option" aria-selected={value===model.id} onClick={()=>{onValue(model.id);setOpen(false);trigger.current?.focus()}}><span><strong>{model.name}</strong><small>{model.provider}</small></span>{value===model.id&&<CheckIcon/>}</MenuItem>)}</FloatingSurface>}</div>;
}
