import {SidePanel} from './ui/SidePanel';
import {SearchField} from './ui/controls';
import {ResourceCard} from './ui/controls';
import {useState} from 'react';
import './TextPanel.css';
import './TexturePanel.css';
const groups=[{name:'颜色纹理',items:[1,2,3,4]},{name:'光泽纹理',items:[5,6,7,8]},{name:'凹凸纹理',items:[9,10,11,12]},{name:'几何线条',items:[4,1,8,6]}];
const names=['青绿流光','幻彩丝绸','白色大理石','柔光渐变','蓝色光晕','彩色网点','虹彩光泽','金色网格','粉紫渐变','镭射纹理','灰白折面','彩虹渐层'];
export function TexturePanel({onClose,onAddTexture,initialCategory='',initialQuery='',initialTab='图案纹理'}:{onClose:()=>void;onAddTexture:(src:string)=>void;initialCategory?:string;initialQuery?:string;initialTab?:string}){
 const [category,setCategory]=useState(initialCategory),[query,setQuery]=useState(initialQuery),[tab,setTab]=useState(initialTab);
 const needle=query.trim().toLocaleLowerCase();
 const shown=groups.filter(g=>!category||g.name===category).map(g=>({...g,items:g.items.filter(id=>!needle||(g.name+' '+names[id-1]).toLocaleLowerCase().includes(needle))})).filter(g=>g.items.length);
 return <SidePanel title={category||'纹理'} onClose={onClose} actions={category?<button className="text-back" onClick={()=>setCategory('')}>返回</button>:undefined} className="text-panel texture-panel" aria-label="纹理面板" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();if(query)setQuery('');else if(category)setCategory('');else onClose()}}}>

 <SearchField label="搜索纹理" clearLabel="清空纹理搜索" value={query} onValue={setQuery}/>
 <div className="texture-tabs" role="tablist" aria-label="纹理类型">{['图案纹理','浮雕纹理'].map(value=><button key={value} role="tab" aria-selected={tab===value} onClick={()=>{setTab(value);setCategory('')}}>{value}</button>)}</div>
 <div className="text-panel-scroll">{tab==='浮雕纹理'?<div className="template-empty" role="status">当前设计稿未提供浮雕纹理素材<button onClick={()=>setTab('图案纹理')}>浏览图案纹理</button></div>:shown.length?shown.map(group=><section className="text-category" key={group.name}><div className="text-category-heading"><h3>{group.name}</h3>{!category&&<button aria-label={'查看全部'+group.name} onClick={()=>setCategory(group.name)}>全部<img src="/assets/works/uvpinter/components/assets/text-imgArrowLeft.svg" alt=""/></button>}</div><div className={'text-artworks '+(category||needle?'expanded':'')}>{group.items.map(id=><ResourceCard key={id} label={'添加纹理 '+names[id-1]} onClick={()=>onAddTexture('/assets/works/uvpinter/components/assets/texture-img'+id+'.png')} src={'/assets/works/uvpinter/components/assets/texture-img'+id+'.png'}/>)}</div></section>):<div className="template-empty" role="status">没有找到相关纹理<button onClick={()=>{setQuery('');setCategory('')}}>查看全部纹理</button></div>}</div>
 </SidePanel>
}
