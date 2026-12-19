import {AssistantAvatar} from '../assistant/AssistantAvatar';
import {IconButton as IB} from './controls';
import {ToolPicker,type ToolOption} from '../ToolPicker';
const railIcons:Record<string,string>={'47845.svg':'mouse-pointer-2','a015b.svg':'hand','7e649.svg':'square','e9d81.svg':'circle','c4e84.svg':'triangle','22bbb.svg':'star','8db56.svg':'type','lucide/rail-image-plus.svg':'image-plus','lucide/rail-sticker.svg':'sticker','lucide/rail-panels-top-left.svg':'panels-top-left','24491.svg':'blend','lucide/plus.svg':'plus','lucide/folder-open.svg':'folder-open','lucide/case-sensitive.svg':'case-sensitive'};
const railIcon=(file:string)=>railIcons[file]?'lucide/rail-'+railIcons[file]+'.svg':file;
export function DrawingTools({selectedNav,toolMenu,onMenu,moveMode,shapeMode,moveOptions,shapeOptions,onMove,onShape,onText,onUpload,onAiImage}:{selectedNav:string;toolMenu:string;onMenu:(value:string)=>void;moveMode:string;shapeMode:string;moveOptions:ToolOption[];shapeOptions:ToolOption[];onMove:(value:string)=>void;onShape:(value:string)=>void;onText:()=>void;onUpload?:()=>void;onAiImage?:()=>void}){return <nav className="rail drawing-rail" aria-label="绘图工具">
 <ToolPicker id="move" open={toolMenu==='move'} onOpen={open=>onMenu(open?'move':'')} options={moveOptions.map(o=>({...o,icon:railIcon(o.icon)}))} value={moveMode} onSelect={onMove}>
 <IB tooltip={moveMode==='hand'?'抓手':'移动'} label="选择与移动" active={selectedNav==='移动'} file={railIcon(moveMode==='hand'?'a015b.svg':'47845.svg')} size={21.333} onClick={()=>onMove(moveMode)}/>
 </ToolPicker>
 <ToolPicker id="shape" open={toolMenu==='shape'} onOpen={open=>onMenu(open?'shape':'')} options={shapeOptions.map(o=>({...o,icon:railIcon(o.icon)}))} value={shapeMode} onSelect={onShape}>
 <IB tooltip={shapeMode} label="添加矩形" active={selectedNav==='矩形'} file={railIcon(shapeOptions.find(o=>o.value===shapeMode)!.icon)} size={21.333} onClick={()=>onShape(shapeMode)}/>
 </ToolPicker>
 <IB label="AI 图片" tooltip="AI 图片" file={railIcon('lucide/rail-image-plus.svg')} active={selectedNav==='生成图片'} onClick={()=>onAiImage?.()}/>
 <IB tooltip="文本" label="添加文字" active={selectedNav==='文本'} file={railIcon('8db56.svg')} size={21.333} onClick={()=>{onText()}}/>
 <IB label="上传素材" tooltip="上传" file={railIcon('lucide/plus.svg')} onClick={()=>onUpload?.()}/>
 </nav>}
export function ResourceNavigation({items,value,onSelect,hoverOnly=false,simulatedHover=false}:{
  items:string[][];
  value:string;
  onSelect:(name:string,index:number)=>void;
  hoverOnly?:boolean;
  simulatedHover?:boolean;
}){
  return <>
    {hoverOnly
      ? <div className="rail ai-entry-rail"
          data-hovering={simulatedHover}>
          <span className="icon-button">
            <AssistantAvatar size={32} state={simulatedHover?'wave':'idle'}/>
          </span>
        </div>
      : <nav className="rail ai-entry-rail" aria-label="AI 对话入口">
          <IB label="AI 对话" tooltip="AI 对话" file="d728b.svg" size={24}
            icon={<AssistantAvatar size={32} hoverGesture="wave"/>}
            active={value==='AI 对话'} onClick={()=>onSelect('AI 对话',-1)}/>
        </nav>}
    <nav className="rail primary-rail" aria-label="资源工具">{items.filter(([name])=>!['连接设备','生成图片','AI 对话','上传素材','图层'].includes(name)).map(([name,file])=><IB key={name} label={name} tooltip={({上传素材:'上传',文字:'花字'} as Record<string,string>)[name]||name} file={name==='素材'?file:railIcon(file)} active={value===name} onClick={()=>onSelect(name,items.findIndex(item=>item[0]===name))}/>)}</nav></>}
