import { assertPlanarDiagram, countCircles, diagramSignature } from '../diagram-engine/diagram';
import { crossingSign, diagramFromEncounters, type Crossing, type Encounter, type Port } from '../knot-model/diagram';
import { analyzeDrawing, DRAWING_LIMITS, drawingEdgeKey, type KnotDrawing } from './drawing';
import type { Vec2, Vec3 } from './embedding';
import type { SegmentHit, Projection } from './projection';
import { DEFAULT_SPATIAL_PROJECTION, SPATIAL_LIMITS, orientedSpatialPoints, parseSpatialKnot,
  projectSpatialPoint, spatialBasis, spatialInputKey, spatialPointVector,
  type SpatialAnalysis, type SpatialBasis, type SpatialKnot, type SpatialProjectionResult,
  type SpatialProjectionSettings, type SpatialValidation } from './spatial';
import { validateSpatialKnot } from './spatial-validation';

const cross = (a: Vec2, b: Vec2): number => a[0] * b[1] - a[1] * b[0];
const dot = (a: Vec2, b: Vec2): number => a[0] * b[0] + a[1] * b[1];
const delta = (a: Vec2, b: Vec2): Vec2 => [a[0] - b[0], a[1] - b[1]];
const EPS = 1e-8;
interface Edge { component: number; index: number; key: string; a: Vec3; b: Vec3; direction: Vec2; length: number }
interface Hit extends SegmentHit { edgeKey: string }
interface Intersection { key: string; point: Vec2; first: Hit; second: Hit }
const hit = (edge: Edge, t: number): Hit => ({ component: edge.component, edge: edge.index, t,
  depth: edge.a[2] + t * (edge.b[2] - edge.a[2]), direction: edge.direction, edgeKey: edge.key });

/** Reuses the original finite Diagram, CCW ports and sphere rotation-system validation.
 * Only the intersection scan is generalized to an arbitrary oriented orthogonal camera frame. */
function buildProjection(knot: SpatialKnot, geometry: SpatialValidation, settings: SpatialProjectionSettings): SpatialProjectionResult {
  const basis = spatialBasis(settings);
  const oriented = knot.components.map(orientedSpatialPoints);
  const transformed = oriented.map(points => points.map(p => projectSpatialPoint(spatialPointVector(p), basis)));
  const drawing: KnotDrawing = { format: 'knotlab-drawing', version: 1, name: `${knot.name.slice(0, 150)} · 空间投影`, choices: {},
    components: knot.components.map((c, i) => ({ id: c.id, closed: c.closed,
      points: transformed[i].map(([x, y], j) => ({ id: oriented[i][j].id, x, y })) })) };
  const edges: Edge[] = [];
  transformed.forEach((points, ci) => {
    const componentEdges = points.map((a, index): Edge => {
      const b = points[(index + 1) % points.length], direction: Vec2 = [b[0] - a[0], b[1] - a[1]];
      const length = Math.hypot(...direction);
      if (length < DRAWING_LIMITS.minEdge) throw new Error('投影线段退化为点或过短；请调整观察方向。');
      return { component: ci, index, key: drawingEdgeKey(drawing.components[ci], index), a, b, direction, length };
    });
    componentEdges.forEach((edge, i) => {
      const next = componentEdges[(i + 1) % componentEdges.length];
      if (dot(edge.direction, next.direction) < 0 &&
          Math.abs(cross(edge.direction, next.direction)) < DRAWING_LIMITS.minSine * edge.length * next.length)
        throw new Error('当前投影中的相邻线段折返重叠；空间曲线未被修改。');
    });
    edges.push(...componentEdges);
  });
  const intersections: Intersection[] = [];
  for (let i = 0; i < edges.length; i++) for (let j = i + 1; j < edges.length; j++) {
    const left = edges[i], right = edges[j];
    const same = left.component === right.component;
    if (same && (Math.abs(left.index - right.index) === 1 || Math.abs(left.index - right.index) === transformed[left.component].length - 1)) continue;
    if (Math.max(left.a[0], left.b[0]) + EPS < Math.min(right.a[0], right.b[0]) ||
        Math.max(right.a[0], right.b[0]) + EPS < Math.min(left.a[0], left.b[0]) ||
        Math.max(left.a[1], left.b[1]) + EPS < Math.min(right.a[1], right.b[1]) ||
        Math.max(right.a[1], right.b[1]) + EPS < Math.min(left.a[1], left.b[1])) continue;
    const difference: Vec2 = [right.a[0] - left.a[0], right.a[1] - left.a[1]];
    const denominator = cross(left.direction, right.direction);
    const sine = Math.abs(denominator) / (left.length * right.length);
    if (sine < DRAWING_LIMITS.minSine && Math.abs(cross(difference, left.direction)) / left.length < EPS &&
        Math.abs(cross([right.b[0] - left.a[0], right.b[1] - left.a[1]], left.direction)) / left.length < EPS)
      throw new Error('当前投影的非相邻线段重叠或相切；请调整投影角度。');
    if (Math.abs(denominator) < EPS * EPS) continue;
    const s = cross(difference, right.direction) / denominator, t = cross(difference, left.direction) / denominator;
    if (s < -EPS || s > 1 + EPS || t < -EPS || t > 1 + EPS) continue;
    if (sine < DRAWING_LIMITS.minSine) throw new Error('当前投影出现接近切触的非横截交叉。');
    if (Math.min(s, 1 - s) * left.length < DRAWING_LIMITS.endpointDistance ||
        Math.min(t, 1 - t) * right.length < DRAWING_LIMITS.endpointDistance)
      throw new Error('当前投影的交叉落在顶点或过于靠近顶点；请调整投影角度。');
    const point: Vec2 = [left.a[0] + s * left.direction[0], left.a[1] + s * left.direction[1]];
    if (intersections.some(item => Math.hypot(...delta(item.point, point)) < DRAWING_LIMITS.minCrossingDistance))
      throw new Error('当前投影出现三重交点或多个过于接近的交叉。');
    const a = hit(left, s), b = hit(right, t);
    if (Math.abs(a.depth - b.depth) <= Math.max(1e-6, geometry.tolerance * 10))
      throw new Error('交叉两条空间边的深度差过小，无法可靠确定上下穿。');
    const [first, second] = a.edgeKey < b.edgeKey ? [a, b] : [b, a];
    intersections.push({ key: `${first.edgeKey}|${second.edgeKey}`, point, first, second });
    if (intersections.length > SPATIAL_LIMITS.crossings) throw new Error(`当前投影超过 ${SPATIAL_LIMITS.crossings} 交叉的组合提取预算；仍可观察空间模型。`);
  }
  intersections.sort((a, b) => a.first.component - b.first.component || a.first.edge + a.first.t - b.first.edge - b.first.t || a.key.localeCompare(b.key));
  const crossings = intersections.map(item => {
    const over = item.first.depth > item.second.depth ? item.first : item.second;
    const under = over === item.first ? item.second : item.first;
    drawing.choices[item.key] = over.edgeKey;
    return { point: item.point, over, under };
  });
  const visits: (Encounter & { position: number })[][] = knot.components.map(() => []);
  const vertices = crossings.map((intersection, index): Crossing => {
    const ports = [intersection.over, intersection.under].flatMap(segment => [
      { segment, incoming: true, angle: Math.atan2(-segment.direction[1], -segment.direction[0]) },
      { segment, incoming: false, angle: Math.atan2(segment.direction[1], segment.direction[0]) },
    ]).sort((a, b) => a.angle - b.angle);
    for (const segment of [intersection.over, intersection.under]) {
      const inPort = ports.findIndex(p => p.segment === segment && p.incoming) as Port;
      const outPort = ports.findIndex(p => p.segment === segment && !p.incoming) as Port;
      if ((inPort + 2) % 4 !== outPort) throw new Error('投影的局部四端口不满足对径条件。');
      visits[segment.component].push({ crossing: index, inPort, outPort, position: segment.edge + segment.t });
    }
    return { over: ports[0].segment === intersection.over ? 0 : 1,
      incoming: ports.map(p => p.incoming) as [boolean, boolean, boolean, boolean] };
  });
  visits.forEach(component => component.sort((a, b) => a.position - b.position));
  const diagram = diagramFromEncounters(vertices, visits);
  assertPlanarDiagram(diagram);
  if (countCircles(diagram) !== knot.components.length) throw new Error('空间分支与组合图中的定向分支数不一致。');
  const projection: Projection = { kind: 'xy', paths: transformed.map(points => points.map(([x, y]): Vec2 => [x, y])), crossings, diagram };
  const calculationIssues: string[] = [];
  if (vertices.length > DRAWING_LIMITS.crossings) calculationIssues.push(`投影含 ${vertices.length} 交叉；精确 Jones/Fox 计算保持 ${DRAWING_LIMITS.crossings} 交叉上限。`);
  if (geometry.pointCount > DRAWING_LIMITS.points) calculationIssues.push(`当前空间模型有 ${geometry.pointCount} 点；现有精确计算接口支持 ${DRAWING_LIMITS.points} 点。`);
  if (knot.components.length > DRAWING_LIMITS.components) calculationIssues.push(`当前有 ${knot.components.length} 分支；现有精确计算接口支持 ${DRAWING_LIMITS.components} 分支。`);
  let supportedDrawing: KnotDrawing | undefined;
  if (!calculationIssues.length) {
    const extracted = analyzeDrawing(drawing);
    if (!extracted.projection) throw new Error(`原有 Diagram 接口拒绝此投影：${extracted.issues.join(' ') || '交叉未能完整确认。'}`);
    if (diagramSignature(diagram) !== diagramSignature(extracted.projection.diagram)) throw new Error('空间投影与原有绘图接口的 Diagram 约定不一致。');
    supportedDrawing = drawing;
  }
  const linkingNumbers: SpatialProjectionResult['linkingNumbers'] = [];
  for (let first = 0; first < knot.components.length; first++) for (let second = first + 1; second < knot.components.length; second++) {
    let total = 0;
    crossings.forEach((crossing, i) => {
      if (Math.min(crossing.over.component, crossing.under.component) === first && Math.max(crossing.over.component, crossing.under.component) === second)
        total += crossingSign(vertices[i]);
    });
    if (total % 2 !== 0) throw new Error('混合交叉符号和不是偶数，当前组合投影无法通过链环一致性检查。');
    linkingNumbers.push({ first, second, value: total / 2 });
  }
  return { projection, basis, drawing: supportedDrawing, calculationIssues, linkingNumbers };
}

/** Public strict projection. Invalid/open spatial input never becomes a calculable link diagram. */
export function projectSpatialKnot(knot: SpatialKnot, settings: SpatialProjectionSettings = knot.projection): SpatialProjectionResult {
  const safe = parseSpatialKnot({ ...knot, projection: settings });
  const geometry = validateSpatialKnot(safe);
  if (!geometry.valid) throw new Error(geometry.issues.join(' ') || geometry.warnings.join(' ') || '空间曲线尚未形成合法闭合嵌入。');
  return buildProjection(safe, geometry, safe.projection);
}

/** UI analysis preserves draft shadows and distinguishes invalid geometry from invalid projection. */
export function analyzeSpatialKnot(input: SpatialKnot): SpatialAnalysis {
  const geometry = validateSpatialKnot(input);
  let knot: SpatialKnot;
  try { knot = parseSpatialKnot(input); }
  catch { return { geometry, paths: [], basis: spatialBasis(DEFAULT_SPATIAL_PROJECTION), previewPaths: [],
    projectionIssues: [], calculationIssues: [], linkingNumbers: [], inputKey: '' }; }
  const paths = knot.components.map(c => orientedSpatialPoints(c).map(spatialPointVector));
  const basis = spatialBasis(knot.projection);
  const result: SpatialAnalysis = { geometry, paths, basis,
    previewPaths: paths.map(points => points.map(p => { const q = projectSpatialPoint(p, basis); return [q[0], q[1]]; })),
    projectionIssues: [], calculationIssues: [], linkingNumbers: [], inputKey: spatialInputKey(knot) };
  if (!geometry.valid) return result;
  try { Object.assign(result, buildProjection(knot, geometry, knot.projection)); }
  catch (error) { result.projectionIssues.push(error instanceof Error ? error.message : '当前观察方向不是正则投影。'); }
  return result;
}

/** Explicit, bounded search changes the projection only. It never moves a spatial control point. */
export function findNearbySpatialProjection(knot: SpatialKnot): SpatialProjectionSettings | undefined {
  const safe = parseSpatialKnot(knot), geometry = validateSpatialKnot(safe);
  if (!geometry.valid) return undefined;
  const offsets: [number, number][] = [[0, 0], [0.8, 0.6], [-0.8, 0.6], [1.5, -1.1], [-2, -1.3], [3, 2], [-3, 2], [5, -4], [11, 7], [-13, 9], [23, -17], [37, 29]];
  const principalAngle = (degrees: number) => ((degrees + 180) % 360 + 360) % 360 - 180;
  for (const [da, de] of offsets) {
    const settings = { ...safe.projection, locked: true, azimuth: principalAngle(safe.projection.azimuth + da), elevation: principalAngle(safe.projection.elevation + de) };
    try { buildProjection(safe, geometry, settings); return settings; }
    catch { /* Try the next displayed, deterministic candidate. */ }
  }
  return undefined;
}
