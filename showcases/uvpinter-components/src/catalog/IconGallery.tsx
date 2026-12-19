import {useMemo,useState} from 'react';
import {Glyph,SearchField,SegmentedControl} from '../ui/controls';
import {FloatingSurface} from '../ui/FloatingSurface';
import icons from '../ui/iconRegistry.json';
import './icon-gallery.css';
export function IconGallery({compact=false}:{compact?:boolean}){
 const [query,setQuery]=useState(''),[color,setColor]=useState('深色'),[size,setSize]=useState('24px'),[copied,setCopied]=useState('');
 const filtered=useMemo(()=>icons.filter(icon=>(!query||[icon.name,icon.file,...icon.aliases,...icon.searchNames,...icon.usages].join(' ').toLowerCase().includes(query.toLowerCase()))),[query]);
 if(compact)return <div className="icon-gallery-thumbnail">{icons.filter(i=>i.category==='Lucide').slice(0,12).map(i=><img key={i.id} src={i.src} alt=""/>)}</div>;
 return <article className="icon-gallery"><div className="catalog-eyebrow">组件 / 基础控件 / Icons</div><h1>图标总览 <span>Icons</span></h1><p className="catalog-intro">集中展示编辑器使用的SVG 图标与内联图标变体。</p><div className="icon-gallery-controls"><SearchField label="搜索图标" value={query} onValue={setQuery}/><div className="icon-gallery-sizes"><SegmentedControl options={['16px','24px','32px']} value={size} onValue={setSize}/></div></div><div className="icon-gallery-colors"><SegmentedControl options={['深色','反色','品牌色']} value={color} onValue={setColor}/></div><p className="icon-gallery-count" role="status">{filtered.length} 个图标{copied?' · 已复制 '+copied:''}</p><div className="icon-gallery-grid">{filtered.map(icon=><FloatingSurface key={icon.id} size="md" elevation="low" className="icon-gallery-item"><button className="icon-gallery-copy" aria-label={'复制 '+icon.name} title={icon.name} onClick={async()=>{try{await navigator.clipboard.writeText(icon.category==='内联图标'?icon.file:icon.src);setCopied(icon.name)}catch{setCopied('')}}}><span className={'icon-gallery-image '+(color==='反色'?'is-dark':'')}><Glyph src={icon.src} size={parseInt(size)} tone={color==='反色'?'inverse':color==='品牌色'?'brand':'dark'}/></span><strong>{icon.name.replace(/（白色）/g,'')}</strong></button></FloatingSurface>)}</div>{!filtered.length&&<p>没有找到匹配图标。</p>}</article>
}
