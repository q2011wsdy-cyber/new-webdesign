import {SidePanel} from './ui/SidePanel';
import {useState} from 'react';
import './TextPanel.css';
import './TemplatePanel.css';
import './TexturePanel.css';
import './MaterialPanel.css';
export const materialShapeNames=['圆角矩形','正方形','菱形','圆形','半圆','拱形','三角形','直角三角形','五角星','六角星','爱心','圆角水滴'];
export function MaterialPanel({onClose,onAddShape,initialTab='形状'}:{onClose:()=>void;onAddShape:(index:number)=>void;initialTab?:string;initialQuery?:string}){
 const [tab,setTab]=useState(initialTab);
 const items=materialShapeNames.map((name,index)=>({name,index}));
 return <SidePanel title="素材" onClose={onClose} className="material-panel">
 <div className="texture-tabs" role="tablist" aria-label="素材类型">{['贴纸','形状'].map(value=><button role="tab" key={value} aria-selected={tab===value} onClick={()=>setTab(value)}>{value}</button>)}</div>
 <div className="text-panel-scroll">{tab==='贴纸'?<div className="template-empty" role="status">当前设计稿未提供贴纸素材<button onClick={()=>setTab('形状')}>浏览形状</button></div>:<div className="material-shapes">{items.map(({name,index})=><button key={index} aria-label={'添加形状 '+name} title={name} onClick={()=>onAddShape(index)}>{index<3?<span className={'material-shape-basic shape-'+index}/>:<img src={'/assets/works/uvpinter/components/assets/material-shape-'+index+'.svg'} alt={name} draggable={false}/>}</button>)}</div>}</div>
 </SidePanel>
}
