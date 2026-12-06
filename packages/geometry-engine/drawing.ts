import { assertPlanarDiagram, countCircles, diagramSignature } from '../diagram-engine/diagram';
import { diagramFromEncounters, type Crossing, type Diagram, type Encounter, type Port } from '../knot-model/diagram';
import type { Vec2 } from './embedding';
import type { Projection, SegmentHit } from './projection';

/** All stored coordinates are mathematical (x right, y up), never screen coordinates. */
export interface DrawingPoint { id: string; x: number; y: number }
export interface DrawingComponent { id: string; closed: boolean; points: DrawingPoint[] }
export interface KnotDrawing {
  format: 'knotlab-drawing';
  version: 1;
  name: string;
  components: DrawingComponent[];
  /** A choice is explicit confirmation that this directed edge is the overpass. */
  choices: Record<string, string>;
}
export interface DrawingFile extends KnotDrawing { diagram?: Diagram }
export interface DrawingHit extends SegmentHit { edgeKey: string }
export interface DrawingCrossing { key: string; point: Vec2; first: DrawingHit; second: DrawingHit }
export interface DrawingAnalysis {
  crossings: DrawingCrossing[];
  issues: string[];
  pending: string[];
  topologyKey: string;
  /** Available only for closed, nondegenerate, fully confirmed input. */
  projection?: Projection;
  components: number;
}

export const DRAWING_LIMITS = { points: 640, components: 4, crossings: 12, coordinate: 1000,
  minEdge: 1e-4, minCrossingDistance: 1e-4, endpointDistance: 1e-5, minSine: 1e-5 } as const;
const EPS = 1e-8;
const cross = (a: Vec2, b: Vec2) => a[0] * b[1] - a[1] * b[0];
const dot = (a: Vec2, b: Vec2) => a[0] * b[0] + a[1] * b[1];
const point = (p: DrawingPoint): Vec2 => [p.x, p.y];
const diff = (a: Vec2, b: Vec2): Vec2 => [a[0] - b[0], a[1] - b[1]];
const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

export function emptyDrawing(): KnotDrawing {
  return { format: 'knotlab-drawing', version: 1, name: '我的纽结', components: [{ id: 'c0', points: [], closed: false }], choices: {} };
}

/** Parsing copies a bounded schema; saved polynomials/certificates are never accepted. */
export function parseDrawing(value: unknown): KnotDrawing {
  if (!isRecord(value) || value.format !== 'knotlab-drawing' || value.version !== 1 ||
      typeof value.name !== 'string' || value.name.length > 160 || !Array.isArray(value.components) ||
      value.components.length < 1 || value.components.length > DRAWING_LIMITS.components || !isRecord(value.choices)) {
    throw new Error('不是受支持的 KnotLab 绘图文件（格式 knotlab-drawing，版本 1）。');
  }
  const ids = new Set<string>();
  const checkId = (id: unknown) => {
    if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(id) || ids.has(id)) throw new Error('控制点与分支 ID 必须唯一且合法。');
    ids.add(id); return id;
  };
  let size = 0;
  const components = value.components.map((raw): DrawingComponent => {
    if (!isRecord(raw) || typeof raw.closed !== 'boolean' || !Array.isArray(raw.points)) throw new Error('曲线分支格式无效。');
    const id = checkId(raw.id);
    size += raw.points.length;
    if (size > DRAWING_LIMITS.points) throw new Error(`最多 ${DRAWING_LIMITS.points} 个控制点。`);
    const points = raw.points.map((p): DrawingPoint => {
      if (!isRecord(p) || typeof p.x !== 'number' || typeof p.y !== 'number' ||
          !Number.isFinite(p.x) || !Number.isFinite(p.y) || Math.abs(p.x) > DRAWING_LIMITS.coordinate || Math.abs(p.y) > DRAWING_LIMITS.coordinate) {
        throw new Error('控制点坐标必须是有限数且在允许范围内。');
      }
      return { id: checkId(p.id), x: p.x, y: p.y };
    });
    return { id, closed: raw.closed, points };
  });
  const choices: Record<string, string> = {};
  if (Object.keys(value.choices).length > DRAWING_LIMITS.crossings) throw new Error('保存的交叉选择超过计算预算。');
  for (const [key, choice] of Object.entries(value.choices)) {
    if (key.length > 420 || typeof choice !== 'string' || choice.length > 210 || !key.includes('|')) throw new Error('交叉确认信息格式无效。');
    choices[key] = choice;
  }
  const drawing: KnotDrawing = { format: 'knotlab-drawing', version: 1, name: value.name, components, choices };
  const analysis = analyzeDrawing(drawing);
  if (analysis.issues.some(issue => !issue.includes('尚未闭合') && !issue.includes('至少需要'))) throw new Error(analysis.issues.join(' '));
  if (Object.keys(choices).some(key => !analysis.crossings.some(hit => hit.key === key &&
      (choices[key] === hit.first.edgeKey || choices[key] === hit.second.edgeKey)))) throw new Error('交叉确认与当前几何不符；拒绝沿用过期信息。');
  if ('diagram' in value && value.diagram !== undefined) {
    if (!analysis.projection) throw new Error('保存的组合图无法由当前已确认几何重建。');
    try {
      if (!isRecord(value.diagram) || !Array.isArray(value.diagram.crossings) || !Array.isArray(value.diagram.arcs) ||
          value.diagram.crossings.length !== analysis.projection.diagram.crossings.length ||
          value.diagram.arcs.length !== analysis.projection.diagram.arcs.length ||
          value.diagram.isolatedCircles !== analysis.projection.diagram.isolatedCircles) throw new Error('shape');
      const saved = value.diagram as unknown as Diagram;
      assertPlanarDiagram(saved);
      if (diagramSignature(saved) !== diagramSignature(analysis.projection.diagram)) throw new Error('mismatch');
    } catch { throw new Error('保存的组合图与重新提取的图不一致。'); }
  }
  return drawing;
}

interface Edge { component: number; index: number; key: string; a: Vec2; b: Vec2; direction: Vec2; length: number }
export const drawingEdgeKey = (component: DrawingComponent, index: number) =>
  `${component.id}:${component.points[index].id}>${component.points[(index + 1) % component.points.length].id}`;
const makeHit = (edge: Edge, t: number): DrawingHit => ({ component: edge.component, edge: edge.index,
  t, depth: 0, direction: edge.direction, edgeKey: edge.key });

/** Robust, deliberately conservative PL general-position predicates. No smoothing/resampling. */
export function analyzeDrawing(drawing: KnotDrawing): DrawingAnalysis {
  const issues: string[] = [];
  const edges: Edge[] = [];
  const crossings: DrawingCrossing[] = [];
  const issue = (s: string) => { if (!issues.includes(s)) issues.push(s); };
  let pointCount = 0;
  if (!drawing.components.length || drawing.components.length > DRAWING_LIMITS.components) issue('分支数超出范围。');
  drawing.components.forEach((component, c) => {
    pointCount += component.points.length;
    if (!component.closed) issue(`分支 ${c + 1} 尚未闭合。`);
    if (component.points.length < 3) issue(`分支 ${c + 1} 至少需要三个控制点。`);
    if (component.points.some(p => !Number.isFinite(p.x) || !Number.isFinite(p.y) ||
        Math.abs(p.x) > DRAWING_LIMITS.coordinate || Math.abs(p.y) > DRAWING_LIMITS.coordinate)) {
      issue('控制点坐标必须是有限数且在允许范围内。');
      return;
    }
    const edgeCount = component.closed ? component.points.length : Math.max(0, component.points.length - 1);
    for (let i = 0; i < edgeCount; i++) {
      const a = point(component.points[i]), b = point(component.points[(i + 1) % component.points.length]);
      const direction = diff(b, a), length = Math.hypot(...direction);
      if (!Number.isFinite(length) || length < DRAWING_LIMITS.minEdge) { issue('存在零长或过短线段，请移动或删除重复控制点。'); continue; }
      edges.push({ component: c, index: i, key: drawingEdgeKey(component, i), a, b, direction, length });
    }
  });
  if (pointCount > DRAWING_LIMITS.points) issue(`最多 ${DRAWING_LIMITS.points} 个控制点。`);
  if (pointCount > DRAWING_LIMITS.points || drawing.components.length > DRAWING_LIMITS.components) return { crossings, issues, pending: [], topologyKey: '', components: 0 };
  for (let i = 0; i < edges.length; i++) for (let j = i + 1; j < edges.length; j++) {
    const a = edges[i], b = edges[j];
    const same = a.component === b.component;
    const component = drawing.components[a.component];
    const adjacent = same && (Math.abs(a.index - b.index) === 1 || component.closed &&
      Math.abs(a.index - b.index) === component.points.length - 1);
    const denominator = cross(a.direction, b.direction);
    const sine = Math.abs(denominator) / (a.length * b.length);
    if (adjacent) {
      if (sine < DRAWING_LIMITS.minSine && dot(a.direction, b.direction) < 0) issue('相邻线段折返重叠。');
      continue;
    }
    if (Math.max(a.a[0], a.b[0]) + EPS < Math.min(b.a[0], b.b[0]) ||
        Math.max(b.a[0], b.b[0]) + EPS < Math.min(a.a[0], a.b[0]) ||
        Math.max(a.a[1], a.b[1]) + EPS < Math.min(b.a[1], b.b[1]) ||
        Math.max(b.a[1], b.b[1]) + EPS < Math.min(a.a[1], a.b[1])) continue;
    const difference = diff(b.a, a.a);
    if (sine < DRAWING_LIMITS.minSine && Math.abs(cross(difference, a.direction)) / a.length < EPS &&
        Math.abs(cross(diff(b.b, a.a), a.direction)) / a.length < EPS) {
      issue('非相邻线段重叠或相切，不能确定正则纽结图。'); continue;
    }
    if (Math.abs(denominator) < EPS * EPS) continue;
    const t = cross(difference, b.direction) / denominator, u = cross(difference, a.direction) / denominator;
    if (t < -EPS || t > 1 + EPS || u < -EPS || u > 1 + EPS) continue;
    if (sine < DRAWING_LIMITS.minSine) { issue('交叉接近非横截切触。'); continue; }
    if (Math.min(t, 1 - t) * a.length < DRAWING_LIMITS.endpointDistance ||
        Math.min(u, 1 - u) * b.length < DRAWING_LIMITS.endpointDistance) { issue('交叉落在控制点或过于靠近顶点，请移动控制点。'); continue; }
    const p: Vec2 = [a.a[0] + t * a.direction[0], a.a[1] + t * a.direction[1]];
    if (crossings.some(hit => Math.hypot(...diff(p, hit.point)) < DRAWING_LIMITS.minCrossingDistance)) {
      issue('存在三重交点或无法可靠区分的邻近交叉。'); continue;
    }
    const [first, second] = a.key < b.key ? [makeHit(a, t), makeHit(b, u)] : [makeHit(b, u), makeHit(a, t)];
    crossings.push({ key: `${first.edgeKey}|${second.edgeKey}`, point: p, first, second });
    if (crossings.length > DRAWING_LIMITS.crossings) {
      issue(`当前精确计算最多支持 ${DRAWING_LIMITS.crossings} 个交叉；请简化图形。`);
      return { crossings, issues, pending: [], topologyKey: '', components: 0 };
    }
  }
  crossings.sort((a, b) => a.first.component - b.first.component || a.first.edge + a.first.t - b.first.edge - b.first.t || a.key.localeCompare(b.key));
  const word = drawing.components.map((_, c) => crossings.flatMap(hit => [hit.first, hit.second]
    .filter(part => part.component === c).map(part => ({ position: part.edge + part.t, key: `${hit.key}@${part.edgeKey}` })))
    .sort((a, b) => a.position - b.position).map(x => x.key));
  const topologyKey = JSON.stringify([drawing.components.map(c => [c.id, c.closed]), word]);
  const pending = crossings.filter(hit => drawing.choices[hit.key] !== hit.first.edgeKey && drawing.choices[hit.key] !== hit.second.edgeKey).map(hit => hit.key);
  const result: DrawingAnalysis = { crossings, issues, pending, topologyKey, components: drawing.components.length };
  if (issues.length || pending.length) return result;
  const visits: (Encounter & { position: number })[][] = drawing.components.map(() => []);
  const projected = crossings.map(hit => {
    const over = drawing.choices[hit.key] === hit.first.edgeKey ? hit.first : hit.second;
    const under = over === hit.first ? hit.second : hit.first;
    return { point: hit.point, over, under };
  });
  const vertices = projected.map((hit, index): Crossing => {
    const ports = [hit.over, hit.under].flatMap(segment => [
      { segment, incoming: true, angle: Math.atan2(-segment.direction[1], -segment.direction[0]) },
      { segment, incoming: false, angle: Math.atan2(segment.direction[1], segment.direction[0]) },
    ]).sort((a, b) => a.angle - b.angle);
    for (const segment of [hit.over, hit.under]) {
      const inPort = ports.findIndex(p => p.segment === segment && p.incoming) as Port;
      const outPort = ports.findIndex(p => p.segment === segment && !p.incoming) as Port;
      if ((inPort + 2) % 4 !== outPort) { issue('局部四端口不满足对径条件。'); }
      visits[segment.component].push({ crossing: index, inPort, outPort, position: segment.edge + segment.t });
    }
    return { over: ports[0].segment === hit.over ? 0 : 1,
      incoming: ports.map(p => p.incoming) as [boolean, boolean, boolean, boolean] };
  });
  if (issues.length) return result;
  visits.forEach(component => component.sort((a, b) => a.position - b.position));
  const diagram = diagramFromEncounters(vertices, visits);
  try {
    assertPlanarDiagram(diagram);
    if (countCircles(diagram) !== drawing.components.length) throw new Error('分支追踪与几何不一致。');
    result.projection = { kind: 'xy', paths: drawing.components.map(c => c.points.map(point)), crossings: projected, diagram };
  } catch (e) { issue(e instanceof Error ? e.message : '组合图验证失败。'); }
  return result;
}

/** Edits retain choices only when every directed crossing encounter and its order remain fixed. */
export function reconcileDrawing(previous: KnotDrawing, next: KnotDrawing): KnotDrawing {
  const before = analyzeDrawing(previous), after = analyzeDrawing({ ...next, choices: {} });
  const safe = !before.issues.length && !after.issues.length && before.topologyKey === after.topologyKey;
  return { ...next, choices: safe ? { ...previous.choices } : {} };
}

export function confirmDrawing(drawing: KnotDrawing): KnotDrawing {
  const analysis = analyzeDrawing(drawing);
  if (analysis.issues.length) throw new Error(analysis.issues.join(' '));
  return { ...drawing, choices: Object.fromEntries(analysis.crossings.map(hit => [hit.key,
    drawing.choices[hit.key] === hit.second.edgeKey ? hit.second.edgeKey : hit.first.edgeKey])) };
}

export function mirrorDrawing(drawing: KnotDrawing): KnotDrawing {
  const analysis = analyzeDrawing(drawing);
  return { ...drawing, choices: Object.fromEntries(analysis.crossings.filter(hit => drawing.choices[hit.key])
    .map(hit => [hit.key, drawing.choices[hit.key] === hit.first.edgeKey ? hit.second.edgeKey : hit.first.edgeKey])) };
}

export function reverseDrawing(drawing: KnotDrawing, componentIndex?: number): KnotDrawing {
  const before = analyzeDrawing(drawing);
  const next: KnotDrawing = { ...drawing, choices: {}, components: drawing.components.map((c, i) =>
    componentIndex === undefined || i === componentIndex ? { ...c, points: c.closed
      ? [c.points[0], ...c.points.slice(1).reverse()].filter(Boolean)
      : [...c.points].reverse() } : c) };
  const after = analyzeDrawing(next);
  // Undirected segment identities are unaffected by reversing an entire component.
  const undirected = (key: string) => { const [c, ends] = key.split(':'); return `${c}:${ends.split('>').sort().join('~')}`; };
  for (const hit of after.crossings) {
    const pair = [undirected(hit.first.edgeKey), undirected(hit.second.edgeKey)].sort().join('|');
    const old = before.crossings.find(h => [undirected(h.first.edgeKey), undirected(h.second.edgeKey)].sort().join('|') === pair);
    if (!old || !drawing.choices[old.key]) continue;
    next.choices[hit.key] = undirected(drawing.choices[old.key]) === undirected(hit.first.edgeKey) ? hit.first.edgeKey : hit.second.edgeKey;
  }
  return next;
}

export function drawingFile(drawing: KnotDrawing): DrawingFile {
  const safe = parseDrawing(drawing);
  const analysis = analyzeDrawing(safe);
  return { ...safe, ...(analysis.projection ? { diagram: analysis.projection.diagram } : {}) };
}

/** Full geometry AND directed combinatorics bind a computation to the current input version. */
export function drawingInputKey(drawing: KnotDrawing, diagram: Diagram): string {
  // Field arrays deliberately ignore property insertion order: parsing JSON and
  // copying an edited component must not change the identity of the same input.
  return JSON.stringify([
    drawing.components.map(c => [c.id, c.closed, c.points.map(p => [p.id, p.x, p.y])]),
    Object.entries(drawing.choices).sort(([a], [b]) => a.localeCompare(b)),
    diagram.crossings.map(c => [c.over, [...c.incoming]]),
    diagram.arcs.map(a => [a.from, a.to]), diagram.isolatedCircles,
  ]);
}
