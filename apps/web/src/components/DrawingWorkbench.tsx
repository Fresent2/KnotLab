import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ChangeEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { Check, ChevronDown, Download, Eraser, Expand, FlipHorizontal2, Hand, MousePointer2, Pencil, Plus, Redo2, RotateCcw, Save, Undo2, Upload, X, ZoomIn, ZoomOut } from 'lucide-react';
import { analyzeDrawing, confirmDrawing, drawingFile, drawingInputKey, emptyDrawing, mirrorDrawing, parseDrawing, reconcileDrawing, reverseDrawing,
  DRAWING_LIMITS, type KnotDrawing } from '../../../../packages/geometry-engine/drawing';
import { DRAWING_EXAMPLES, makeDrawingExample } from '../../../../packages/geometry-engine/drawing-examples';
import { crossingNeighborhoodRadii } from '../../../../packages/geometry-engine/crossing-neighborhood';
import { inspectRIDisk, insertRICurl, nearestRIEdge, removeRICurl, suggestedRIRadius, type RISelection } from '../../../../packages/geometry-engine/drawing-ri';
import { DrawingRIPanel, type DrawingRIMove } from './DrawingRIPanel';
import { DrawingSeifertPanel } from './DrawingSeifertPanel';
import { DrawingFoxCertificate } from './DrawingFoxCertificate';
import { crossingSign } from '../../../../packages/knot-model/diagram';
import { useDrawingCalculation } from '../use-drawing-calculation';
import { DrawingAlexanderLedger, DrawingEncoding, DrawingJonesLedger } from './DrawingLedgers';
import './drawing.css';

const STORAGE='knotlab-drawing-v1';
const COLORS=['#6b4bc3','#168779','#bb672e','#387bbb'];
const initialView={x:0,y:0,width:8.4,height:7};
type Mode='draw'|'edit'|'insert'|'pan'|'ri';
type Panel='jones'|'alexander'|'pd'|'learn'|'ri'|'seifert';
interface Frame { drawing:KnotDrawing; reference?:string; localMove?:DrawingRIMove }
function restoredFrame():Frame {
  try { const saved=localStorage.getItem(STORAGE); if(saved){const data=JSON.parse(saved);return {drawing:parseDrawing(data.drawing??data),reference:typeof data.reference==='string'?data.reference:undefined};} }
  catch { /* A malformed storage entry never becomes a mathematical result. */ }
  return {drawing:emptyDrawing()};
}
function downloadJson(value:unknown){const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)+'\n'],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='KnotLab-custom-knot.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}

export function DrawingWorkbench({ active, example, visit=0, onInvariantInput, onInputIntent }: {
  active:boolean; example?:string; visit?:number;
  onInvariantInput?: (drawing: KnotDrawing, sourceRevision: number) => void;
  onInputIntent?: (reason: string) => void;
}) {
  const [history,setHistory]=useState<{frames:Frame[];cursor:number}>(()=>({frames:[restoredFrame()],cursor:0}));
  const [draft,setDraft]=useState<KnotDrawing>();
  const frame=history.frames[history.cursor], drawing=draft??frame.drawing;
  const [riSelection,setRISelection]=useState<RISelection>();
  const [riRadius,setRIRadius]=useState(.2);
  const [mode,setMode]=useState<Mode>('draw');
  const [component,setComponent]=useState(0);
  const [selectedPoint,setSelectedPoint]=useState<{c:number;p:number}>();
  const [selectedCrossing,setSelectedCrossing]=useState<number>();
  const [panel,setPanel]=useState<Panel>();
  const [notice,setNotice]=useState<string>();
  const [saved,setSaved]=useState(false);
  const [importing,setImporting]=useState(false);
  const [view,setView]=useState(initialView);
  const [canvasSize,setCanvasSize]=useState({width:0,height:0});
  const svg=useRef<SVGSVGElement>(null), file=useRef<HTMLInputElement>(null);
  const panelBody=useRef<HTMLDivElement>(null);
  const serial=useRef(0);
  const inputRevision=useRef(0), importSequence=useRef(0);
  const activeRef=useRef(active);activeRef.current=active;
  const lastVisit=useRef(-1);
  const drag=useRef<{kind:'point';c:number;p:number;before:KnotDrawing;current:KnotDrawing}|{kind:'pan';x:number;y:number;view:typeof initialView}|undefined>(undefined);
  const analysis=useMemo(()=>analyzeDrawing(drawing),[drawing]);
  const riDisk=useMemo(()=>riSelection?inspectRIDisk(drawing,riSelection,riRadius):undefined,[drawing,riSelection,riRadius]);
  const crossingRadii=useMemo(()=>crossingNeighborhoodRadii(
    drawing.components.map(c=>({points:c.points.map(p=>[p.x,p.y] as const),closed:c.closed})),
    analysis.crossings.map(c=>({point:c.point,branches:[c.first,c.second]}))),[drawing,analysis]);
  const pixelsPerUnit=Math.min(canvasSize.width/view.width,canvasSize.height/view.height);
  const displayScale=pixelsPerUnit||65;
  const curveWidth=Math.min(.047,3/displayScale,...crossingRadii.filter(r=>r>0));
  const unresolvedCrossing=crossingRadii.some(radius=>radius*pixelsPerUnit<5);
  const inputKey=analysis.projection?drawingInputKey(drawing,analysis.projection.diagram):undefined;
  const displayRIDisk=riDisk??(frame.localMove&&inputKey===(frame.localMove.direction==='insert'?frame.localMove.witness.afterKey:frame.localMove.witness.beforeKey)?frame.localMove.witness.disk:undefined);
  const calculation=useDrawingCalculation(drawing,inputKey,frame.reference);
  const selectedComponent=drawing.components[Math.min(component,drawing.components.length-1)];
  const points=drawing.components.reduce((sum,c)=>sum+c.points.length,0);
  const uid=(prefix:string)=>`${prefix}${Date.now().toString(36)}_${++serial.current}`;
  const toPoint=(event:{clientX:number;clientY:number})=>{
    const matrix=svg.current?.getScreenCTM();
    if(!matrix)return {x:0,y:0};
    const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
    return {x:Math.round(p.x*1e6)/1e6,y:Math.round(-p.y*1e6)/1e6};
  };
  function commit(next:KnotDrawing,reference?:string,localMove?:DrawingRIMove){
    beginInputIntent('自由绘图的模型或上下穿选择已改变。');
    setHistory(h=>{const frames=[...h.frames.slice(0,h.cursor+1),{drawing:next,reference,localMove}].slice(-80);return {frames,cursor:frames.length-1};});
    setDraft(undefined);setNotice(undefined);setSaved(false);setSelectedPoint(undefined);setRISelection(undefined);
  }
  function beginInputIntent(reason:string){
    inputRevision.current++;importSequence.current++;
    setImporting(false);
    if(calculation.busy||calculation.result||calculation.error)calculation.cancel();
    onInputIntent?.(reason);
    return importSequence.current;
  }
  function geometryEdit(next:KnotDrawing){commit(reconcileDrawing(frame.drawing,next));}
  function loadExample(id:string){
    try{commit(makeDrawingExample(id),id);setComponent(0);setSelectedCrossing(undefined);setMode('edit');setView(initialView);setNotice('已载入有明确上下穿的教学案例；可以编辑几何、反向或镜像。');}
    catch(e){setNotice(e instanceof Error?e.message:'案例载入失败。');}
  }
  useEffect(()=>{
    if(!active||lastVisit.current===visit)return;
    lastVisit.current=visit;
    if(example)loadExample(example);
  },[active,example,visit]);
  useEffect(()=>{
    try{const data=drawingFile(frame.drawing);localStorage.setItem(STORAGE,JSON.stringify({drawing:data,reference:frame.reference}));setSaved(true);}
    catch{setSaved(false);}
  },[frame]);
  useEffect(()=>{if(!active){importSequence.current++;setImporting(false);drag.current=undefined;setDraft(undefined);}},[active]);
  useEffect(()=>()=>{importSequence.current++;},[]);
  // A different ledger starts at its own beginning. Hiding this workspace for a
  // proof page does not change panel, so returning preserves the current receipt.
  useLayoutEffect(()=>{panelBody.current?.scrollTo({top:0,left:0});},[panel]);
  useEffect(()=>{
    if(!active||!svg.current)return;
    const element=svg.current,update=()=>{const {width,height}=element.getBoundingClientRect();setCanvasSize({width,height});};
    const observer=new ResizeObserver(update);observer.observe(element);update();return()=>observer.disconnect();
  },[active]);
  function moveHistory(delta:number){
    beginInputIntent('自由绘图已执行撤销或重做；请重新发送当前输入。');
    setDraft(undefined);setHistory(h=>({...h,cursor:Math.max(0,Math.min(h.frames.length-1,h.cursor+delta))}));
    setSelectedPoint(undefined);setSelectedCrossing(undefined);setNotice(undefined);setRISelection(undefined);
  }
  function closeCurve(){if(selectedComponent.points.length>=3){geometryEdit({...drawing,components:drawing.components.map((c,i)=>i===component?{...c,closed:true}:c)});setMode('edit');}}
  function appendPoint(p:{x:number;y:number}){
    if(selectedComponent.closed){setNotice('当前分支已经闭合。选择「移动点」编辑，或添加另一个分支。');return;}
    if(points>=DRAWING_LIMITS.points){setNotice(`最多 ${DRAWING_LIMITS.points} 个控制点。`);return;}
    const last=selectedComponent.points.at(-1);
    if(last&&Math.hypot(last.x-p.x,last.y-p.y)<.015)return;
    geometryEdit({...drawing,components:drawing.components.map((c,i)=>i===component?{...c,points:[...c.points,{id:uid('p'),...p}]}:c)});
  }
  function pointerDown(event:ReactPointerEvent<SVGSVGElement>){
    if(event.button!==0)return;
    const target=event.target as Element;
    if(target.closest('[data-crossing]'))return;
    event.preventDefault();
    const p=toPoint(event);
    if(mode==='ri'){
      const edge=nearestRIEdge(drawing,[p.x,p.y]);
      if(edge&&edge.distance<view.width*.045){setRISelection(edge);setRIRadius(suggestedRIRadius(drawing,edge));setPanel('ri');}
      else setNotice('请在一条实际线段附近点击，选取 RI 圆盘中心。');
      return;
    }
    if(mode==='pan'){
      drag.current={kind:'pan',x:event.clientX,y:event.clientY,view};event.currentTarget.setPointerCapture(event.pointerId);return;
    }
    const control=target.closest('[data-control]');
    if(control){const c=Number(control.getAttribute('data-c')),i=Number(control.getAttribute('data-p'));
      setSelectedPoint({c,p:i});setComponent(c);
      if(mode==='draw'&&i===0&&!drawing.components[c].closed&&drawing.components[c].points.length>=3){
        geometryEdit({...drawing,components:drawing.components.map((item,index)=>index===c?{...item,closed:true}:item)});setMode('edit');return;
      }
      if(mode==='edit'){
        beginInputIntent('已开始移动控制点；旧同图结果已撤下。取消拖动后也需要重新发送。');
        drag.current={kind:'point',c,p:i,before:drawing,current:drawing};event.currentTarget.setPointerCapture(event.pointerId);return;
      }
    }
    if(mode==='draw')appendPoint(p);
    if(mode==='insert'){
      let best:{c:number;i:number;t:number;distance:number;x:number;y:number}|undefined;
      drawing.components.forEach((c,ci)=>c.points.forEach((a,i)=>{
        if(!c.closed&&i+1===c.points.length)return;
        const b=c.points[(i+1)%c.points.length],dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;
        if(!len)return;const t=Math.max(.02,Math.min(.98,((p.x-a.x)*dx+(p.y-a.y)*dy)/len));
        const x=a.x+t*dx,y=a.y+t*dy,distance=Math.hypot(p.x-x,p.y-y);
        if(!best||distance<best.distance)best={c:ci,i,t,distance,x,y};
      }));
      if(best&&best.distance<view.width*.045&&points<DRAWING_LIMITS.points){const selected=best;
        geometryEdit({...drawing,components:drawing.components.map((c,ci)=>ci===selected.c?{...c,points:[...c.points.slice(0,selected.i+1),{id:uid('p'),x:selected.x,y:selected.y},...c.points.slice(selected.i+1)]}:c)});
        setNotice('已插入控制点。交叉涉及的线段 ID 改变，请重新确认上下穿。');
      }else setNotice('请在一条线段附近点击，以插入控制点。');
    }
  }
  function pointerMove(event:ReactPointerEvent<SVGSVGElement>){
    const action=drag.current;if(!action)return;
    if(action.kind==='pan'){
      const rect=svg.current!.getBoundingClientRect(),unit=Math.max(action.view.width/rect.width,action.view.height/rect.height);
      setView({...action.view,x:action.view.x-(event.clientX-action.x)*unit,y:action.view.y-(event.clientY-action.y)*unit});return;
    }
    const p=toPoint(event);if(Math.abs(p.x)>DRAWING_LIMITS.coordinate||Math.abs(p.y)>DRAWING_LIMITS.coordinate)return;
    const next={...action.before,components:action.before.components.map((c,ci)=>ci===action.c?{...c,points:c.points.map((v,i)=>i===action.p?{...v,...p}:v)}:c)};
    action.current=reconcileDrawing(action.before,next);setDraft(action.current);
  }
  function pointerUp(event:ReactPointerEvent<SVGSVGElement>){
    const action=drag.current;drag.current=undefined;
    if(svg.current?.hasPointerCapture(event.pointerId))svg.current.releasePointerCapture(event.pointerId);
    if(action?.kind==='point'&&action.current!==action.before){commit(action.current);setSelectedPoint({c:action.c,p:action.p});}
    setDraft(undefined);
  }
  function deletePoint(){if(!selectedPoint)return;const {c,p}=selectedPoint;
    const next=drawing.components.map((item,i)=>i===c?{...item,points:item.points.filter((_,j)=>j!==p),closed:item.closed&&item.points.length>3}:item);
    geometryEdit({...drawing,components:next});
  }
  function toggleCrossing(index:number){
    const hit=analysis.crossings[index];if(!hit)return;
    const current=drawing.choices[hit.key];const next=current===hit.first.edgeKey?hit.second.edgeKey:hit.first.edgeKey;
    commit({...drawing,choices:{...drawing.choices,[hit.key]:next}});setSelectedCrossing(index);
  }
  function addComponent(){
    if(drawing.components.length>=DRAWING_LIMITS.components||drawing.components.some(c=>!c.closed))return;
    const index=drawing.components.length;
    geometryEdit({...drawing,components:[...drawing.components,{id:uid('c'),closed:false,points:[]}]});setComponent(index);setMode('draw');
  }
  function zoom(factor:number){setView(v=>{const width=Math.max(1,Math.min(40,v.width*factor));return {...v,width,height:width*initialView.height/initialView.width};});}
  async function importFile(event:ChangeEvent<HTMLInputElement>){
    const input=event.currentTarget,chosen=input.files?.[0];input.value='';if(!chosen)return;
    const request=beginInputIntent('已开始新的文件导入；旧同图结果已撤下。');
    if(chosen.size>1_000_000){setNotice('绘图 JSON 超过 1 MB 限制。');return;}
    setImporting(true);
    try{const text=await chosen.text();if(request!==importSequence.current||!activeRef.current)return;
      const next=parseDrawing(JSON.parse(text));commit(next);setComponent(0);setMode('edit');setView(initialView);setNotice('导入完成：已重新提取交叉并核对组合图，保存文件中的旧多项式和证书不会被使用。');}
    catch(e){if(request===importSequence.current&&activeRef.current)setNotice(`导入失败：${e instanceof Error?e.message:'无效 JSON'}`);}
    finally{if(request===importSequence.current)setImporting(false);}
  }
  function enterInvariantRoutes(){
    if(!analysis.projection||draft||importing)return;
    try{onInvariantInput?.(drawing,inputRevision.current);}
    catch(error){setNotice(error instanceof Error?error.message:'当前输入无法进入同图推导。');}
  }
  function save(){try{const data=drawingFile(drawing);localStorage.setItem(STORAGE,JSON.stringify({drawing:data,reference:frame.reference}));setSaved(true);setNotice('当前几何和交叉确认已保存到本浏览器。');}catch(e){setNotice(e instanceof Error?e.message:'无法保存。');}}
  function exportFile(){try{downloadJson(drawingFile(drawing));setNotice('导出当前绘图；再次导入时会重新验证。');}catch(e){setNotice(e instanceof Error?e.message:'导出失败。');}}
  function insertRI(sign:1|-1){
    if(!riSelection)return;
    try{const witness=insertRICurl(drawing,riSelection,riRadius,sign,uid('ri'));commit(witness.after,undefined,{witness,direction:'insert',reference:frame.reference});setNotice('已完成空圆盘内的实际 RI 插入；窗外交叉及上下穿已逐一对应。');}
    catch(error){setNotice(error instanceof Error?error.message:'RI 插入失败。');}
  }
  function removeRI(){
    if(!frame.localMove||frame.localMove.direction!=='insert')return;
    try{const next=removeRICurl(drawing,frame.localMove.witness);commit(next,frame.localMove.reference,{...frame.localMove,direction:'remove'});setNotice('已重新验证 RI 见证并消去本次卷曲；原几何和上下穿完整恢复。');}
    catch(error){setNotice(error instanceof Error?error.message:'RI 消去失败。');}
  }
  const status=analysis.issues.length?analysis.issues[0]:analysis.pending.length?`${analysis.pending.length} 个交叉等待确认上下穿`:'图已通过检查，可以开始精确计算';
  const panelTitle:Record<Panel,string>={jones:'Jones · 平滑与态和',alexander:'Alexander · 群与 Fox 微分',pd:'PD · 四端口编码',learn:'课程、定理与 Lean',ri:'RI · 局部几何变换',seifert:'Seifert · 有向平滑与圈带'};
  const help:Record<Mode,string>={ri:'点击实际弧段选圆盘；圆盘必须避开所有无关线段、端点和交叉。',draw:'在空白画布依次点击放置控制点；点击起点或「闭合曲线」结束。',edit:'拖动控制点改变曲线。点击交叉确认或切换上下穿；修改后请重新计算。',insert:'在线段附近点击插入控制点；新增点位于原线段上，不做自动平滑。',pan:'按住画布拖动平移。滚轮缩放；「适合画布」恢复初始视图。'};
  return <section className="drawing-workbench" hidden={!active} aria-label="自由纽结绘制工作台">
    <header className="drawing-heading"><div><span className="drawing-eyebrow">KNOT STUDIO / 自由绘图</span><h1>从一条曲线，开始计算</h1><p>画出你的结，确认每个交叉，再展开它的数学。</p></div>
      <div className="drawing-files"><button onClick={save} aria-label="保存自定义纽结"><Save size={16}/> 保存</button><button onClick={exportFile} aria-label="导出自定义纽结"><Download size={16}/> 导出</button><button onClick={()=>file.current?.click()} aria-label="导入自定义纽结"><Upload size={16}/> 导入</button>
        {importing&&<button onClick={()=>{beginInputIntent('文件导入已取消；旧同图结果保持撤下。');setNotice('已取消文件读取，原模型与撤销历史保留。');}} aria-label="取消绘图文件导入"><X size={16}/> 取消导入</button>}
        <input type="file" ref={file} accept="application/json,.json" hidden aria-label="导入自定义纽结文件" onChange={importFile}/></div></header>
    <div className="drawing-topline"><label>教学案例 <select aria-label="绘图教学案例" value="" onChange={e=>loadExample(e.target.value)}><option value="">选择一个已核对的例子…</option>{DRAWING_EXAMPLES.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
      <span className="drawing-saved">{saved?'已保存到本浏览器':'当前编辑尚未保存'}</span><span>{points} 个控制点 · {analysis.crossings.length} 个交叉 · {drawing.components.length} 个分支</span></div>
    <div className={`drawing-layout ${panel?'with-panel':''}`}><div className="drawing-studio">
      <div className="drawing-tools" role="toolbar" aria-label="绘图工具">
        {([{id:'draw',label:'逐点绘制',Icon:Pencil},{id:'edit',label:'移动点',Icon:MousePointer2},{id:'insert',label:'插入点',Icon:Plus},{id:'pan',label:'平移',Icon:Hand},{id:'ri',label:'RI 局部变换',Icon:RotateCcw}] as const).map(({id,label,Icon})=><button key={id} aria-pressed={mode===id} onClick={()=>{setMode(id);if(id==='ri')setPanel('ri');}}><Icon size={16}/>{label}</button>)}
        <span className="drawing-tool-separator"/>
        <button aria-label="撤销绘图" disabled={history.cursor===0} onClick={()=>moveHistory(-1)}><Undo2 size={17}/></button><button aria-label="重做绘图" disabled={history.cursor+1===history.frames.length} onClick={()=>moveHistory(1)}><Redo2 size={17}/></button>
        <button aria-label="删除选中控制点" title="删除选中控制点" disabled={!selectedPoint} onClick={deletePoint}><Eraser size={17}/></button>
        <button aria-label="清空绘图" onClick={()=>{commit(emptyDrawing());setComponent(0);setMode('draw');setSelectedCrossing(undefined);setView(initialView);}}>清空</button>
      </div>
      <div className="drawing-canvas-wrap">
        <svg ref={svg} data-testid="drawing-canvas" className={`drawing-canvas mode-${mode}`} viewBox={`${view.x-view.width/2} ${view.y-view.height/2} ${view.width} ${view.height}`}
          role="application" aria-label="自由纽结绘图画布" tabIndex={0} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp}
          onPointerCancel={()=>{drag.current=undefined;setDraft(undefined);}} onWheel={event=>{if(mode==='pan'||event.ctrlKey){event.preventDefault();zoom(event.deltaY>0?1.1:1/1.1);}}}
          onKeyDown={event=>{if(event.key==='Delete'||event.key==='Backspace'){event.preventDefault();deletePoint();}if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='z'){event.preventDefault();moveHistory(event.shiftKey?1:-1);}if(event.key==='Escape'){setSelectedPoint(undefined);setPanel(undefined);}}}>
          <defs><pattern id="drawing-grid" width=".4" height=".4" patternUnits="userSpaceOnUse"><circle cx="0" cy="0" r=".008" fill="var(--border-strong)"/></pattern><marker id="drawing-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="var(--diagram-ink)"/></marker></defs>
          <rect x={view.x-view.width/2} y={view.y-view.height/2} width={view.width} height={view.height} fill="url(#drawing-grid)"/>
          {mode==='ri'&&displayRIDisk&&<circle data-testid="ri-disk" cx={displayRIDisk.center[0]} cy={-displayRIDisk.center[1]} r={displayRIDisk.radius} fill="var(--violet-wash)" fillOpacity=".4" stroke={displayRIDisk.valid?'var(--violet)':'#b64b4b'} strokeWidth={1.5/displayScale} strokeDasharray={`${5/displayScale} ${4/displayScale}`} pointerEvents="none"/>}
          {points===0&&<g pointerEvents="none" className="drawing-empty"><circle cx="0" cy="-.35" r=".62" fill="none" stroke="var(--border-strong)" strokeDasharray=".07 .09" strokeWidth=".025"/><text x="0" y=".6" textAnchor="middle">点击画布，放下第一个点</text><text x="0" y=".98" textAnchor="middle" className="drawing-empty-small">或者从上方选一个例子，再尝试改变它</text></g>}
          {drawing.components.map((c,ci)=><g key={c.id}><path data-testid="drawing-curve" d={c.points.map((p,i)=>`${i?'L':'M'}${p.x},${-p.y}`).join(' ')+(c.closed?'Z':'')} fill="none" stroke={COLORS[ci%COLORS.length]} strokeWidth={curveWidth} strokeLinecap="round" strokeLinejoin="round"/>
            {c.points.length>1&&(()=>{const i=Math.min(1,c.points.length-2),a=c.points[i],b=c.points[i+1];return <path d={`M${a.x*.57+b.x*.43},${-a.y*.57-b.y*.43}L${a.x*.42+b.x*.58},${-a.y*.42-b.y*.58}`} stroke={COLORS[ci%COLORS.length]} strokeWidth={Math.min(.035,curveWidth*.75)} markerEnd="url(#drawing-arrow)" pointerEvents="none"/>;})()}
          </g>)}
          {analysis.crossings.map((hit,i)=>{const chosen=drawing.choices[hit.key],confirmed=chosen===hit.first.edgeKey||chosen===hit.second.edgeKey,over=chosen===hit.second.edgeKey?hit.second:hit.first;
            const radius=crossingRadii[i],halfLength=Math.min(.13,radius*.65);
            const norm=Math.hypot(...over.direction),dx=over.direction[0]/norm*halfLength,dy=over.direction[1]/norm*halfLength,[x,y]=hit.point;
            const sign=analysis.projection?crossingSign(analysis.projection.diagram.crossings[i]):undefined;
            return <g key={hit.key} data-crossing={i} role="button" tabIndex={0} aria-label={`绘图交叉 C${i+1}${confirmed?'，已确认':'，待确认'}`} aria-pressed={selectedCrossing===i}
              onClick={event=>{event.stopPropagation();toggleCrossing(i);}} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();toggleCrossing(i);}}}>
              {confirmed&&<><path data-testid="drawing-crossing-gap" d={`M${x-dx},${-y+dy}L${x+dx},${-y-dy}`} stroke="var(--canvas)" strokeWidth={Math.min(.14,radius*1.4,8/displayScale)}/><path d={`M${x-dx},${-y+dy}L${x+dx},${-y-dy}`} stroke={COLORS[over.component%COLORS.length]} strokeWidth={Math.min(curveWidth,radius*.8)}/></>}
              <circle cx={x} cy={-y} r={Math.min(.17,radius*.95)} fill="transparent" stroke={confirmed?(selectedCrossing===i?'var(--violet)':'transparent'):'#bc8733'} strokeWidth={Math.min(.02,radius*.1)} strokeDasharray={confirmed?undefined:'.04 .03'}/>
              <text x={x+Math.min(.18,radius*.9)} y={-y-Math.min(.16,radius*.8)} className="drawing-crossing-label"
                style={{fontSize:Math.min(.135,radius*2.5,12/displayScale),strokeWidth:Math.min(.045,radius*.3,1.3/displayScale)}}>C{i+1}{!confirmed?' ?':sign===1?' +':sign===-1?' −':''}</text></g>;
          })}
          {(mode==='draw'||mode==='edit'||mode==='insert')&&drawing.components.map((c,ci)=>c.points.map((p,i)=><circle data-control data-c={ci} data-p={i} key={p.id}
            data-testid="drawing-control" cx={p.x} cy={-p.y} r={(selectedPoint?.c===ci&&selectedPoint.p===i?5.5:c.points.length>80?2.1:3.4)/displayScale}
            fill={i===0&&!c.closed?'var(--good)':selectedPoint?.c===ci&&selectedPoint.p===i?'var(--violet)':'var(--panel)'} stroke={COLORS[ci%COLORS.length]} strokeWidth={1/displayScale}
            aria-label={`分支 ${ci+1} 控制点 ${i+1}`}><title>控制点 {i+1}{i===0&&!c.closed?' · 点击闭合':''}</title></circle>))}
        </svg>
        <div className="drawing-view-tools"><button aria-label="放大绘图" onClick={()=>zoom(1/1.25)}><ZoomIn size={16}/></button><button aria-label="缩小绘图" onClick={()=>zoom(1.25)}><ZoomOut size={16}/></button><button aria-label="适合画布" onClick={()=>{
          const pts=drawing.components.flatMap(c=>c.points);if(!pts.length){setView(initialView);return;}const minX=Math.min(...pts.map(p=>p.x)),maxX=Math.max(...pts.map(p=>p.x)),minY=Math.min(...pts.map(p=>p.y)),maxY=Math.max(...pts.map(p=>p.y));
          const width=Math.max(2,(maxX-minX)*1.35,(maxY-minY)*initialView.width/initialView.height*1.35);setView({x:(minX+maxX)/2,y:-(minY+maxY)/2,width,height:width*initialView.height/initialView.width});
        }}><Expand size={16}/></button></div>
        <div className="drawing-canvas-note">{help[mode]}</div>
      </div>
      <div className="drawing-geometry-actions"><button className="primary" disabled={selectedComponent.closed||selectedComponent.points.length<3} onClick={closeCurve}>闭合曲线</button>
        <button disabled={drawing.components.some(c=>!c.closed)||drawing.components.length>=DRAWING_LIMITS.components} onClick={addComponent}><Plus size={15}/> 添加分支</button>
        <button disabled={points<3} onClick={()=>commit(reverseDrawing(drawing))}><RotateCcw size={15}/> 反转方向</button>
        <button disabled={!analysis.crossings.length} onClick={()=>commit(mirrorDrawing(drawing))}><FlipHorizontal2 size={15}/> 镜像</button>
        <button disabled={!analysis.pending.length||Boolean(analysis.issues.length)} onClick={()=>{try{commit(confirmDrawing(drawing));setNotice('已明确确认当前默认上下穿选择；仍可点击交叉逐个切换。');}catch(e){setNotice(String(e));}}}><Check size={15}/> 确认当前上下穿选择</button></div>
      <div className={`drawing-status ${analysis.projection?'valid':'pending'}`} role="status" data-testid="drawing-validation"><span className={`status-dot ${analysis.projection?'green':'amber'}`}/><span>{status}</span>
        {analysis.issues.length>1&&<details><summary>查看全部 {analysis.issues.length} 项</summary><ul>{analysis.issues.map(s=><li key={s}>{s}</li>)}</ul></details>}</div>
      {pixelsPerUnit>0&&unresolvedCrossing&&<p className="drawing-notice" role="status" data-testid="drawing-resolution-warning">部分交叉的局部间距在当前画面小于 5 像素。请放大或拉开邻近控制点后辨认上下穿；精确计算仍使用已确认的组合图。</p>}
      {notice&&<p role="status" className="drawing-notice">{notice}<button aria-label="关闭绘图提示" onClick={()=>setNotice(undefined)}><X size={13}/></button></p>}
      <div className="drawing-calculation-actions"><button className="primary" disabled={!analysis.projection||calculation.busy||importing} onClick={()=>{calculation.start();if(!panel)setPanel('jones');}}>计算 Jones 与 Alexander</button>
        {calculation.busy&&<button onClick={calculation.cancel}>取消计算</button>}
        {onInvariantInput&&<button disabled={!analysis.projection||Boolean(draft)||importing} onClick={enterInvariantRoutes} aria-describedby="drawing-invariant-handoff-help">送入同图推导</button>}
        <div className="drawing-panel-buttons">{(['jones','alexander','pd','ri','seifert','learn'] as Panel[]).map(p=><button key={p} aria-expanded={panel===p} onClick={()=>setPanel(panel===p?undefined:p)}>{p==='jones'?'Jones':p==='alexander'?'Alexander':p==='pd'?'PD 编码':p==='ri'?'RI 实验':p==='seifert'?'Seifert':'课程与证明'}<ChevronDown size={13}/></button>)}</div></div>
      {calculation.error&&<p className="error-text" role="alert">{calculation.error}</p>}
      {calculation.cancelled&&!calculation.result&&<p className="muted">计算已取消。可以再次计算当前已确认的图。</p>}
      {onInvariantInput&&<p id="drawing-invariant-handoff-help" className="drawing-boundary" data-testid="drawing-invariant-availability">{importing?'正在读取新文件；完成或取消导入后，才能明确发送当前绘图。':!analysis.projection
        ? `同图推导暂不可用：${status}。`
        : drawing.components.length===1?'把当前已确认的单结复制到 Jones／Fox 同图推导；原绘图、选择和撤销历史保留。'
        :'当前为多分支链环：可以进入同图 Jones 路线；Fox–Alexander 分支不支持多分支，将明确显示不可用。'}</p>}
    </div>
    {panel&&<aside className="drawing-panel" aria-label={panelTitle[panel]}><header><div><span>当前绘图 · 可检查的数学</span><h2>{panelTitle[panel]}</h2></div><button aria-label="关闭计算面板" onClick={()=>setPanel(undefined)}><X size={18}/></button></header>
      <div className="drawing-panel-body" ref={panelBody}>
        {panel==='ri'?<DrawingRIPanel selection={riSelection} disk={riDisk} radius={riRadius} onRadius={setRIRadius} onInsert={insertRI} onRemove={removeRI} move={frame.localMove} inputKey={inputKey}/>:panel==='learn'?<article className="drawing-ledger"><h3>从绘图继续学习</h3><p>控制点和交叉确认会保留。返回工作台后仍可继续编辑和计算。</p>
          <a href="#academy">七单元完整学习路线</a><a href="#course/four-ports">平面图如何成为四端口对象</a><a href="#course/state-sum">平滑、圈数和完整态和</a><a href="#course/jones-normalize">Jones 的良定义性与归一化</a><a href="#course/diagram-wirtinger">从当前图读取 Wirtinger 群</a><a href="#course/fox-calculus">Fox 微分的乘积和逆元规则</a><a href="#course/fox-alexander-matrix">Alexander 矩阵与单位归一化</a><a href="#course/primitive-slopes">下一阶段：Dehn 手术</a><a href="#proofs">全库证明、Lean 源码与覆盖状态</a>
          <p className="drawing-scope">编译过的数学定理与当前 TypeScript 计算的正确性证书是不同的证据。Alexander 面板可申请有限规模的真实 Fox 计算证书；几何提取和完整 Alexander 拓扑不变性仍有独立证明缺口。</p></article>
          :!analysis.projection?<p className="drawing-panel-empty">先闭合曲线、解决几何问题并确认交叉，上下穿未确定时不产生多项式。</p>
          :panel==='seifert'?<DrawingSeifertPanel key={inputKey} projection={analysis.projection} onCrossing={setSelectedCrossing}/>:panel==='pd'?<DrawingEncoding projection={analysis.projection}/>
          :calculation.busy?<p className="drawing-panel-empty" data-reader-pending="true">正在 Worker 中进行精确整数运算…</p>
          :!calculation.result?<p className="drawing-panel-empty">当前图尚未计算，或图形已经修改。点击「计算 Jones 与 Alexander」生成与当前输入绑定的结果。</p>
          :panel==='jones'?<DrawingJonesLedger key={inputKey} result={calculation.result.bracket} projection={analysis.projection} onCrossing={setSelectedCrossing}/>
          :calculation.result.alexander?<><DrawingAlexanderLedger key={inputKey} result={calculation.result.alexander} projection={analysis.projection} onCrossing={setSelectedCrossing}/><DrawingFoxCertificate drawing={drawing} inputKey={inputKey} result={calculation.result.alexander}/></>
          :<p role="status" className="drawing-panel-empty">{calculation.result.alexanderError}</p>}
        {calculation.result?.comparison&&(panel==='jones'||panel==='alexander')&&<details className="drawing-comparison"><summary>固定教学案例的独立算法对照</summary><p>{calculation.result.comparison.scope}</p>
          <p>闭辫配对 bracket：{calculation.result.comparison.bracketAgrees?'一致':'不一致'}。Fox／Burau：{calculation.result.comparison.alexanderAgrees===undefined?'不适用（多分支）':calculation.result.comparison.alexanderAgrees?'一致':'不一致'}。</p></details>}
      </div></aside>}
    </div>
    <p className="drawing-boundary">当前范围：最多 12 个横截交叉、4 个分支、640 个控制点。Jones 支持非空链环；Fox–Alexander 限单分支。折线不自动平滑，几何检查不证明任意编辑是同痕。</p>
  </section>;
}
