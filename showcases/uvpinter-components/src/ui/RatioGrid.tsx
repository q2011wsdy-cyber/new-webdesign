import './ratio-grid.css';
import {directionalHover} from './directionalHover';

export const options=['自由','1:1','2:3','3:2','3:4','4:3','4:5','5:4','5:7','7:5','9:16','16:9'];

export function RatioGrid({selected,onSelect,label}:{selected:string;onSelect:(ratio:string)=>void;label:string}){
 return <div className="crop-option-grid" onPointerOver={event=>{directionalHover(event);event.stopPropagation()}}>
  {options.map(option=>{
   const [w,h]=option==='自由'?[1,1]:option.split(':').map(Number);
   const scale=16/Math.max(w,h);
   return <button className="directional-hover" type="button" key={option} aria-label={label+' '+option} aria-pressed={selected===option} onClick={()=>onSelect(option)}>
    <span className="crop-option-icon">
     {option==='自由'?<img src="/assets/works/uvpinter/components/assets/crop-imgFrame2036091902.svg" alt=""/>:<i style={{width:w*scale,height:h*scale}}/>}
    </span>
    <span>{option}</span>
   </button>
  })}
 </div>
}
