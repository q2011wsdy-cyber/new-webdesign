import {useEffect, useRef, useState, type ReactNode} from 'react';

type Target = {width:number;height:number;ai:boolean;x:number; y:number; label:string; selected:boolean; id:string};
export function ToolRails({children,moving=false}:{children:ReactNode;moving?:boolean}) {
  const root = useRef<HTMLDivElement>(null);
  const [target, setTarget] = useState<Target|null>(null);
  const [visible, setVisible] = useState(false);
  const [sliding, setSliding] = useState(false);
  const [greySliding,setGreySliding]=useState(false);
  const greyPresent=useRef(false);
  const hoverRef=useRef<HTMLDivElement>(null);
  const present = useRef(false);
  const last = useRef('');
  const show = (button:HTMLButtonElement, event?:React.PointerEvent) => {
    const host = root.current;
    if (!host || button.disabled) return;
    const id = button.getAttribute('aria-label') || '';
    const selected = button.getAttribute('aria-pressed') === 'true';
    if (present.current && last.current === id && target?.selected === selected) return;
    const bounds = host.getBoundingClientRect();
    const rect = button.getBoundingClientRect();
    const scale = bounds.width / host.offsetWidth || 1;
    const ai=!!button.closest('.ai-entry-rail');
    if (ai) hoverRef.current?.getAnimations().forEach(animation=>animation.cancel());
    if (!ai && !greyPresent.current && event?.pointerType === 'mouse' && !selected && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const dx=(event.clientX-rect.left-rect.width/2)/scale, dy=(event.clientY-rect.top-rect.height/2)/scale;
      hoverRef.current?.getAnimations().forEach(animation=>animation.cancel());
      hoverRef.current?.animate([{translate:`${dx}px ${dy}px`,opacity:0},{translate:'0 0',opacity:1}],{duration:180,easing:'cubic-bezier(.2,0,0,1)'});
    }
    setSliding(present.current);
    setGreySliding(!selected&&!ai&&greyPresent.current);
    greyPresent.current=!selected&&!ai;
    setTarget({width:rect.width/scale,height:rect.height/scale,ai,x:(rect.left-bounds.left)/scale,y:(rect.top-bounds.top)/scale,label:button.dataset.tooltip||id,selected,id});
    setVisible(true);
    present.current = true;
    last.current = id;
  };
  const hide = () => {greyPresent.current=false;setGreySliding(false);present.current=false;last.current='';setVisible(false)};
  useEffect(()=>{if(moving)hide()},[moving]);
  return <div ref={root} className={'tool-rails'+(moving?' is-moving':'')}
    onPointerMove={event=>{
      // Keep the shared layers alive across padding, dividers and the gap between rails.
      const picker=(event.target as HTMLElement).closest('.tool-picker:has(.tool-menu)');if(picker){const button=picker.querySelector<HTMLButtonElement>('.icon-button');if(button)show(button);return}if((event.target as HTMLElement).closest('.rail-logo')){hide();return}
      const logo=event.currentTarget.querySelector('.rail-logo');if(logo&&event.clientY<=logo.getBoundingClientRect().bottom){hide();return}
      const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('.icon-button:not(:disabled)')];
      let nearest:HTMLButtonElement|undefined;
      let distance=Infinity;
      for(const button of buttons){const rect=button.getBoundingClientRect();const d=Math.abs(event.clientY-rect.top-rect.height/2);if(d<distance){distance=d;nearest=button}}
      if(nearest)show(nearest,event);
    }}
    onClickCapture={event=>{
      const button=(event.target as HTMLElement).closest<HTMLButtonElement>('.icon-button');
      if(button)requestAnimationFrame(()=>{if(present.current)show(button)});
    }}
    onPointerLeave={hide}
    onFocusCapture={event=>{if(event.target instanceof HTMLButtonElement&&event.target.matches('.icon-button'))show(event.target);else hide()}}
    onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))hide()}}>
    {children}
    <div ref={hoverRef} aria-hidden="true" className={'rail-hover-circle '+(greySliding?'is-sliding':'')} style={{width:target?.width||32,height:target?.height||32,transform:`translate3d(${target?.x||0}px,${target?.y||0}px,0)`,opacity:visible&&!target?.selected&&!target?.ai?1:0}}/>
    <div className={'rail-shared-tooltip '+(sliding?'is-sliding':'')} role="tooltip" style={{transform:`translate3d(${(target?.x||0)+48}px,${(target?.y||0)+(target?.height||32)/2}px,0)`,visibility:visible?'visible':'hidden'}}><span>{target?.label}</span></div>
  </div>;
}
