import {useEffect,useRef,useState} from 'react';
import {demoScenarios,isRunning,pickScenario,type ChatPhase,type DemoScenario} from './demo-scenarios';
export type DemoTurn={id:number;prompt:string;scenario:DemoScenario;phase:ChatPhase;label:string;elapsed:number;stageIndex:number;text:string;retry:boolean;imageReference?:string;modelName?:string};
export function sampleTurn(turn:DemoTurn,elapsed:number):DemoTurn{
 let cursor=0;
 for(let i=0;i<turn.scenario.stages.length;i++){
  const stage=turn.scenario.stages[i];
  if(elapsed<cursor+stage.duration){const fraction=(elapsed-cursor)/stage.duration;return {...turn,elapsed,phase:stage.phase,label:stage.label,stageIndex:i,text:stage.phase==='answering'?turn.scenario.answer.slice(0,Math.floor(fraction*turn.scenario.answer.length)):''};}
  cursor+=stage.duration;
 }
 if(turn.scenario.fail&&!turn.retry)return {...turn,elapsed,phase:'error',label:'这次没有生成成功',text:''};
 return {...turn,elapsed,phase:'complete',label:'已完成',text:turn.scenario.answer};
}
export function useDemoChat(initial=false){
 const next=useRef(1),[turns,setTurns]=useState<DemoTurn[]>(()=>initial?[{id:0,prompt:demoScenarios[1].prompt,scenario:demoScenarios[1],phase:'complete',label:'已完成',elapsed:6000,stageIndex:3,text:demoScenarios[1].answer,retry:false}]:[]),[rate,setRate]=useState(1),[paused,setPaused]=useState(false);
 const active=turns.at(-1),running=!!active&&isRunning(active.phase),activeId=active?.id;
 useEffect(()=>{
  if(!running||paused||activeId===undefined)return;
  let last=performance.now();const timer=window.setInterval(()=>{const now=performance.now(),dt=now-last;last=now;setTurns(items=>items.map(turn=>turn.id===activeId&&isRunning(turn.phase)?sampleTurn(turn,turn.elapsed+dt*rate):turn))},60);
  return()=>clearInterval(timer);
 },[activeId,running,rate,paused]);
 const make=(scenario:DemoScenario,prompt=scenario.prompt,retry=false,imageReference?:string,modelName='Auto'):DemoTurn=>({id:next.current++,prompt,scenario,phase:'sending',label:'正在发送',elapsed:0,stageIndex:0,text:'',retry,imageReference,modelName});
 const start=(scenario:DemoScenario,prompt=scenario.prompt,imageReference?:string,modelName='Auto')=>{setPaused(false);setTurns(items=>[...items.map(t=>isRunning(t.phase)?{...t,phase:'stopped' as const,label:'已停止'}:t),make(scenario,prompt,false,imageReference,modelName)]);};
 const send=(prompt:string,imageReference?:string,modelName='Auto')=>start(pickScenario(prompt),prompt,imageReference,modelName);
 const stop=()=>setTurns(items=>items.map(t=>isRunning(t.phase)?{...t,phase:'stopped',label:'已停止'}:t));
 const retry=(id:number)=>{setPaused(false);setTurns(items=>{const found=items.find(t=>t.id===id);if(!found)return items;return [...items.filter(t=>t.id!==id).map(t=>isRunning(t.phase)?{...t,phase:'stopped' as const,label:'已停止'}:t),make(found.scenario,found.prompt,true,found.imageReference,found.modelName)]});};
 const reset=()=>{setPaused(false);setTurns([])};
 const restore=(items:DemoTurn[])=>{setPaused(false);setTurns(items.map(t=>({...t,id:next.current++,phase:isRunning(t.phase)?'stopped':t.phase})))};
 const inspect=(phase:ChatPhase)=>{setPaused(true);let scenario=phase==='searching'?demoScenarios[2]:phase==='generating'?demoScenarios[3]:demoScenarios[1];if(phase==='error')scenario=demoScenarios[5];const base=make(scenario);let elapsed=0;for(const s of scenario.stages){if(s.phase===phase)break;elapsed+=s.duration;}const snapshot=sampleTurn(base,elapsed+200);setTurns([{...snapshot,phase,label:phase==='stopped'?'已停止':phase==='error'?'这次没有生成成功':phase==='complete'?'已完成':snapshot.label,text:['complete','answering','stopped'].includes(phase)?scenario.answer.slice(0,phase==='complete'?undefined:45):''}]);};
 return {turns,running,send,start,stop,retry,reset,restore,rate,setRate,inspect,paused,setPaused};
}
export type DemoChatController=ReturnType<typeof useDemoChat>;
