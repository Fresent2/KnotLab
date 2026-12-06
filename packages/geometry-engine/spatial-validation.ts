import type { Vec3 } from './embedding';
import { SPATIAL_LIMITS, parseSpatialKnot, spatialPointVector, type SpatialKnot, type SpatialValidation,
  type SpatialEdgeRef, type SpatialClearance } from './spatial';

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lerp = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), a[2] + t * (b[2] - a[2])];
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const crossLength = (a: Vec3, b: Vec3) => Math.hypot(...cross(a, b));

/** Closest points on two finite Euclidean line segments. Endpoint and parallel cases are included.
 * This is a floating-point predicate, not an exact arithmetic intersection certificate. */
export function spatialSegmentDistance(a0: Vec3, a1: Vec3, b0: Vec3, b1: Vec3):
  { distance: number; s: number; t: number; first: Vec3; second: Vec3 } {
  const u = sub(a1, a0), v = sub(b1, b0), w = sub(a0, b0);
  const a = dot(u, u), b = dot(u, v), c = dot(v, v), d = dot(u, w), e = dot(v, w);
  let s = 0, t = 0;
  if (a === 0 && c === 0) { /* two points */ }
  else if (a === 0) t = clamp(e / c);
  else if (c === 0) s = clamp(-d / a);
  else {
    // |u×v|² avoids cancellation of a*c - b*b for nearly parallel edges.
    const normal = cross(u, v), denominator = dot(normal, normal);
    s = denominator > Number.EPSILON ** 2 * a * c ? clamp(dot(cross(v, w), normal) / denominator) : 0;
    t = (b * s + e) / c;
    if (t < 0) { t = 0; s = clamp(-d / a); }
    else if (t > 1) { t = 1; s = clamp((b - d) / a); }
  }
  const first = lerp(a0, a1, s), second = lerp(b0, b1, t);
  return { distance: Math.hypot(...sub(first, second)), s, t, first, second };
}

interface Edge { ref: SpatialEdgeRef; a: Vec3; b: Vec3; direction: Vec3; length: number }

/** Check that the current finite polygon is a numerically separated PL link embedding.
 * Passing at two edit endpoints says nothing about an interpolation between them. */
export function validateSpatialKnot(input: SpatialKnot): SpatialValidation {
  const result: SpatialValidation = { status: 'invalid', valid: false, issues: [], warnings: [],
    pointCount: 0, edgeCount: 0, tolerance: SPATIAL_LIMITS.minimumTolerance, componentDistances: [] };
  let knot: SpatialKnot;
  try { knot = parseSpatialKnot(input); }
  catch (error) {
    const message = error instanceof Error ? error.message : '空间数据结构无效。';
    result.issues.push(message);
    if (message.includes('最多') || message.includes('预算')) result.status = 'budget-exceeded';
    return result;
  }
  const points = knot.components.flatMap(c => c.points);
  result.pointCount = points.length;
  if (!points.length) { result.status = 'empty'; result.warnings.push('空白空间：请在工作平面上选择起点。'); return result; }
  const mins: number[] = [Infinity, Infinity, Infinity], maxs: number[] = [-Infinity, -Infinity, -Infinity];
  for (const p of points) for (const [i, value] of [p.x, p.y, p.z].entries()) {
    mins[i] = Math.min(mins[i], value); maxs[i] = Math.max(maxs[i], value);
  }
  const scale = Math.hypot(...maxs.map((x, i) => x - mins[i]));
  const tolerance = Math.max(SPATIAL_LIMITS.minimumTolerance, scale * SPATIAL_LIMITS.relativeTolerance);
  result.tolerance = tolerance;
  const collisionTolerance = tolerance * 10;
  const issue = (message: string) => { if (!result.issues.includes(message)) result.issues.push(message); };
  let draft = false;
  const edges: Edge[] = [];
  knot.components.forEach((component, ci) => {
    if (!component.closed) { draft = true; result.warnings.push(`分支 ${ci + 1} 尚未闭合，只能作为开放草稿。`); }
    if (component.closed && component.points.length < 3) issue(`闭合分支 ${ci + 1} 至少需要三个不同控制点。`);
    if (component.points.length === 0) { draft = true; result.warnings.push(`分支 ${ci + 1} 尚未绘制。`); }
    const size = component.closed ? component.points.length : Math.max(0, component.points.length - 1);
    for (let i = 0; i < size; i++) {
      const left = component.points[i], right = component.points[(i + 1) % component.points.length];
      const a = spatialPointVector(left), b = spatialPointVector(right), direction = sub(b, a), length = Math.hypot(...direction);
      const ref = { component: ci, componentId: component.id, edge: i, from: left.id, to: right.id };
      if (length <= collisionTolerance) { issue(`分支 ${ci + 1} 存在零长度或过短的空间边（${left.id} → ${right.id}）。`); continue; }
      edges.push({ ref, a, b, direction, length });
    }
  });
  result.edgeCount = edges.length;
  let nearest: SpatialClearance | undefined;
  const betweenComponents = new Map<string, { first: number; second: number; distance: number }>();
  for (let i = 0; i < edges.length; i++) for (let j = i + 1; j < edges.length; j++) {
    const first = edges[i], second = edges[j];
    const same = first.ref.component === second.ref.component;
    const component = knot.components[first.ref.component];
    const difference = Math.abs(first.ref.edge - second.ref.edge);
    const adjacent = same && (difference === 1 || component.closed && difference === component.points.length - 1);
    if (adjacent) {
      if (dot(first.direction, second.direction) < 0 &&
          crossLength(first.direction, second.direction) <= SPATIAL_LIMITS.minSine * first.length * second.length)
        issue(`分支 ${first.ref.component + 1} 的相邻空间边折返重叠或过于接近折返。`);
      continue;
    }
    const candidate = spatialSegmentDistance(first.a, first.b, second.a, second.b);
    if (!same) {
      const firstComponent = Math.min(first.ref.component, second.ref.component);
      const secondComponent = Math.max(first.ref.component, second.ref.component);
      const pair = `${firstComponent}:${secondComponent}`, old = betweenComponents.get(pair);
      if (!old || candidate.distance < old.distance) betweenComponents.set(pair, { first: firstComponent, second: secondComponent, distance: candidate.distance });
    }
    if (!nearest || candidate.distance < nearest.distance) nearest = {
      distance: candidate.distance, first: first.ref, second: second.ref, firstPoint: candidate.first, secondPoint: candidate.second };
    if (candidate.distance <= collisionTolerance) issue(same
      ? `分支 ${first.ref.component + 1} 的非相邻空间边相交、重叠或距离低于数值安全界限。`
      : `分支 ${first.ref.component + 1} 与 ${second.ref.component + 1} 发生空间碰撞或距离低于数值安全界限。`);
  }
  result.closest = nearest;
  result.minimumDistance = nearest?.distance;
  result.componentDistances = [...betweenComponents.values()].sort((a, b) => a.first - b.first || a.second - b.second);
  if (nearest && nearest.distance > collisionTolerance && nearest.distance <= 100 * tolerance)
    result.warnings.push('非相邻空间边间距接近数值精度范围；建议增大间距后再进行编辑。');
  if (result.issues.length) result.status = 'invalid';
  else if (draft) result.status = 'draft';
  else { result.status = 'valid'; result.valid = true; }
  return result;
}
