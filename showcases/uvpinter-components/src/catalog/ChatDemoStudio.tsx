import {Play} from 'lucide-react';
import {useEffect,useRef,useState} from 'react';
import {ChatHistory,type ChatHistoryEntry} from '../chat/ChatHistory';
import {ChatThread} from '../chat/ChatThread';
import {demoScenarios,phaseLabels,type ChatPhase} from '../chat/demo-scenarios';
import {useDemoChat} from '../chat/useDemoChat';
import {Button,SelectField} from '../ui/controls';
import {FloatingSurface} from '../ui/FloatingSurface';
import {Toast} from '../ui/Toast';
import '../AiImagePanel.css';
import './chat-studio.css';
export function ChatDemoStudio(){
 const chat=useDemoChat(),[selected,setSelected]=useState('thinking'),[message,setMessage]=useState('');
 const [history,setHistory]=useState<ChatHistoryEntry[]>([]),[showHistory,setShowHistory]=useState(false),[currentId,setCurrentId]=useState(1),[savedAt,setSavedAt]=useState(()=>Date.now());
 const [demoInput,setDemoInput]=useState<string|undefined>(),typingTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 const cancelTyping=()=>{clearTimeout(typingTimer.current);setDemoInput(undefined)};
 useEffect(()=>()=>clearTimeout(typingTimer.current),[]);
 const playScenario=()=>{cancelTyping();chat.reset();setDemoInput('');const chars=Array.from(new Intl.Segmenter('zh', {granularity:'grapheme'}).segment(scenario.prompt), part=>part.segment);let i=0;const step=()=>{i++;setDemoInput(chars.slice(0,i).join(''));if(i<chars.length)typingTimer.current=setTimeout(step,70/chat.rate);else typingTimer.current=setTimeout(()=>{setDemoInput(undefined);chat.start(scenario)},400/chat.rate)};typingTimer.current=setTimeout(step,200/chat.rate)};
 const historyButton=useRef<HTMLButtonElement>(null),nextId=useRef(2);
 const archive=()=>{if(chat.turns.length)setHistory(items=>[{id:currentId,turns:chat.turns,savedAt},...items.filter(e=>e.id!==currentId)].slice(0,12))};
 const entries=chat.turns.length?[{id:currentId,turns:chat.turns,savedAt},...history.filter(e=>e.id!==currentId)]:history;
 const scenario=demoScenarios.find(s=>s.id===selected)!;
 return <article className="chat-demo-studio"><div className="catalog-eyebrow">组件 / AI 助手 / Conversation</div><h1>对话场景<span>Conversation Demo</span></h1><div className="chat-studio-tabs"><div className="chat-scenario-list" role="tablist" aria-label="预设场景">{demoScenarios.map(s=><Button size="sm" variant={selected===s.id?'secondary':'ghost'} key={s.id} role="tab" aria-selected={selected===s.id} onClick={()=>{cancelTyping();setSelected(s.id);chat.reset()}}>{s.name}</Button>)}</div><Button size="sm" variant="primary" onClick={playScenario}><Play size={14} strokeWidth={1.5}/>播放</Button></div><div className="chat-studio-phase-row"><span>状态预览</span><div className="chat-phase-list">{Object.entries(phaseLabels).map(([phase,label])=><Button size="sm" key={phase} variant="secondary" onClick={()=>{cancelTyping();chat.inspect(phase as ChatPhase)}}>{label}</Button>)}</div>{chat.paused&&chat.running&&<Button size="sm" onClick={()=>chat.setPaused(false)}>继续演示</Button>}</div><div className="chat-studio-controls"><span>{scenario.description}</span><label>演示速度 <SelectField label="对话演示速度" value={String(chat.rate)} onChange={e=>chat.setRate(Number(e.target.value))}>{[1,2,4].map(v=><option value={v} key={v}>{v}×</option>)}</SelectField></label><Button size="sm" variant="ghost" onClick={()=>{cancelTyping();chat.reset()}}>清空</Button></div><div className="chat-studio-layout"><FloatingSurface size="lg" elevation="low" className="chat-studio-preview ai-chat-dock"><header className="text-panel-header"><div className="ui-panel-heading"><h2>AI 对话</h2></div><div className="ui-panel-actions"><button aria-label="新对话" onClick={()=>{archive();chat.reset();setCurrentId(nextId.current++);setSavedAt(Date.now());setShowHistory(false)}}><img src="/assets/works/uvpinter/components/assets/9a04e.svg" alt=""/></button><button ref={historyButton} aria-label="对话历史" aria-haspopup="dialog" aria-expanded={showHistory} onClick={()=>setShowHistory(!showHistory)}><img src="/assets/works/uvpinter/components/assets/54a79.svg" alt=""/></button><button aria-label="收起对话" onClick={()=>setMessage("这是对话预览，可在编辑器中收起面板")}><img src="/assets/works/uvpinter/components/assets/lucide/panel-left-close.svg" alt=""/></button></div></header><ChatThread chat={chat} demoInput={demoInput} onAddImage={()=>setMessage('示例图片已选中；在编辑器中可添加到画布')}/>{showHistory&&<ChatHistory entries={entries} currentId={currentId} anchor={historyButton} onClose={()=>setShowHistory(false)} onDelete={id=>setHistory(items=>items.filter(e=>e.id!==id))} onSelect={entry=>{if(entry.id!==currentId){archive();chat.restore(entry.turns);setCurrentId(entry.id);setSavedAt(entry.savedAt)}setShowHistory(false)}}/>}</FloatingSurface></div>{message&&<Toast message={message} onClose={()=>setMessage('')}/>}</article>
}
