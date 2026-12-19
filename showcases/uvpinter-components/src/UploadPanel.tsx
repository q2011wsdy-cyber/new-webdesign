import {CheckboxMark} from './ui/controls';
import {PanelIcon} from './ui/PanelIcon';
import {SidePanel} from './ui/SidePanel';
import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {deleteUploadedAssets,readUploadFile,saveUploadedAsset,uploadedAssets,type UploadAsset} from './uploadAssets';
type Sample={file:string;name:string;background?:boolean;style?:CSSProperties};
const samples:Sample[]=[
 {file:'cb014.png',name:'手部渐变',background:true},
 {file:'71ce8.png',name:'彩色贴纸'},
 {file:'b44b9.png',name:'冒险贴纸',background:true,style:{left:'-36.61%',top:'-36.61%',width:'173.21%',height:'173.21%'}},
 {file:'184e8.png',name:'蓝色花朵',background:true,style:{left:'-6.94%',top:'-34.08%',width:'107.09%',height:'133.86%'}},
 {file:'cf6df.png',name:'橙色花朵',background:true,style:{left:'-2.68%',top:'-29.48%',width:'106.25%',height:'132.7%'}},
 {file:'d1e8a.png',name:'趣味眼睛',style:{left:'-17.45%',top:'-8.93%',width:'142.86%',height:'142.86%'}},
 {file:'477b8.png',name:'紫色葡萄'},
 {file:'c19c0.png',name:'手持花朵'},
 {file:'2b9a7.png',name:'绿色贴纸',style:{left:'-27.68%',top:'-27.68%',width:'154.82%',height:'154.82%'}},
 {file:'161a8.png',name:'彩色眼睛'},
 {file:'c174e.png',name:'几何眼睛'},
 {file:'bff70.png',name:'黑色角色'},
 {file:'ec33a.png',name:'素材十三'},
 {file:'b3dca.png',name:'素材十四'},
 {file:'061ab.png',name:'素材十五'}
];
const sampleAsset=(sample:Sample):UploadAsset=>({id:'sample-'+sample.file,name:sample.name,kind:'image',src:'/assets/works/uvpinter/components/assets/'+sample.file,createdAt:0});
const hiddenKey='uv-hidden-upload-samples-v1';
function readHidden():string[]{try{const value=JSON.parse(localStorage.getItem(hiddenKey)||'[]');return Array.isArray(value)?value:[]}catch{return []}}
export function UploadPanel({onClose,onAdd,demo=false,initialManaging=false,initialDragging=false}:{onClose:()=>void;onAdd:(asset:UploadAsset)=>void;demo?:boolean;initialManaging?:boolean;initialDragging?:boolean}){
 const root=useRef<HTMLElement>(null);const [uploads,setUploads]=useState<UploadAsset[]>([]),[hidden,setHidden]=useState<string[]>(()=>demo?[]:readHidden()),[managing,setManaging]=useState(initialManaging),[selected,setSelected]=useState<Set<string>>(new Set()),[dragging,setDragging]=useState(initialDragging),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 useEffect(()=>{let current=true;if(demo)return;const refresh=()=>{uploadedAssets().then(assets=>{if(current)setUploads(assets)}).catch(()=>{if(current)setMessage('浏览器暂时无法读取本地资产')})};refresh();window.addEventListener('uv-assets-changed',refresh);return()=>{current=false;window.removeEventListener('uv-assets-changed',refresh)}},[]);
 const importFiles=async(files:File[])=>{if(!files.length||busy)return;setBusy(true);setMessage('');setManaging(false);setSelected(new Set());const added:UploadAsset[]=[];const errors:string[]=[];for(const file of files){try{const asset=await readUploadFile(file);if(!demo)await saveUploadedAsset(asset);added.push(asset)}catch(error){errors.push(error instanceof Error?error.message:'素材导入失败')}}setUploads(previous=>[...added.reverse(),...previous]);setBusy(false);if(errors.length)setMessage(errors[0]);else setMessage(`已上传 ${added.length} 个素材，点击缩略图添加到画布`)};
 const list=[...uploads,...samples.filter(sample=>!hidden.includes('sample-'+sample.file)).map(sampleAsset)];
 const toggle=(id:string)=>setSelected(previous=>{const next=new Set(previous);if(next.has(id))next.delete(id);else next.add(id);return next});
 const removeSelected=async()=>{const ids=[...selected];if(!ids.length)return;try{if(!demo)await deleteUploadedAssets(ids.filter(id=>!id.startsWith('sample-')));const nextHidden=[...new Set([...hidden,...ids.filter(id=>id.startsWith('sample-'))])];if(!demo)localStorage.setItem(hiddenKey,JSON.stringify(nextHidden));setHidden(nextHidden);setUploads(previous=>previous.filter(asset=>!selected.has(asset.id)));setSelected(new Set());setMessage(`已从素材库移除 ${ids.length} 项，画布中的素材保留`)}catch{setMessage('素材删除失败，请重试')}};
 return <SidePanel title="资产" onClose={onClose} actions={<button type="button" className="upload-manage" aria-label={managing?'完成素材管理':'管理资产'} aria-pressed={managing} onClick={()=>{setManaging(!managing);setSelected(new Set())}}><PanelIcon name="manage"/></button>} ref={root} className={'upload-panel '+(dragging?'is-dragging':'')} aria-label="资产面板" onKeyDown={event=>{if(event.key==='Escape'){event.stopPropagation();if(managing){setManaging(false);setSelected(new Set())}else onClose()}}} onDragOver={event=>{if(event.dataTransfer.types.includes('Files')){event.preventDefault();event.stopPropagation();setDragging(true)}}} onDragLeave={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))setDragging(false)}} onDrop={event=>{event.preventDefault();event.stopPropagation();setDragging(false);void importFiles([...event.dataTransfer.files])}}>
 <div className="upload-panel-scroll">

 <div className="upload-library-grid">{list.map(asset=>{const sample=asset.id.startsWith('sample-')?samples.find(item=>'sample-'+item.file===asset.id):undefined;return <button type="button" className={'upload-asset '+(selected.has(asset.id)?'is-selected':'')} key={asset.id} aria-label={(managing?'选择':'添加')+asset.name} aria-pressed={managing?selected.has(asset.id):undefined} draggable={!managing} title={asset.name} onDragStart={event=>{event.dataTransfer.setData('application/x-uv-asset',JSON.stringify(asset));event.dataTransfer.effectAllowed='copy'}} onClick={()=>managing?toggle(asset.id):onAdd(asset)}>{sample?<span className="upload-sample-image">{sample.background&&<img src="/assets/works/uvpinter/components/assets/8dc0a.png" alt=""/>}<span className="upload-sample-crop"><img src={asset.src} alt={asset.name} style={sample.style}/></span></span>:<img className="upload-own-image" src={asset.src} alt={asset.name}/>} {managing&&<span className="upload-check" aria-hidden="true"><CheckboxMark checked={selected.has(asset.id)}/></span>}</button>})}</div>
 {!list.length&&<p className="upload-empty">还没有资产，点击工具栏的上传按钮添加。</p>}
 </div>
 {message&&<div className="upload-panel-message" role="status"><span>{message}</span><button type="button" aria-label="关闭上传提示" onClick={()=>setMessage('')}>×</button></div>}
 {managing&&<div className="upload-management"><button type="button" onClick={()=>setSelected(selected.size===list.length?new Set():new Set(list.map(asset=>asset.id)))}>{selected.size===list.length?'取消全选':'全选'}</button><span>已选 {selected.size} 项</span><button type="button" disabled={!selected.size} onClick={()=>void removeSelected()}>删除所选素材</button></div>}
 <input type="file" className="hidden" aria-label="上传素材到图库" accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg" multiple onChange={event=>{void importFiles([...event.target.files||[]]);event.target.value=''}}/>
 </SidePanel>
}
