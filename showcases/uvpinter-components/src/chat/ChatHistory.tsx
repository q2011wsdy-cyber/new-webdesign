import {useEffect,useRef,useState,type RefObject} from 'react';
import {FloatingSurface} from '../ui/FloatingSurface';
import {SearchField} from '../ui/controls';
import {PanelIcon} from '../ui/PanelIcon';
import type {DemoTurn} from './useDemoChat';
export type ChatHistoryEntry={id:number;turns:DemoTurn[];savedAt:number};
export function ChatHistory({entries,currentId,onSelect,onDelete,onClose,anchor}:{entries:ChatHistoryEntry[];currentId:number;onSelect:(entry:ChatHistoryEntry)=>void;onDelete:(id:number)=>void;onClose:()=>void;anchor:RefObject<HTMLButtonElement|null>}){
 const [query,setQuery]=useState(''),root=useRef<HTMLDivElement>(null),close=useRef(onClose);close.current=onClose;
 useEffect(()=>{root.current?.querySelector<HTMLInputElement>('input')?.focus();const outside=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node)&&!anchor.current?.contains(event.target as Node))close.current()};document.addEventListener('pointerdown',outside);return()=>document.removeEventListener('pointerdown',outside)},[anchor]);
 const filtered=entries.filter(e=>e.turns.some(t=>t.prompt.toLowerCase().includes(query.trim().toLowerCase())));
 const dismiss=()=>{onClose();anchor.current?.focus()};
 const date=(timestamp:number)=>new Date(timestamp).toLocaleDateString('zh-CN',{month:'numeric',day:'numeric'})===new Date().toLocaleDateString('zh-CN',{month:'numeric',day:'numeric'})?'今天':new Date(timestamp).toLocaleDateString('zh-CN',{month:'numeric',day:'numeric'});
 return <FloatingSurface ref={root} size="lg" elevation="medium" className="ai-history-popover" role="dialog" aria-label="历史对话" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();dismiss()}}}><header className="ai-history-popover-header"><strong>历史对话</strong><button type="button" aria-label="关闭历史对话" onClick={dismiss}><PanelIcon name="close"/></button></header><SearchField label="搜索对话" value={query} onValue={setQuery}/><div className="ai-history-popover-list">{filtered.map(entry=><div className="ai-history-popover-row" key={entry.id}><button type="button" className="ai-history-select" onClick={()=>{onSelect(entry);anchor.current?.focus()}}><span className="ai-history-row-title">{entry.turns[0].prompt}</span><small>{date(entry.savedAt)}</small></button>{entry.id===currentId?<span className="ai-history-current">当前</span>:<button type="button" className="ai-history-delete" aria-label={'删除对话'+entry.turns[0].prompt} onClick={()=>onDelete(entry.id)}><PanelIcon name="close"/></button>}</div>)}</div><p className="ai-history-list-end">{!entries.length?'还没有历史对话':!filtered.length?'没有找到相关对话':'— 没有更多了 —'}</p></FloatingSurface>;
}
