import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { Box, Check, ChevronDown, Download, Eye, EyeOff, Hand, Layers, LockKeyhole, MousePointer2, Pencil, Plus, Redo2, RotateCcw, Save, ShieldCheck, Undo2, Upload, X } from 'lucide-react';
import { analyzeSpatialKnot, emptySpatialKnot, findNearbySpatialProjection, parseSpatialKnot, spatialFile, spatialInputKey, validateSpatialKnot,
  SPATIAL_COLORS, SPATIAL_LIMITS, DEFAULT_SPATIAL_VIEW, type SpatialKnot, type SpatialViewSettings } from '../../../../packages/geometry-engine/spatial';
import { SPATIAL_EXAMPLES, makeSpatialExample } from '../../../../packages/geometry-engine/spatial-examples';
import { drawingFile, drawingInputKey } from '../../../../packages/geometry-engine/drawing';
import { pdCode, writhe } from '../../../../packages/diagram-engine/diagram';
import { Laurent, type LaurentJSON } from '../../../../packages/math-core/laurent';
import { SpatialCanvas, type SpatialSelection, type SpatialTool, type WorkPlane } from './SpatialCanvas';
import { SpatialProjection } from './SpatialProjection';
import { DrawingAlexanderLedger, DrawingEncoding, DrawingJonesLedger } from './DrawingLedgers';
import { DrawingSeifertPanel } from './DrawingSeifertPanel';
import { DrawingFoxCertificate } from './DrawingFoxCertificate';
import { MathText, Polynomial } from './MathText';
import { useSpatialCalculation } from '../use-spatial-calculation';
import { useSpatialEvidence } from '../use-spatial-evidence';
import { applyVertexMotion, spatialGeometryKey } from '../../../../packages/geometry-engine/spatial-witness';
import { makeVertexMotionFixture, type VertexMotionFixture, type VertexMotionFixtureId } from '../../../../packages/geometry-engine/spatial-witness-fixtures';
import { SPATIAL_WITNESS_LIMITS, type VertexMotionRequest, type VertexMotionResult, type ProjectionEvidenceResult } from '../../../../packages/geometry-engine/spatial-witness-types';
import { MotionWitnessPanel, ProjectionEvidencePanel } from './SpatialEvidencePanels';
import './drawing.css';
import './spatial.css';

const STORAGE = 'knotlab-spatial-v1';
type Panel = 'jones' | 'alexander' | 'pd' | 'seifert' | 'compare' | 'guide' | 'motion' | 'projection-evidence';
type Position = { x: number; y: number; z: number };
interface ProjectionSnapshot {
  id: number; geometryKey: string; azimuth: number; elevation: number; crossings: number; writhe: number;
  pd: unknown; bracket: LaurentJSON; jones: LaurentJSON; alexander?: LaurentJSON;
}
function restore(): SpatialKnot {
  try { const text = localStorage.getItem(STORAGE); if (text && text.length <= SPATIAL_LIMITS.fileBytes) return parseSpatialKnot(JSON.parse(text)); }
  catch { /* A saved result or certificate is never restored. */ }
  return emptySpatialKnot();
}
function saveFile(name: string, body: string, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const link = document.createElement('a'); link.href = url; link.download = name; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const jsonFile = (name: string, value: unknown) => saveFile(name, JSON.stringify(value, null, 2) + '\n');
const samePolynomial = (a: LaurentJSON, b: LaurentJSON) => Laurent.fromJSON(a).equals(Laurent.fromJSON(b));

export function SpatialWorkbench({ active, example, visit = 0 }: { active: boolean; example?: string; visit?: number }) {
  const [history, setHistory] = useState<{ frames: SpatialKnot[]; cursor: number }>(() => ({ frames: [restore()], cursor: 0 }));
  const frame = history.frames[history.cursor];
  const [draft, setDraft] = useState<SpatialKnot>();
  const model = draft ?? frame, current = useRef(model); current.current = model;
  const [mode, setMode] = useState<SpatialTool>('draw');
  const [plane, setPlane] = useState<WorkPlane>('xy'), [offset, setOffset] = useState(0), [snap, setSnap] = useState(.1);
  const [component, setComponent] = useState(0), [selection, setSelection] = useState<SpatialSelection>();
  const [selectedCrossing, setSelectedCrossing] = useState<number>();
  const [panel, setPanel] = useState<Panel>();
  const [notice, setNotice] = useState<string>(), [saved, setSaved] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true), [gridVisible, setGridVisible] = useState(true), [radius, setRadius] = useState(.035);
  const [mobileView, setMobileView] = useState<'space' | 'projection'>('space');
  const [snapshots, setSnapshots] = useState<ProjectionSnapshot[]>([]);
  const [coordinates, setCoordinates] = useState({ x: '0', y: '0', z: '0' });
  const [coordinatesOpen, setCoordinatesOpen] = useState(false);
  const [translation, setTranslation] = useState({ x: '0', y: '0', z: '0' });
  const [certifiedEditing, setCertifiedEditing] = useState(false), [motionFixture, setMotionFixture] = useState<VertexMotionFixture>();
  const [motionEvidence, setMotionEvidence] = useState<VertexMotionResult>(), [motionMessage, setMotionMessage] = useState<string>();
  const [projectionEvidence, setProjectionEvidence] = useState<{ key: string; result: ProjectionEvidenceResult }>();
  const [projectionMessage, setProjectionMessage] = useState<string>(), [evidenceCrossing, setEvidenceCrossing] = useState<number>();
  const frameGeometryKey = useMemo(() => spatialGeometryKey(frame), [frame.components]);
  const frameInputKey = spatialInputKey(frame), frameRef = useRef(frame); frameRef.current = frame;
  const motionCheck = useSpatialEvidence(frameGeometryKey), projectionCheck = useSpatialEvidence(frameInputKey);
  const motionFile = useRef<HTMLInputElement>(null), projectionFile = useRef<HTMLInputElement>(null);
  const motionReadIntent = useRef(0), projectionReadIntent = useRef(0);
  const serial = useRef(0), lastVisit = useRef(-1), file = useRef<HTMLInputElement>(null), svg = useRef<SVGSVGElement>(null), panelBody = useRef<HTMLDivElement>(null);
  const analysis = useMemo(() => analyzeSpatialKnot(model), [model.components, model.projection.azimuth, model.projection.elevation]);
  const inputKey = analysis.geometry.valid && analysis.projection && analysis.drawing ? analysis.inputKey : undefined;
  const calculation = useSpatialCalculation(model, inputKey);
  const selectedComponent = model.components[Math.min(component, model.components.length - 1)];
  const selectedPoint = selection && model.components[selection.component]?.points[selection.point];
  const hit = selectedCrossing === undefined ? undefined : analysis.projection?.crossings[selectedCrossing];
  const drawingKey = analysis.drawing && analysis.projection ? drawingInputKey(analysis.drawing, analysis.projection.diagram) : undefined;
  const geometryKey = useMemo(() => JSON.stringify(model.components.map(c => [c.id, c.closed, c.orientation, c.points.map(p => [p.id, p.x, p.y, p.z])])), [model.components]);
  const comparable = snapshots.filter(snapshot => snapshot.geometryKey === geometryKey);
  const uid = (prefix: string) => `${prefix}${Date.now().toString(36)}_${++serial.current}`;
  function commit(next: SpatialKnot, allowInvalid = false, certifiedMotion = false) {
    try {
      next = parseSpatialKnot(next);
      if (certifiedEditing && !allowInvalid && !certifiedMotion && spatialGeometryKey(next) !== frameGeometryKey) {
        setDraft(undefined); setNotice('验证模式只接受经过检查并确认的单点移动。增删点、整分支移动或反向，请先切回普通编辑。'); return false;
      }
      const validation = validateSpatialKnot(next);
      // Imported invalid geometry is an editable draft. Repairing one of two
      // independent defects must be possible without first fixing them both.
      const repairingInvalidDraft = validateSpatialKnot(frame).status === 'invalid';
      if (!allowInvalid && !repairingInvalidDraft && (validation.status === 'invalid' || validation.status === 'budget-exceeded')) {
        setDraft(undefined); setNotice(`未应用这次编辑：${validation.issues.join(' ')}`); return false;
      }
      setHistory(h => { const frames = [...h.frames.slice(0, h.cursor + 1), next].slice(-80); return { frames, cursor: frames.length - 1 }; });
      setDraft(undefined); setSelectedCrossing(undefined); setSaved(false);
      setNotice(validation.status === 'invalid' ? '修改已保留为空间草稿；仍有几何问题，完成修复后才能计算。' : undefined); return true;
    } catch (error) { setDraft(undefined); setNotice(error instanceof Error ? error.message : '空间数据无效。'); return false; }
  }
  function replaceSettings(update: (model: SpatialKnot) => SpatialKnot) {
    setHistory(h => ({ ...h, frames: h.frames.map((value, i) => i === h.cursor ? update(value) : value) }));
  }
  function viewChanged(view: SpatialViewSettings) {
    replaceSettings(value => ({ ...value, view, projection: value.projection.locked ? value.projection : { ...value.projection, azimuth: view.azimuth, elevation: view.elevation } }));
  }
  function setView(azimuth: number, elevation: number) { viewChanged({ ...model.view, azimuth, elevation }); }
  function alignPlane() { const angles = plane === 'xy' ? [0, 90] : plane === 'xz' ? [0, 0] : [90, 0]; setView(angles[0], angles[1]); }
  function moveHistory(delta: number) {
    setDraft(undefined); setHistory(h => ({ ...h, cursor: Math.max(0, Math.min(h.frames.length - 1, h.cursor + delta)) }));
    setSelection(undefined); setSelectedCrossing(undefined); setComponent(0); setNotice(undefined);
  }
  function clearEvidenceRequests() {
    motionReadIntent.current++; projectionReadIntent.current++;
    motionCheck.reset(); projectionCheck.reset(); setMotionEvidence(undefined); setMotionMessage(undefined);
    setProjectionEvidence(undefined); setProjectionMessage(undefined); setEvidenceCrossing(undefined);
  }
  function loadExample(id: string) {
    try { const next = makeSpatialExample(id); if (commit(next, true)) { clearEvidenceRequests(); setComponent(0); setSelection(undefined); setMode('edit'); setSnapshots([]); setCertifiedEditing(false); setMotionFixture(undefined); } }
    catch (error) { setNotice(error instanceof Error ? error.message : '空间例子无法载入。'); }
  }
  useEffect(() => {
    if (!active || lastVisit.current === visit) return; lastVisit.current = visit;
    if (example) loadExample(example);
  }, [active, example, visit]);
  useEffect(() => {
    const timer = setTimeout(() => { try { localStorage.setItem(STORAGE, JSON.stringify(spatialFile(frame))); setSaved(true); } catch { setSaved(false); } }, 180);
    return () => clearTimeout(timer);
  }, [frame]);
  useEffect(() => { if (!active) setDraft(undefined); }, [active]);
  useEffect(() => { if (selectedPoint) { setCoordinates({ x: String(selectedPoint.x), y: String(selectedPoint.y), z: String(selectedPoint.z) }); setCoordinatesOpen(true); } }, [selectedPoint]);
  useLayoutEffect(() => { panelBody.current?.scrollTo({ top: 0, left: 0 }); }, [panel]);
  useEffect(() => { setSelectedCrossing(undefined); }, [analysis.inputKey]);
  useEffect(() => { motionReadIntent.current++; }, [frameGeometryKey]);
  useEffect(() => { projectionReadIntent.current++; }, [frameInputKey]);
  useEffect(() => {
    const output = motionCheck.output; if (!output) return;
    if (output.kind === 'motion') { setMotionEvidence(output.value); setMotionMessage('检查记录已通过重新计算；只有结果为“全程通过”才可应用。'); }
    if (output.kind === 'motion-recheck') {
      if (output.value.accepted && output.value.result) { setMotionEvidence(output.value.result); setMotionMessage('运动见证与重新计算一致，并已核对当前空间对象。'); }
      else { setMotionEvidence(undefined); setMotionMessage('运动见证被拒绝：' + output.value.issues.join(' ')); }
    }
  }, [motionCheck.output]);
  useEffect(() => {
    const output = projectionCheck.output; if (!output) return;
    if (output.kind === 'projection') { setProjectionEvidence({ key: frameInputKey, result: output.value }); setProjectionMessage(output.rechecked ? '已重新扫描全部边对，并核对组合图。' : undefined); }
    if (output.kind === 'projection-recheck') {
      if (output.value.accepted && output.value.evidence) {
        setProjectionEvidence({ key: frameInputKey, result: { status: 'verified', issues: [], evidence: output.value.evidence } }); setProjectionMessage('投影证据与完整重新扫描一致，并绑定当前输入。');
      } else { setProjectionEvidence(undefined); setProjectionMessage('投影证据被拒绝：' + output.value.issues.join(' ')); }
    }
    setEvidenceCrossing(undefined);
  }, [projectionCheck.output]);
  function startMotion(request: VertexMotionRequest) {
    motionReadIntent.current++;
    setDraft(undefined); setMotionEvidence(undefined); setMotionMessage(undefined); setSelectedCrossing(undefined); setPanel('motion');
    motionCheck.start({ kind: 'motion', model: frame, request });
  }
  function applyMotion() {
    const result = motionEvidence;
    if (!result || result.status !== 'certified' || result.beforeGeometryKey !== spatialGeometryKey(frame)) { setNotice('当前几何与已认证移动的起点不一致，未应用。'); return; }
    const next = applyVertexMotion(frame, result.request);
    if (spatialGeometryKey(next) !== result.afterGeometryKey) { setNotice('移动目标与证据不一致，未应用。'); return; }
    if (commit(next, false, true)) setNotice('已应用经过全程检查的单点直线移动。');
  }
  function loadMotionFixture(id: VertexMotionFixtureId) {
    const fixture = makeVertexMotionFixture(id);
    if (!commit(fixture.before, true)) return;
    clearEvidenceRequests();
    setMotionFixture(fixture); setCertifiedEditing(true); setMode('edit'); setComponent(0); setSnapshots([]);
    const ci = fixture.before.components.findIndex(c => c.id === fixture.request.componentId);
    setSelection({ component: ci, point: fixture.before.components[ci].points.findIndex(p => p.id === fixture.request.pointId) });
    setMotionEvidence(undefined); setMotionMessage(undefined); setPanel(undefined);
    setNotice(fixture.description + ' 目标坐标：(' + fixture.request.to.join(', ') + ')。可拖动手柄，或在坐标栏输入目标。');
  }
  async function importEvidence(event: ChangeEvent<HTMLInputElement>, kind: 'motion' | 'projection') {
    const selected = event.target.files?.[0]; event.target.value = ''; if (!selected) return;
    const intent = kind === 'motion' ? motionReadIntent : projectionReadIntent, readIntent = ++intent.current;
    if (selected.size > SPATIAL_WITNESS_LIMITS.fileBytes) { setNotice('证据文件不能超过 2 MB。'); return; }
    const original = frame, originalKey = kind === 'motion' ? spatialGeometryKey(original) : spatialInputKey(original);
    if (kind === 'motion') { motionCheck.reset(); setMotionEvidence(undefined); setMotionMessage('正在读取运动见证文件…'); setPanel('motion'); }
    else { projectionCheck.reset(); setProjectionEvidence(undefined); setProjectionMessage('正在读取投影证据文件…'); setPanel('projection-evidence'); }
    try {
      const value: unknown = JSON.parse(await selected.text());
      if (intent.current !== readIntent) return;
      const currentKey = kind === 'motion' ? spatialGeometryKey(frameRef.current) : spatialInputKey(frameRef.current);
      if (currentKey !== originalKey) throw new Error('读取文件期间数学输入已改变，请重新导入。');
      if (kind === 'motion') { setMotionMessage(undefined); motionCheck.start({ kind: 'motion-recheck', model: original, witness: value }); }
      else { setProjectionMessage(undefined); projectionCheck.start({ kind: 'projection-recheck', model: original, evidence: value }); }
    } catch (error) {
      if (intent.current !== readIntent) return;
      if (kind === 'motion') setMotionMessage(undefined); else setProjectionMessage(undefined);
      setNotice(error instanceof Error ? error.message : '无法读取证据文件。');
    }
  }
  function addPoint(point: Position) {
    const now = current.current, c = Math.min(component, now.components.length - 1);
    if (now.components[c].closed) { setNotice('这个分支已闭合。可移动控制点，或点击「新建分支」。'); return; }
    if (analysis.geometry.pointCount >= SPATIAL_LIMITS.points) { setNotice(`当前几何预算为 ${SPATIAL_LIMITS.points} 个点。`); return; }
    const next = { ...now, components: now.components.map((item, i) => i === c ? { ...item, points: [...item.points, { id: uid('p'), ...point }] } : item) };
    if (commit(next)) setSelection({ component: c, point: next.components[c].points.length - 1 });
  }
  function selectPoint(next: SpatialSelection) {
    const c = model.components[next.component];
    if (mode === 'draw' && next.point === 0 && !c.closed && c.points.length >= 3) { closeComponent(next.component); return; }
    setComponent(next.component); setSelection(next);
  }
  function closeComponent(index = component) {
    const c = model.components[index];
    if (c.points.length < 3) { setNotice('闭合分支至少需要三个不同的空间点。'); return; }
    if (commit({ ...model, components: model.components.map((c, i) => i === index ? { ...c, closed: true } : c) })) {
      setMode('edit'); setSelection(undefined); setCoordinatesOpen(false);
    }
  }
  function movePoint(where: SpatialSelection, point: Position, final: boolean) {
    const now = current.current;
    const next = { ...now, components: now.components.map((c, ci) => ci === where.component ? { ...c, points: c.points.map((p, pi) => pi === where.point ? { ...p, ...point } : p) } : c) };
    if (final && certifiedEditing) {
      const c = frame.components[where.component], p = c?.points[where.point];
      if (c && p) startMotion({ componentId: c.id, pointId: p.id, to: [point.x, point.y, point.z] });
    } else if (final) commit(next); else setDraft(next);
  }
  function deletePoint() {
    if (!selection) return;
    const next = { ...model, components: model.components.map((c, ci) => ci === selection.component ? { ...c,
      points: c.points.filter((_, pi) => pi !== selection.point), closed: c.closed && c.points.length > 3 } : c) };
    if (commit(next)) setSelection(undefined);
  }
  function insertPoint(ci: number, edge: number, point: Position) {
    if (commit({ ...model, components: model.components.map((c, index) => index === ci ? { ...c, points: [...c.points.slice(0, edge + 1), { id: uid('p'), ...point }, ...c.points.slice(edge + 1)] } : c) })) {
      setSelection({ component: ci, point: edge + 1 }); setComponent(ci); setMode('edit');
    }
  }
  function addComponent() {
    if (model.components.length >= SPATIAL_LIMITS.components) return;
    const nextIndex = model.components.length;
    if (commit({ ...model, components: [...model.components, { id: uid('c'), points: [], closed: false, orientation: 1, color: SPATIAL_COLORS[nextIndex % SPATIAL_COLORS.length], visible: true }] })) {
      setComponent(nextIndex); setSelection(undefined); setMode('draw');
    }
  }
  function updateComponent(update: (component: SpatialKnot['components'][number]) => SpatialKnot['components'][number]) {
    commit({ ...model, components: model.components.map((c, i) => i === component ? update(c) : c) });
  }
  function numericPoint(append: boolean) {
    const p = { x: Number(coordinates.x), y: Number(coordinates.y), z: Number(coordinates.z) };
    if (Object.values(coordinates).some(x => !x.trim()) || Object.values(p).some(x => !Number.isFinite(x) || Math.abs(x) > SPATIAL_LIMITS.coordinate)) {
      setNotice(`请输入绝对值不超过 ${SPATIAL_LIMITS.coordinate} 的有限 xyz 坐标。`); return;
    }
    if (append) addPoint(p); else if (selection) movePoint(selection, p, true);
  }
  function translateComponent() {
    const delta = { x: Number(translation.x), y: Number(translation.y), z: Number(translation.z) };
    if (Object.values(translation).some(x => !x.trim()) || Object.values(delta).some(x => !Number.isFinite(x))) { setNotice('平移量必须是有限数。'); return; }
    updateComponent(c => ({ ...c, points: c.points.map(p => ({ ...p, x: p.x + delta.x, y: p.y + delta.y, z: p.z + delta.z })) }));
  }
  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0]; event.target.value = ''; if (!selected) return;
    if (selected.size > SPATIAL_LIMITS.fileBytes) { setNotice('三维 JSON 文件不能超过 2 MB。'); return; }
    try { const next = parseSpatialKnot(JSON.parse(await selected.text())); if (commit(next, true)) {
      clearEvidenceRequests();
      setComponent(0); setSelection(undefined); setMode('edit'); setSnapshots([]); setCertifiedEditing(false); setMotionFixture(undefined); setNotice('空间坐标已导入并重新检查；文件内历史结果及接受标记均未采用。');
    } } catch (error) { setNotice(error instanceof Error ? error.message : '三维 JSON 导入失败。'); }
  }
  function save() { try { localStorage.setItem(STORAGE, JSON.stringify(spatialFile(model))); setSaved(true); setNotice('已保存全部空间分支、视角与投影设置。'); } catch { setNotice('浏览器拒绝保存，请使用「导出三维 JSON」。'); } }
  function exportDiagram() {
    if (!analysis.projection) return;
    if (analysis.drawing) jsonFile('KnotLab-spatial-projection.json', drawingFile(analysis.drawing));
    else jsonFile('KnotLab-spatial-diagram.json', { format: 'knotlab-spatial-diagram', version: 1, conventions: 'x-right-y-up; u×v=n; larger depth over', diagram: analysis.projection.diagram, pd: pdCode(analysis.projection.diagram) });
  }
  function nearbyProjection() {
    try {
      const found = findNearbySpatialProjection(model);
      if (!found) { setNotice('在本次有限角度搜索中没有找到可用投影；请手动调整观察方向。'); return; }
      replaceSettings(value => ({ ...value, projection: { ...value.projection, ...found, locked: true } }));
      setNotice('已显式切换至邻近有效投影；所有空间控制点保持原坐标。');
    } catch (error) { setNotice(error instanceof Error ? error.message : '投影搜索未完成。'); }
  }
  function snapshot() {
    const result = calculation.result, projection = analysis.projection; if (!result || !projection) return;
    setSnapshots(values => [...values, { id: ++serial.current, geometryKey, azimuth: model.projection.azimuth, elevation: model.projection.elevation,
      crossings: projection.crossings.length, writhe: result.bracket.writhe, pd: pdCode(projection.diagram), bracket: result.bracket.bracket,
      jones: result.bracket.jones, alexander: result.alexander?.normalized }].slice(-6));
    setPanel('compare');
  }
  const titles: Record<Panel, string> = { jones: 'Jones · 完整态和', alexander: 'Alexander · 群与 Fox 微分', pd: '组合图 · PD 编码', seifert: 'Seifert · 圈、带与循环基', compare: '同一空间曲线的不同投影', guide: '从空间曲线进入数学', motion: '单点运动 · 全程几何见证', 'projection-evidence': '投影 · 完整交叉证据' };
  const currentProjectionEvidence = projectionEvidence?.key === frameInputKey;
  const projectionRecord = currentProjectionEvidence ? projectionEvidence?.result.evidence : undefined;
  const highlightedEvidence = evidenceCrossing === undefined ? undefined : projectionRecord?.crossings[evidenceCrossing];
  const evidenceEdges = highlightedEvidence && projectionRecord
    ? [projectionRecord.edges[highlightedEvidence.overEdge], projectionRecord.edges[highlightedEvidence.underEdge]] : undefined;
  const visibleMotion = motionEvidence && (frameGeometryKey === motionEvidence.beforeGeometryKey || frameGeometryKey === motionEvidence.afterGeometryKey) && (certifiedEditing || panel === 'motion') ? motionEvidence : undefined;
  const status = analysis.geometry.status === 'valid' ? analysis.projection ? '空间嵌入与正则投影均已通过数值检查' : '空间曲线有效，当前观察方向不是可靠的正则投影'
    : analysis.geometry.status === 'empty' ? '选择工作平面，放下第一个空间点' : analysis.geometry.status === 'draft' ? '开放空间曲线草稿 · 闭合全部分支后可检查投影' : '空间几何未通过检查';
  return <section className="spatial-workbench" hidden={!active} aria-label="三维空间纽结建模实验室"
    onKeyDown={event => {
      const tag = (event.target as HTMLElement).tagName; if (['INPUT', 'SELECT', 'TEXTAREA'].includes(tag)) return;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') { event.preventDefault(); moveHistory(event.shiftKey ? 1 : -1); }
      if (event.key === 'Delete') { event.preventDefault(); deletePoint(); }
      if (event.key === 'Escape') { setPanel(undefined); setSelection(undefined); }
    }}>
    <header className="spatial-heading"><div><span className="spatial-eyebrow">SPATIAL STUDIO / 三维数学建模</span><h1>在空间中，画出你的纽结</h1><p>选择平面与深度，逐点延伸。每个交叉都由真实空间位置决定。</p></div>
      <div className="spatial-file-tools"><button onClick={save} aria-label="保存空间纽结"><Save size={15} /> 保存</button>
        <button onClick={() => jsonFile('KnotLab-spatial-knot.json', spatialFile(model))} aria-label="导出三维 JSON"><Download size={15} /> 导出</button>
        <button onClick={() => file.current?.click()} aria-label="导入三维 JSON"><Upload size={15} /> 导入</button>
        <input hidden ref={file} type="file" accept="application/json,.json" aria-label="导入空间纽结文件" onChange={importFile} />
        <button aria-expanded={panel === 'guide'} onClick={() => setPanel(panel === 'guide' ? undefined : 'guide')}>操作与课程</button></div>
    </header>
    <input hidden ref={motionFile} type="file" accept="application/json,.json" aria-label="导入运动见证文件" onChange={event => { void importEvidence(event, 'motion'); }} />
    <input hidden ref={projectionFile} type="file" accept="application/json,.json" aria-label="导入投影证据文件" onChange={event => { void importEvidence(event, 'projection'); }} />
    <div className="spatial-topline"><label>从一个例子开始 <select aria-label="空间纽结案例" value="" onChange={event => loadExample(event.target.value)}><option value="">或在空白画布绘制…</option>
      {SPATIAL_EXAMPLES.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <span data-testid="spatial-counts">{analysis.geometry.pointCount} 点 · {model.components.length} 分支 · {analysis.projection?.crossings.length ?? '—'} 交叉</span>
      <span className="spatial-saved">{saved ? '已保存到本浏览器' : '正在编辑'}</span>
    </div>
    <div className="spatial-tools" role="toolbar" aria-label="三维绘图工具">
      {([{ id: 'draw', label: '逐点绘制', Icon: Pencil }, { id: 'edit', label: '移动点', Icon: MousePointer2 }, { id: 'insert', label: '插入点', Icon: Plus }, { id: 'orbit', label: '旋转观察', Icon: Hand }] as const).map(({ id, label, Icon }) =>
        <button key={id} aria-pressed={mode === id && (id === 'orbit' || !certifiedEditing)} onClick={() => { setMode(id); if (id !== 'orbit') setCertifiedEditing(false); }}><Icon size={16} />{label}</button>)}
      <button aria-pressed={certifiedEditing} onClick={() => { setCertifiedEditing(value => !value); setMode('edit'); setDraft(undefined); }}><ShieldCheck size={16} />验证局部变形</button>
      <span className="spatial-separator" /><label>工作平面 <select aria-label="工作平面" value={plane} onChange={event => setPlane(event.target.value as WorkPlane)}><option value="xy">XY</option><option value="xz">XZ</option><option value="yz">YZ</option></select></label>
      <label>{plane === 'xy' ? 'Z' : plane === 'xz' ? 'Y' : 'X'} = <input aria-label="工作平面偏移" type="number" min="-500" max="500" step=".1" value={offset} onChange={event => { const n = Number(event.target.value); if (Number.isFinite(n) && Math.abs(n) <= 500) setOffset(n); }} /></label>
      <button onClick={alignPlane}>对准工作平面</button>
      <span className="spatial-separator" /><button aria-label="撤销空间编辑" disabled={history.cursor === 0} onClick={() => moveHistory(-1)}><Undo2 size={16} /></button>
      <button aria-label="重做空间编辑" disabled={history.cursor + 1 === history.frames.length} onClick={() => moveHistory(1)}><Redo2 size={16} /></button>
      <button onClick={() => { if (commit(emptySpatialKnot(), true)) { clearEvidenceRequests(); setMode('draw'); setSelection(undefined); setComponent(0); setSnapshots([]); setPlane('xy'); setOffset(0); setCertifiedEditing(false); setMotionFixture(undefined); } }} aria-label="新建空白空间模型">新建空白</button>
    </div>
    {certifiedEditing && <div className="spatial-witness-mode" data-testid="certified-editing-mode"><ShieldCheck size={16} /><span>单点直线运动：拖动后检查，通过后确认应用。</span>
      <select aria-label="局部变形实验" value={motionFixture?.id ?? ''} onChange={event => { if (event.target.value) loadMotionFixture(event.target.value as VertexMotionFixtureId); }}>
        <option value="">三组可复现实验…</option><option value="safe">安全的小幅移动</option><option value="blocked">终点合法，中途穿越</option><option value="uncertain">近退化，未能认证</option></select>
      <button onClick={() => setPanel(panel === 'motion' ? undefined : 'motion')}>查看运动见证</button>
      {motionFixture && <button onClick={() => startMotion(motionFixture.request)} disabled={motionCheck.busy}>检查示例目标</button>}</div>}
    <div className="spatial-mobile-tabs" role="tablist" aria-label="空间和投影视图"><button role="tab" aria-selected={mobileView === 'space'} onClick={() => setMobileView('space')}>三维空间</button><button role="tab" aria-selected={mobileView === 'projection'} onClick={() => setMobileView('projection')}>二维投影</button></div>
    <div className={`spatial-views mobile-${mobileView}`}>
      <section className="spatial-space"><div className="spatial-view-heading"><span><Box size={14} />真实空间曲线</span><span>正交相机 · 分段直线</span></div>
        <div className="spatial-canvas-wrap"><SpatialCanvas model={model} active={active} activeComponent={component} mode={mode} plane={plane} offset={offset} snap={snap} selection={selection} crossing={hit}
          controlsVisible={controlsVisible} gridVisible={gridVisible} radius={radius} motionWitness={visibleMotion} evidenceEdges={evidenceEdges} onAdd={addPoint} onSelect={selectPoint} onInsert={insertPoint} onMove={movePoint} onView={viewChanged} onNotice={setNotice} />
          {!analysis.geometry.pointCount && <div className="spatial-empty-overlay"><span>01 / 放下起点</span><p>点击网格，开始你的第一条空间曲线</p><small>改变工作平面偏移，就能在不同深度继续绘制</small></div>}
          <div className="spatial-view-buttons"><button onClick={() => setView(0, 90)} aria-label="空间俯视图">俯视 XY</button><button onClick={() => setView(0, 0)} aria-label="空间正视图">正视 XZ</button><button onClick={() => setView(90, 0)} aria-label="空间侧视图">侧视 YZ</button>
            <button onClick={() => viewChanged({ ...DEFAULT_SPATIAL_VIEW, target: [0, 0, 0] })} aria-label="重置空间视角"><RotateCcw size={14} /></button></div>
          <div className="spatial-camera-caption">{mode === 'draw' ? '左键放点' : mode === 'edit' ? '点击控制点，拖动三轴或平面手柄' : mode === 'insert' ? '点击空间线段插入点' : '左键拖动旋转'} · 右键旋转 · 滚轮缩放</div>
        </div>
        <div className="spatial-component-strip"><label><span style={{ background: selectedComponent.color }} className="spatial-color-dot" />活动分支 <select aria-label="活动空间分支" value={Math.min(component, model.components.length - 1)} onChange={event => { setComponent(Number(event.target.value)); setSelection(undefined); }}>
          {model.components.map((c, index) => <option key={c.id} value={index}>分支 {index + 1} · {c.closed ? '闭合' : '开放'} · {c.points.length}点</option>)}</select></label>
          <button disabled={selectedComponent.closed || selectedComponent.points.length < 3} onClick={() => closeComponent()}><Check size={14} />闭合分支</button>
          <button disabled={certifiedEditing || model.components.length >= SPATIAL_LIMITS.components} onClick={addComponent}><Plus size={14} />新建分支</button>
          <button aria-label="切换分支可见性" title="隐藏只影响三维显示，分支仍参与数学计算" onClick={() => updateComponent(c => ({ ...c, visible: !c.visible }))}>{selectedComponent.visible ? <Eye size={15} /> : <EyeOff size={15} />}</button>
        </div>
      </section>
      <section className="spatial-planar"><div className="spatial-view-heading"><span><Layers size={14} />二维正交投影</span><span className={analysis.projection ? 'spatial-good' : ''}>{analysis.projection ? '正则图' : '草稿影子'}</span></div>
        <SpatialProjection model={model} analysis={analysis} selection={selection} selectedCrossing={selectedCrossing} onCrossing={setSelectedCrossing} svgRef={svg} />
        <div className="spatial-projection-controls"><label><input aria-label="锁定数学投影方向" type="checkbox" checked={model.projection.locked} onChange={event => replaceSettings(value => ({ ...value, projection: event.target.checked ? { ...value.projection, locked: true } : { azimuth: value.view.azimuth, elevation: value.view.elevation, locked: false } }))} /><LockKeyhole size={13} />锁定投影</label>
          <label>方位 <input aria-label="投影方位角" type="number" step="5" value={model.projection.azimuth} onChange={event => { const n = Number(event.target.value); if (Number.isFinite(n) && Math.abs(n) <= 36000) replaceSettings(value => ({ ...value, projection: { ...value.projection, azimuth: n, locked: true } })); }} />°</label>
          <label>仰角 <input aria-label="投影仰角" type="number" step="5" value={model.projection.elevation} onChange={event => { const n = Number(event.target.value); if (Number.isFinite(n) && Math.abs(n) <= 36000) replaceSettings(value => ({ ...value, projection: { ...value.projection, elevation: n, locked: true } })); }} />°</label>
          <button disabled={!analysis.geometry.valid} onClick={nearbyProjection}>寻找邻近正则投影</button>
        </div>
        {hit && <div className="spatial-crossing-detail" data-testid="spatial-crossing-detail"><strong>C{selectedCrossing! + 1}</strong> 黄色为上穿，青色为下穿。观察方向深度差 <MathText>{`\\Delta h=${(hit.over.depth - hit.under.depth).toPrecision(6)}`}</MathText>；上下穿来自空间坐标。</div>}
      </section>
    </div>
    <div className={`spatial-status ${analysis.geometry.valid && analysis.projection ? 'valid' : ''}`} data-testid="spatial-status" data-status={analysis.geometry.status} role="status"><span className="status-dot" />{status}
      {(analysis.geometry.issues.length > 0 || analysis.projectionIssues.length > 0 || analysis.calculationIssues.length > 0) && <details><summary>检查详情</summary><ul>{[...analysis.geometry.issues, ...analysis.projectionIssues, ...analysis.calculationIssues].map((issue, i) => <li key={i}>{issue}</li>)}</ul></details>}</div>
    {notice && <div className="spatial-notice" role="status" data-testid="spatial-notice">{notice}<button aria-label="关闭空间提示" onClick={() => setNotice(undefined)}><X size={14} /></button></div>}
    <div className="spatial-action-bar"><button className="primary" disabled={!inputKey || calculation.busy} onClick={() => { calculation.start(); if (!panel || panel === 'guide') setPanel('jones'); }}>计算 Jones 与 Alexander</button>
      <button aria-expanded={panel === 'projection-evidence'} onClick={() => setPanel(panel === 'projection-evidence' ? undefined : 'projection-evidence')}><ShieldCheck size={15} />投影证据</button>
      {calculation.busy && <button onClick={calculation.cancel}>取消计算</button>}{calculation.cancelled && !calculation.result && <span>计算已取消</span>}
      <div className="spatial-panel-buttons">{(['jones', 'alexander', 'pd', 'seifert', 'compare'] as const).map(id => <button key={id} aria-expanded={panel === id} onClick={() => setPanel(panel === id ? undefined : id)}>{id === 'compare' ? '比较投影' : id === 'pd' ? 'PD 编码' : id === 'seifert' ? 'Seifert' : id === 'jones' ? 'Jones' : 'Alexander'}</button>)}</div>
    </div>
    <div className="spatial-editors">
      <details open={coordinatesOpen} onToggle={event => setCoordinatesOpen(event.currentTarget.open)} className="spatial-coordinate-editor"><summary><MousePointer2 size={14} />控制点与精确坐标{selection ? ` · 分支${selection.component + 1} P${selection.point + 1}` : ''}<ChevronDown size={14} /></summary>
        <div className="spatial-editor-body"><label>选取点 <select aria-label="活动控制点" value={selection?.component === component ? selection.point : ''} onChange={event => { if (event.target.value !== '') { setSelection({ component, point: Number(event.target.value) }); setMode('edit'); } }}><option value="">选择控制点…</option>{selectedComponent.points.map((p, i) => <option key={p.id} value={i}>P{i + 1}</option>)}</select></label>
          <form onSubmit={event => { event.preventDefault(); numericPoint(false); }}>{(['x', 'y', 'z'] as const).map(axis => <label key={axis}>{axis.toUpperCase()}<input aria-label={`控制点 ${axis.toUpperCase()} 坐标`} type="number" step=".1" value={coordinates[axis]} onChange={event => setCoordinates(value => ({ ...value, [axis]: event.target.value }))} /></label>)}<button type="submit" disabled={!selectedPoint}>应用坐标</button>
            <button type="button" disabled={certifiedEditing || selectedComponent.closed} onClick={() => numericPoint(true)}>添加坐标点</button><button type="button" disabled={certifiedEditing || !selection} onClick={deletePoint}>删除选中点</button></form>
          <p>拖动彩色轴只改变一个坐标；拖动小平面手柄改变两个坐标。{certifiedEditing ? '验证模式会检查起点到目标的整个直线运动，再由你确认应用。增删点和分支变换请切回普通编辑。' : '普通编辑只检查编辑前后的曲线，不证明中间过程无碰撞；可启用“验证局部变形”。'}</p></div>
      </details>
      <details><summary><Layers size={14} />分支与显示<ChevronDown size={14} /></summary><div className="spatial-editor-body"><div className="spatial-option-row"><label>分支颜色 <input aria-label="空间分支颜色" type="color" value={selectedComponent.color} onChange={event => updateComponent(c => ({ ...c, color: event.target.value }))} /></label>
        <button disabled={certifiedEditing} onClick={() => updateComponent(c => ({ ...c, orientation: c.orientation === 1 ? -1 : 1 }))}>反转活动分支方向</button>
        <button disabled={certifiedEditing || !selectedComponent.closed} onClick={() => { updateComponent(c => ({ ...c, closed: false })); setMode('draw'); }}>重新打开分支</button>
        <button disabled={certifiedEditing || model.components.length < 2} onClick={() => { if (commit({ ...model, components: model.components.filter((_, i) => i !== component) })) { setComponent(0); setSelection(undefined); } }}>删除活动分支</button></div>
        <form onSubmit={event => { event.preventDefault(); translateComponent(); }}>{(['x', 'y', 'z'] as const).map(axis => <label key={axis}>Δ{axis.toUpperCase()}<input aria-label={`分支平移 ${axis.toUpperCase()}`} type="number" step=".1" value={translation[axis]} onChange={event => setTranslation(value => ({ ...value, [axis]: event.target.value }))} /></label>)}<button disabled={certifiedEditing}>平移活动分支</button></form>
        <div className="spatial-option-row"><label><input type="checkbox" checked={gridVisible} onChange={event => setGridVisible(event.target.checked)} />网格与坐标轴</label><label><input type="checkbox" checked={controlsVisible} onChange={event => setControlsVisible(event.target.checked)} />控制点</label>
          <label>捕捉 <select aria-label="空间网格捕捉" value={snap} onChange={event => setSnap(Number(event.target.value))}><option value="0">关闭</option><option value=".1">0.1</option><option value=".25">0.25</option><option value=".5">0.5</option></select></label>
          <label>显示半径 <input aria-label="空间管道显示半径" type="range" min=".015" max=".12" step=".005" value={radius} onChange={event => setRadius(Number(event.target.value))} /></label></div>
        <p>隐藏分支仍参与空间碰撞、投影与不变量计算。显示半径不参与数学曲线的碰撞判定。</p>
        {analysis.geometry.minimumDistance !== undefined && <p data-testid="spatial-clearance">非相邻空间线段最小间距：{analysis.geometry.minimumDistance.toPrecision(5)}（数值检查）</p>}
        {analysis.geometry.componentDistances.map(pair => <p key={`${pair.first}-${pair.second}`} data-testid="spatial-component-distance">分支 {pair.first + 1} 与分支 {pair.second + 1} 的最小空间距离：{pair.distance.toPrecision(5)}</p>)}</div></details>
    </div>
    <p className="spatial-boundary">空间建模支持至多 {SPATIAL_LIMITS.components} 个分支、{SPATIAL_LIMITS.points} 个点；正则投影最多 {SPATIAL_LIMITS.crossings} 个交叉。现有精确计算限 4 分支、640 点、12 交叉；Fox–Alexander 限单结，实时 Fox 证书至多 6 交叉。</p>
    {panel && <aside className="spatial-floating-panel" aria-label={titles[panel]}><header><div><span>MATHEMATICAL NOTEBOOK</span><h2>{titles[panel]}</h2></div><button aria-label="关闭空间数学面板" onClick={() => setPanel(undefined)}><X size={18} /></button></header>
      <div className="spatial-panel-body" ref={panelBody}>
        {panel === 'motion' && <MotionWitnessPanel result={motionEvidence} currentKey={frameGeometryKey} onApply={applyMotion}
          busy={motionCheck.busy} error={motionCheck.error} cancelled={motionCheck.cancelled} recheckMessage={motionMessage} onCancel={() => { motionReadIntent.current++; motionCheck.cancel(); }}
          onImport={() => motionFile.current?.click()} onExport={() => { if (motionEvidence) saveFile('KnotLab-vertex-motion-witness.json', JSON.stringify(motionEvidence) + '\n'); }}
          onRecheck={() => { if (motionEvidence) { motionReadIntent.current++; setMotionMessage(undefined); motionCheck.start({ kind: 'motion-recheck', model: frame, witness: motionEvidence }); } }} />}
        {panel === 'projection-evidence' && <ProjectionEvidencePanel result={projectionEvidence?.result} current={currentProjectionEvidence}
          busy={projectionCheck.busy} error={projectionCheck.error} cancelled={projectionCheck.cancelled} recheckMessage={projectionMessage} onCancel={() => { projectionReadIntent.current++; projectionCheck.cancel(); }}
          selected={evidenceCrossing} onSelect={setEvidenceCrossing}
          onViewEdges={index => { setEvidenceCrossing(index); setMobileView('space'); setPanel(undefined); setNotice(`投影证据交叉 ${index + 1}：黄色为上穿空间边，青色为下穿空间边。重新打开投影证据可继续阅读。`); }}
          onStart={() => { projectionReadIntent.current++; setProjectionEvidence(undefined); setProjectionMessage(undefined); projectionCheck.start({ kind: 'projection', model: frame }); }}
          onImport={() => projectionFile.current?.click()} onExport={() => { if (projectionEvidence?.result.evidence) saveFile('KnotLab-projection-evidence.json', JSON.stringify(projectionEvidence.result.evidence) + '\n'); }}
          onRecheck={() => { if (projectionEvidence?.result.evidence) { projectionReadIntent.current++; setProjectionMessage(undefined); projectionCheck.start({ kind: 'projection-recheck', model: frame, evidence: projectionEvidence.result.evidence }); } }} />}
        {calculation.error && <p role="alert">{calculation.error}</p>}{calculation.busy && <p role="status">正在独立线程中重新检查空间投影并精确计算…</p>}
        {panel === 'jones' && (calculation.result && analysis.projection ? <DrawingJonesLedger key={inputKey} result={calculation.result.bracket} projection={analysis.projection} onCrossing={setSelectedCrossing} /> : <p>先闭合全部分支并获得正则投影，再点击「计算 Jones 与 Alexander」。</p>)}
        {panel === 'alexander' && <>{calculation.result?.alexander && analysis.projection ? <DrawingAlexanderLedger key={inputKey} result={calculation.result.alexander} projection={analysis.projection} onCrossing={setSelectedCrossing} /> : <p>{calculation.result?.alexanderError ?? '当前单结的 Wirtinger、Fox 矩阵和 Alexander 余子式将在精确计算后显示。'}</p>}
          {analysis.drawing && <DrawingFoxCertificate key={'fox:' + analysis.inputKey} drawing={analysis.drawing} inputKey={drawingKey} result={calculation.result?.alexander} />}
          <p className="spatial-proof-scope">此处 Lean 核验的是从当前空间模型提取出的二维 Fox 计算主张。xyz 与投影改变会撤下旧回执；数值空间嵌入和投影提取尚未形式化。</p></>}
        {panel === 'pd' && (analysis.projection ? <><DrawingEncoding projection={analysis.projection} />
          {analysis.linkingNumbers.length > 0 && <><h3>分支间链接数</h3><p>混合交叉符号和的一半，使用当前各分支方向。</p><ul>{analysis.linkingNumbers.map(pair => <li key={`${pair.first}-${pair.second}`}><MathText>{`\\operatorname{lk}(K_{${pair.first + 1}},K_{${pair.second + 1}})=${pair.value}`}</MathText></li>)}</ul></>}
          <button onClick={exportDiagram}>导出当前二维图</button><button onClick={() => { if (svg.current) saveFile('KnotLab-spatial-projection.svg', svg.current.outerHTML, 'image/svg+xml'); }}>导出二维 SVG</button></> : <p>只有正则投影才能生成已验证的四端口图与 PD。当前空间草稿仍保留在画布中。</p>)}
        {panel === 'seifert' && (analysis.projection ? <DrawingSeifertPanel key={analysis.inputKey} projection={analysis.projection} onCrossing={setSelectedCrossing} /> : <p>Seifert 圈带需要当前有效的有向组合图。</p>)}
        {panel === 'compare' && <article className="spatial-comparison"><p>保持空间控制点不变，只改变右侧投影角度。每次精确计算后保存一份快照。</p><button disabled={!calculation.result} onClick={snapshot}>保存当前投影快照</button>
          <p>{comparable.length} 份快照属于当前空间曲线；{snapshots.length - comparable.length} 份来自修改前的曲线，未用于不变量一致性比较。</p>
          {comparable.map((item, index) => <section key={item.id}><h3>投影 {index + 1} · 方位 {item.azimuth.toFixed(1)}° / 仰角 {item.elevation.toFixed(1)}°</h3><p>{item.crossings} 交叉，writhe = {item.writhe}</p>
            <dl><dt>Bracket</dt><dd><Polynomial terms={item.bracket} /></dd><dt>Jones</dt><dd><Polynomial terms={item.jones} jones /></dd><dt>Alexander</dt><dd>{item.alexander ? <Polynomial terms={item.alexander} variable="t" /> : '单结算法不适用'}</dd></dl><details><summary>本投影 PD</summary><pre>{JSON.stringify(item.pd, null, 2)}</pre></details></section>)}
          {comparable.length >= 2 && <p data-testid="spatial-comparison-status">{comparable.every(item => samePolynomial(item.jones, comparable[0].jones)) ? '这些实际投影的 Jones 结果一致。' : 'Jones 对照出现不一致，请保留输入并检查约定或实现。'}{comparable.every(item => item.alexander && comparable[0].alexander && samePolynomial(item.alexander, comparable[0].alexander)) ? ' Alexander 结果也一致。' : ''}</p>}
          <p>空间曲线未变；交叉数、writhe、PD 和 bracket 可以随投影变化。有限次结果相同是实验核对，一般不变性来自 Reidemeister 定理与不变量的证明。</p><a href="#course/jones-normalize">阅读 Jones 良定义性的证明</a><a href="#course/local-moves">阅读 Reidemeister 变换</a></article>}
        {panel === 'guide' && <article className="spatial-guide"><h3>1 · 建立一条真实空间曲线</h3><p>选择 XY 工作平面，点击网格放置起点和后续点。修改 Z 偏移后再点击，新点会位于新高度，旧点不移动。也可以切换 XZ 或 YZ 平面并点「对准工作平面」。至少三个点后点「闭合分支」。</p>
          <h3>2 · 精确编辑与多分支</h3><p>选「移动点」，点击空间点，拖动红、绿、蓝轴或其平面手柄；下方也能直接输入 X、Y、Z。点击「新建分支」开始另一条曲线。工作平面不会拖动已存在的点。</p>
          <h3>3 · 区分空间与投影</h3><p>普通二维交叉允许两条线有不同深度；真实空间碰撞会被检查拒绝。单个合法空间模型在某些方向可能出现切触、重叠或顶点交叉，此时调整投影角度即可。锁定投影后旋转左侧相机只影响观察；取消锁定则右侧跟随相机。</p>
          <h3>4 · 观察数学如何出现</h3><p>点击右侧交叉，左侧高亮对应的两条真实空间线段。运行精确计算后，在 Jones 面板逐态追踪圆环，在 Alexander 面板检查 Wirtinger 关系和 Fox 矩阵。投影或xyz输入变化会立即撤下旧计算与证书。</p>
          <h3>继续学习</h3><nav><a href="#course/read-diagram">空间、嵌入与同痕</a><a href="#course/four-ports">正则投影与交叉</a><a href="#course/state-sum">完整平滑态和</a><a href="#course/fox-calculus">群与 Fox 微分</a><a href="#academy">七单元系统学习路线</a></nav>
          <h3>5 · 检查一条完整的移动路径</h3><p>启用「验证局部变形」，选择一个点并拖动或输入目标。系统检查固定边与相邻两条边的完整扫掠区域；只有全程检查通过后才能确认应用。面板可关闭，原模型与见证仍保留。还可在「投影证据」中重新扫描全部边对并导出可复核记录。</p>
          <p>尚未实现自动认证任意拖动轨迹、连续自由笔迹或通用 Seifert 正推离矩阵。普通编辑仍只检查端点；新模式严格限单个顶点的直线运动。</p></article>}
      </div>
    </aside>}
  </section>;
}
