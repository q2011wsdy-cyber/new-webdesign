import {useRef,useState} from 'react';
import {SidePanel} from './ui/SidePanel';
import {ChatThread} from './chat/ChatThread';
import {ChatHistory,type ChatHistoryEntry} from './chat/ChatHistory';
import {useDemoChat} from './chat/useDemoChat';
import './AiImagePanel.css';
export default function AiImagePanel({open,onClose,onAddImage,initialView='欢迎',dock=true}:{dock?:boolean;open:boolean;onClose:()=>void;onAddImage:(src:string)=>void;initialView?:string}){
 const chat=useDemoChat(initialView==='演示对话'),[history,setHistory]=useState<ChatHistoryEntry[]>([]),[showHistory,setShowHistory]=useState(initialView==='历史'),[currentId,setCurrentId]=useState(1),[savedAt,setSavedAt]=useState(()=>Date.now());
 const nextId=useRef(2),historyButton=useRef<HTMLButtonElement>(null);
 const archive=()=>{if(chat.turns.length)setHistory(items=>[{id:currentId,turns:chat.turns,savedAt},...items.filter(e=>e.id!==currentId)].slice(0,12))};
 const newChat=()=>{archive();chat.reset();setCurrentId(nextId.current++);setSavedAt(Date.now());setShowHistory(false)};
 const entries=chat.turns.length?[{id:currentId,turns:chat.turns,savedAt},...history.filter(e=>e.id!==currentId)]:history;
 return <SidePanel title={dock?'AI 对话':'AI 图片'} onClose={onClose} actions={<><button aria-label="新对话" onClick={newChat}><img src="/assets/works/uvpinter/components/assets/9a04e.svg" alt=""/></button><button ref={historyButton} aria-label="对话历史" aria-haspopup="dialog" aria-expanded={showHistory} onClick={()=>setShowHistory(!showHistory)}><img src="/assets/works/uvpinter/components/assets/54a79.svg" alt=""/></button></>} closeIcon={dock?<img src="/assets/works/uvpinter/components/assets/lucide/panel-left-close.svg" alt=""/>:undefined} closeLabel={dock?'收起对话':'关闭AI 图片面板'} className={'ai-image-panel '+(dock?'ai-chat-dock':'ai-image-popover')} aria-label="AI 对话" hidden={!open}>
 <ChatThread chat={chat} onAddImage={onAddImage}/>
 {showHistory&&open&&<ChatHistory entries={entries} currentId={currentId} anchor={historyButton} onClose={()=>setShowHistory(false)} onDelete={id=>setHistory(items=>items.filter(e=>e.id!==id))} onSelect={entry=>{if(entry.id!==currentId){archive();chat.restore(entry.turns);setCurrentId(entry.id);setSavedAt(entry.savedAt)}setShowHistory(false)}}/>}
 </SidePanel>
}
