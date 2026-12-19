import {Orb} from '@yogesharc/thinking-orbs';
import './loading-state.css';
export function LoadingState({label='正在思考',elapsed=0}:{label?:string;elapsed?:number}){
 const seconds=Math.max(0,elapsed)/1000,minutes=Math.floor(seconds/60);
 const time=minutes?`${minutes}m ${(seconds%60).toFixed(1)}s`:`${seconds.toFixed(1)}s`;
 return <span className="chat-loading-state" role="status"><Orb state="working" size={16} className="chat-loading-dots"/><span className="chat-thinking-shimmer">{label}</span><span className="chat-loading-time" aria-hidden="true">{time}</span></span>;
}
