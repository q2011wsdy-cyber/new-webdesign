import {Color,FabricObject} from 'fabric';
import {ColorField} from './ColorField';
import {NumberField,SelectField} from './controls';
export function StrokePanel({objects,onCommit,onClose}:{objects:FabricObject[];onCommit:()=>void;onClose:()=>void}){
 const first=objects[0],c=new Color(typeof first.stroke==='string'?first.stroke:'#000000'),value=c.toHex(),alpha=c.getAlpha();
 const update=(props:Record<string,unknown>)=>{objects.forEach(o=>{o.set(props);o.setCoords()});first.canvas?.requestRenderAll();onCommit()};
 const setColor=(hex:string,opacity=alpha)=>{const color=new Color(hex);color.setAlpha(opacity);update({stroke:color.toRgba()})};
 return <ColorField embedded label="描边" value={'#'+value} onValue={hex=>setColor(hex)} header={<><div className="stroke-heading"><strong>描边</strong><button aria-label="关闭描边" onClick={onClose}>×</button></div><div className="stroke-controls"><NumberField label="描边宽度" value={first.stroke?first.strokeWidth:0} min={0} max={200} unit="px" onValue={strokeWidth=>update({stroke: first.stroke||'#000000',strokeWidth})}/><SelectField label="描边位置" value="center" title="当前支持居中描边"><option value="center">居中</option><option disabled>内侧（暂不支持）</option><option disabled>外侧（暂不支持）</option></SelectField></div></>} footer={<><input className="stroke-alpha" aria-label="描边透明度滑杆" type="range" min="0" max="100" value={Math.round(alpha*100)} style={{background:`linear-gradient(to right,transparent,#${value})`}} onChange={e=>setColor('#'+value,Number(e.target.value)/100)}/><NumberField label="描边透明度" value={Math.round(alpha*100)} min={0} max={100} unit="%" onValue={v=>setColor('#'+value,v/100)}/></>}/>;
}
