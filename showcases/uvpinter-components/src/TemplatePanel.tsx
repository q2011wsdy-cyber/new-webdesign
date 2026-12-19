import {SidePanel} from './ui/SidePanel';
import {SearchField} from './ui/controls';
import {ResourceCard} from './ui/controls';
import {useState} from 'react';
import './TextPanel.css';
import './TemplatePanel.css';
const groups=[{name:'彩色模板',items:[1,2,3,4]},{name:'卡通模板',items:[5,6,7,8]},{name:'可爱模板',items:[9,10,11,12]},{name:'其它模板',items:[8,4,2,1]}];
const names=['Magic 魔法','LET’S GO 出发','bling bling 闪耀','LOOK 注视','种种拿铁 咖啡','笑脸 胶带','花朵 手势','绿色箭头','You Are Not Alone 陪伴','perfect 完美','happy 快乐','可爱标语'];
export function TemplatePanel({onClose,onAddTemplate,initialCategory='',initialQuery='',initialTab='图案纹理'}:{onClose:()=>void;onAddTemplate:(src:string)=>void;initialCategory?:string;initialQuery?:string;initialTab?:string}){
 const [category,setCategory]=useState(initialCategory),[query,setQuery]=useState(initialQuery);
 const needle=query.trim().toLocaleLowerCase();
 const shown=groups.filter(g=>!category||g.name===category).map(g=>({...g,items:g.items.filter(id=>!needle||(g.name+' '+names[id-1]).toLocaleLowerCase().includes(needle))})).filter(g=>g.items.length);
 return <SidePanel title={category||'模板'} onClose={onClose} actions={category?<button className="text-back" onClick={()=>setCategory('')}>返回</button>:undefined} className="text-panel template-panel" aria-label="模板面板" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();if(query)setQuery('');else if(category)setCategory('');else onClose()}}}>

 <SearchField label="搜索模板" clearLabel="清空模板搜索" value={query} onValue={setQuery}/>
 <div className="text-panel-scroll">{shown.length?shown.map(group=><section className="text-category" key={group.name}><div className="text-category-heading"><h3>{group.name}</h3>{!category&&<button aria-label={'查看全部'+group.name} onClick={()=>setCategory(group.name)}>全部<img src="/assets/works/uvpinter/components/assets/text-imgArrowLeft.svg" alt=""/></button>}</div><div className={'text-artworks '+(category||needle?'expanded':'')}>{group.items.map(id=><ResourceCard key={id} label={'添加模板 '+names[id-1]} onClick={()=>onAddTemplate('/assets/works/uvpinter/components/assets/template-img'+id+'.png')} src={'/assets/works/uvpinter/components/assets/template-img'+id+'.png'}/>)}</div></section>):<div className="template-empty" role="status">没有找到相关模板<button onClick={()=>{setQuery('');setCategory('')}}>查看全部模板</button></div>}</div>
 </SidePanel>
}
