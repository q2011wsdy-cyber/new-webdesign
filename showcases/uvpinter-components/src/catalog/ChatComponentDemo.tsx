import {RotateCcw} from 'lucide-react';
import {ImageSizePicker,defaultSize} from '../ui/ImageSizePicker';
import {ChatActivityTimeline} from '../chat/ChatActivityTimeline';
import {ImageModelPicker} from '../chat/ImageModelPicker';
import {ChatResponseActions} from '../chat/ChatResponseActions';
import {LoadingState} from '../chat/LoadingState';
import {useEffect,useState} from 'react';
import {AgentTrace,type TraceVariant,ChatCitations,ChatImagePlaceholder,ChatSearchResults,ChatStatus,ChatSteps,ThinkingShimmer} from '../chat/ChatActivity';
import {ChatResponse,ChatError} from '../chat/ChatMessageParts';
import {demoScenarios,type ChatPhase} from '../chat/demo-scenarios';
import {type DemoTurn} from '../chat/useDemoChat';
import {Button} from '../ui/controls';
import '../AiImagePanel.css';
import '../chat/chat-demo.css';
function turn(phase:ChatPhase):DemoTurn{const scenario=phase==='complete'?demoScenarios[2]:demoScenarios[1];return {id:1,prompt:scenario.prompt,scenario,phase,label:'正在整理设计方案',elapsed:2400,stageIndex:2,text:scenario.answer,retry:false}}
export function ChatComponentDemo({id,variant='',autoReplay=false}:{id:string;variant?:string;autoReplay?:boolean}){
 const [size,setSize]=useState(defaultSize);
 const [model,setModel]=useState('auto');
 const [elapsed,setElapsed]=useState(0),[run,setRun]=useState(0),[retry,setRetry]=useState(false);
 useEffect(()=>{if(!['chat-response','chat-error','chat-activity','chat-loading'].includes(id))return;setElapsed(0);const started=performance.now();const timer=setInterval(()=>{const time=Math.min(6500,performance.now()-started);setElapsed(time);if(time===6500)clearInterval(timer)},60);return()=>clearInterval(timer)},[id,run]);
 useEffect(()=>{if(!autoReplay||id!=='chat-activity')return;const timer=setInterval(()=>setRun(v=>v+1),8000);return()=>clearInterval(timer)},[autoReplay,id]);
 let content;
 if(id==='chat-activity-log')content=<ChatActivityTimeline turn={{...turn('complete'),elapsed:8000}}/>;
 if(id==='chat-models')content=variant==='分辨率与比例'?<ImageSizePicker value={size} onValue={setSize}/>:<ImageModelPicker value={model} onValue={setModel}/>;
 if(id==='chat-actions')content=<ChatResponseActions text="这是一条示例回答，可以复制、反馈或朗读。" onRetry={()=>setRun(v=>v+1)}/>;
 if(id==='chat-loading')content=<LoadingState label={variant==='搜索中'?'正在搜索':variant==='生成中'?'正在生成':'正在思考'} elapsed={elapsed}/>;
 if(id==='chat-status')content=<ChatStatus label={variant==='已发送'?'消息已发送':'正在发送消息'}/>;
 if(id==='chat-thinking')content=<ThinkingShimmer>{variant==='整理方案'?'正在整理设计方案':'正在思考…'}</ThinkingShimmer>;
 if(id==='chat-activity'){
 const kind:TraceVariant=variant==='说明'?'reasoning':variant==='搜索'?'search':variant==='工具'?'tools':'steps';
 const rows=kind==='search'?demoScenarios[2].sources!.map(s=>({primary:s.title,secondary:new URL(s.url!).host,href:s.url})):kind==='tools'?[{primary:'读取',secondary:'素材目录',detail:'已读取预设素材。'},{primary:'组合',secondary:'贴纸方案',detail:'配色与图案已准备好。'},{primary:'输出',secondary:'图片示例',detail:'结果可添加到画布。'}]:kind==='reasoning'?[{primary:'先整理主题、用途与风格，保留清晰的视觉重点。'},{primary:'将需求拆成几个可以预览的设计步骤。'}]:demoScenarios[1].steps.map(primary=>({primary}));
 const working=variant!=='完成收起'&&elapsed<5000,visible=working?(elapsed<1200?0:Math.min(rows.length,Math.floor((elapsed-1200)/1000)+1)):rows.length;
 content=<><AgentTrace key={run} variant={kind} rows={rows} working={working} elapsed={elapsed} visible={visible} completed={working?Math.max(0,visible-1):rows.length} active={kind==='search'?'正在搜索参考':kind==='tools'?'正在执行任务':'正在思考'} done={kind==='search'?'已查看 3 个来源':kind==='tools'?'已完成 3 项操作':'已思考 5 秒'} query={kind==='search'?'AI 对话交互参考':undefined}/>{!autoReplay&&<button className="catalog-replay" aria-label="重播" title="重播" onClick={()=>setRun(v=>v+1)}><RotateCcw size={16} strokeWidth={1.5}/></button>}</>;
 }
 if(id==='chat-steps')content=<div className="chat-activity"><ChatSteps steps={demoScenarios[1].steps} completed={variant==='全部完成'?3:1}/></div>;
 if(id==='chat-search')content=<ChatSearchResults sources={demoScenarios[2].sources!}/>;
 if(id==='chat-generation')content=autoReplay?<ImageGenerationOverview/>:<ChatImagePlaceholder/>;
 if(id==='chat-response')content=<><ChatResponse text={demoScenarios[0].answer.slice(0,variant==='完整回答'?undefined:Math.floor(elapsed/4000*demoScenarios[0].answer.length))} streaming={variant!=='完整回答'&&elapsed<4000}/>{!autoReplay&&<button className="catalog-replay" aria-label="重播" title="重播" onClick={()=>setRun(v=>v+1)}><RotateCcw size={16} strokeWidth={1.5}/></button>}</>;
 if(id==='chat-citations')content=<ChatCitations turn={turn('complete')}/>;
 if(id==='chat-error')content=retry?(elapsed<4000?<ChatStatus label="正在重试…"/>:<ChatResponse text="图片已生成，可以添加到画布。"/>):<ChatError onRetry={()=>{setRetry(true);setRun(v=>v+1)}}/>;
 return <div className="chat-component-demo" style={{width:'100%',maxWidth:380,fontSize:13,lineHeight:1.6,color:'#0b1217'}}>{content}</div>;
}

function ImageGenerationOverview(){
 const [phase,setPhase]=useState(0),[cycle,setCycle]=useState(0);
 useEffect(()=>{setPhase(0);const timers=[setTimeout(()=>setPhase(1),1400),setTimeout(()=>setPhase(2),5200),setTimeout(()=>setCycle(v=>v+1),8200)];return()=>timers.forEach(clearTimeout)},[cycle]);
 return <div className="catalog-generation-sequence"><p>生成一张暖色系花朵插画，用来做杯子印花。</p>{phase>=1&&<ChatImagePlaceholder complete={phase>=2}/>}</div>;
}
