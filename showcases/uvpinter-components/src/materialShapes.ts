import {Circle,Rect,Polygon,Path,type FabricObject} from 'fabric';
export function createMaterialShape(index:number):FabricObject{
 const fill='#00aeff';
 if(index===0||index===1)return new Rect({width:160,height:160,rx:index===0?27:0,ry:index===0?27:0,fill});
 if(index===2)return new Polygon([{x:80,y:0},{x:160,y:80},{x:80,y:160},{x:0,y:80}],{fill});
 if(index===3)return new Circle({radius:80,fill});
 if(index===4)return new Path('M 0 80 A 80 80 0 0 1 160 80 Z',{fill});
 if(index===5)return new Path('M 0 160 L 0 80 A 80 80 0 0 1 160 80 L 160 160 Z',{fill});
 if(index===6||index===7)return new Polygon(index===6?[{x:80,y:0},{x:160,y:140},{x:0,y:140}]:[{x:0,y:0},{x:140,y:160},{x:0,y:160}],{fill});
 if(index===8||index===9){const tips=index===8?5:6;return new Polygon(Array.from({length:tips*2},(_,i)=>{const a=-Math.PI/2+i*Math.PI/tips,r=i%2?33:80;return {x:80+Math.cos(a)*r,y:80+Math.sin(a)*r}}),{fill})}
 if(index===10)return new Path('M 80 24 C 35 -24 -20 25 8 77 C 23 109 52 135 80 150 C 108 135 137 109 152 77 C 180 25 125 -24 80 24 Z',{fill});
 return new Path('M 160 80 A 80 80 0 1 0 80 160 L 160 160 Z',{fill});
}
