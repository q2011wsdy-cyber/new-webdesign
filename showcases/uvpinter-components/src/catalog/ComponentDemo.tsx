import {ChatComponentDemo} from './ChatComponentDemo';
import {AssistantAvatar} from '../assistant/AssistantAvatar';
import {IconGallery} from './IconGallery';
import {ConfirmDialog} from '../ui/ConfirmDialog';
import {Toast} from '../ui/Toast';
import {ProcessModeControl} from '../ui/ProcessModeControl';
import {ProjectNavigation,exampleProjectNames} from '../ui/ProjectNavigation';
import {GroupToolbar} from '../GroupToolbar';
import {MixedToolbar} from '../MixedToolbar';
import {VectorToolbar} from '../VectorToolbar';
import {TextToolbar} from '../TextToolbar';
import {MultiImageToolbar} from '../MultiImageToolbar';
import {FloatingSurface} from '../ui/FloatingSurface';
import {ImageToolbar} from '../ImageToolbar';
import {ResourceNavigation,DrawingTools} from '../ui/EditorRails';
import {PanelIcon} from '../ui/PanelIcon';
import {SidePanel} from '../ui/SidePanel';
import {useEffect,useMemo,useState} from 'react';
import {IText,Rect,Group,Canvas,ActiveSelection,FabricImage,StaticCanvas,FabricObject} from 'fabric';
import {Button,IconButton,NumberField,SelectField,ColorField,CheckboxField,SegmentedControl,ResourceCard,Icon,SearchField,DimensionField} from '../ui/controls';
import {PrintSettings} from '../PrintSettings';
import {ImageProperties} from '../ImageProperties';
import {UploadPanel} from '../UploadPanel';
import AiImagePanel from '../AiImagePanel';
import {TextPanel} from '../TextPanel';
import {TemplatePanel} from '../TemplatePanel';
import {TexturePanel} from '../TexturePanel';
import {MaterialPanel} from '../MaterialPanel';
import {ToolRails} from '../ToolRails';
export function ComponentDemo({id,variant='',onAction=()=>{},overview=false,railHoverOnly=false,railPreviewHovered=false}:{id:string;variant?:string;onAction?:(message:string)=>void;overview?:boolean;railHoverOnly?:boolean;railPreviewHovered?:boolean}){
 const [number,setNumber]=useState(22),[second,setSecond]=useState(22),[value,setValue]=useState('标准'),[color,setColor]=useState(variant==='自定义颜色'?'#f0b7a8':'#ffffff'),[checked,setChecked]=useState(variant==='选中'),[segment,setSegment]=useState('自动'),[active,setActive]=useState('移动');const [,render]=useState(0);
 const selection=useMemo(()=>variant==='多对象'?new ActiveSelection([new Rect({width:80,height:100,left:40,top:40}),new Rect({width:80,height:80,left:180,top:40})]):new Rect({width:180,height:200,left:100,top:70}),[variant]);
 const [material,setMaterial]=useState('亚克力'),[wis,setWis]=useState('0.2');
 const [menu,setMenu]=useState(variant==='图形菜单'?'shape':''),[move,setMove]=useState(variant==='抓手'?'hand':'move'),[shape,setShape]=useState('矩形');
 const action=()=>onAction('操作已触发 · 仅作用于组件预览');
 if(id.startsWith('chat-'))return <ChatComponentDemo id={id} variant={variant} autoReplay={overview}/>;
 if(id==='assistant-avatar')return <AssistantAvatar state="wave" size={140} frozenAt={.8}/>;
 if(id==='icons')return <IconGallery compact/>;
 if(id==='project-navigation')return <ProjectNavigationDemo variant={variant} notify={onAction}/>;
 if(id==='process-mode')return <ProcessModeDemo variant={variant}/>;
 if(id==='confirm-dialog')return <ConfirmDialogDemo ordinary={variant==='普通确认'}/>;
 if(id==='toast')return <Toast message={variant==='失败'?'清空失败，请重试':variant==='普通消息'?'请先选择对象':'画板已清空'} kind={variant==='失败'?'error':variant==='普通消息'?'info':'success'} inline/>;
 if(overview&&id==='button')return <div className="demo-row"><Button onClick={action}>主要按钮</Button><Button variant="secondary" onClick={action}>次要按钮</Button></div>;
 if(overview&&id==='number')return <div className="demo-fields"><NumberField label="示例宽度" prefix="W" value={number} unit="mm" onValue={setNumber}/></div>;
 if(overview&&id==='select')return <div className="demo-fields"><SelectField label="示例质量" value={value} onChange={e=>setValue(e.target.value)}>{['标准','高清','精细'].map(v=><option key={v}>{v}</option>)}</SelectField></div>;
 if(overview&&id==='checkbox')return <CheckboxField label="自动检测轮廓" checked={checked} onValue={setChecked}/>;
 if(overview&&id==='resource')return <div className="text-artworks demo-resources"><ResourceCard label="模板" src="/assets/works/uvpinter/components/assets/template-img1.png" onClick={action}/></div>;
 if(id==='button')return <div className="demo-stack"><div className="demo-row">{(['primary','secondary','ghost','danger'] as const).filter(v=>!['主要','次要','轻量','危险'].includes(variant)||v===({'主要':'primary','次要':'secondary','轻量':'ghost','危险':'danger'} as Record<string,string>)[variant]).map((v,i)=><Button variant={v} key={v} onClick={action} disabled={variant==='禁用'}>{({primary:'主要按钮',secondary:'次要按钮',ghost:'轻量按钮',danger:'删除'})[v]}</Button>)}</div><div className="demo-row"><Button size="sm" onClick={action}>小按钮</Button><Button onClick={action}>中按钮</Button><Button size="lg" onClick={action}>大按钮</Button><Button disabled>禁用按钮</Button></div></div>;
 if(id==='icon-button')return <div className="demo-row"><IconButton label="移动" file="47845.svg" active={variant==='选中'||active==='移动'} onClick={()=>setActive('移动')}/><IconButton label="文字" file="8db56.svg" active={active==='文字'} onClick={()=>setActive('文字')}/><IconButton label="禁用操作" file="lucide/rotate-ccw.svg" disabled onClick={action}/></div>;
 if(id==='number'&&variant==='紧凑尺寸')return <div className="dimensions demo-fields"><DimensionField label="示例打印宽度" prefix="宽" value={number} onValue={setNumber}/></div>;
 if(id==='number'&&variant==='左侧文字')return <div className="demo-stack demo-fields"><NumberField label="示例宽度" variant="text" prefix="宽" value={number} unit="mm" onValue={setNumber}/><NumberField label="示例高度" variant="text" prefix="高" value={second} unit="mm" onValue={setSecond}/></div>;
 if(id==='number'&&variant==='左侧图标')return <div className="demo-fields"><NumberField label="示例角度" variant="icon" icon="6146d.svg" value={second} unit="°" onValue={setSecond}/></div>;
 if(id==='number')return <div className="demo-stack demo-fields"><NumberField label="示例宽度" prefix="W" value={number} unit="mm" onValue={setNumber} disabled={variant==='禁用'}/><NumberField label="示例角度" icon="6146d.svg" value={second} unit="°" onValue={setSecond}/><NumberField label="锁定数值" prefix="X" value={0} unit="mm" onValue={()=>{}} disabled/></div>;
 if(id==='select'&&variant==='向上展开')return <div className="demo-fields"><SelectField label="示例缩放" placement="top" defaultValue="100%">{['50%','75%','100%','125%','150%'].map(v=><option key={v}>{v}</option>)}</SelectField></div>;
 if(id==='select'&&variant==='完整图标')return <div className="demo-fields"><SelectField label="示例打印版" imageShape="square" icon={<Icon file="063f4.png" size={20}/>} defaultValue="打印版"><option>打印版</option><option>自定义打印版</option></SelectField></div>;
 if(id==='select')return <div className="demo-stack demo-fields"><SelectField label="示例质量" value={value} onChange={e=>setValue(e.target.value)} disabled={variant==='禁用'}>{['标准','高清','精细'].map(v=><option key={v}>{v}</option>)}</SelectField><SelectField label="示例材料" icon={<Icon file="063f4.png" size={20}/>} defaultValue="亚克力"><option>亚克力</option><option>木材</option></SelectField></div>;
 if(id==='color')return <div className="demo-fields"><ColorField label="示例颜色" value={color} onValue={setColor}/></div>;
 if(id==='checkbox'&&variant==='说明文字')return <CheckboxField label="自动检测轮廓" description="启用后保存自动轮廓检测选项" checked={checked} onValue={setChecked}/>;
 if(id==='checkbox'&&variant==='无效状态')return <CheckboxField label="请确认打印设置" invalid checked={checked} onValue={setChecked}/>;
 if(id==='checkbox')return <div className="demo-stack"><CheckboxField label="自动检测轮廓" checked={checked} onValue={setChecked} disabled={variant==='禁用'}/><CheckboxField label="已选中" checked onValue={action}/><CheckboxField label="暂不可用" disabled checked={false} onValue={action}/></div>;
 if(id==='segment')return <div className="demo-fields"><SegmentedControl options={variant==='多选项'?['自动','边缘','中心']:['自动','边缘']} value={segment} onValue={setSegment}/></div>;
 if(id==='search')return <div className="demo-fields"><SearchDemo initial={variant==='已输入'?'花朵':''}/></div>;
 if(id==='resource')return <div className="text-artworks demo-resources">{['text-img9.png','template-img1.png','texture-img1.png'].map((file,i)=><ResourceCard key={file} label={['艺术字','模板','纹理'][i]} src={'/assets/works/uvpinter/components/assets/'+file} onClick={action}/>)}</div>;
 if(overview&&id==='rails')return <ToolRails><ResourceNavigation hoverOnly={railHoverOnly} simulatedHover={railPreviewHovered} items={[["文字","lucide/case-sensitive.svg"],["素材","24491.svg"],["模板","lucide/rail-sticker.svg"],["纹理","24491.svg"],["资产","lucide/folder-open.svg"]]} value={active} onSelect={setActive}/><DrawingTools onUpload={action} onAiImage={action} selectedNav={active} toolMenu={menu} onMenu={setMenu} moveMode={move} shapeMode={shape} moveOptions={[{value:'move',label:'移动',icon:'47845.svg',shortcut:'V'},{value:'hand',label:'抓手',icon:'a015b.svg',shortcut:'H'}]} shapeOptions={[{value:'矩形',label:'矩形',icon:'7e649.svg',shortcut:'R'},{value:'圆形',label:'圆形',icon:'e9d81.svg',shortcut:'O'},{value:'多边形',label:'多边形',icon:'c4e84.svg',shortcut:'P'},{value:'星形',label:'星形',icon:'22bbb.svg',shortcut:'S'}]} onMove={v=>{setMove(v);setActive('移动')}} onShape={v=>{setShape(v);setActive('矩形')}} onText={()=>setActive('文本')}/></ToolRails>;
 if(id==='resource-navigation')return <ToolRails><ResourceNavigation items={[["连接设备","0847f.svg"],["上传素材","21875.svg"],["生成图片","lucide/rail-image-plus.svg"],["文字","lucide/case-sensitive.svg"],["素材","24491.svg"],["模板","lucide/rail-sticker.svg"],["纹理","24491.svg"],["资产","lucide/folder-open.svg"],["图层","b8753.svg"]]} value={active} onSelect={setActive}/></ToolRails>;
 if(id==='drawing-tools')return <ToolRails><DrawingTools onUpload={action} onAiImage={action} selectedNav={active} toolMenu={menu} onMenu={setMenu} moveMode={move} shapeMode={shape} moveOptions={[{value:'move',label:'移动',icon:'47845.svg',shortcut:'V'},{value:'hand',label:'抓手',icon:'a015b.svg',shortcut:'H'}]} shapeOptions={[{value:'矩形',label:'矩形',icon:'7e649.svg',shortcut:'R'},{value:'圆形',label:'圆形',icon:'e9d81.svg',shortcut:'O'},{value:'多边形',label:'多边形',icon:'c4e84.svg',shortcut:'P'},{value:'星形',label:'星形',icon:'22bbb.svg',shortcut:'S'}]} onMove={v=>{setMove(v);setActive('移动')}} onShape={v=>{setShape(v);setActive('矩形')}} onText={()=>setActive('文本')}/></ToolRails>;
 if(id==='text-toolbar')return <TextToolbarDemo multiple={false} notify={onAction}/>;
 if(id==='image-toolbar'&&variant==='混合编组')return <GroupToolbarDemo/>;
 if(id==='image-toolbar'&&variant==='混合对象')return <MixedToolbarDemo notify={onAction}/>;
 if(id==='image-toolbar'&&(variant==='单个矢量'||variant==='多个矢量'))return <VectorToolbarDemo multiple={variant==='多个矢量'} notify={onAction}/>;
 if(id==='image-toolbar'&&(variant==='单个文本'||variant==='多个文本'))return <TextToolbarDemo multiple={variant==='多个文本'} notify={onAction}/>;
 if(id==='image-toolbar'&&(variant==='多个图片'||variant==='图片群组'))return <MultiToolbarDemo grouped={variant==='图片群组'} notify={onAction}/>;
 if(id==='image-toolbar')return <ImageToolbarDemo variant={variant} notify={onAction} overview={overview}/>;
 if(id==='floating-surface')return <FloatingSurface size={variant==='小型菜单'?'sm':variant==='大型卡片'?'lg':'md'} elevation={variant==='无投影'?'none':variant==='高层投影'?'high':variant==='小型菜单'?'low':'medium'} heading={variant==='有标题'?'浮层标题':undefined} style={{width:240,display:'flex',flexDirection:'column'}}><div style={{fontSize:12,padding:8}}>内容与操作区域</div><Button onClick={action}>示例操作</Button></FloatingSurface>;
 if(id==='side-panel')return <SidePanel title="素材面板" subtitle={variant==='有副标题'?'上传、整理并选择要添加到画布的素材':undefined} onClose={action} scrollable={variant==='滚动内容'} actions={variant==='多个按钮'?<><button aria-label="管理素材" onClick={action}><PanelIcon name="manage"/></button><button aria-label="更多操作" onClick={action}><PanelIcon name="more"/></button></>:undefined}>{Array.from({length:variant==='滚动内容'?18:3},(_,i)=><div key={i} style={{flexShrink:0,padding:16,borderRadius:8,background:'#f5f6f8',fontSize:12}}>内容区 {i+1}</div>)}</SidePanel>;
 if(id==='print-settings')return <PrintSettings width={number} height={second} setWidth={setNumber} setHeight={setSecond} align={segment} setAlign={setSegment} contour={checked} setContour={setChecked} material={material} setMaterial={setMaterial} color={color} setColor={setColor} quality={value} setQuality={setValue} wis={wis} setWis={setWis} onDevice={action} onCamera={action} onPreview={action} onPrint={action} onAddImage={action} notify={onAction}/>;
 if(id==='properties')return <ImageProperties image={selection} plateWidth={22} plateHeight={22} onCommit={()=>render(v=>v+1)} onBack={action}/>;
 if(id==='upload')return <UploadPanel demo initialManaging={variant==='管理'} initialDragging={variant==='拖放'} onClose={action} onAdd={action}/>;
 if(id==='ai-conversation')return <div style={{padding:24,fontSize:14}}>思考 → 搜索 → 生成 → 回答</div>;
 if(id==='ai')return <AiImagePanel open initialView={variant} onClose={action} onAddImage={action}/>;
 if(id==='text')return <TextPanel initialCategory={variant==='全部'?'纹理标题':''} onClose={action} onAddText={action} onAddArtwork={action}/>;
 if(id==='template')return <TemplatePanel initialQuery={variant==='搜索'?'咖啡':variant==='空状态'?'不存在的模板':''} onClose={action} onAddTemplate={action}/>;
 if(id==='texture')return <TexturePanel initialTab={variant==='浮雕占位'?'浮雕纹理':'图案纹理'} initialQuery={variant==='搜索'?'大理石':''} onClose={action} onAddTexture={action}/>;
 if(id==='material')return <MaterialPanel initialTab={variant==='贴纸占位'?'贴纸':'形状'} onClose={action} onAddShape={action}/>;
 return <ToolRails><nav className="rail">{[['移动','47845.svg'],['上传','21875.svg'],['文字','8db56.svg'],['模板','lucide/rail-sticker.svg']].map(([label,file])=><IconButton key={label} label={label} tooltip={label} file={file} active={active===label} onClick={()=>setActive(label)}/>)}</nav></ToolRails>;
}

function SearchDemo({initial}:{initial:string}){const [query,setQuery]=useState(initial);return <SearchField label="示例搜索" value={query} onValue={setQuery}/>;}

function ImageToolbarDemo({variant,notify,overview=false}:{variant:string;notify:(s:string)=>void;overview?:boolean}){const [image,setImage]=useState<FabricImage|null>(null);useEffect(()=>{let live=true;const canvas=new StaticCanvas(undefined,{width:670,height:466});FabricImage.fromURL('/assets/works/uvpinter/components/assets/cb014.png').then(img=>{if(!live)return;canvas.add(img);setImage(img)});return()=>{live=false;void canvas.dispose()}},[]);return <div className="demo-image-toolbar">{image?<ImageToolbar image={image} initialPanel={['调整','更多'].includes(variant)?variant:''} onCommit={()=>notify('已更新演示图片')} onDuplicate={()=>notify('复制已触发 · 仅作用于预览')} onDelete={()=>notify('删除已触发 · 仅作用于预览')} notify={notify}/>:<span>正在加载图片…</span>}{image&&!overview&&<SelectedObjectPreview object={image}/>}</div>}

function MultiToolbarDemo({grouped,notify}:{grouped:boolean;notify:(s:string)=>void}){const [selection,setSelection]=useState<Group|ActiveSelection|null>(null);useEffect(()=>{let live=true;const c=new Canvas(undefined,{width:670,height:466});Promise.all([FabricImage.fromURL('/assets/works/uvpinter/components/assets/cb014.png'),FabricImage.fromURL('/assets/works/uvpinter/components/assets/cf6df.png')]).then(items=>{if(!live)return;items.forEach((o,i)=>{o.scaleToWidth(120);o.set({left:i*160,top:20})});if(grouped){const g=new Group(items);c.add(g);setSelection(g)}else{c.add(...items);setSelection(new ActiveSelection(items,{canvas:c}))}});return()=>{live=false;void c.dispose()}},[grouped]);return <div className="demo-image-toolbar">{selection&&<MultiImageToolbar selection={selection} onCommit={()=>notify('已更新预览对象')} onGroup={()=>{const c=selection.canvas;if(!c)return;if(selection instanceof ActiveSelection){const items=selection.getObjects();c.discardActiveObject();c.remove(...items);const g=new Group(items);c.add(g);setSelection(g)}else{const items=selection.removeAll();c.remove(selection);c.add(...items);setSelection(new ActiveSelection(items,{canvas:c}))}notify('已切换群组状态') }}/ >}{selection&&<SelectedObjectPreview object={selection}/>}</div>}

function TextToolbarDemo({multiple,notify}:{multiple:boolean;notify:(s:string)=>void}){const [object,setObject]=useState<IText|Group|null>(null);useEffect(()=>{const c=new Canvas(undefined,{width:670,height:466});const items=[new IText('示例文字',{fontFamily:'Arial',fontSize:32}),...(multiple?[new IText('第二段文字',{left:180,top:80,fontFamily:'Arial',fontSize:32})]:[])];c.add(...items);setObject(multiple?new ActiveSelection(items,{canvas:c}):items[0]);return()=>{void c.dispose()}},[multiple]);return <div className="demo-image-toolbar">{object&&<TextToolbar object={object} onCommit={()=>notify('已更新演示文字')} onGroup={()=>{const c=object.canvas;if(!c||!(object instanceof Group))return;const items=object.getObjects();c.discardActiveObject();if(object instanceof ActiveSelection){c.remove(...items);const g=new Group(items);c.add(g);setObject(g)}else{object.removeAll();c.remove(object);c.add(...items);setObject(new ActiveSelection(items,{canvas:c}))}}}/ >}{object&&<SelectedObjectPreview object={object}/>}</div>}

function VectorToolbarDemo({multiple,notify}:{multiple:boolean;notify:(s:string)=>void}){const [object,setObject]=useState<Rect|Group|null>(null);useEffect(()=>{const c=new Canvas(undefined,{width:670,height:466});const items=[new Rect({left:20,top:20,width:100,height:100,fill:'#00aeff'}),...(multiple?[new Rect({left:70,top:70,width:100,height:100,fill:'#65a65a'})]:[])];c.add(...items);setObject(multiple?new ActiveSelection(items,{canvas:c}):items[0]);return()=>{void c.dispose()}},[multiple]);return <div className="demo-image-toolbar">{object&&<VectorToolbar object={object} onCommit={()=>notify('已更新演示矢量')} notify={notify} onGroup={()=>{const c=object.canvas;if(!c||!(object instanceof ActiveSelection))return;const items=object.getObjects();c.discardActiveObject();c.remove(...items);const g=new Group(items);c.add(g);setObject(g)}}/>}{object&&<SelectedObjectPreview object={object}/>}</div>}

function MixedToolbarDemo({notify}:{notify:(s:string)=>void}){const [selection,setSelection]=useState<ActiveSelection|null>(null),[grouped,setGrouped]=useState(false);useEffect(()=>{const c=new Canvas(undefined,{width:670,height:466});const items=[new Rect({width:100,height:100,left:20,top:20,fill:'#00aeff'}),new IText('示例文字',{left:80,top:80,fontSize:32})];c.add(...items);setSelection(new ActiveSelection(items,{canvas:c}));return()=>{void c.dispose()}},[grouped]);return <div className="demo-image-toolbar">{selection&&<MixedToolbar selection={selection} onCommit={()=>notify('已更新混合对象')} onGroup={()=>{const c=selection.canvas;if(!c)return;const items=selection.getObjects();c.discardActiveObject();c.remove(...items);c.add(new Group(items));notify('已创建编组 · 预览已重置');setGrouped(v=>!v)}}/>}{selection&&<SelectedObjectPreview object={selection}/>}</div>}

function GroupToolbarDemo(){const [grouped,setGrouped]=useState(true);const object=useMemo(()=>new Group([new Rect({width:110,height:90,fill:'#00aeff'}),new IText('示例文字',{left:40,top:100,fontSize:28})]),[]);return <div className="demo-image-toolbar">{grouped?<GroupToolbar onUngroup={()=>setGrouped(false)}/>:<div style={{fontSize:12}}>已解组 <button onClick={()=>setGrouped(true)}>重置预览</button></div>}<SelectedObjectPreview object={object} selected={grouped}/></div>}

function ProjectNavigationDemo({variant,notify}:{variant:string;notify:(s:string)=>void}){const [projects,setProjects]=useState(()=>Array.from({length:variant==='单个项目'?1:variant==='多个项目'?8:3},(_,i)=>({id:i+1,name:exampleProjectNames[i]??`设计项目 ${i+1}`}))),[activeId,setActive]=useState(1);return <div style={{width:'100%',minWidth:0}}><ProjectNavigation projects={projects} activeId={activeId} onHome={()=>{}} onSelect={setActive} onClose={id=>{const rest=projects.filter(p=>p.id!==id);setProjects(rest);if(activeId===id)setActive(rest[0]?.id||0)}} onCreate={()=>{const id=Math.max(0,...projects.map(p=>p.id))+1;setProjects([...projects,{id,name:'项目'+id}]);setActive(id)}}/></div>}

function ProcessModeDemo({variant}:{variant:string}){const [mode,setMode]=useState(variant==='混合状态'?'混合':variant==='选中'?'平面堆高':'平面');return <div style={{width:260}}><ProcessModeControl value={mode} onValue={setMode} disabled={variant==='禁用'}/></div>}

function ConfirmDialogDemo({ordinary}:{ordinary:boolean}){const [open,setOpen]=useState(false),[done,setDone]=useState(false);return <div><Button onClick={()=>{setOpen(true);setDone(false)}}>{ordinary?'打开确认弹窗':'清空画板'}</Button><ConfirmDialog open={open} title={ordinary?'确认操作？':'清空画板？'} description={ordinary?'确认后执行此操作。':'将移除当前项目中的所有对象。清空后可以通过撤销恢复。'} confirmLabel={ordinary?'确认':'清空画板'} danger={!ordinary} onCancel={()=>setOpen(false)} onConfirm={()=>{setOpen(false);setDone(true)}}/>{done&&<Toast message={ordinary?'操作完成':'画板已清空'} kind="success" showClose={false} onClose={()=>setDone(false)}/>}</div>}

function SelectedObjectPreview({object,selected=true}:{object:FabricObject;selected?:boolean}){const [src,setSrc]=useState('');useEffect(()=>{let frame=0;const update=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{try{setSrc(object.toDataURL({multiplier:1,enableRetinaScaling:false}))}catch{}})};update();object.canvas?.on('after:render',update);return()=>{cancelAnimationFrame(frame);object.canvas?.off('after:render',update)}},[object]);return <div className="demo-selected-object-area"><div className={'demo-selected-object'+(selected?' is-selected':'')}>{src&&<img src={src} alt="对应的选中对象预览"/>}{selected&&<>{['tl','tr','bl','br'].map(c=><i key={c} className={c}/>)}</>}</div></div>}
