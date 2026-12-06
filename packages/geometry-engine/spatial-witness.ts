import type { Vec3 } from './embedding';
import { parseSpatialKnot, validateSpatialKnot, type SpatialKnot } from './spatial';
import * as R from './spatial-witness-exact';
import { canonicalWitnessData, publicEdge, sharedEndpoint, spatialGeometryKey, witnessEdges, witnessModelIssues } from './spatial-witness-model';
import type { VertexMotionRequest, VertexMotionResult, VertexMotionRecheck, MotionCollision } from './spatial-witness-types';
export { spatialGeometryKey } from './spatial-witness-model';
export { SPATIAL_WITNESS_LIMITS } from './spatial-witness-types';
export type { VertexMotionRequest, VertexMotionResult, VertexMotionRecheck, MotionCollision, SweptTriangle, WitnessEdge } from './spatial-witness-types';

export function applyVertexMotion(before: SpatialKnot, request: VertexMotionRequest): SpatialKnot {
  const knot = parseSpatialKnot(before);
  if (!request || typeof request.componentId !== 'string' || typeof request.pointId !== 'string' ||
      !Array.isArray(request.to) || request.to.length !== 3 || !Array.from(request.to).every(x => typeof x === 'number' && Number.isFinite(x) && Math.abs(x) <= 500))
    throw new Error('单顶点运动请求需要有效分支/点 ID 与三个有限有界目标坐标。');
  const component = knot.components.find(c => c.id === request.componentId), point = component?.points.find(p => p.id === request.pointId);
  if (!point) throw new Error('运动请求没有指向当前分支中的实际控制点。');
  [point.x, point.y, point.z] = request.to; return knot;
}

/** Whole-path certificate for one vertex moving linearly. No time samples enter a predicate. */
export function certifyVertexMotion(input: SpatialKnot, rawRequest: VertexMotionRequest): VertexMotionResult {
  const before = parseSpatialKnot(input), after = applyVertexMotion(before, rawRequest);
  const request: VertexMotionRequest = { componentId: rawRequest.componentId, pointId: rawRequest.pointId, to: [...rawRequest.to] };
  const result: VertexMotionResult = { format: 'knotlab-vertex-motion-witness', version: 1, arithmetic: 'exact-binary64-rational-v1',
    status: 'uncertain', reasons: [], before, request, beforeGeometryKey: spatialGeometryKey(before), afterGeometryKey: spatialGeometryKey(after),
    edges: [], triangles: [], pairChecks: [], summary: { points: before.components.reduce((s, c) => s + c.points.length, 0),
      fixedPairs: 0, sweepPairs: 0, movingPairs: 0, identityMotion: false } };
  result.reasons.push(...witnessModelIssues(before), ...witnessModelIssues(after));
  if (result.reasons.length) return result;
  const edges = witnessEdges(before); result.edges = edges.map(publicEdge);
  const moving = edges.filter(edge => edge.from === request.pointId || edge.to === request.pointId);
  if (moving.length !== 2) { result.reasons.push('只支持闭合折线上恰有两条相邻边的单顶点运动。'); return result; }
  const source = before.components.find(c => c.id === request.componentId)!.points.find(p => p.id === request.pointId)!;
  const origin: Vec3 = [source.x, source.y, source.z], start = R.vec(origin), finish = R.vec(request.to), displacement = R.vsub(finish, start);
  result.summary.identityMotion = R.same(start, finish);
  const block = (collision: MotionCollision, reason: string): VertexMotionResult => {
    result.status = 'blocked'; result.collision = collision; result.reasons = [reason]; return result;
  };
  const collision = (kind: MotionCollision['kind'], firstEdge: number, time: R.Q, point: R.Q3, secondEdge?: number): MotionCollision => ({
    kind, firstEdge, ...(secondEdge === undefined ? {} : { secondEdge }), time: R.number(time), timeExact: R.text(time), point: R.xyz(point), pointExact: R.exactXYZ(point) });
  for (const edge of edges) if (R.same(edge.qa, edge.qb))
    return block(collision('initial-edge-contact', edge.index, R.ZERO, edge.qa), '初始模型含精确零长边。');
  // The entire initial embedding is checked exactly, including all unchanged edge pairs.
  for (let i = 0; i < edges.length; i++) for (let j = i + 1; j < edges.length; j++) {
    result.summary.fixedPairs++;
    const a = edges[i], b = edges[j], allowed = sharedEndpoint(a, b), hit = R.segmentIntersection(a.qa, a.qb, b.qa, b.qb);
    if (hit.points && !(allowed && hit.points.every(p => R.same(p, allowed))))
      return block(collision('initial-edge-contact', i, R.ZERO, hit.points.find(p => !allowed || !R.same(p, allowed)) ?? hit.points[0], j), '初始折线存在精确相交或相邻重叠，不能作为嵌入运动的起点。');
    result.pairChecks.push({ phase: 'initial', first: i, second: j, result: hit.points ? 'shared-endpoint' : 'disjoint', method: hit.method });
  }
  if (!result.summary.identityMotion) {
    const fixed = edges.filter(edge => !moving.includes(edge));
    for (const edge of moving) {
      const anchor = edge.from === request.pointId ? edge.qb : edge.qa;
      const anchorId = edge.from === request.pointId ? edge.to : edge.from;
      const radial = R.vsub(start, anchor), normal = R.cross(radial, displacement);
      const area2 = R.dot(normal, normal), scale2 = R.mul(R.dot(radial, radial), R.dot(displacement, displacement));
      const sine2 = R.div(area2, scale2), minimumSine2 = R.q(1n, 100000000000000000000n);
      result.triangles.push({ edge: edge.index, anchor: R.xyz(anchor), from: [...origin], to: [...request.to],
        normalExact: R.exactXYZ(normal), areaSquaredExact: R.text(area2), scaleSquaredExact: R.text(scale2),
        sineSquaredExact: R.text(sine2), minimumSineSquaredExact: R.text(minimumSine2),
        guard: !R.sign(area2) ? 'degenerate' : R.cmp(sine2, minimumSine2) <= 0 ? 'near-degenerate' : 'passed' });
      if (!R.sign(area2)) { result.reasons.push(`边 ${edge.index} 的扫掠三角精确退化；本充分条件不认证此情形。`); continue; }
      if (R.cmp(sine2, minimumSine2) <= 0)
        result.reasons.push(`边 ${edge.index} 的扫掠三角接近退化，未通过严格有理角度安全阈值。`);
      for (const other of fixed) {
        result.summary.sweepPairs++;
        const hit = R.triangleIntersection(anchor, start, finish, other.qa, other.qb);
        const mayShare = other.component === edge.component && (other.from === anchorId || other.to === anchorId);
        if (hit.points && !(mayShare && hit.points.every(p => R.same(p, anchor)))) {
          const point = hit.points.find(p => !mayShare || !R.same(p, anchor)) ?? hit.points[0];
          const bary = R.barycentric(anchor, start, finish, point), alongEdge = R.add(bary[1], bary[2]);
          if (!R.sign(alongEdge)) return block(collision('initial-edge-contact', edge.index, R.ZERO, point, other.index), '非相邻固定边经过运动边的固定端点。');
          const time = R.div(bary[2], alongEdge);
          if (!R.unit(time) || !R.unit(alongEdge) || !R.same(R.lerp(anchor, R.lerp(start, finish, time), alongEdge), point)) throw new Error('Exact swept-contact reconstruction failed.');
          return block(collision('swept-edge-contact', edge.index, time, point, other.index), '整个直线运动中确有运动边接触固定边；起终点检查不足以排除此事件。');
        }
        result.pairChecks.push({ phase: 'sweep', first: edge.index, second: other.index, result: hit.points ? 'shared-endpoint' : 'disjoint', method: hit.method });
      }
    }
    // The two moving edges share the same V(t). Intersections of their swept surfaces at different times are irrelevant.
    const anchors = moving.map(edge => edge.from === request.pointId ? edge.qb : edge.qa), line = R.vsub(anchors[1], anchors[0]);
    if (R.zeroVec(line)) return block(collision('initial-edge-contact', moving[0].index, R.ZERO, anchors[0], moving[1].index), '两个固定邻点重合。');
    const c0 = R.cross(R.vsub(start, anchors[0]), line), dc = R.cross(displacement, line);
    const coordinate = line.findIndex(x => R.sign(x) !== 0), k = dc.findIndex(x => R.sign(x) !== 0);
    let contactTime: R.Q | undefined;
    if (k >= 0) {
      const t = R.div(R.neg(c0[k]), dc[k]);
      if (R.unit(t) && R.zeroVec(R.vadd(c0, R.scale(dc, t)))) contactTime = t;
    } else if (R.zeroVec(c0)) {
      // Collinear for all t. A strict interior interval has no overlap, but swept triangles already caused uncertainty.
      const l0 = R.div(R.sub(start[coordinate], anchors[0][coordinate]), line[coordinate]);
      const l1 = R.div(R.sub(finish[coordinate], anchors[0][coordinate]), line[coordinate]);
      if (!R.strictUnit(l1)) {
        const boundary = R.cmp(l1, R.ZERO) <= 0 ? R.ZERO : R.ONE;
        contactTime = R.div(R.sub(boundary, l0), R.sub(l1, l0));
      }
    }
    result.summary.movingPairs++;
    if (contactTime) {
      const point = R.lerp(start, finish, contactTime), lambda = R.div(R.sub(point[coordinate], anchors[0][coordinate]), line[coordinate]);
      if (!R.strictUnit(lambda)) {
        // Outside (A,B), V(t) itself is the permitted shared vertex. Mark the fixed anchor lying inside the OTHER moving edge instead.
        const illegalPoint = R.cmp(lambda, R.ZERO) < 0 ? anchors[0] : R.cmp(lambda, R.ONE) > 0 ? anchors[1] : point;
        return block(collision('moving-edge-degeneracy', moving[0].index, contactTime, illegalPoint, moving[1].index), '两条运动边在同一时刻发生零长边或相邻重叠。');
      }
      // A straight-through vertex is not a collision. This implementation conservatively excludes this boundary.
      result.reasons.push('运动中顶点与两固定邻点共线；虽未发现重叠，本充分条件保守地不认证该退化时刻。');
    }
    result.pairChecks.push({ phase: 'moving-pair', first: moving[0].index, second: moving[1].index, result: 'nonoverlap', method: 'same-time-affine-collinearity-predicate' });
  }
  // Compatibility safety gate only; it is not used as the exact proof of the initial embedding or of the path.
  for (const [label, model] of [['起点', before], ['终点', after]] as const) {
    const numerical = validateSpatialKnot(model);
    if (!numerical.valid) result.reasons.push(`${label}未通过现有编辑器数值安全策略：${numerical.issues.join(' ') || numerical.status}`);
  }
  if (!result.reasons.length) { result.status = 'certified'; result.reasons.push(result.summary.identityMotion
    ? '恒等运动：完整初始边对精确检查通过，曲线保持不变。'
    : '完整初始边对、两片完整扫掠三角与全部固定边、同时间运动边均通过精确有理检查。'); }
  return result;
}

/** Recompute every predicate; imported status, pair lists and collision time are not trusted. */
export function recheckVertexMotionWitness(value: unknown, current?: SpatialKnot): VertexMotionRecheck {
  try {
    const canonical = canonicalWitnessData(value);
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('不是运动见证对象。');
    const candidate = value as VertexMotionResult;
    if (candidate.format !== 'knotlab-vertex-motion-witness' || candidate.version !== 1) throw new Error('不支持的运动见证版本。');
    const result = certifyVertexMotion(candidate.before, candidate.request);
    if (canonical !== canonicalWitnessData(result)) throw new Error('导入的运动见证与从原始坐标重新计算的完整结果不一致。');
    let matchesCurrent: VertexMotionRecheck['matchesCurrent'];
    if (current) {
      const key = spatialGeometryKey(current), a = key === result.beforeGeometryKey, b = key === result.afterGeometryKey;
      matchesCurrent = a && b ? 'both' : a ? 'before' : b ? 'after' : 'neither';
      if (!a && !b) return { accepted: false, status: 'invalid', issues: ['见证的起点与终点均不等于当前几何对象。'], result, matchesCurrent };
    }
    return { accepted: true, status: result.status, result, issues: [], ...(matchesCurrent ? { matchesCurrent } : {}) };
  } catch (error) { return { accepted: false, status: 'invalid', issues: [error instanceof Error ? error.message : '运动见证复核失败。'] }; }
}
export function vertexMotionWitnessFile(result: VertexMotionResult): VertexMotionResult {
  const recheck = recheckVertexMotionWitness(result);
  if (!recheck.accepted || !recheck.result) throw new Error(recheck.issues.join(' '));
  return recheck.result;
}
