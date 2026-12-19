import {useState} from 'react';
import {type FabricImage} from 'fabric';
import {FloatingSurface} from './ui/FloatingSurface';
import {NumberField} from './ui/controls';
import './ImageCropPanel.css';
import {RatioGrid} from './ui/RatioGrid';
export function ImageCropPanel({image,onCommit}:{image:FabricImage;onCommit:()=>void}){const [selected,setSelected]=useState(''),[,render]=useState(0);const finish=()=>{image.setCoords();image.canvas?.requestRenderAll();onCommit();render(v=>v+1)};
 const choose=(option:string)=>{setSelected(option);if(option==='自由'){image.set({clipPath:undefined});finish();return}const [a,b]=option.split(':').map(Number),size=image.getOriginalSize(),width=Math.min(size.width,size.height*a/b),height=width*b/a;image.set({cropX:(size.width-width)/2,cropY:(size.height-height)/2,width,height,clipPath:undefined});finish()};
 const free=(key:'cropX'|'cropY'|'width'|'height',value:number)=>{const size=image.getOriginalSize();if(key==='cropX')image.set({cropX:Math.max(0,Math.min(size.width-image.width,value))});if(key==='cropY')image.set({cropY:Math.max(0,Math.min(size.height-image.height,value))});if(key==='width')image.set({width:Math.max(1,Math.min(size.width-image.cropX,value))});if(key==='height')image.set({height:Math.max(1,Math.min(size.height-image.cropY,value))});finish()};
 return <FloatingSurface size="sm" elevation="low" className="image-crop-panel" role="dialog" aria-label="图片裁剪"><RatioGrid label="裁剪" selected={selected} onSelect={choose}/>{selected==='自由'&&<div className="crop-free-fields">{(['cropX','cropY','width','height'] as const).map((key,i)=><NumberField key={key} label={'自由裁剪'+['X','Y','宽度','高度'][i]} prefix={['X','Y','W','H'][i]} value={image[key]} unit="px" min={i<2?0:1} onValue={value=>free(key,value)}/>)}</div>}</FloatingSurface>}
