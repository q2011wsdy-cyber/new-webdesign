import {useEffect,useId,useState} from 'react';
import {Icon} from '../ui/controls';
import {LoadingState} from './LoadingState';
import {isRunning,type ChatPhase} from './demo-scenarios';
import type {DemoTurn} from './useDemoChat';
const labels:Partial<Record<ChatPhase,{label:string;icon:string}>>={thinking:{label:'思考',icon:'lucide/brain.svg'},steps:{label:'素材与方案准备',icon:'lucide/file-search.svg'},searching:{label:'查找参考',icon:'template-imgIc.svg'},generating:{label:'图片已生成',icon:'lucide/rail-image-plus.svg'}};
function ActivityEvent({phase,active,label,elapsed,turn}:{phase:ChatPhase;active:boolean;label:string;elapsed:number;turn:DemoTurn}){
 const [open,setOpen]=useState(false),id=useId(),meta=labels[phase]!;
 return <div className="chat-activity-event"><button type="button" className="chat-activity-toggle" aria-expanded={open} aria-controls={id} onClick={()=>setOpen(!open)}>{active?<LoadingState label={label} elapsed={elapsed}/>:<><Icon file={meta.icon} size={14}/><span>{meta.label}</span></>}</button>{open&&<div id={id} className="chat-event-details">{phase==='searching'?<ul>{turn.scenario.sources?.map(s=><li key={s.title}>{s.url?<a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a>:s.title}</li>)}</ul>:phase==='steps'?<ul>{turn.scenario.steps.map(step=><li key={step}>{step}</li>)}</ul>:<p>{phase==='thinking'?'已整理这次请求的主题、用途和风格。':'图片示例已准备好，可继续查看或添加到画布。'}</p>}</div>}</div>;
}
export function ChatActivityTimeline({turn}:{turn:DemoTurn}){
 const [expanded,setExpanded]=useState(false),detailsId=useId();
 const processing=isRunning(turn.phase)&&!['answering','generating'].includes(turn.phase);
 useEffect(()=>{if(!processing)setExpanded(false)},[processing]);
 let offset=0;
 const events=turn.scenario.stages.map((stage,index)=>{const start=offset;offset+=stage.duration;return {...stage,index,start,end:offset}}).filter(stage=>labels[stage.phase]&&stage.start<=turn.elapsed);
 const active=isRunning(turn.phase),visible=events.filter(event=>!(event.phase==='generating'&&(turn.phase==='generating'||turn.phase==='error'||turn.phase==='stopped')));
 if(!visible.length)return null;
 const first=visible[0],meta=labels[first.phase]!;
 return <div className="chat-activity chat-activity-timeline" aria-label="处理记录"><div className="chat-activity-event"><button type="button" className="chat-activity-toggle" aria-expanded={expanded} aria-controls={detailsId} onClick={()=>setExpanded(!expanded)}>{processing?<LoadingState label={turn.label} elapsed={turn.elapsed}/>:<><Icon file={meta.icon} size={14}/><span>{meta.label}</span></>}<Icon file="lucide/chevron-down.svg" size={12}/></button>{expanded&&<div id={detailsId} className="chat-event-details"><p>已整理这次请求的主题、用途和风格。</p>{visible.slice(1).map(event=><ActivityEvent key={event.index} phase={event.phase} active={active&&turn.stageIndex===event.index} label={event.label} elapsed={Math.max(0,Math.min(turn.elapsed,event.end)-event.start)} turn={turn}/>)}</div>}</div></div>;
}
