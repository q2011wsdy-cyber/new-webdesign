import {directionalHover} from '../ui/directionalHover';
import {useEffect,useRef,useState} from 'react';
import {Button,Icon} from '../ui/controls';
export function ChatResponseActions({text,onRetry,retryDisabled=false}:{text:string;onRetry:()=>void;retryDisabled?:boolean}){
 const [copied,setCopied]=useState(false),[vote,setVote]=useState<'up'|'down'|null>(null),[notice,setNotice]=useState('');
 const root=useRef<HTMLDivElement>(null),timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 const copy=async()=>{try{await navigator.clipboard.writeText(text);setCopied(true);setNotice('已复制');clearTimeout(timer.current);timer.current=setTimeout(()=>setCopied(false),1800)}catch{setNotice('复制失败，请选择文字复制')}};
 return <div ref={root} className="chat-response-actions chat-action-icons" onPointerOver={directionalHover} role="group" aria-label="回答操作">
 <Button size="sm" variant="ghost" className="chat-action-button directional-hover" aria-label="复制" title={copied?'已复制':'复制'} disabled={!text} onClick={()=>void copy()}><Icon file={copied?'lucide/copy-check.svg':'lucide/copy.svg'} size={16}/></Button>
 <Button size="sm" variant="ghost" className="chat-action-button directional-hover" aria-label="有帮助" title="有帮助" aria-pressed={vote==='up'} disabled={!text} onClick={()=>{setVote(vote==='up'?null:'up');setNotice(vote==='up'?'已取消反馈':'已标记为有帮助')}}><Icon file="lucide/thumbs-up.svg" size={16}/></Button>
 <Button size="sm" variant="ghost" className="chat-action-button directional-hover" aria-label="没有帮助" title="没有帮助" aria-pressed={vote==='down'} disabled={!text} onClick={()=>{setVote(vote==='down'?null:'down');setNotice(vote==='down'?'已取消反馈':'已标记为没有帮助')}}><Icon file="lucide/thumbs-down.svg" size={16}/></Button>
 <Button size="sm" variant="ghost" className="chat-action-button directional-hover" aria-label="重新生成" title="重新生成" disabled={retryDisabled} onClick={onRetry}><Icon file="lucide/rotate-ccw.svg" size={16}/></Button>
 <span className="chat-action-notice" role="status">{notice}</span></div>;
}
