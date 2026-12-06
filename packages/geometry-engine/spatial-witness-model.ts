import { orientedSpatialPoints, parseSpatialKnot, spatialPointVector, type SpatialKnot } from './spatial';
import { bits, vec, type Q3 } from './spatial-witness-exact';
import { SPATIAL_WITNESS_LIMITS, type WitnessEdge } from './spatial-witness-types';

export function spatialGeometryKey(input: SpatialKnot): string {
  const knot = parseSpatialKnot(input);
  return JSON.stringify([knot.version, knot.components.map(c => [c.id, c.closed, c.orientation,
    c.points.map(p => [p.id, p.x, p.y, p.z])])]);
}
export interface ExactEdge extends WitnessEdge { qa: Q3; qb: Q3 }
export function witnessEdges(knot: SpatialKnot): ExactEdge[] {
  const result: ExactEdge[] = [];
  knot.components.forEach((component, ci) => {
    const points = orientedSpatialPoints(component);
    points.forEach((p, edge) => {
      const end = points[(edge + 1) % points.length], a = spatialPointVector(p), b = spatialPointVector(end);
      result.push({ index: result.length, component: ci, componentId: component.id, edge,
        from: p.id, to: end.id, a, b, qa: vec(a), qb: vec(b) });
    });
  });
  return result;
}
export function publicEdge({ qa: _a, qb: _b, ...edge }: ExactEdge): WitnessEdge { return edge; }
export function sharedEndpoint(a: ExactEdge, b: ExactEdge): Q3 | undefined {
  if (a.component !== b.component) return;
  if (a.from === b.from || a.from === b.to) return a.qa;
  if (a.to === b.from || a.to === b.to) return a.qb;
  return undefined;
}
export function witnessModelIssues(knot: SpatialKnot): string[] {
  const issues: string[] = [], count = knot.components.reduce((s, c) => s + c.points.length, 0);
  if (count > SPATIAL_WITNESS_LIMITS.points || knot.components.length > SPATIAL_WITNESS_LIMITS.components)
    issues.push(`本见证预算为 ${SPATIAL_WITNESS_LIMITS.points} 点、${SPATIAL_WITNESS_LIMITS.components} 分支；未改变普通编辑预算。`);
  if (knot.components.some(c => !c.closed || c.points.length < 3)) issues.push('见证只处理每个分支至少三个点的闭合有限折线。');
  if (knot.components.some(c => c.points.some(p => vec(spatialPointVector(p)).some(x => bits(x) > SPATIAL_WITNESS_LIMITS.coordinateBits))))
    issues.push(`坐标的精确二进制有理表示超出 ${SPATIAL_WITNESS_LIMITS.coordinateBits} 位预算。`);
  return issues;
}
/** Bounded canonical JSON, rejecting non-data values, sparse arrays and extra properties. */
export function canonicalWitnessData(value: unknown): string {
  let nodes = 0;
  const visit = (v: unknown, depth: number): string => {
    if (++nodes > 200_000 || depth > 24) throw new Error('见证结构超出复核预算。');
    if (typeof v === 'string' && v.length > SPATIAL_WITNESS_LIMITS.fileBytes) throw new Error('见证字符串超出预算。');
    if (v === null || typeof v === 'boolean' || typeof v === 'string') return JSON.stringify(v);
    if (typeof v === 'number' && Number.isFinite(v)) return JSON.stringify(v);
    if (Array.isArray(v) && v.length > 200_000) throw new Error('见证数组超出预算。');
    if (Array.isArray(v)) return '[' + Array.from({ length: v.length }, (_, i) => {
      if (!(i in v)) throw new Error('见证数组不可稀疏。'); return visit(v[i], depth + 1);
    }).join(',') + ']';
    if (typeof v === 'object' && v !== null && (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null))
      return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + visit((v as Record<string, unknown>)[k], depth + 1)).join(',') + '}';
    throw new Error('见证必须是有限 JSON 数据。');
  };
  const result = visit(value, 0);
  if (new TextEncoder().encode(result).byteLength > SPATIAL_WITNESS_LIMITS.fileBytes) throw new Error('见证文件超出 2 MB 预算。');
  return result;
}
