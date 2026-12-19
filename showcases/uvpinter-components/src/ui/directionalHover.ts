import type {PointerEvent} from 'react';

export function directionalHover(event:PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('.directional-hover');
  if (!button || button.disabled || button.contains(event.relatedTarget as Node | null)) return;
  const rect = button.getBoundingClientRect();
  const x = Math.max(-12, Math.min(12, event.clientX - rect.left - rect.width / 2));
  const y = Math.max(-12, Math.min(12, event.clientY - rect.top - rect.height / 2));
  button.getAnimations().filter(animation => animation.effect instanceof KeyframeEffect && animation.effect.pseudoElement === '::after').forEach(animation => animation.cancel());
  button.animate([{translate:`${x}px ${y}px`,opacity:0},{translate:'0 0',opacity:1}], {duration:180,easing:'cubic-bezier(.2,0,0,1)',pseudoElement:'::after'});
}
