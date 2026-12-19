import {StrokePanel} from './ui/StrokePanel';
import {MenuItem} from './ui/MenuItem';
import {ImageCropPanel} from './ImageCropPanel';
import {FloatingSurface} from './ui/FloatingSurface';
import {ImageAdjustPanel} from './ImageAdjustPanel';
import {ColorField} from './ui/ColorField';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {FabricImage, Rect, filters} from 'fabric';
type Props={image:FabricImage;onCommit:()=>void;onDuplicate:()=>void;onDelete:()=>void;notify:(message:string)=>void;initialPanel?:string};
export function ImageToolbar({image,onCommit,onDuplicate,onDelete,notify,initialPanel=''}:Props){
 const [tint,setTint]=useState('#00aeff');
 const [tip,setTip]=useState({x:0,label:''}),[tipVisible,setTipVisible]=useState(false),[tipSliding,setTipSliding]=useState(false);const tipPresent=useRef(false);
 const showTip=(button:HTMLButtonElement)=>{if(button.parentElement!==root.current)return;const label=button.dataset.tip;if(!label){hideTip();return;}const rect=button.getBoundingClientRect(),host=root.current!.getBoundingClientRect();const scale=host.width/root.current!.offsetWidth||1;setTipSliding(tipPresent.current);setTip({x:(rect.left-host.left+rect.width/2)/scale,label});setTipVisible(true);tipPresent.current=true};
 const hideTip=()=>{setTipVisible(false);tipPresent.current=false};
 const [arrayRows,setArrayRows]=useState(2),[arrayColumns,setArrayColumns]=useState(2),[arrayGap,setArrayGap]=useState(12),[arrayBusy,setArrayBusy]=useState(false),[offsetX,setOffsetX]=useState(10),[offsetY,setOffsetY]=useState(10);const keyboardMenu=useRef(false);
 const [panel,setPanel]=useState(initialPanel);const root=useRef<HTMLDivElement>(null);
 const [panelLeft,setPanelLeft]=useState(0);useLayoutEffect(()=>{if(!panel||!root.current)return;const anchor=['阵列复制','偏移'].includes(panel)?'更多':panel;const button=[...root.current.querySelectorAll<HTMLButtonElement>(':scope > button')].find(b=>b.getAttribute('aria-label')===anchor);if(!button)return;const card=root.current.querySelector<HTMLElement>(':scope > [role=menu],:scope > [role=dialog]');const width=card?.offsetWidth||(panel==='裁剪'?416:panel==='调整'?214:240);setPanelLeft(Math.max(0,button.offsetLeft+button.offsetWidth-width))},[panel]);
 useEffect(()=>setPanel(initialPanel),[image,initialPanel]);
 useLayoutEffect(()=>{if(panel==='更多'&&keyboardMenu.current){keyboardMenu.current=false;root.current?.querySelector<HTMLButtonElement>('[role=menuitem]')?.focus()}},[panel]);
 useEffect(()=>{if(!panel)return;const close=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))setPanel('')};const key=(event:KeyboardEvent)=>{if(event.key==='Escape')setPanel('')};document.addEventListener('pointerdown',close);document.addEventListener('keydown',key);return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',key)}},[panel]);
 const commit=()=>{image.setCoords();image.canvas?.requestRenderAll();onCommit()};
 const toggle=(name:string)=>setPanel(panel===name?'':name);
 const applyFilter=(type:string,value:number|string)=>{image.filters=image.filters.filter(f=>f.type!==type);if(type==='BlendColor')image.filters.push(new filters.BlendColor({color:String(value),mode:'tint',alpha:.35}));if(type==='Brightness')image.filters.push(new filters.Brightness({brightness:Number(value)}));image.applyFilters();commit()};
 const button=(label:string,file:string,text=false)=> <button aria-label={label} data-tip={text?undefined:label} aria-haspopup={label==='更多'?'menu':undefined} onKeyDown={e=>{if(label==='更多'&&e.key==='ArrowDown'){e.preventDefault();keyboardMenu.current=true;setPanel('更多')}}} aria-expanded={['颜色','裁剪','描边','调整','更多'].includes(label)?panel===label:undefined} onClick={()=>{if(['背景提取','局部提取','高清','文字提取','橡皮擦'].includes(label)){notify(label==='高清'?'原图已按实际分辨率保留；AI 超分辨率尚未接入':`${label}尚未接入处理服务`);return}toggle(label)}}><img src={'/assets/works/uvpinter/components/assets/'+file} alt=""/>{text&&<span>{label}</span>}</button>;
 return <FloatingSurface anchorObject={image} ref={root} size="md" elevation="low" shape="pill" className="image-toolbar" style={{'--tool-panel-left':panelLeft+'px'} as React.CSSProperties} role="toolbar" aria-label="图片操作"
 onPointerMove={e=>{const button=(e.target as HTMLElement).closest<HTMLButtonElement>('button');if(button&&button.parentElement===root.current)showTip(button)}}
 onPointerLeave={hideTip}
 onFocusCapture={e=>{if(e.target instanceof HTMLButtonElement)showTip(e.target)}}
 onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))hideTip()}}>
 <div className={'image-toolbar-tooltip '+(tipSliding?'is-sliding':'')} role="tooltip" style={{transform:`translate3d(${tip.x}px,0,0)`,visibility:tipVisible&&!panel?'visible':'hidden'}}><div className="image-tip-content"><img src="/assets/works/uvpinter/components/assets/b6a3a.svg" alt=""/><span>{tip.label}</span></div></div>
 <ColorField label="颜色" compact value={tint} onOpenChange={()=>{setPanel('');hideTip()}} onValue={color=>{setTint(color);applyFilter('BlendColor',color)}} onReset={()=>{image.filters=image.filters.filter(f=>f.type!=='BlendColor');image.applyFilters();commit()}}/>{button('裁剪','8677c.svg')}{button('橡皮擦','7149c.svg')}{button('描边','e7364.svg')}<i/>{button('背景提取','782f7.svg',true)}{button('局部提取','1c330.svg',true)}{button('高清','d7f6e.svg',true)}{button('文字提取','3bc2d.svg',true)}{button('调整','b8a80.svg',true)}
 {panel==='调整'&&<ImageAdjustPanel image={image} onCommit={onCommit} onClose={()=>setPanel('')}/>}
 {panel==='裁剪'&&<ImageCropPanel image={image} onCommit={onCommit}/>}
 {panel&&panel!=='更多'&&panel!=='调整'&&panel!=='裁剪'&&<FloatingSurface size="md" elevation="medium" className="image-tool-popover" role="dialog" aria-label={'图片'+panel}>
 {panel!=='描边'&&<div className="image-popover-title"><strong>{panel}</strong><button aria-label="关闭图片设置" onClick={()=>setPanel('')}>×</button></div>}
 {panel==='颜色'&&<><label>图片着色<input aria-label="图片着色" type="color" defaultValue="#00aeff" onChange={e=>applyFilter('BlendColor',e.target.value)}/></label><button className="wide" onClick={()=>{image.filters=image.filters.filter(f=>f.type!=='BlendColor');image.applyFilters();commit()}}>还原原色</button></>}

 {panel==='描边'&&<StrokePanel objects={[image]} onCommit={onCommit} onClose={()=>setPanel('')}/>}

 {panel==='阵列复制'&&<><label>行数<input aria-label="阵列行数" type="number" min="1" max="5" value={arrayRows} onChange={e=>setArrayRows(Math.max(1,Math.min(5,Number(e.target.value))))}/></label><label>列数<input aria-label="阵列列数" type="number" min="1" max="5" value={arrayColumns} onChange={e=>setArrayColumns(Math.max(1,Math.min(5,Number(e.target.value))))}/></label><label>间距（px）<input aria-label="阵列间距" type="number" min="0" max="200" value={arrayGap} onChange={e=>setArrayGap(Math.max(0,Math.min(200,Number(e.target.value))))}/></label><button className="wide" disabled={arrayBusy||arrayRows*arrayColumns===1} onClick={async()=>{const canvas=image.canvas;if(!canvas)return;setArrayBusy(true);try{const bounds=image.getBoundingRect();const positions=Array.from({length:arrayRows*arrayColumns-1},(_,i)=>({row:Math.floor((i+1)/arrayColumns),col:(i+1)%arrayColumns}));const clones=await Promise.all(positions.map(async({row,col})=>{const clone=await image.clone();clone.set({left:image.left+col*(bounds.width+arrayGap),top:image.top+row*(bounds.height+arrayGap)});return clone}));if(image.canvas!==canvas)return;canvas.add(...clones);canvas.requestRenderAll();onCommit();setPanel('')}catch{notify('复制失败，请重试')}finally{setArrayBusy(false)}}}>{arrayBusy?'复制中…':'创建阵列'}</button></>}
 {panel==='偏移'&&<><label>水平（px）<input aria-label="水平偏移" type="number" value={offsetX} onChange={e=>setOffsetX(Number(e.target.value))}/></label><label>垂直（px）<input aria-label="垂直偏移" type="number" value={offsetY} onChange={e=>setOffsetY(Number(e.target.value))}/></label><button className="wide" onClick={()=>{image.set({left:image.left+offsetX,top:image.top+offsetY});commit();setPanel('')}}>应用偏移</button></>}
 </FloatingSurface>}
 </FloatingSurface>
}
