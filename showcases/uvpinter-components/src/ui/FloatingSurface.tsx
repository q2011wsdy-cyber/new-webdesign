import {useObjectToolbarPosition} from './useObjectToolbarPosition';
import type {FabricObject} from 'fabric';
import {ToolbarMotion} from './ToolbarMotion';
import {forwardRef,useRef,useImperativeHandle,type HTMLAttributes,type ReactNode} from 'react';
import './floating-surface.css';
export type FloatingSurfaceProps=HTMLAttributes<HTMLDivElement>&{anchorObject?:FabricObject;size?:'sm'|'md'|'lg';elevation?:'none'|'low'|'medium'|'high';heading?:ReactNode;actions?:ReactNode;shape?:'card'|'pill'};
export const FloatingSurface=forwardRef<HTMLDivElement,FloatingSurfaceProps>(function FloatingSurface({anchorObject,size='md',elevation='medium',heading,actions,shape='card',className='',children,onPointerOver,...props},ref){const root=useRef<HTMLDivElement>(null);useImperativeHandle(ref,()=>root.current!);useObjectToolbarPosition(root,anchorObject);return <div {...props} onPointerOver={onPointerOver} ref={root} className={`ui-floating-surface surface-${size} elevation-${elevation} shape-${shape} ${className}`}>{(heading||actions)&&<div className="surface-heading"><strong>{heading}</strong><div>{actions}</div></div>}{children}{props.role==='toolbar'&&<ToolbarMotion/>}</div>});
