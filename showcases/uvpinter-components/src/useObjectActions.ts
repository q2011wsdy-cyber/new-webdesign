import {useEffect,useRef,useState,type RefObject} from 'react';
import {ActiveSelection,Canvas,FabricImage,FabricObject,Group,Point} from 'fabric';
import {traceOutline} from './traceOutline';
export type ObjectAction='copy'|'cut'|'paste'|'duplicate'|'delete'|'front'|'forward'|'backward'|'back'|'group'|'replace'|'visibility'|'lock'|'flipX'|'flipY'|'outline';
export function useObjectActions(canvasRef:RefObject<Canvas|null>,onCommit:()=>void,notify:(message:string)=>void){
 const callbacks=useRef({onCommit,notify});callbacks.current={onCommit,notify};
 const clipboard=useRef<FabricObject|null>(null),replaceTarget=useRef<FabricImage|null>(null),replaceInput=useRef<HTMLInputElement>(null);
 const [clipboardReady,setClipboardReady]=useState(false),[menu,setMenu]=useState<{x:number;y:number;target:FabricObject|null}|null>(null),[busy,setBusy]=useState(false);
 const finish=()=>{canvasRef.current?.getObjects().forEach(o=>o.setCoords());canvasRef.current?.requestRenderAll();callbacks.current.onCommit()};
 const objects=(target?:FabricObject|null)=>{const o=target||canvasRef.current?.getActiveObject();return o instanceof ActiveSelection?o.getObjects():o?[o]:[]};
 const select=(items:FabricObject[])=>{const c=canvasRef.current;if(!c)return;c.discardActiveObject();if(items.length)c.setActiveObject(items.length===1?items[0]:new ActiveSelection(items,{canvas:c}));c.requestRenderAll()};
 const execute=async(action:ObjectAction,target?:FabricObject|null)=>{
  const c=canvasRef.current;if(!c)return;const o=target||c.getActiveObject();const items=objects(o);setMenu(null);
  if(action==='paste'){
   if(!clipboard.current)return;const clone=await clipboard.current.clone();if(canvasRef.current!==c)return;const copies=clone instanceof ActiveSelection?clone.removeAll():[clone];for(const copy of copies){copy.set({left:copy.left+20,top:copy.top+20});c.add(copy)}select(copies);finish();return;
  }
  if(!o||!items.length)return;
  if(action==='copy'||action==='cut'){
   clipboard.current=await o.clone();setClipboardReady(true);if(action==='cut'&&canvasRef.current===c){c.discardActiveObject();c.remove(...items);finish()}return;
  }
  if(action==='duplicate'){
   const clone=await o.clone();if(canvasRef.current!==c)return;const copies=clone instanceof ActiveSelection?clone.removeAll():[clone];for(const copy of copies){copy.set({left:copy.left+20,top:copy.top+20});c.add(copy)}select(copies);finish();return;
  }
  if(action==='delete'){c.discardActiveObject();c.remove(...items);finish();return}
  if(['front','forward','backward','back'].includes(action)){
   const ordered=c.getObjects().filter(item=>items.includes(item));if(action==='forward'||action==='back')ordered.reverse();for(const item of ordered){if(action==='front')c.bringObjectToFront(item);if(action==='forward')c.bringObjectForward(item);if(action==='backward')c.sendObjectBackwards(item);if(action==='back')c.sendObjectToBack(item)}finish();return;
  }
  if(action==='group'){
   c.discardActiveObject();if(o instanceof Group&&!(o instanceof ActiveSelection)){const index=c.getObjects().indexOf(o);const children=o.removeAll();c.remove(o);c.insertAt(index,...children);select(children)}else if(items.length>=1){const index=Math.max(...items.map(item=>c.getObjects().indexOf(item)));c.remove(...items);const group=new Group(items);c.insertAt(Math.min(index,c.getObjects().length),group);select([group])}else return;finish();return;
  }
  if(action==='replace'){if(o instanceof FabricImage){replaceTarget.current=o;replaceInput.current?.click()}return}
  if(action==='visibility'){const visible=items.some(item=>!item.visible);c.discardActiveObject();items.forEach(item=>item.set({visible}));if(visible)select(items);finish();return}
  if(action==='lock'){const locked=!items.every(item=>item.lockMovementX&&item.lockMovementY);items.forEach(item=>item.set({lockMovementX:locked,lockMovementY:locked,lockScalingX:locked,lockScalingY:locked,lockRotation:locked,lockSkewingX:locked,lockSkewingY:locked,hasControls:!locked}));if(locked&&o instanceof ActiveSelection)c.discardActiveObject();finish();return}
  if(action==='flipX'||action==='flipY'){o.set(action,!o[action]);finish();return}
  if(action==='outline'){
   setBusy(true);try{const outline=await traceOutline(o);if(canvasRef.current!==c||!c.getObjects().includes(o))return;const index=c.getObjects().indexOf(o);c.discardActiveObject();c.remove(o);c.insertAt(index,outline);select([outline]);finish();callbacks.current.notify('已转换为矢量轮廓，可撤销恢复原素材')}catch{callbacks.current.notify('未检测到可用轮廓，请尝试对比更清晰的素材')}finally{setBusy(false)}
  }
 };
 const keyAction=(event:KeyboardEvent)=>{
  if(event.defaultPrevented||event.repeat)return false;const key=event.key.toLowerCase(),command=event.metaKey||event.ctrlKey;let action:ObjectAction|undefined;
  if(command&&!event.altKey){if(key==='c')action='copy';if(key==='x')action='cut';if(key==='v')action='paste';if(key==='d')action='duplicate';if(key==='g')action='group';if(event.shiftKey&&key===']')action='front';if(event.shiftKey&&key==='[')action='back'}
  if(command&&event.altKey){if(key==='h')action='visibility';if(key==='l')action='lock'}
  if(!command&&!event.altKey){if(key==='[')action='backward';if(key===']')action='forward';if(event.shiftKey&&key==='h')action='flipX';if(event.shiftKey&&key==='v')action='flipY';if(key==='delete'||key==='backspace')action='delete'}
  if(!action)return false;event.preventDefault();void execute(action);return true;
 };
 const openMenu=(event:React.MouseEvent,target?:FabricObject)=>{
  const c=canvasRef.current;if(!c)return;event.preventDefault();event.stopPropagation();let hit=target||c.findTarget(event.nativeEvent);const active=c.getActiveObject();if(active instanceof ActiveSelection&&hit&&active.getObjects().includes(hit))hit=active;
  if(!hit){c.discardActiveObject();c.requestRenderAll();setMenu(null);return}if(hit!==active)c.setActiveObject(hit);c.requestRenderAll();setMenu({x:event.clientX,y:event.clientY,target:hit});
 };
 const replaceFile=async(file?:File)=>{
  const target=replaceTarget.current;replaceTarget.current=null;if(!file||!target||!target.canvas)return;if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>15*1024*1024){callbacks.current.notify('请选择小于 15 MB 的 PNG、JPG 或 WebP 图片');return}
  const c=target.canvas;const src=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=reject;reader.readAsDataURL(file)});
  try{const replacement=await FabricImage.fromURL(src);if(target.canvas!==c)return;const width=target.width*target.scaleX,height=target.height*target.scaleY,center=target.getCenterPoint();target.setElement(replacement.getElement());target.set({cropX:0,cropY:0,scaleX:width/replacement.width,scaleY:height/replacement.height});target.setPositionByOrigin(new Point(center.x,center.y),'center','center');finish()}catch{callbacks.current.notify('无法替换图片，请重试')}
 };
 useEffect(()=>{FabricObject.customProperties=[...new Set([...FabricObject.customProperties,'lockMovementX','lockMovementY','lockScalingX','lockScalingY','lockRotation','lockSkewingX','lockSkewingY','hasControls','uvProcessMode','uvInkMode'])]},[]);
 return {menu,setMenu,execute,keyAction,openMenu,replaceInput,replaceFile,clipboardReady,busy};
}
