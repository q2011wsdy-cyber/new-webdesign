import {type AvatarFrame,type AvatarEye} from './avatar-engine';
type Point={x:number;y:number;facing?:number};
/** Project artwork painted on a sphere, then apply the body's screen motion.
 * Perspective and foreshortening come from depth rather than independent scales. */
export function eyeProjector(frame:AvatarFrame){
 const dx=(frame.eyes[0].x+frame.eyes[1].x)/2-61.65;
 const dy=(frame.eyes[0].y+frame.eyes[1].y)/2-43.1;
 const yaw=Math.max(-.65,Math.min(.82,dx/10))+frame.spin;
 const pitch=Math.max(-.62,Math.min(.55,-.08+dy/13));
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const body=frame.body,a=body.angle*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
 return (point:Point,eye:AvatarEye):Point=>{
  // Each eye owns its tangent plane at a different longitude. Rotating these
  // two planes together preserves the capsule while producing independent
  // shear, tilt and foreshortening instead of flattening both eyes equally.
  const longitude=(eye.x-dx-61.65)/29,latitude=.08;
  const sl=Math.sin(longitude),cl=Math.cos(longitude),st=Math.sin(latitude),ct=Math.cos(latitude);
  const tilt=eye.angle*Math.PI/180,px=point.x-eye.x,py=point.y-eye.y;
  const u=px*Math.cos(tilt)-py*Math.sin(tilt),v=px*Math.sin(tilt)+py*Math.cos(tilt);
  const x=36*sl*ct+u*cl-v*sl*st;
  const y=36*st+v*ct;
  const z=36*cl*ct-u*sl-v*cl*st;
  const norm=36/Math.hypot(x,y,z);
  const xx=(x*cy+z*sy)*norm,zz=(z*cy-x*sy)*norm;
  const yy=y*norm*cp+zz*sp,depth=zz*cp-y*norm*sp;
  const perspective=164/(200-depth);
  const screenX=xx*perspective*body.sx,screenY=yy*perspective*body.sy;
  return {x:60+body.x+screenX*ca-screenY*sa,y:54+body.y+screenX*sa+screenY*ca,facing:depth-36*36/200};
 };
}
/** Smooth cubic interpolation through projected samples; shared for lids and outline. */
function curve(points:Point[],closed:boolean){
 if(points.length<2)return '';
 const n=points.length,at=(i:number)=>points[closed?(i+n)%n:Math.max(0,Math.min(n-1,i))];
 let d=`M${points[0].x} ${points[0].y}`;
 for(let i=0;i<(closed?n:n-1);i++){
  const p0=at(i-1),p1=at(i),p2=at(i+1),p3=at(i+2);
  d+=`C${p1.x+(p2.x-p0.x)/6} ${p1.y+(p2.y-p0.y)/6} ${p2.x-(p3.x-p1.x)/6} ${p2.y-(p3.y-p1.y)/6} ${p2.x} ${p2.y}`;
 }
 return d+(closed?'Z':'');
}
// Clip the painted geometry against the sphere horizon before drawing.
function visible(points:Point[],closed:boolean){
 const out:Point[]=[];
 for(let i=0;i<(closed?points.length:points.length-1);i++){
  const a=points[i],b=points[(i+1)%points.length],fa=a.facing??1,fb=b.facing??1;
  if(fa>=0)out.push(a);
  if((fa>=0)!==(fb>=0)){const t=fa/(fa-fb);out.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});}
 }
 if(!closed&&(points.at(-1)?.facing??-1)>=0)out.push(points.at(-1)!);
 return out;
}
export function projectedEyes(frame:AvatarFrame){
 const project=eyeProjector(frame);
 return frame.eyes.map(eye=>{
  const {x,y,bend}=eye,rx=eye.rx*1.22,ry=eye.ry*1.22,r=Math.min(rx,ry),points:Point[]=[];
  // Rounded rectangle in local surface coordinates, including its straight sides.
  const corners=[{x:x+rx-r,y:y-ry+r,start:-Math.PI/2},{x:x+rx-r,y:y+ry-r,start:0},{x:x-rx+r,y:y+ry-r,start:Math.PI/2},{x:x-rx+r,y:y-ry+r,start:Math.PI}];
  for(const c of corners)for(let i=0;i<=8;i++){
   const a=c.start+i*Math.PI/16;points.push(project({x:c.x+r*Math.cos(a),y:c.y+r*Math.sin(a)},eye));
  }
  // Compact closed lids retain the visual weight of the open capsules and
  // leave a clear gap between the two eyes, including oblique projections.
  const lidRadius=Math.min(rx,2.8),lidBend=bend*.45;
  const lid=Array.from({length:17},(_,i)=>{
   const t=i/16;return project({x:x-lidRadius+2*lidRadius*t,y:y+lidBend-8*lidBend*t*(1-t)},eye);
  });
  const center=project({x,y},eye),right=project({x:x+1,y},eye),down=project({x,y:y+1},eye);
  const dx=(frame.eyes[0].x+frame.eyes[1].x)/2-61.65;
  const facing=Math.cos(frame.spin+Math.max(-.65,Math.min(.82,dx/10))+(eye.x-dx-61.65)/29);
  const visibility=1;
  return {visibility,outline:curve(visible(points,true),true),lid:curve(visible(lid,false),false),heartVisibility:facing>0?1:0,heartTransform:`matrix(${(right.x-center.x)*.62} ${(right.y-center.y)*.62} ${(down.x-center.x)*.62} ${(down.y-center.y)*.62} ${center.x} ${center.y})`};
 });
}
