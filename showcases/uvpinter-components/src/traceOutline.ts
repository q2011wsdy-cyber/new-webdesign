import {FabricObject,Group,Point,loadSVGFromString} from 'fabric';
// Trace on demand so the editor does not pay for image processing at startup.
export async function traceOutline(target:FabricObject){
 const clone=await target.clone();clone.set({visible:true,opacity:1});
 const bitmap=clone.toCanvasElement({withoutTransform:true,withoutShadow:true,multiplier:Math.min(1,384/Math.max(target.width,target.height))});
 const context=bitmap.getContext('2d')!;const data=context.getImageData(0,0,bitmap.width,bitmap.height);
 for(let i=0;i<data.data.length;i+=4){const foreground=data.data[i+3]>32&&(data.data[i]*.2126+data.data[i+1]*.7152+data.data[i+2]*.0722)<245;data.data[i]=0;data.data[i+1]=0;data.data[i+2]=0;data.data[i+3]=foreground?255:0}
 const {default:tracer}=await import('imagetracerjs');
 const svg=tracer.imagedataToSVG(data,{numberofcolors:2,pal:[{r:0,g:0,b:0,a:0},{r:0,g:0,b:0,a:255}],pathomit:8,ltres:1,qtres:1,strokewidth:0});
 const parsed=await loadSVGFromString(svg);const paths=parsed.objects.filter((o):o is FabricObject=>!!o&&o.opacity>0);
 if(!paths.length)throw Error('No outline');
 for(const path of paths)path.set({fill:'transparent',stroke:'#191a1a',strokeWidth:1,strokeUniform:true});
 const group=new Group(paths);const center=group.getCenterPoint();const anchor=new Point((center.x-bitmap.width/2)*target.width/bitmap.width,(center.y-bitmap.height/2)*target.height/bitmap.height).transform(target.calcTransformMatrix());
 group.set({scaleX:target.scaleX*target.width/bitmap.width,scaleY:target.scaleY*target.height/bitmap.height,angle:target.angle,skewX:target.skewX,skewY:target.skewY,flipX:target.flipX,flipY:target.flipY,opacity:target.opacity});
 group.setPositionByOrigin(anchor,'center','center');group.setCoords();return group;
}
