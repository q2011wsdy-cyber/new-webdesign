import {directionalHover} from './ui/directionalHover';
import {SendButton} from './ui/SendButton';
import {AssistantAvatar} from './assistant/AssistantAvatar';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Point,FabricImage,type FabricObject} from 'fabric';
import {Button,Icon} from './ui/controls';
import {FloatingSurface} from './ui/FloatingSurface';
import './AiCanvasGenerator.css';
import {Maximize2,Minimize2,Mic,Square,Sparkles,X} from 'lucide-react';
import {ImageModelPicker} from './chat/ImageModelPicker';
import {defaultSize,dimensions,ImageSizePicker} from './ui/ImageSizePicker';
type Speech={lang:string;start():void;stop():void;abort():void;onresult:(event:{results:ArrayLike<ArrayLike<{transcript:string}>>})=>void;onerror:()=>void;onend:()=>void};
type Frame=FabricObject&{generationSize?:typeof defaultSize};
const demos=['/assets/works/uvpinter/components/assets/cf6df.png','/assets/works/uvpinter/components/assets/cb014.png','/assets/works/uvpinter/components/assets/71ce8.png'];
export function isAiGenerator(object:FabricObject|null){return !!object&&(object as FabricObject&{aiGenerator?:boolean}).aiGenerator===true}
export function AiCanvasGenerator({object,onCommit,notify}:{object:FabricObject;onCommit:()=>void;notify:(message:string)=>void}){
 const root=useRef<HTMLDivElement>(null),input=useRef<HTMLInputElement>(null);const [prompt,setPrompt]=useState(''),[size,setSize]=useState((object as Frame).generationSize??defaultSize),[reference,setReference]=useState(''),[result,setResult]=useState(demos[0]),[model,setModel]=useState('auto'),[expanded,setExpanded]=useState(false),[listening,setListening]=useState(false),[phase,setPhase]=useState<'idle'|'loading'|'revealing'|'done'>('idle');const timer=useRef<ReturnType<typeof setTimeout>|null>(null),generation=useRef(0);useEffect(()=>{setPhase('idle');return()=>{generation.current++;if(timer.current)clearTimeout(timer.current)}},[object]);
 const speech=useRef<Speech|null>(null);
 useEffect(()=>()=>speech.current?.abort(),[]);
 function dictate(){
  if(speech.current){speech.current.stop();return}
  const browser=window as Window&{SpeechRecognition?:new()=>Speech;webkitSpeechRecognition?:new()=>Speech};
  const Recognition=browser.SpeechRecognition??browser.webkitSpeechRecognition;
  if(!Recognition){notify('当前浏览器不支持语音输入');return}
  const engine=new Recognition();
  engine.lang='zh-CN';
  engine.onresult=e=>setPrompt(prev=>prev+e.results[0][0].transcript);
  engine.onend=()=>{speech.current=null;setListening(false)};
  engine.onerror=()=>notify('语音识别失败，请检查麦克风权限');
  try{engine.start();speech.current=engine;setListening(true)}catch{notify('无法启动语音输入')}
 }
 function resize(next:typeof defaultSize){
  setSize(next);
  (object as Frame).generationSize=next;
  const [w,h]=next.ratio.split(':').map(Number);
  object.set({height:object.width*object.scaleX*h/(w*object.scaleY)});
  object.setCoords();object.canvas?.requestRenderAll();onCommit();
 }
 const busy=phase!=='idle';
 const generate=async()=>{if(!prompt.trim()||phase==='loading'||phase==='revealing')return;const run=++generation.current;const index=/贴纸/.test(prompt)?2:/手|渐变手/.test(prompt)?1:/花/.test(prompt)?0:0;const src=reference||demos[index];setResult(src);setPhase('loading');try{const image=new Image();image.src=src;await Promise.all([image.decode(),new Promise<void>(resolve=>{timer.current=setTimeout(resolve,1800)})]);if(run!==generation.current)return;setPhase('revealing');timer.current=setTimeout(()=>{if(run!==generation.current)return;const canvas=object.canvas;
 const surface=document.createElement('canvas');
 [surface.width,surface.height]=dimensions(size);
 const scale=Math.max(surface.width/image.naturalWidth,surface.height/image.naturalHeight);
 const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
 surface.getContext('2d')!.drawImage(image,(surface.width-w)/2,(surface.height-h)/2,w,h);
 if(!canvas)return;const result=new FabricImage(surface,{left:object.left,top:object.top,originX:object.originX,originY:object.originY,scaleX:object.scaleX*object.width/surface.width,scaleY:object.scaleY*object.height/surface.height,angle:object.angle,flipX:object.flipX,flipY:object.flipY,opacity:object.opacity});const index=canvas.getObjects().indexOf(object);canvas.discardActiveObject();canvas.remove(object);canvas.insertAt(index,result);canvas.setActiveObject(result);canvas.requestRenderAll();onCommit()},800)}catch{if(run===generation.current){setPhase('idle');notify('示例图片加载失败，请重试')}}};

 useLayoutEffect(()=>{const c=object.canvas,el=root.current;if(!c||!el)return;const position=()=>{const host=el.closest('.workspace')!.getBoundingClientRect(),canvas=c.getElement().getBoundingClientRect(),bounds=object.getBoundingRect();const top=new Point(bounds.left,bounds.top).transform(c.viewportTransform),bottom=new Point(bounds.left+bounds.width/2,bounds.top+bounds.height).transform(c.viewportTransform);const width=Math.min(500,host.width-40),left=Math.max(12,Math.min(host.width-width-35,canvas.left-host.left+bottom.x-width/2));el.style.width=width+'px';el.style.left=left+'px';const y=canvas.top-host.top+bottom.y+12;
 const panelTop=Math.max(8,Math.min(y,host.height-el.offsetHeight-12));
 el.style.top=panelTop+'px';el.style.setProperty('--frame-left',canvas.left-host.left+top.x-left+'px');el.style.setProperty('--frame-top',top.y-bottom.y-34+y-panelTop+'px');el.style.setProperty('--frame-width',bounds.width*c.getZoom()+'px');el.style.setProperty('--frame-height',bounds.height*c.getZoom()+'px')};position();c.on('after:render',position);window.addEventListener('resize',position);return()=>{c.off('after:render',position);window.removeEventListener('resize',position)}},[object,expanded]);
 return <div ref={root} className={'ai-canvas-generator phase-'+phase}>{phase!=='idle'&&<div className="ai-generation-preview" aria-label="生成动效演示"><img src={result} alt="动效示例图片"/>{phase==='loading'&&<div className="ai-generation-waiting"><AssistantAvatar size={48} state="working"/><span>正在生成…</span></div>}{phase!=='loading'&&<span className="ai-generation-demo-label">Demo</span>}</div>}<div className="ai-generator-caption"><span className="ai-generator-caption-title"><Icon file="lucide/rail-image-plus.svg" size={12}/>图片生成器</span><span>{dimensions(size).join(' × ')}</span></div>
 <FloatingSurface size="lg" elevation="medium">
 <form onPointerOver={directionalHover} onSubmit={e=>{e.preventDefault();void generate()}}>
 <div className="ai-generator-references">
 <Button className="directional-hover" disabled={busy} aria-label="添加参考图" title="添加参考图" onClick={()=>input.current?.click()}>{reference?<img src={reference} alt="参考图"/>:<Icon file="lucide/images.svg"/>}</Button>
 <Button className="directional-hover" disabled={busy} aria-label="使用画布图片" title="使用画布图片" onClick={()=>{
  const image=object.canvas?.getObjects().find(item=>item.type==='image');
  if(image)setReference(image.toDataURL({multiplier:1}));else notify('画布中还没有可用的参考图片')
 }}><Icon file="lucide/scan.svg"/></Button>
 {reference&&<Button size="sm" variant="ghost" aria-label="移除参考图" disabled={busy} onClick={()=>setReference('')}><X/></Button>}
 <span className="ai-generator-spacer"/>
 <Button className="directional-hover" size="sm" variant="ghost" aria-label={expanded?'收起':'展开'} aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>{expanded?<Minimize2/>:<Maximize2/>}</Button>
 </div>
 <textarea aria-label="图片描述" placeholder="输入你的创作需求" disabled={busy} rows={expanded?10:2} value={prompt} onChange={e=>setPrompt(e.target.value)}/>
 <div className="ai-generator-controls">
 <fieldset disabled={busy}>
 <ImageModelPicker value={model} onValue={setModel}/>
 <ImageSizePicker value={size} onValue={resize}/>
 </fieldset>
 <span className="ai-generator-spacer"/>
 <Button className="directional-hover" variant="ghost" size="sm" title="优化提示词" aria-label="优化提示词" disabled={busy||!prompt.trim()} onClick={()=>{
  const details=['主体突出，构图简洁','色彩协调，层次清晰','柔和自然的光影，细节丰富'];
  const extra=details.find(text=>!prompt.includes(text));
  if(extra)setPrompt(prompt.trim()+'，'+extra);else notify('已补充构图、色彩和光影描述')
 }}><Sparkles/></Button>
 <Button className="directional-hover" variant="ghost" size="sm" disabled={busy} aria-label={listening?'停止录音':'语音输入'} title={listening?'停止录音':'语音输入'} onClick={dictate}>{listening?<Square/>:<Mic/>}</Button>
 <SendButton label="生成图片" disabled={!prompt.trim()||busy||listening}/>
 </div></form></FloatingSurface><input className="hidden" ref={input} type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{const file=e.target.files?.[0];if(file){const reader=new FileReader();reader.onload=()=>setReference(String(reader.result));reader.readAsDataURL(file)}e.target.value=''}}/></div>
}
