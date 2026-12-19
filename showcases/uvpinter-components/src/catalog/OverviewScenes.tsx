import {useEffect,useState} from 'react';
import {ChatImagePlaceholder} from '../chat/ChatActivity';
import {LoadingState} from '../chat/LoadingState';
import {ChatResponse} from '../chat/ChatMessageParts';
import {AssistantAvatar} from '../assistant/AssistantAvatar';
import {avatarStates} from '../assistant/avatar-engine';

export function OverviewAvatar(){const [index,setIndex]=useState(0);useEffect(()=>{const timer=setTimeout(()=>setIndex(i=>(i+1)%avatarStates.length),avatarStates[index].duration*700);return()=>clearTimeout(timer)},[index]);return <AssistantAvatar state={avatarStates[index].id} size={140}/>}
export function OverviewScene({image=false}:{image?:boolean}){const [tick,setTick]=useState(0);useEffect(()=>{const timer=setInterval(()=>setTick(t=>(t+0.05)%12),50);return()=>clearInterval(timer)},[]);const prompt=image?'生成一张暖色系花朵插画，用来做杯子印花。':'帮我想几个杯子印花的设计方向。';const answer='可以从三个方向开始：简洁文字、花朵插画，或统一配色的小图标。';return <div className="catalog-scene"><p className="catalog-scene-prompt">{prompt}</p>{tick<3?<LoadingState label="正在思考" elapsed={tick*1000}/>:image?<ChatImagePlaceholder complete={tick>=8}/>:<ChatResponse text={answer.slice(0,Math.floor(Math.max(0,(tick-3)*9)))} streaming={tick<8}/>}</div>}
