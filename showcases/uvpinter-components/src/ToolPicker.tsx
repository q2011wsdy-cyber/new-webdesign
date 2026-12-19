import {FloatingSurface} from './ui/FloatingSurface';
import {useEffect, useLayoutEffect, useRef, type ReactNode} from 'react';
export type ToolOption={value:string;label:string;icon:string;shortcut:string};
export function ToolPicker({id,open,onOpen,options,value,onSelect,children}:{id:string;open:boolean;onOpen:(open:boolean)=>void;options:ToolOption[];value:string;onSelect:(value:string)=>void;children:ReactNode}) {
 const root=useRef<HTMLDivElement>(null),keyboardOpen=useRef(false);
 useLayoutEffect(()=>{if(open&&keyboardOpen.current){keyboardOpen.current=false;root.current?.querySelector<HTMLButtonElement>('[role=menuitemradio]')?.focus()}},[open]);
 useEffect(()=>{if(!open)return;const close=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))onOpen(false)};document.addEventListener('pointerdown',close);return()=>document.removeEventListener('pointerdown',close)},[open,onOpen]);
 return <div ref={root} className="tool-picker" onPointerEnter={e=>{if(e.pointerType!=='touch')onOpen(true)}} onPointerLeave={e=>{if(e.pointerType!=='touch')onOpen(false)}} onKeyDown={e=>{if(e.key==='ArrowDown'&&!open){e.preventDefault();keyboardOpen.current=true;onOpen(true)}if(e.key==='Escape'&&open){e.preventDefault();e.stopPropagation();onOpen(false);root.current?.querySelector<HTMLButtonElement>('.icon-button')?.focus()}}}>
 {children}

 {open&&<FloatingSurface size="sm" elevation="low" className="tool-menu" id={id+'-menu'} role="menu" aria-label={id==='move'?'移动工具选项':'图形工具选项'} onKeyDown={e=>{const items=[...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role=menuitemradio]')];const i=items.indexOf(document.activeElement as HTMLButtonElement);if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?items.length-1:(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;items[next]?.focus()}if(e.key==='Tab')onOpen(false)}}>{options.map(option=><button key={option.value} role="menuitemradio" aria-checked={value===option.value} onClick={()=>{onSelect(option.value);onOpen(false);root.current?.querySelector<HTMLButtonElement>('.icon-button')?.focus()}}><span className="tool-check">{value===option.value&&<img src="/assets/works/uvpinter/components/assets/5f24c.svg" alt=""/>}</span><img src={'/assets/works/uvpinter/components/assets/'+option.icon} alt=""/><span>{option.label}</span><kbd>{option.shortcut}</kbd></button>)}</FloatingSurface>}
 </div>
}
