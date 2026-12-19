import './process-mode.css';
export const processModes=['平面','平面堆高','图像纹理','浮雕纹理','自定义纹理'] as const;
export function ProcessModeControl({value,onValue,disabled=false}:{value:string;onValue:(mode:string)=>void;disabled?:boolean}){return <div className="image-property-grid process-modes ui-process-modes" role="group" aria-label="工艺模式">{processModes.map(mode=><button type="button" key={mode} aria-pressed={value===mode} disabled={disabled} className={value===mode?'selected':''} onClick={()=>onValue(mode)}>{mode}</button>)}</div>}
