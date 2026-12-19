import {Fragment,type ReactNode} from 'react';
import {Button} from '../ui/controls';
export function ChatText({text,renderLine,tail}:{text:string;renderLine?:(line:string)=>ReactNode;tail?:ReactNode}){
 const blocks=text.split(/\n{2,}/);
 return <div className="ai-message-text chat-compact-text">{blocks.map((block,i)=><p key={i}>{block.split('\n').map((line,j)=><Fragment key={j}>{j>0&&<br/>}{renderLine?renderLine(line):line}</Fragment>)}{i===blocks.length-1&&tail}</p>)}</div>;
}
export function ChatResponse({text,streaming=false}:{text:string;streaming?:boolean}){return <ChatText text={text} tail={streaming&&<span className="chat-stream-caret" aria-hidden="true"/>}/>}
export function ChatError({onRetry}:{onRetry:()=>void}){return <div className="chat-error" role="alert"><p>图片生成失败，请重试。</p><Button size="sm" onClick={onRetry}>重试</Button></div>}
