/** Original UV character. The clock-free sampling / frozen-frame transition approach
 * is inspired by jeremy-prt/bloub; no Bloub geometry or source code is copied. */
export const avatarStates = [
 {id:'idle',name:'待机',group:'日常',hint:'自然眨眼，轻轻环顾',duration:4},
 {id:'wave',name:'打招呼',group:'手势',hint:'抬眼向上，抬起右手打招呼',duration:2.8},
 {id:'thinking',name:'思考',group:'工作',hint:'小手托住脸颊，抬眼停留、安静思索',duration:3.2},
 {id:'listening',name:'倾听',group:'工作',hint:'侧身靠近，保持专注',duration:3},
 {id:'talking',name:'表达',group:'工作',hint:'两只手交替比划，配合点头',duration:3},
 {id:'working',name:'创作中',group:'工作',hint:'双手交替上下，轻快敲击键盘',duration:3.2},
 {id:'happy',name:'开心',group:'心情',hint:'眼睛弯弯，身体轻轻雀跃',duration:2.6},
 {id:'clap',name:'鼓掌',group:'手势',hint:'右脸颊旁嘟嘟连拍，轻轻弹跳转身',duration:2.8},
 {id:'cheer',name:'欢呼',group:'手势',hint:'收手蓄力，轻快跳起转一圈再落地',duration:2.8},
 {id:'wink',name:'眨眼',group:'心情',hint:'眨一只眼，小手悄悄打招呼',duration:2.4},
 {id:'surprised',name:'惊喜',group:'心情',hint:'睁大眼睛，双手向外张开',duration:2.6},
 {id:'curious',name:'好奇',group:'心情',hint:'歪着脑袋，探头观察',duration:3},
 {id:'shy',name:'害羞',group:'心情',hint:'两只小手遮住脸颊',duration:3},
 {id:'sad',name:'低落',group:'心情',hint:'垂下眼睛，小手轻轻落下',duration:3.2},
 {id:'error',name:'困惑',group:'工作',hint:'轻轻摇头，双手摊开',duration:2.6},
 {id:'sleepy',name:'瞌睡',group:'日常',hint:'眼皮慢慢合上，轻轻点头',duration:4},
 {id:'love',name:'喜欢',group:'心情',hint:'爱心眼，小手贴近心口',duration:2.8},
 {id:'goodbye',name:'再见',group:'手势',hint:'轻轻挥手，点头道别',duration:3},
] as const;
export type AvatarState=typeof avatarStates[number]['id'];
export type AvatarEye={x:number;y:number;rx:number;ry:number;bend:number;angle:number};
export type AvatarHand={x:number;y:number;scale:number;z:number};
export type AvatarFrame={body:{x:number;y:number;sx:number;sy:number;angle:number};left:AvatarHand;right:AvatarHand;eyes:[AvatarEye,AvatarEye];heart:number;spin:number};
export type AvatarOptions={gaze?:{x:number;y:number};energy?:number};
export const clamp=(n:number,min=0,max=1)=>Math.max(min,Math.min(max,n));
const tau=Math.PI*2;
const wave=(t:number,period:number)=>Math.sin(t/period*tau);
const pulse=(t:number,period:number)=>.5-.5*Math.cos(t/period*tau);
export function sampleAvatar(state:AvatarState,time:number,{gaze={x:0,y:0},energy=1}:AvatarOptions={}):AvatarFrame{
 const t=Math.max(0,Number.isFinite(time)?time:0),e=clamp(energy,0,1.6);
 const f:AvatarFrame={body:{x:0,y:0,sx:1,sy:1,angle:0},left:{x:30.7,y:64.3,scale:1,z:40},right:{x:91.1,y:74,scale:1,z:40},eyes:[{x:54.3,y:43.1,rx:4.4,ry:6,bend:0,angle:0},{x:69,y:43.1,rx:4.4,ry:6,bend:0,angle:0}],heart:0,spin:0};
 const eyes=(ry:number,rx=4.4,bend=0)=>f.eyes.forEach(eye=>Object.assign(eye,{ry,rx,bend}));
 switch(state){
 case 'idle':f.eyes.forEach(eye=>{eye.y-=1.5});break;
 case 'wave':f.body.angle=-3;f.right={x:99+6*wave(t,.62)*e,y:26+3*wave(t,.62)*e,scale:1.05,z:40};f.left.y+=2*wave(t,2);eyes(6,4.4);break;
 case 'thinking':
  // A held, readable chin-rest pose. The gaze stays near the front of the
  // sphere so both eyes remain legible rather than sliding around its edge.
  f.body.angle=-6;f.body.y=.2*wave(t,6.4);
  f.right={x:75,y:67,scale:1.35,z:40};f.left={x:42,y:81,scale:.86,z:40};
  f.eyes.forEach(eye=>{eye.x+=4.6;eye.y-=4.2;eye.ry=7.2});
  break;
 case 'listening':f.body.angle=7+1*wave(t,2);f.body.x=2;f.right={x:96,y:48,scale:1.05,z:40};eyes(7,4.4);break;
 case 'talking':f.body.y=-1.2*pulse(t,.85)*e;f.body.angle=1.7*wave(t,1.7)*e;f.left.x-=5*pulse(t,1)*e;f.left.y-=11*pulse(t,1)*e;f.right.x+=4*(1-pulse(t,1))*e;f.right.y-=14*(1-pulse(t,1))*e;break;
 case 'working':{
  // Each hand lifts, drops to the same typing plane, then rests while the
  // other hand taps. Keep horizontal movement small so it reads as typing.
  const lift=(offset:number)=>Math.pow(Math.max(0,wave(t+offset,.48)),1.6);
  const leftLift=lift(0),rightLift=lift(.24);
  f.body.y=.45*pulse(t,.24)*e;
  f.left={x:46+.45*wave(t,1.6)*e,y:83-10*leftLift*e,scale:.86,z:40};
  f.right={x:77+.45*wave(t,1.6)*e,y:83-10*rightLift*e,scale:1.1,z:40};
  eyes(5.1,4.4);break;
 }
 case 'happy':f.body.y=-4*pulse(t,1.1)*e;f.body.sx=1+.025*pulse(t,1.1)*e;f.body.sy=1-.02*pulse(t,1.1)*e;eyes(.8,4.8,1.25);f.left.y-=5;f.right.y-=7;break;
 case 'clap':{
  const tap=pulse(t,.18),bounce=pulse(t,.72);
  f.body.y=-2.5*bounce*e;f.body.angle=-3+2*wave(t,1.44);
  f.spin=.12*wave(t,1.44);
  f.left={x:83+1.8*tap*e,y:62+f.body.y,scale:.52,z:40};
  f.right={x:96-1.8*tap*e,y:62+f.body.y,scale:.77,z:40};
  eyes(.8,4.8,1.25);break;
 }
 case 'cheer':{
  const phase=t%2.8,flight=clamp((phase-.28)/1.42);
  const turn=clamp((phase-.34)/1.24);
  // Quintic rotation: anticipation, a fast middle, then a soft brake.
  const ease=turn*turn*turn*(turn*(turn*6-15)+10);
  f.spin=ease*tau;
  let squash=0;
  if(phase<.28)squash=-.16*Math.sin(phase/.28*Math.PI/2);
  else if(phase<.48)squash=-.16+.34*Math.sin((phase-.28)/.2*Math.PI/2);
  else if(phase<1.7)squash=.18*(1-clamp((phase-.48)/.5));
  else if(phase<1.88)squash=-.07*Math.sin((phase-1.7)/.18*Math.PI/2);
  else if(phase<2.65){const q=(phase-1.88)/.77;squash=-.07*Math.exp(-7*q)*Math.cos(q*Math.PI*2)*(1-q);}
  f.body.sy=1+squash*e;f.body.sx=1/f.body.sy;
  f.body.y=-48*flight*(1-flight)*e+36*(1-f.body.sy);
  // Hands orbit the vertical axis with the face; scale indicates depth.
  const c=Math.cos(f.spin),depth=Math.sin(f.spin);
  // Hands gather beside the cheeks, sweep out with a slight stagger during
  // takeoff, then return low. No held, symmetric overhead pose.
  const sweep=Math.sin(Math.PI*flight),lag=Math.sin(Math.PI*clamp((phase-.38)/1.42));
  const settle=clamp((phase-1.7)/.55),spread=25+7*sweep;
  f.left={x:60-spread*c+20*depth,y:69-10*sweep+f.body.y+3*depth+7*settle,scale:.7*(1-.18*depth),z:20*c+spread*depth};
  f.right={x:60+spread*c+20*depth,y:72-17*lag+f.body.y-3*depth+4*settle,scale:1.02*(1+.18*depth),z:20*c-spread*depth};
  eyes(.8,4.8,1.25);break;
 }
 case 'wink':f.body.angle=-4;f.eyes[1].ry=.8;f.eyes[1].rx=4.8;f.eyes[1].bend=1.25;f.right={x:92,y:48+2*wave(t,1.2),scale:1,z:40};break;
 case 'surprised':eyes(9,6.1);f.left={x:18,y:59-2*wave(t,2)*e,scale:.95,z:40};f.right={x:106,y:61+2*wave(t,2)*e,scale:1.15,z:40};f.body.sy=1.035;break;
 case 'curious':f.eyes.forEach(eye=>{eye.x+=2.2*wave(t,3);eye.y+=.8*wave(t,2.6)});f.body.angle=-9+2*wave(t,2.8)*e;f.eyes[0].ry=7.5;f.eyes[1].ry=4;f.right={x:94,y:63,scale:1,z:40};break;
 case 'shy':f.body.angle=4;f.body.y=2;f.left={x:45,y:55,scale:.92,z:40};f.right={x:77,y:56,scale:1.25,z:40};eyes(4.2,4,0);f.eyes.forEach(eye=>eye.y+=2);break;
 case 'sad':f.body.y=3;f.body.angle=-4;f.left.y=82;f.right.y=88;eyes(3,5,-2);f.eyes[0].angle=-14;f.eyes[1].angle=14;f.eyes.forEach(eye=>eye.y+=3);break;
 case 'error':f.body.x=2.5*wave(t,1.2)*e;f.left={x:20,y:70,scale:.85,z:40};f.right={x:103,y:70,scale:1.15,z:40};f.eyes[0].angle=18;f.eyes[1].angle=-18;eyes(3.1,5.2);break;
 case 'sleepy':f.body.angle=3*pulse(t,3.8)*e;f.body.y=3*pulse(t,3.8)*e;eyes(.65+3.6*Math.pow(1-pulse(t,3.8),3),4.4,-.65);f.left.y=78;f.right.y=84;break;
 case 'love':f.heart=1;f.body.sx=1+.015*pulse(t,1.3)*e;f.body.sy=f.body.sx;f.left={x:49,y:80,scale:.8,z:40};f.right={x:74,y:80,scale:1.1,z:40};break;
 case 'goodbye':f.body.angle=4;f.body.y=2*pulse(t,2);f.left={x:21+4*wave(t,.8)*e,y:34,scale:.88,z:40};eyes(5.5,4.4);break;
 }
 const blinkPhase=t%4.6;const blink=blinkPhase>3.72&&blinkPhase<3.92?Math.sin((blinkPhase-3.72)/.2*Math.PI):0;
 // Direction belongs to the expression, not the renderer. Neutral expressions
 // face front; gestures have held gaze targets instead of a shared right bias.
 const directions:Partial<Record<AvatarState,[number,number]>>={wave:[0,-4.5],listening:[-1.8,0],working:[0,2.6],cheer:[0,-3],goodbye:[-2,-.8]};
 const direction=directions[state]??[0,0],held=state==='thinking'||state==='wave';
 const gazeX=direction[0]+(held?0:clamp(gaze.x,-1,1)*3.5);
 const gazeY=direction[1]+(held?0:clamp(gaze.y,-1,1)*2.5);
 f.eyes.forEach(eye=>{eye.x+=gazeX;eye.y+=gazeY;if(!['happy','clap','cheer','wink','love','sleepy'].includes(state))eye.ry=Math.max(.65,eye.ry*(1-.98*blink))});
 return f;
}
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
export function blendAvatar(a:AvatarFrame,b:AvatarFrame,t:number):AvatarFrame{
 const weight=clamp(t);const blend=<T extends object>(x:T,y:T):T=>Object.fromEntries(Object.keys(x).map(key=>[key,mix(x[key as keyof T] as number,y[key as keyof T] as number,weight)])) as T;
 return {body:blend(a.body,b.body),left:blend(a.left,b.left),right:blend(a.right,b.right),eyes:[blend(a.eyes[0],b.eyes[0]),blend(a.eyes[1],b.eyes[1])],heart:mix(a.heart,b.heart,weight),spin:mix(a.spin,a.spin+Math.atan2(Math.sin(b.spin-a.spin),Math.cos(b.spin-a.spin)),weight)};
}
/** Shared rounded-rectangle silhouette for every open eye. Use fully rounded
 * ends in every proportion; closed lids use the stroke below. */
export function eyePath({x,y,rx,ry}:AvatarEye){
 const r=Math.min(rx,ry),left=x-rx,right=x+rx,top=y-ry,bottom=y+ry;
 return `M${left+r} ${top}H${right-r}A${r} ${r} 0 0 1 ${right} ${top+r}V${bottom-r}A${r} ${r} 0 0 1 ${right-r} ${bottom}H${left+r}A${r} ${r} 0 0 1 ${left} ${bottom-r}V${top+r}A${r} ${r} 0 0 1 ${left+r} ${top}Z`;
}
/** Closed lids use a real open stroke with round caps, never a filled crescent. */
export function eyeLinePath({x,y,rx,bend}:AvatarEye){
 return `M${x-rx} ${y+bend}Q${x} ${y-3*bend} ${x+rx} ${y+bend}`;
}
export const eyeLineWeight=(eye:AvatarEye)=>clamp((2.5-eye.ry)/1.3);
export class AvatarEngine{
 state:AvatarState;private since=0;private origin:AvatarFrame|null=null;
 constructor(state:AvatarState='idle'){this.state=state}
 sample(time:number,options:AvatarOptions={}):AvatarFrame{const target=sampleAvatar(this.state,time-this.since,options);const p=clamp((time-this.since)/.28);return this.origin&&p<1?blendAvatar(this.origin,target,1-Math.pow(1-p,5)):target}
 setState(state:AvatarState,time:number,options:AvatarOptions={}){this.origin=this.sample(time,options);this.state=state;this.since=time}
 seek(elapsed:number,time:number){this.origin=null;this.since=time-Math.max(0,elapsed)}
 elapsed(time:number){return Math.max(0,time-this.since)}
}
