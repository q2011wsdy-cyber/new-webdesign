import {ProcessModeControl} from './ui/ProcessModeControl';
import {NumberField,PropertyButton,SelectField} from './ui/controls';
import {useEffect,useRef,useState} from 'react';
import {ActiveSelection,FabricObject,FabricImage,FabricText,Group} from 'fabric';

declare module 'fabric' { interface FabricObject {uvProcessMode?:string;uvInkMode?:string} }
export function ImageProperties({image,plateWidth,plateHeight,onCommit,onBack}:{image:FabricObject;plateWidth:number;plateHeight:number;onCommit:()=>void;onBack:()=>void}){
 const multiple=image instanceof ActiveSelection;const typeLabel=image instanceof FabricImage?'图片':image instanceof FabricText?'文字':image instanceof Group?'编组':'矢量';const targets=multiple?image.getObjects():[image];const prefix='';
 const alignmentScope='objects';
 const lockedX=targets.some(target=>target.lockMovementX),lockedY=targets.some(target=>target.lockMovementY),lockedScaleX=targets.some(target=>target.lockScalingX),lockedScaleY=targets.some(target=>target.lockScalingY),lockedRotation=targets.some(target=>target.lockRotation);
 const setProcess=(mode:string)=>{targets.forEach(target=>target.set({uvProcessMode:mode}));finish()};const setInk=(mode:string)=>{targets.forEach(target=>target.set({uvInkMode:mode}));finish()};
 const alignmentTarget='';
 const xUnit=670/plateWidth,yUnit=466/plateHeight;
 const bounds=image.getBoundingRect();
 const finish=()=>{image.setCoords();image.canvas?.requestRenderAll();onCommit()};
 const move=(axis:'x'|'y',mm:number)=>{const b=image.getBoundingRect();if(axis==='x')image.set({left:image.left+mm*xUnit-b.left});else image.set({top:image.top+mm*yUnit-b.top});finish()};
 const align=(mode:string)=>{if(multiple&&alignmentScope==='objects'){const canvas=image.canvas;if(!canvas)return;const bounds=image.getBoundingRect();canvas.discardActiveObject();for(const target of targets){const b=target.getBoundingRect();let dx=0,dy=0;if(mode==='left')dx=bounds.left-b.left;if(mode==='centerX')dx=bounds.left+(bounds.width-b.width)/2-b.left;if(mode==='right')dx=bounds.left+bounds.width-b.width-b.left;if(mode==='top')dy=bounds.top-b.top;if(mode==='bottom')dy=bounds.top+bounds.height-b.height-b.top;if(mode==='centerY')dy=bounds.top+(bounds.height-b.height)/2-b.top;target.set({left:target.left+dx,top:target.top+dy});target.setCoords()}canvas.setActiveObject(new ActiveSelection(targets,{canvas}));canvas.requestRenderAll();onCommit();return}const b=image.getBoundingRect();let dx=0,dy=0;if(mode==='left')dx=-b.left;if(mode==='centerX')dx=(670-b.width)/2-b.left;if(mode==='right')dx=670-b.width-b.left;if(mode==='top')dy=-b.top;if(mode==='bottom')dy=466-b.height-b.top;if(mode==='centerY')dy=(466-b.height)/2-b.top;image.set({left:image.left+dx,top:image.top+dy});finish()};
 const rotate=()=>{image.set({angle:(image.angle+90)%360});finish()};
 const processes=new Set(targets.map(target=>target.uvProcessMode||'平面'));const inks=new Set(targets.map(target=>target.uvInkMode||'白色 > CMKY'));const process=processes.size===1?[...processes][0]:'混合';const ink=inks.size===1?[...inks][0]:'混合';
 return <aside className="settings image-properties" aria-label={multiple?'多对象属性':typeLabel+'属性'}>
 <div className="image-properties-header"><button aria-label="返回打印设置" onClick={onBack}><span className="property-icon"><img src="/assets/works/uvpinter/components/assets/ee728.svg" alt=""/></span><span>{multiple?`多选 ${targets.length} 个对象`:typeLabel}</span></button></div>
 <div className="image-properties-scroll">
 <section className="image-property-section"><div className="property-heading"><h2>对齐</h2></div><div className="image-property-grid">
 <div className="property-button-group"><PropertyButton label={'左对齐'+alignmentTarget} file="43140.svg" disabled={lockedX} onClick={()=>align('left')}/><PropertyButton label={'水平居中'+alignmentTarget} file="69c2c.svg" disabled={lockedX} onClick={()=>align('centerX')}/><PropertyButton label={'右对齐'+alignmentTarget} file="9f01d.svg" disabled={lockedX} onClick={()=>align('right')}/></div>
 <div className="property-button-group"><PropertyButton label={'顶部对齐'+alignmentTarget} file="b7c54.svg" disabled={lockedY} onClick={()=>align('top')}/><PropertyButton label={'垂直居中'+alignmentTarget} file="cb623.svg" disabled={lockedY} onClick={()=>align('centerY')}/><PropertyButton label={'底部对齐'+alignmentTarget} file="d96f9.svg" disabled={lockedY} onClick={()=>align('bottom')}/></div>
 </div></section>
 <section className="image-property-section"><h2>位置</h2><div className="image-property-grid">
 <NumberField label={'X 位置'} prefix="X" unit="mm" value={bounds.left/xUnit} onValue={value=>move('x',value)} disabled={lockedX}/>
 <NumberField label={'Y 位置'} prefix="Y" unit="mm" value={bounds.top/yUnit} onValue={value=>move('y',value)} disabled={lockedY}/>
 <NumberField label={prefix+'旋转角度'} icon="6146d.svg" unit="°" value={image.angle} disabled={lockedRotation} onValue={value=>{image.set({angle:((value%360)+360)%360});finish()}}/>
 <div className="property-button-group"><PropertyButton label={prefix+'顺时针旋转90度'} file="bc113.svg" disabled={lockedRotation} onClick={rotate}/><PropertyButton label={prefix+'水平翻转'} file="73572.svg" disabled={lockedScaleX} onClick={()=>{image.set({flipX:!image.flipX});finish()}}/><PropertyButton label={prefix+'垂直翻转'} file="8d3e8.svg" disabled={lockedScaleY} onClick={()=>{image.set({flipY:!image.flipY});finish()}}/></div>
 </div></section>
 <section className="image-property-section"><h2>大小</h2><div className="image-property-grid"><NumberField label={prefix+'宽度'} prefix="W" unit="mm" min={0.01} disabled={lockedScaleX} value={image.width*Math.abs(image.scaleX)/xUnit} onValue={value=>{image.set({scaleX:value*xUnit/image.width});finish()}}/><NumberField label={prefix+'高度'} prefix="H" unit="mm" min={0.01} disabled={lockedScaleY} value={image.height*Math.abs(image.scaleY)/yUnit} onValue={value=>{image.set({scaleY:value*yUnit/image.height});finish()}}/></div></section>
 <section className="image-property-section"><h2>工艺模式</h2><ProcessModeControl value={process} onValue={setProcess}/><div className="image-ink-field"><span>墨水模式</span><SelectField label="墨水模式" value={ink} onChange={event=>setInk(event.target.value)}>{ink==='混合'&&<option value="混合" disabled>多种墨水模式</option>}{['白色 > CMKY','CMKY > 白色','仅 CMKY','仅白色'].map(mode=><option key={mode}>{mode}</option>)}</SelectField></div></section>
 </div>
 </aside>
}
