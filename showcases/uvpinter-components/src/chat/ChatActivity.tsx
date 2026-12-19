import {ChatActivityTimeline} from './ChatActivityTimeline';
import {ChatText} from './ChatMessageParts';
import {LoadingState} from './LoadingState';
import {FloatingSurface} from '../ui/FloatingSurface';
import {useEffect,useLayoutEffect,useRef,useId,useState} from 'react';
import {Button,Icon,CheckIcon} from '../ui/controls';
import {type ChatPhase} from './demo-scenarios';
import type {DemoTurn} from './useDemoChat';
export function ThinkingShimmer({children}:{children:React.ReactNode}){return <span className="chat-thinking-shimmer">{children}</span>}
export function ChatStatus({label='正在发送消息'}:{label?:string}){return <div className="chat-status"><LoadingState label={label}/></div>}
export function ChatSteps({steps,completed=0}:{steps:string[];completed?:number}){return <ol>{steps.map((step,i)=><li key={step} className={i<completed?'is-complete':'is-active'}><span aria-label={i<completed?'已完成':'进行中'}>{i<completed?<CheckIcon/>:i+1}</span><span>{step}</span></li>)}</ol>}
export function ChatSearchResults({sources}:{sources:NonNullable<DemoTurn['scenario']['sources']>}){return <div className="chat-search-results">{sources.map(source=><div key={source.title}><Icon file="lucide/file-search.svg" size={14}/><span>{source.title}<small>{source.url?new URL(source.url).host:source.detail}</small></span></div>)}</div>}
export function ChatImagePlaceholder({modelName='Auto',image='/assets/works/uvpinter/components/assets/cf6df.png',complete=false,onAddImage}:{modelName?:string;image?:string;complete?:boolean;onAddImage?:(src:string)=>void}){
 const label=modelName==='Auto'?'正在生成图片':`正在使用 ${modelName} 生成图片`;
 return <div className="chat-image-generation" data-complete={complete||undefined}>
 {!complete&&<div className="chat-image-generation-label" role="status"><Icon file="lucide/rail-image-plus.svg" size={14}/><ThinkingShimmer>{label}</ThinkingShimmer></div>}
 <div className="chat-image-reveal">
 <button type="button" className="chat-generated-image" aria-label="添加到画布" title="添加到画布" disabled={!complete||!onAddImage} onClick={()=>onAddImage?.(image)}><img src={image} alt="生成图片示例"/></button>
 <div className="chat-generation-wash" aria-hidden="true"/>
 </div></div>
}
export type TraceVariant='steps'|'reasoning'|'search'|'tools';
export type TraceRow={primary:string;secondary?:string;href?:string;add?:number;del?:number;detail?:string};
export function AgentTrace({variant='steps',rows,working,elapsed=0,visible=rows.length,completed=0,active='正在思考',done='已完成',query,onSettled}:{variant?:TraceVariant;rows:TraceRow[];working:boolean;elapsed?:number;visible?:number;completed?:number;active?:string;done?:string;query?:string;onSettled?:()=>void}){
 const id=useId(),[manual,setManual]=useState<boolean|null>(null),[settled,setSettled]=useState(!working),[selected,setSelected]=useState<number|null>(null),body=useRef<HTMLDivElement>(null),follow=useRef(true),called=useRef(false),callback=useRef(onSettled);callback.current=onSettled;
 useEffect(()=>{if(working){called.current=false;setSettled(false);return}if(!called.current){called.current=true;callback.current?.()}setManual(null);const timer=setTimeout(()=>setSettled(true),500);return()=>clearTimeout(timer)},[working]);
 const expanded=manual??(working?elapsed>=600:!settled);
 useLayoutEffect(()=>{if(follow.current&&body.current)body.current.scrollTop=body.current.scrollHeight},[visible,expanded]);
 const icon=variant==='search'?'template-imgIc.svg':variant==='tools'?'lucide/folder-open.svg':null;
 return <div className="chat-activity chat-agent-trace" aria-busy={working} data-variant={variant}><button type="button" className="chat-activity-toggle" aria-expanded={expanded} aria-controls={id} onClick={()=>setManual(!expanded)}>{working?<LoadingState label={active} elapsed={elapsed}/>:<>{icon&&<Icon file={icon} size={14}/>}<span role="status">{done}</span></>}<Icon file="lucide/chevron-down.svg" size={12}/></button><div className="chat-trace-disclosure" data-open={expanded} aria-hidden={!expanded} inert={!expanded}><div><div ref={body} id={id} className="chat-trace-viewport" role="region" aria-label="活动详情" onScroll={e=>{const el=e.currentTarget;follow.current=el.scrollHeight-el.scrollTop-el.clientHeight<30}}><div className="chat-trace-rail">{query&&<div className="chat-trace-query"><Icon file="template-imgIc.svg" size={13}/><span>{query}</span></div>}<ol className="chat-trace-rows">{rows.slice(0,visible).map((row,i)=>{
 const content=<>{variant==='steps'?(i<completed||!working?<span className="chat-trace-check"><CheckIcon/></span>:<span className="chat-trace-spinner" role="img" aria-label="进行中"/>):variant==='search'?<Icon file="lucide/file-search.svg" size={13}/>:variant==='tools'?<Icon file="lucide/folder-open.svg" size={13}/>:null}<span className="chat-trace-primary">{row.primary}</span>{row.secondary&&<small>{row.secondary}</small>}{row.add!==undefined&&<small className="chat-trace-diff">+{row.add} / −{row.del??0}</small>}</>;
 return <li key={row.primary} className="chat-trace-row" data-kind={variant}>{variant==='search'&&row.href?<a href={row.href} target="_blank" rel="noopener noreferrer">{content}</a>:variant==='tools'?<><button type="button" aria-expanded={selected===i} onClick={()=>setSelected(selected===i?null:i)}>{content}</button>{selected===i&&<p className="chat-tool-detail">{row.detail??'本地预设的执行结果，未运行外部工具。'}</p>}</>:<div>{content}</div>}</li>})}</ol></div></div></div></div></div>
}
export function ChatActivity({turn}:{turn:DemoTurn}){return turn.phase==='sending'?<ChatStatus/>:<ChatActivityTimeline turn={turn}/>}
export function ChatCitations({turn}:{turn:DemoTurn}){
 const sources=turn.scenario.sources??[],[open,setOpen]=useState(false),id=useId();
 if(!sources.length||turn.phase!=='complete')return null;
 return <><ChatText text={turn.text} renderLine={line=>{const i=turn.text.split('\n').indexOf(line),source=i-2;return <>{line}{line.startsWith('•')&&sources[source]&&<button type="button" className="chat-inline-marker" aria-label={'查看引用 '+(source+1)} onClick={()=>{setOpen(true);requestAnimationFrame(()=>document.getElementById(id+'-'+source)?.focus())}}>{source+1}</button>}</>}}/><div className="chat-citations"><Button size="sm" variant="ghost" aria-expanded={open} aria-controls={id} onClick={()=>setOpen(!open)}><Icon file="lucide/file-search.svg" size={14}/>{sources.length} 个来源<Icon file="lucide/chevron-down.svg" size={12}/></Button>{open&&<ol id={id}>{sources.map((source,i)=><li key={source.title} id={id+'-'+i} tabIndex={-1}><span>{i+1}</span><div>{source.url?<a href={source.url} target="_blank" rel="noopener noreferrer">{source.title} ↗</a>:<strong>{source.title}</strong>}<small>{source.detail}{source.url&&' · '+new URL(source.url).host}</small></div></li>)}</ol>}</div></>
}
export const phaseAvatar:Record<ChatPhase,'idle'|'thinking'|'working'|'talking'|'happy'|'sad'|'curious'>={sending:'idle',thinking:'thinking',searching:'curious',steps:'working',generating:'working',answering:'talking',complete:'happy',stopped:'idle',error:'sad'};
