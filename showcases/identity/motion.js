import {easeInOutSine,easeOutCubic} from '@motion-canvas/core/lib/tweening/timingFunctions'
import {Easing,interpolate,interpolateColors,spring} from 'remotion'

const $=s=>document.querySelector(s), blue='#06aeff'
const returnInk='#8399ab'
const draftLineWidth=2.4
const guides=$('#guides'),draft=$('#draft'),mark=$('#mark'),letters=$('#letters')
const glyphs=[...letters.children].sort((a,b)=>a.getBBox().x-b.getBBox().x)
const draw=(node,p)=>{
  node.setAttribute('pathLength',1)
  node.style.strokeDasharray='1 1'
  node.style.strokeDashoffset=1-p
}
const markContours=mark.getAttribute('d').match(/M[^M]+/g)
const draftContours=markContours.map(d=>{
  const path=document.createElementNS('http://www.w3.org/2000/svg','path')
  path.setAttribute('d',d)
  $('#draft-contours').append(path)
  return path
})
const face=$('#face')
const [head,left,right,...eyes]=face.children
const faceDiscs=[head,left,right]
const mix=(a,b,p)=>a+(b-a)*p
const svg=$('svg')
svg.style.color=blue
$('#brand').setAttribute('fill','currentColor')
const axes=[...guides.children]
const origins=glyphs.map(g=>g.getBBox().x)
function disc(el,x,y,r){
  el.setAttribute('cx',x);el.setAttribute('cy',y);el.setAttribute('r',r)
}
// Hold the silhouette, accelerate through the middle, brake on the next pose.
const snap=Easing.bezier(.82,0,.18,1)
const foldStart=2.64
const foldEnd=3.15
const faceCut=3.34
const returnStart=7.15
const resumeDrawingAt=.94
const returnDuration=.45
const loopEnd=returnStart+returnDuration
function frame(t,loopHasReturned=false){
  const progress=(a,b,curve=easeInOutSine,time=t)=>interpolate(time,[a,b],[0,1],{
    extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:curve
  })
  const rebound=(start,damping=15)=>spring({fps:60,frame:Math.max(0,(t-start)*60),config:{mass:1,damping,stiffness:205}})
  // Draft the production contours directly so the circle intersections never change topology.
  const returning=t>=returnStart
  const advanceDrawing=(resumeDrawingAt-returnDuration)*progress(returnStart+.045,returnStart+.37)
  const drawingTime=returning?t-returnStart+advanceDrawing:t
  const drawProgress=(start,end,curve)=>progress(start,end,curve,drawingTime)
  const toStart=progress(returnStart,returnStart+.43,Easing.bezier(.21,.62,.29,1))
  const logoOffset=-405.78*(returning?toStart:1)
  const ink=drawProgress(1.28,1.67)
  const isFace=t>=faceCut
  const blueBackground=isFace?0:progress(2.21,2.48)
  document.body.style.backgroundColor=interpolateColors(blueBackground,[0,1],['#f5f5f5',blue])
  svg.style.color=interpolateColors(ink+blueBackground,[0,1,2],[returning||loopHasReturned?returnInk:'#626e7c',blue,'#ffffff'])
  guides.style.opacity=.64*drawProgress(.015,.24)*(1-drawProgress(1.31,1.76))
  axes.forEach((axis,index)=>{
    const reveal=drawProgress(index*.045,.38+index*.07,easeOutCubic)
    if(axis.hasAttribute('stroke-dasharray')) axis.style.opacity=reveal
    else draw(axis,reveal)
  })
  // Switch directly to the same outline used to start the next pass.
  const showFullOutline=returning||loopHasReturned
  draft.style.opacity=1-ink
  draft.setAttribute('transform',`translate(${logoOffset} 0)`)
  $('#draft-contours').setAttribute('stroke-width',draftLineWidth)
  const contourStarts=[.1,.32,.25,.42]
  draftContours.forEach((contour,index)=>{
    const start=contourStarts[index]
    contour.style.opacity=showFullOutline?1:drawProgress(start,start+.05)
    draw(contour,showFullOutline?1:drawProgress(start,start+(index===0?1.02:.7)))
  })
  const fold=drawProgress(foldStart,foldEnd,snap)
  const squash=progress(faceCut-.10,faceCut,easeOutCubic)
  // Replace the backdrop and the mark on the same frame.
  mark.setAttribute('transform',`translate(960 540) scale(${1+.04*squash} ${1-.14*squash}) translate(-960 -540) translate(${-405.78*(1-fold)} 0)`)
  mark.style.opacity=isFace?0:ink
  glyphs.forEach((g,i)=>{
    const start=.28+i*.052
    const shrink=drawProgress(foldStart,foldEnd-.05,snap)
    const x=origins[i]
    g.setAttribute('transform',`translate(${mix(x,695,shrink)+405.78*fold} 540) scale(${1-shrink}) translate(${-x} -540)`)
    g.style.opacity=drawProgress(start,start+.18)*(1-drawProgress(2.83,3.04))
    g.style.stroke='currentColor'
    g.style.strokeWidth=draftLineWidth*(1-ink)
    draw(g,drawProgress(start,start+.49))
    g.style.fillOpacity=ink
  })
  // Let the character lean into the wave while the eyes finish opening.
  const settle=progress(4.55,5.18)
  const lift=progress(3.385,3.63)*(1-progress(4.58,5.12))
  const pop=rebound(faceCut,13)
  const jump=progress(faceCut,faceCut+.12,easeOutCubic)-progress(faceCut+.12,faceCut+.35)
  const scaleX=1+.04*(1-pop)+.08*lift
  const scaleY=1-.16*(1-pop)+.08*lift
  const look=progress(3.39,3.57)*(1-progress(4.59,4.99))
  const nod=progress(3.37,3.5)-progress(3.5,3.72)
  const phase=(t-3.57)*2*Math.PI/.46
  const swing=Math.sin(phase)*lift*(1-.42*progress(3.82,4.86))
  const bounce=6*nod-6*lift+2*swing+4*(progress(4.71,4.97)-progress(4.97,5.27))
  face.setAttribute('transform',`translate(${960-5*lift} ${540+bounce-14*jump}) rotate(${-4*lift+1.4*swing}) scale(${scaleX} ${scaleY}) translate(-960 -540)`)
  face.style.opacity=isFace&&!returning?1:0
  const pulse=1-.27*progress(4.63,4.86)+.27*rebound(4.86,12)
  const pose=[
    [mix(964.213,966.669,settle),mix(542.134,539.664,settle),mix(93.0468,94.8431,settle)],
    [mix(885.5,889.41,settle)+7*lift,mix(540.5,566.844,settle)+27*lift-3*swing,mix(48.5,34.9412,settle)-10*lift],
    [mix(1056.85,1048.59,settle)+16*swing+12*lift+19*Math.sin(Math.PI*lift),
      mix(539.853,592.356,settle)-67*lift+6*swing+6*nod+6*swing*swing,mix(27.8529,23.2941,settle)*pulse],
  ]
  faceDiscs.forEach((part,index)=>disc(part,...pose[index]))
  const blink=1-.9*(progress(4.75,4.82)-progress(4.82,4.93))
  eyes.forEach((eye,i)=>{
    const x=i?987.454:949.356
    const grow=(.87+.13*rebound(faceCut+i*.016,16))*(1+.0193*settle)
    eye.setAttribute('transform',`translate(${x+settle*(i?2.902:2.168)+4*look} ${517.6485-2.9405*settle-8*look+3*nod}) scale(${grow} ${grow*blink}) translate(${-x} -517.6485)`)
  })
}
let elapsed=0,last=0,id,visible=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
function tick(now){
  if(last)elapsed+=Math.min(60,now-last)/1000
  last=now
  // The return already draws the start of the next pass. Resume that exact pose.
  const t=elapsed<loopEnd?elapsed:resumeDrawingAt+(elapsed-loopEnd)%(loopEnd-resumeDrawingAt)
  frame(t,elapsed>=loopEnd)
  id=requestAnimationFrame(tick)
}
function update(){
  cancelAnimationFrame(id);last=0
  $('button').textContent=paused?'▶':'Ⅱ'
  $('button').ariaLabel=paused?'播放动画':'暂停动画'
  if(visible&&!paused)id=requestAnimationFrame(tick)
}
$('button').onclick=()=>{paused=!paused;update()}
frame(paused?returnStart-.2:0)
new IntersectionObserver(([e])=>{visible=e.intersectionRatio>=.35;update()},{threshold:0.35}).observe(document.documentElement)
