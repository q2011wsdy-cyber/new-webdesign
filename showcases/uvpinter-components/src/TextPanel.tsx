import {SidePanel} from './ui/SidePanel';
import {ResourceCard} from './ui/controls';
import {useState} from 'react';
import './TextPanel.css';
const groups=[{name:'纹理标题',items:[1,2,3,4]},{name:'粗体大纲标题',items:[5,6,7,8]},{name:'花体',items:[9,10,11,12]}];
const names=['ootd','love','FREEDOM','纹理艺术字','LABUBU','Spring Sale','SUMMER','粗体艺术字','Spring','FASHION','Welcome','花体艺术字'];
export function TextPanel({onClose,onAddArtwork,initialCategory=''}:{onClose:()=>void;onAddText:()=>void;onAddArtwork:(src:string)=>void;initialCategory?:string}){
 const [category,setCategory]=useState(initialCategory);
 return <SidePanel title={category||'花字'} onClose={onClose} actions={category?<button className="text-back" onClick={()=>setCategory('')}>返回</button>:undefined} className="text-panel" aria-label="花字面板" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();category?setCategory(''):onClose()}}}>

 <div className="text-panel-scroll">
 {groups.filter(g=>!category||g.name===category).map(group=><section className="text-category" key={group.name}><div className="text-category-heading"><h3>{group.name}</h3>{!category&&<button aria-label={'查看全部'+group.name} onClick={()=>setCategory(group.name)}>全部<img src="/assets/works/uvpinter/components/assets/text-imgArrowLeft.svg" alt=""/></button>}</div><div className={'text-artworks '+(category?'expanded':'')}>{group.items.map(id=><ResourceCard key={id} label={'添加艺术字 '+names[id-1]} onClick={()=>onAddArtwork('/assets/works/uvpinter/components/assets/text-img'+id+'.png')} src={'/assets/works/uvpinter/components/assets/text-img'+id+'.png'}/>)}</div></section>)}
 </div></SidePanel>
}
