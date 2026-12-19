import {AiCanvasGenerator,isAiGenerator} from './AiCanvasGenerator';
import {ConfirmDialog} from './ui/ConfirmDialog';
import {Toast,type ToastKind} from './ui/Toast';
import {FloatingSurface} from './ui/FloatingSurface';
import {ToolbarMotion} from './ui/ToolbarMotion';
import {useDrawingTool} from './useDrawingTool';
import {ProjectNavigation,exampleProjectNames} from './ui/ProjectNavigation';
import {GroupToolbar} from './GroupToolbar';
import {MixedToolbar} from './MixedToolbar';
import {VectorToolbar,isVectorObject} from './VectorToolbar';
import {TextToolbar,textObjects} from './TextToolbar';
import {PrintRegions} from './PrintRegions';
import {MultiImageToolbar} from './MultiImageToolbar';
import {ResourceNavigation,DrawingTools} from './ui/EditorRails';
import {LayerPanel} from './LayerPanel';
import {initTheme} from './ui/theme';
import {PrintSettings} from './PrintSettings';
import {Icon,IconButton as IB,SelectField} from './ui/controls';
import React, {useEffect, useLayoutEffect, useRef, useState, lazy, Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import {config, Group, ActiveSelection, Canvas, StaticCanvas, Point, Rect, Circle, Polygon, IText, Textbox, FabricImage, FabricObject} from 'fabric';
import './style.css';
import {ObjectContextMenu} from './ObjectContextMenu';
import {useObjectActions} from './useObjectActions';
import {MaterialPanel} from './MaterialPanel';
import {createMaterialShape} from './materialShapes';
import {TexturePanel} from './TexturePanel';
import {TemplatePanel} from './TemplatePanel';
import {TextPanel} from './TextPanel';
import {UploadPanel} from './UploadPanel';
import {objectFromUpload,readUploadFile,saveUploadedAsset,type UploadAsset} from './uploadAssets';
import {ImageProperties} from './ImageProperties';
import {ImageToolbar} from './ImageToolbar';
import {ToolPicker} from './ToolPicker';
import {ToolRails} from './ToolRails';
import {configureSelection} from './selectionControls';
config.NUM_FRACTION_DIGITS=8;
FabricObject.customProperties=[...FabricObject.customProperties,'aiGenerator','generationSize','inPrintFrame'];
const isImageSelection=(object:FabricObject|null):object is ActiveSelection|Group=>object instanceof Group&&object.getObjects().length>0&&object.getObjects().every(item=>item instanceof FabricImage||(item instanceof Group&&isImageSelection(item)));
const isMixedGroup=(o:FabricObject|null):o is Group=>o instanceof Group&&!(o instanceof ActiveSelection)&&!isImageSelection(o)&&!isVectorObject(o)&&textObjects(o).length===0;
const isMixedSelection=(o:FabricObject|null):o is ActiveSelection=>o instanceof ActiveSelection&&!isImageSelection(o)&&!isVectorObject(o)&&textObjects(o).length===0;
const AiImagePanel=lazy(()=>import('./AiImagePanel'));
const A='/assets/works/uvpinter/components/assets/';
type Project={id:number,name:string,scene:string,hasHadContent?:boolean};
const emptyScene=JSON.stringify({version:'6.9.0',objects:[],background:'white'});
const initialProjects=()=>{try{const p=JSON.parse(localStorage.getItem('uv-projects-v1')||'null');if(Array.isArray(p)&&p.length&&p.every(x=>typeof x.scene==='string'&&typeof x.id==='number'&&typeof x.name==='string'))return p.map((project:Project)=>({...project,name:project.name===`项目${project.id}`?(exampleProjectNames[project.id-1]??`设计项目 ${project.id}`):project.name})) as Project[]}catch{}return Array.from({length:5},(_,i)=>({id:i+1,name:exampleProjectNames[i]??`设计项目 ${i+1}`,scene:emptyScene}))};
function App(){
 const [aiDock,setAiDock]=useState(true);
 const [aiOpen,setAiOpen]=useState(false),[aiLoaded,setAiLoaded]=useState(false);
 const openAiImage=()=>{setPanel('');setSelectedNav('生成图片');setDrawingMode('');const placeholder=new Rect({width:220,height:220,fill:'#e1e3e6',stroke:'#b9bec5',strokeWidth:1});Object.assign(placeholder,{aiGenerator:true});add(placeholder,new Point(335,160))};
 const openAiPanel=()=>{setAiDock(true);setAiLoaded(true);setAiOpen(true);setPanel('');setSelectedNav('AI 对话')};
 const canvasEl=useRef<HTMLCanvasElement>(null),canvas=useRef<Canvas|null>(null),upload=useRef<HTMLInputElement>(null);
 const stage=useRef<HTMLDivElement>(null),board=useRef<HTMLDivElement>(null),fitViewport=useRef<(()=>void)|null>(null);
 const [view,setView]=useState({x:0,y:0,scale:1});
 const projectsRef=useRef<Project[]>(initialProjects()),current=useRef(projectsRef.current[0].id),history=useRef<string[]>([]),cursor=useRef(0),loading=useRef(false);
 const [projects,setProjects]=useState(projectsRef.current),[active,setActive]=useState(current.current),[objects,setObjects]=useState<FabricObject[]>([]),[selected,setSelected]=useState<FabricObject|null>(null),[revision,setRevision]=useState(0);
 const [railMoving,setRailMoving]=useState(false);const railFirstRender=useRef(true);
 const [toolMenu,setToolMenu]=useState('');const [drawingMode,setDrawingMode]=useState('');
 const [moveMode,setMoveMode]=useState('move'),[shapeMode,setShapeMode]=useState('矩形'),[pan,setPan]=useState({x:0,y:0}),[panning,setPanning]=useState(false),[spacePan,setSpacePan]=useState(false);
 const panDrag=useRef<{x:number;y:number;startX:number;startY:number}|null>(null);
 const [selectedNav,setSelectedNav]=useState('移动');
 const [zoom,setZoom]=useState(1),[panel,setPanel]=useState(''),[modal,setModal]=useState(''),[preview,setPreview]=useState(''),[toast,setToast]=useState('');
 const [material,setMaterial]=useState('亚克力'),[quality,setQuality]=useState('标准'),[wis,setWis]=useState('0.2'),[color,setColor]=useState('#ffffff'),[align,setAlign]=useState('自动'),[contour,setContour]=useState(false),[width,setWidth]=useState(22),[height,setHeight]=useState(22),[prompt,setPrompt]=useState(''),[printing,setPrinting]=useState(0),[restoring,setRestoring]=useState(false);
 const [toastKind,setToastKind]=useState<ToastKind>('info'),[clearOpen,setClearOpen]=useState(false);
 const notify=(s:string,kind:ToastKind='info')=>{setToastKind(kind);setToast(s)};

 const [canvasHasObjects,setCanvasHasObjects]=useState(false);

 const textboxesInScene=(scene:string)=>{const data=JSON.parse(scene);const convert=(objects:any[])=>{for(const object of objects){if(typeof object.type==='string'&&object.type.toLowerCase().replace('-','')==='itext')object.type='Textbox';if(Array.isArray(object.objects))convert(object.objects)}};if(Array.isArray(data.objects))convert(data.objects);return data};
 const save=()=>{const c=canvas.current;if(!c||loading.current)return;const scene=JSON.stringify(c.toJSON());projectsRef.current=projectsRef.current.map(p=>p.id===current.current?{...p,scene,hasHadContent:p.hasHadContent||c.getObjects().length>0}:p);try{localStorage.setItem('uv-projects-v1',JSON.stringify(projectsRef.current))}catch{notify('存储空间不足，请导出项目备份')}setProjects([...projectsRef.current]);};
 const assignPrintFrame=(object:FabricObject)=>{if((object as FabricObject & {aiGenerator?:boolean}).aiGenerator)return;const bounds=object.getBoundingRect();if(bounds.left<670&&bounds.top<466&&bounds.left+bounds.width>0&&bounds.top+bounds.height>0)(object as FabricObject & {inPrintFrame?:boolean}).inPrintFrame=true};
 const sync=()=>{const c=canvas.current;if(!c)return;c.getObjects().forEach(assignPrintFrame);setObjects([...c.getObjects()]);setSelected(c.getActiveObject()||null);setRevision(x=>x+1)};
 const numberDrag=useRef(false),numberDragCommitted=useRef(false);
 useEffect(()=>{const start=()=>{numberDrag.current=true;numberDragCommitted.current=false};const end=()=>{numberDrag.current=false;numberDragCommitted.current=false};document.addEventListener('number-drag-start',start);document.addEventListener('number-drag-end',end);return()=>{document.removeEventListener('number-drag-start',start);document.removeEventListener('number-drag-end',end)}},[]);
 const commit=()=>{if(loading.current)return;const c=canvas.current;if(!c)return;history.current=history.current.slice(0,cursor.current+1);c.getObjects().forEach(assignPrintFrame);const scene=JSON.stringify(c.toJSON());if(numberDrag.current&&numberDragCommitted.current)history.current[cursor.current]=scene;else{history.current.push(scene);cursor.current=history.current.length-1;if(numberDrag.current)numberDragCommitted.current=true}sync();save()};
 const objectActions=useObjectActions(canvas,commit,notify);
 useEffect(()=>{const c=new Canvas(canvasEl.current!,{backgroundColor:'transparent',preserveObjectStacking:true,selectionColor:'rgba(0,174,255,.08)',selectionBorderColor:'#00aeff'});canvas.current=c;const cleanupSelection=configureSelection(c);
 c._renderObjects=(ctx,items)=>{for(const item of items){if(!item)continue;if((item as FabricObject & {inPrintFrame?:boolean}).inPrintFrame){ctx.save();ctx.beginPath();ctx.rect(0,0,670,466);ctx.clip();item.render(ctx);ctx.restore()}else item.render(ctx)}};
 const fit=()=>{if(!stage.current||!board.current)return;const surface=stage.current.getBoundingClientRect(),plate=board.current.getBoundingClientRect();const scale=plate.width/670;const x=plate.left-surface.left+scale,y=plate.top-surface.top+scale;const w=stage.current.clientWidth,h=stage.current.clientHeight;if(c.width!==w||c.height!==h)c.setDimensions({width:w,height:h});c.setViewportTransform([scale,0,0,scale,x,y]);setView(previous=>previous.x===x&&previous.y===y&&previous.scale===scale?previous:{x,y,scale})};
 fitViewport.current=fit;const observer=new ResizeObserver(fit);if(stage.current)observer.observe(stage.current);if(board.current)observer.observe(board.current);fit();
 loading.current=true;c.loadFromJSON(textboxesInScene(projectsRef.current[0].scene)).then(()=>{c.backgroundColor='transparent';c.requestRenderAll();loading.current=false;history.current=[JSON.stringify(c.toJSON())];cursor.current=0;sync()});
 const updateCanvasOccupancy=()=>setCanvasHasObjects(c.getObjects().length>0);
 const stopWatchingAdds=c.on('object:added',updateCanvasOccupancy);
 const stopWatchingRemovals=c.on('object:removed',updateCanvasOccupancy);
 c.on('object:moving',event=>{if(event.target)assignPrintFrame(event.target);sync()});c.on('object:scaling',sync);c.on('object:rotating',sync);c.on('object:modified',commit);c.on('text:changed',commit);c.on('selection:created',sync);c.on('selection:updated',sync);c.on('selection:cleared',sync);
 return()=>{stopWatchingAdds();stopWatchingRemovals();observer.disconnect();fitViewport.current=null;cleanupSelection();canvas.current=null;void c.dispose()};},[]);
 useEffect(()=>{const element=stage.current;if(!element)return;const wheel=(event:WheelEvent)=>{event.preventDefault();const delta=event.deltaMode===1?event.deltaY*16:event.deltaMode===2?event.deltaY*element.clientHeight:event.deltaY;setZoom(current=>Math.max(.25,Math.min(4,Math.round(current*Math.exp(-delta*.0015)*1000)/1000)))};element.addEventListener('wheel',wheel,{passive:false});return()=>element.removeEventListener('wheel',wheel)},[]);
 useLayoutEffect(()=>{if(railFirstRender.current){railFirstRender.current=false;return}if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;setToolMenu('');setRailMoving(true);const timer=setTimeout(()=>setRailMoving(false),380);return()=>clearTimeout(timer)},[aiOpen,aiDock]);
 useLayoutEffect(()=>{fitViewport.current?.()},[pan,zoom,aiOpen,aiDock]);
 useLayoutEffect(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;let frame=0;const start=performance.now();const follow=()=>{fitViewport.current?.();if(performance.now()-start<400)frame=requestAnimationFrame(follow)};frame=requestAnimationFrame(follow);return()=>cancelAnimationFrame(frame)},[aiOpen,aiDock]);


 const undo=async(dir:number)=>{const c=canvas.current;const i=cursor.current+dir;if(!c||loading.current||i<0||i>=history.current.length)return;loading.current=true;setRestoring(true);try{await c.loadFromJSON(textboxesInScene(history.current[i]));cursor.current=i;c.backgroundColor='transparent';c.requestRenderAll();sync()}finally{loading.current=false;setRestoring(false)}save()};
 const switchProject=async(id:number)=>{setDrawingMode('');if(id===current.current||loading.current)return;save();const c=canvas.current;if(!c)return;loading.current=true;setRestoring(true);try{await c.loadFromJSON(textboxesInScene(projectsRef.current.find(p=>p.id===id)!.scene));current.current=id;setActive(id);history.current=[JSON.stringify(c.toJSON())];cursor.current=0;c.backgroundColor='transparent';c.requestRenderAll();sync()}finally{loading.current=false;setRestoring(false)}};
 const newProject=()=>{if(loading.current)return;const id=Math.max(...projectsRef.current.map(x=>x.id))+1;projectsRef.current=[...projectsRef.current,{id,name:`未命名项目 ${id}`,scene:emptyScene}];setProjects([...projectsRef.current]);void switchProject(id)};
 const closeProject=async(id:number)=>{if(loading.current)return;if(projectsRef.current.length===1){notify('请至少保留一个项目');return}if(current.current===id)await switchProject(projectsRef.current.find(p=>p.id!==id)!.id);projectsRef.current=projectsRef.current.filter(p=>p.id!==id);setProjects([...projectsRef.current]);save()};
 const add=(o:FabricObject,position?:Point)=>{const c=canvas.current;if(!c||loading.current)return;c.add(o);o.setPositionByOrigin(position||new Point(335,233),'center','center');o.setCoords();c.setActiveObject(o);c.requestRenderAll();commit()};

 const chooseMove=(mode:string)=>{setDrawingMode('');setMoveMode(mode);setSelectedNav('移动');setToolMenu('');canvas.current?.discardActiveObject();canvas.current?.requestRenderAll();sync()};
 const armDrawing=(mode:string)=>{setDrawingMode(mode);setSelectedNav(mode==='text'?'文本':'矩形');setMoveMode('move');setToolMenu('');setPanel('');setAiOpen(false);canvas.current?.discardActiveObject();canvas.current?.requestRenderAll();sync()};
 const addShape=(shape:string)=>{setShapeMode(shape);armDrawing(shape)};
 useDrawingTool(canvas,drawingMode,commit,()=>{setDrawingMode('');setSelectedNav('移动')});
 const moveOptions=[{value:'move',label:'移动',icon:'47845.svg',shortcut:'V'},{value:'hand',label:'抓手',icon:'a015b.svg',shortcut:'H'}];
 const shapeOptions=[{value:'矩形',label:'矩形',icon:'7e649.svg',shortcut:'R'},{value:'圆形',label:'圆形',icon:'e9d81.svg',shortcut:'O'},{value:'多边形',label:'多边形',icon:'c4e84.svg',shortcut:'P'},{value:'星形',label:'星形',icon:'22bbb.svg',shortcut:'S'}];
 const addText=()=>{setMoveMode('move');add(new Textbox('双击编辑文字',{width:160,fontFamily:'HarmonyOS Sans SC, PingFang SC, sans-serif',fontSize:32,fill:'#191a1a'}))};
 const addImage=async(src:string,position?:Point)=>{try{const img=await FabricImage.fromURL(src);img.scale(Math.min(300/img.width,280/img.height));add(img,position);setPanel('')}catch{notify('图片无法读取，请选择 PNG、JPG 或 WebP 图片')}};
 const addUpload=async(asset:UploadAsset,position?:Point)=>{try{const object=await objectFromUpload(asset);add(object,position)}catch(error){notify(error instanceof Error?error.message:'素材无法读取')}};
 const loadFile=async(file?:File,position?:Point)=>{if(!file)return;try{const asset=await readUploadFile(file);await saveUploadedAsset(asset);await addUpload(asset,position)}catch(error){notify(error instanceof Error?error.message:'素材无法读取')}};
 const remove=()=>{const c=canvas.current;if(!c)return;c.remove(...c.getActiveObjects());c.discardActiveObject();c.requestRenderAll();commit()};
 const clearBoard=()=>{const c=canvas.current;if(!c||loading.current){setClearOpen(false);notify('清空失败，请稍后重试','error');return}try{setDrawingMode('');c.discardActiveObject();c.remove(...c.getObjects());c.requestRenderAll();commit();setClearOpen(false);notify('画板已清空','success')}catch{setClearOpen(false);notify('清空失败，请重试','error')}};
 const duplicate=async()=>{await objectActions.execute('duplicate')};
 const change=(props:Record<string,unknown>)=>{if(!selected)return;selected.set(props);selected.setCoords();canvas.current?.requestRenderAll();commit()};
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if((e.target as HTMLElement).closest('input,textarea,select')||(canvas.current?.getActiveObject() as IText)?.isEditing)return;if(objectActions.keyAction(e))return;if(!(e.metaKey||e.ctrlKey||e.altKey)&&!e.repeat){const k=e.key.toLowerCase();if(k==='v'||k==='h'){e.preventDefault();chooseMove(k==='h'?'hand':'move')}const shapes:Record<string,string>={r:'矩形',o:'圆形',p:'多边形',s:'星形'};if(shapes[k]){e.preventDefault();addShape(shapes[k])}if(k==='t'){e.preventDefault();armDrawing('text')}if(e.code==='Space'&&!(e.target as HTMLElement).closest('button,[role=menu]')){e.preventDefault();setSpacePan(true)}}if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();remove()}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();void undo(e.shiftKey?1:-1)}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='d'){e.preventDefault();void duplicate()}};const release=(e:KeyboardEvent)=>{if(e.code==='Space')setSpacePan(false)};const blur=()=>{setSpacePan(false);panDrag.current=null;setPanning(false)};window.addEventListener('keydown',key);window.addEventListener('keyup',release);window.addEventListener('blur',blur);return()=>{window.removeEventListener('keydown',key);window.removeEventListener('keyup',release);window.removeEventListener('blur',blur)}},[]);
 const showPreview=async(mode='预览')=>{const c=canvas.current;if(!c||!objects.length){notify('请先在打印版中添加素材');return}const snapshot=new StaticCanvas(document.createElement('canvas'),{width:670,height:466,enableRetinaScaling:false});try{await snapshot.loadFromJSON(c.toJSON());snapshot.backgroundColor='white';snapshot.renderAll();setPreview(snapshot.toDataURL({format:'png',multiplier:2}));setModal(mode)}catch{notify('预览生成失败，请重试')}finally{void snapshot.dispose()}};
 const download=(url:string,name:string)=>{const a=document.createElement('a');a.href=url;a.download=name;a.click()};
 const exportProject=()=>{save();download(URL.createObjectURL(new Blob([JSON.stringify({project:projectsRef.current.find(p=>p.id===current.current),settings:{material,quality,wis,color,width,height,align,contour}},null,2)],{type:'application/json'})),'uv-project.json');notify('项目已导出')};
 const nav=[['连接设备','0847f.svg'],['上传素材','21875.svg'],['生成图片','lucide/rail-image-plus.svg'],['文字','lucide/case-sensitive.svg'],['素材','24491.svg'],['模板','lucide/rail-sticker.svg'],['纹理','24491.svg'],['资产','lucide/folder-open.svg'],['图层','b8753.svg']];
 return <div className="app" data-revision={revision}>
 <ProjectNavigation projects={projects} activeId={active} busy={restoring} onHome={()=>{}} onSelect={id=>void switchProject(id)} onClose={id=>void closeProject(id)} onCreate={newProject}/>
 <main><section className={'workspace '+(aiOpen&&aiDock?'ai-chat-open ':'')+((moveMode==='hand'||spacePan)?'hand-mode ':'')+(panning?'is-panning':'')}
 onPointerDownCapture={e=>{if(!(moveMode==='hand'||spacePan)||e.button!==0||(e.target as HTMLElement).closest('button,input,select,textarea,nav,aside,.object-toolbar,.image-toolbar,.view-controls,.tool-rails'))return;e.preventDefault();e.stopPropagation();panDrag.current={x:e.clientX,y:e.clientY,startX:pan.x,startY:pan.y};e.currentTarget.setPointerCapture(e.pointerId);setPanning(true)}}
 onPointerMoveCapture={e=>{const drag=panDrag.current;if(!drag)return;e.preventDefault();e.stopPropagation();setPan({x:drag.startX+e.clientX-drag.x,y:drag.startY+e.clientY-drag.y})}}
 onPointerUpCapture={e=>{if(!panDrag.current)return;panDrag.current=null;setPanning(false);e.stopPropagation();if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)}}
 onPointerCancel={()=>{panDrag.current=null;setPanning(false)}} onLostPointerCapture={()=>{panDrag.current=null;setPanning(false)}}
 onContextMenuCapture={e=>{if((e.target as HTMLElement).closest('.workspace-canvas'))objectActions.openMenu(e)}}
 onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const asset=e.dataTransfer.getData('application/x-uv-asset');if(asset){try{const parsed=JSON.parse(asset) as UploadAsset;if((parsed.kind==='image'||parsed.kind==='svg')&&typeof parsed.src==='string')void addUpload(parsed,canvas.current?.getScenePoint(e.nativeEvent))}catch{notify('素材无法读取')}}else void loadFile(e.dataTransfer.files[0],canvas.current?.getScenePoint(e.nativeEvent))}}>
 {(['资产','文字','模板','纹理','素材'].includes(panel))&&<div className="resource-panel-shell" aria-hidden="true"/>}
 <div className={'plate-position'+(zoom<=.35?' plate-compact':'')} style={{translate:`${pan.x+(aiOpen&&aiDock?220:0)}px ${pan.y}px`,width:670*zoom+25*(zoom<=.35?0:1),height:466*zoom+43*(zoom<=.35?0:1),'--plate-frame-scale':zoom<=.35?0:1} as React.CSSProperties}><div className="plate"><span className="plate-name">标准打印版</span><div ref={board} className="canvas-holder"/></div></div>
 <div ref={stage} className="workspace-canvas"><canvas ref={canvasEl}/></div>
 {!restoring&&!canvasHasObjects&&!projects.find(p=>p.id===active)?.hasHadContent&&<div className="workspace-empty" style={{left:view.x,top:view.y,transform:`scale(${view.scale})`}}><div className="empty"><Icon file="e233f.svg" size={63}/><p>把图片再放打印版中，即刻开始打印</p><div className="empty-actions"><button onClick={()=>{upload.current?.click()}}><Icon file="a6b64.svg"/>上传素材</button><button onClick={openAiImage}><Icon file="f2c08.svg"/>生成图片</button></div></div></div>}
 {aiLoaded&&<Suspense fallback={null}><AiImagePanel dock={aiDock} open={aiOpen} onClose={()=>{setAiOpen(false);setSelectedNav('移动')}} onAddImage={src=>void addImage(src)}/></Suspense>}
 <ToolRails moving={railMoving}><ResourceNavigation items={nav} value={selectedNav} onSelect={(name,i)=>{setDrawingMode('');setSelectedNav(name);if(name==='AI 对话'){if(aiOpen){setAiOpen(false);setSelectedNav('移动')}else openAiPanel();return};return name==='文字'?setPanel(panel==='文字'?'':'文字'):name==='上传素材'?(setPanel(''),upload.current?.click()):name==='生成图片'?openAiPanel():name==='连接设备'?setModal(name):setPanel(panel===name?'':name)}}/>
 <DrawingTools onUpload={()=>upload.current?.click()} onAiImage={openAiImage} selectedNav={selectedNav} toolMenu={toolMenu} onMenu={setToolMenu} moveMode={moveMode} shapeMode={shapeMode} moveOptions={moveOptions} shapeOptions={shapeOptions} onMove={chooseMove} onShape={addShape} onText={()=>armDrawing('text')}/></ToolRails>
 {selected&&isAiGenerator(selected)&&<AiCanvasGenerator key={selected.canvas?.getObjects().indexOf(selected)} object={selected} onCommit={commit} notify={notify}/>}
 {selected instanceof FabricImage&&<ImageToolbar image={selected} onCommit={commit} onDuplicate={()=>void duplicate()} onDelete={remove} notify={notify}/>}
 {isMixedGroup(selected)&&<GroupToolbar object={selected} onUngroup={()=>void objectActions.execute('group',selected)}/>}
 {isMixedSelection(selected)&&<MixedToolbar selection={selected} onCommit={commit} onGroup={()=>void objectActions.execute('group',selected)}/>}
 {selected&&!isAiGenerator(selected)&&isVectorObject(selected)&&<VectorToolbar plateWidth={width} plateHeight={height} object={selected} onCommit={commit} onGroup={()=>void objectActions.execute('group',selected)} notify={notify}/>}
 {selected&&textObjects(selected).length>0&&<TextToolbar object={selected} onCommit={commit} onGroup={()=>void objectActions.execute('group',selected)}/>}
 {isImageSelection(selected)&&<MultiImageToolbar selection={selected} onCommit={commit} onGroup={()=>void objectActions.execute('group',selected)}/>}
 {selected&&!isMixedGroup(selected)&&!isMixedSelection(selected)&&!isVectorObject(selected)&&textObjects(selected).length===0&&!(selected instanceof FabricImage)&&!(isImageSelection(selected))&&<FloatingSurface anchorObject={selected} className="object-toolbar" role="toolbar" aria-label="对象操作"><span>{selected.type==='i-text'?'文字':selected.type==='group'?'组合':selected.type==='activeselection'?'多选':selected instanceof Circle?'圆形':selected instanceof Polygon?'多边形':selected.type==='rect'?'矩形':'素材'}</span><label>颜色<input aria-label="对象颜色" type="color" value={typeof selected.fill==='string'&&selected.fill.startsWith('#')?selected.fill:'#191a1a'} onChange={e=>change({fill:e.target.value})}/></label><button onClick={()=>change({angle:((selected.angle||0)+90)%360})}>旋转 90°</button><button onClick={()=>void duplicate()}>复制</button><button onClick={remove}>删除</button></FloatingSurface>}
 {panel==='资产'&&<UploadPanel onClose={()=>{setPanel('');setSelectedNav('移动')}} onAdd={asset=>void addUpload(asset)}/>}
 {panel==='文字'&&<TextPanel onClose={()=>setPanel('')} onAddText={addText} onAddArtwork={src=>void addImage(src)}/>}
 {panel==='模板'&&<TemplatePanel onClose={()=>setPanel('')} onAddTemplate={src=>void addImage(src)}/>}
 {panel==='纹理'&&<TexturePanel onClose={()=>setPanel('')} onAddTexture={src=>void addImage(src)}/>}
 {panel==='素材'&&<MaterialPanel onClose={()=>setPanel('')} onAddShape={index=>{setMoveMode('move');add(createMaterialShape(index))}}/>}
 {panel==='图层'&&<LayerPanel objects={objects} selected={selected} revision={revision} onClose={()=>setPanel('')} onSelect={o=>{canvas.current?.setActiveObject(o);canvas.current?.requestRenderAll();sync()}} onAction={(action,o)=>void objectActions.execute(action,o)} onContext={(e,o)=>objectActions.openMenu(e,o)}/>}
 {panel&&panel!=='图层'&&panel!=='资产'&&panel!=='文字'&&panel!=='模板'&&panel!=='纹理'&&panel!=='素材'&&<aside className="resource-panel"><div className="panel-title"><strong>{panel}</strong><button aria-label="关闭面板" onClick={()=>setPanel('')}>×</button></div>{panel==='项目'?<><p className="muted">项目自动保存在当前浏览器中</p>{projects.map(p=><button className="project-row" key={p.id} onClick={()=>{void switchProject(p.id);setPanel('')}}>{p.name}<span>{p.id===active?'当前项目':'打开 →'}</span></button>)}<button className="wide" onClick={newProject}>＋ 新建项目</button><button className="wide" onClick={exportProject}>导出当前项目 JSON</button></>:panel==='图层'||panel==='素材编辑'?<><p className="muted">从上到下显示图层，选择后可编辑</p>{objects.length===0?<p className="muted">打印版中还没有素材</p>:[...objects].reverse().map((o,i)=><div className="layer-row" key={i} onContextMenu={e=>objectActions.openMenu(e,o)}><button onClick={()=>{canvas.current?.setActiveObject(o);canvas.current?.requestRenderAll();sync()}}>{o.type==='i-text'?'T  '+(o as IText).text:o.type==='rect'?'□  矩形':o.type==='group'?'▤  组合':o instanceof Circle?'○  圆形':o instanceof Polygon?'△  多边形':'▧  图片'} {selected===o?'✓':''}</button><button title={o.visible?'隐藏素材':'显示素材'} aria-label={o.visible?'隐藏素材':'显示素材'} onClick={()=>void objectActions.execute('visibility',o)}>{o.visible?'◉':'○'}</button><button title={o.lockMovementX?'解锁素材':'锁定素材'} aria-label={o.lockMovementX?'解锁素材':'锁定素材'} onClick={()=>void objectActions.execute('lock',o)}>{o.lockMovementX?'锁':'◇'}</button><button title="上移一层" onClick={()=>{canvas.current?.bringObjectForward(o);commit();canvas.current?.requestRenderAll()}}>↑</button><button title="下移一层" onClick={()=>{canvas.current?.sendObjectBackwards(o);commit();canvas.current?.requestRenderAll()}}>↓</button></div>)}</>:<><p className="muted">{panel==='纹理'?'选择色块，为打印版添加纹理底色':'点击素材添加到打印版'}</p><div className="asset-grid">{panel==='纹理'?['#e9d7bf','#d8ecf3','#f6cfcc','#e1ddf0'].map(fill=><button key={fill} style={{background:fill}} aria-label={`添加 ${fill} 色块`} onClick={()=>add(new Rect({width:300,height:260,fill}))}/>):['cf6df.png','cb014.png'].map(file=><button key={file} aria-label="添加示例素材" onClick={()=>void addImage(A+file)}><img alt="示例素材" src={A+file}/></button>)}</div><button className="wide" onClick={()=>{upload.current?.click()}}>上传自己的素材</button></>}</aside>}
 
 {toast&&<Toast message={toast} kind={toastKind} onClose={()=>setToast('')} style={{position:'absolute',left:view.x+335*view.scale,top:16,bottom:'auto'}}/>}
 <div className="view-controls" role="toolbar" aria-label="画布控制"><ToolbarMotion/>{(pan.x!==0||pan.y!==0)&&<IB label="归位" file="lucide/locate-fixed.svg" onClick={()=>setPan({x:0,y:0})} size={16}/>}<IB label="清空画板" file="6b332.svg" onClick={()=>setClearOpen(true)} disabled={!objects.length||restoring} size={16}/><IB label="撤销" file="82a68.svg" disabled={cursor.current===0||restoring} onClick={()=>void undo(-1)} size={16}/><IB label="重做" file="lucide/rotate-ccw.svg" disabled={cursor.current>=history.current.length-1||restoring} onClick={()=>void undo(1)} size={16}/><i/><SelectField label="画布缩放" placement="top" className="zoom-select" value={String(zoom)} onChange={e=>setZoom(Number(e.target.value))}>{![.5,.75,1,1.25,1.5].includes(zoom)&&<option value={String(zoom)}>{Math.round(zoom*100)}%</option>}{[.5,.75,1,1.25,1.5].map(v=><option key={v} value={String(v)}>{v*100}%</option>)}</SelectField><IB label="图层" tooltip="图层" file="b8753.svg" active={panel==='图层'} onClick={()=>setPanel(panel==='图层'?'':'图层')} size={16}/></div>
 <div className="ruler-horizontal">{Array.from({length:25},(_,i)=><span key={i}><img src={A+'8c3cf.svg'} alt=""/>{1000-i*50}</span>)}</div><div className="ruler-vertical">{Array.from({length:15},(_,i)=><span key={i}><img src={A+'19d2c.svg'} alt=""/>{i*50}</span>)}</div><div className="ruler-corner"/>
 </section>{selected?<ImageProperties image={selected} plateWidth={width} plateHeight={height} onCommit={commit} onBack={()=>{canvas.current?.discardActiveObject();canvas.current?.requestRenderAll();sync()}}/>:<PrintSettings regions={<PrintRegions objects={objects} revision={revision} onSelect={object=>{canvas.current?.setActiveObject(object);canvas.current?.requestRenderAll();sync()}}/>} width={width} height={height} setWidth={setWidth} setHeight={setHeight} align={align} setAlign={setAlign} contour={contour} setContour={setContour} material={material} setMaterial={setMaterial} color={color} setColor={setColor} quality={quality} setQuality={setQuality} wis={wis} setWis={setWis} onDevice={()=>setModal('连接设备')} onCamera={()=>setModal('拍摄')} onPreview={()=>showPreview()} onPrint={()=>showPreview('打印')} onAddImage={src=>void addImage(src)} notify={notify}/>}</main>
 {objectActions.menu&&canvas.current&&<ObjectContextMenu x={objectActions.menu.x} y={objectActions.menu.y} target={objectActions.menu.target} canvas={canvas.current} clipboardReady={objectActions.clipboardReady} onAction={action=>void objectActions.execute(action,objectActions.menu?.target)} onClose={()=>objectActions.setMenu(null)}/>}
 {objectActions.busy&&<div className="toast" role="status">正在生成轮廓…</div>}
 <input aria-label="替换素材文件" className="hidden" ref={objectActions.replaceInput} type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{void objectActions.replaceFile(e.target.files?.[0]);e.target.value=''}}/>
 <input aria-label="上传素材文件" ref={upload} className="hidden" type="file" multiple accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={e=>{const files=[...e.target.files||[]];void (async()=>{for(const file of files)await loadFile(file)})();e.target.value=''}}/>
 <ConfirmDialog open={clearOpen} title="清空画板？" description="将移除当前项目中的所有对象。清空后可以通过撤销恢复。" confirmLabel="清空画板" danger onCancel={()=>setClearOpen(false)} onConfirm={clearBoard}/>

 {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget&&!printing)setModal('')}}><section className="modal" role="dialog" aria-modal="true" aria-label={modal}><div className="modal-title"><h2>{modal}</h2><button aria-label="关闭弹窗" disabled={printing>0} onClick={()=>setModal('')}>×</button></div>{modal==='预览'||modal==='打印'?<><img className="print-preview" src={preview} alt="打印版预览"/><div className="preview-details"><span>{width} × {height} mm</span><span>{material} · {quality} · WIS {wis} mm</span></div>{modal==='打印'&&<p className="notice">演示打印流程 · 未连接真实设备，不会发送打印任务。</p>}{printing>0&&<div className="progress"><div style={{width:printing+'%'}}/></div>}<div className="modal-actions"><button onClick={()=>download(preview,'uv-print.png')}>导出 PNG</button>{modal==='打印'&&<button className="blue" disabled={printing>0} onClick={()=>{setPrinting(1);let p=1;const t=setInterval(()=>{p+=20;setPrinting(Math.min(p,100));if(p>=100){clearInterval(t);setTimeout(()=>{setPrinting(0);setModal('');notify('模拟打印完成，未向设备发送任务')},400)}},300)}}>{printing?'模拟打印中…':'开始模拟打印'}</button>}</div></>:modal==='生成图片'?<><p className="muted">AI 生成演示：输入想法并选择示例素材。此处未接入生成服务。</p><textarea aria-label="图片描述" value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="描述你想打印的图案，例如：一朵盛开的橙色花朵"/><div className="asset-grid">{['cf6df.png','cb014.png'].map(f=><button key={f} onClick={()=>{void addImage(A+f);setModal('');notify('已添加示例素材（非 AI 生成）')}}><img src={A+f} alt="选择此示例素材"/></button>)}</div></>:<><div className="device-large"><img src={A+'2037e.png'} alt="Glow 1"/></div><p>{modal==='拍摄'?'拍摄与自动对齐需要连接 Glow 1 摄像头。':'Glow 1'}</p><p className="muted">当前显示的是设计稿中的设备状态。此 Demo 尚未接入设备 SDK、摄像头或本地打印服务。</p></>}</section></div>}
 </div>
}
initTheme();
const Catalog=lazy(()=>import('./catalog/ComponentCatalog'));
createRoot(document.getElementById('root')!).render(location.pathname.startsWith('/components')?<Suspense fallback={<div>正在打开组件库…</div>}><Catalog/></Suspense>:<App/>);
