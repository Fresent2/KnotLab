import { analyzeDrawing, drawingEdgeKey, drawingInputKey, DRAWING_LIMITS, parseDrawing,
  type DrawingCrossing, type DrawingHit, type KnotDrawing } from './drawing';
import { crossingSign } from '../knot-model/diagram';
import type { Vec2 } from './embedding';

/** A disk is centred at a specified interior point of an actual directed PL edge. */
export interface RISelection { component: number; edge: number; t: number }
export interface RIDisk { center: Vec2; radius: number; edgeKey: string; clearance: number;
  direction: Vec2; valid: boolean; reason?: string }
export interface RICrossingCorrespondence { before: string; after: string; beforeIndex: number; afterIndex: number }
export interface RIWitness {
  version: 1; kind: 'drawing.ri'; before: KnotDrawing; after: KnotDrawing;
  beforeKey: string; afterKey: string; selection: RISelection; radius: number;
  sign: 1 | -1; idPrefix: string; disk: RIDisk; newCrossing: string; newCrossingIndex: number;
  correspondence: RICrossingCorrespondence[]; insertedPointIds: string[];
}

const distance = (a: Vec2, b: Vec2) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const asPoint = (p: { x: number; y: number }): Vec2 => [p.x, p.y];
function segmentDistance(p: Vec2, a: Vec2, b: Vec2) {
  const dx = b[0] - a[0], dy = b[1] - a[1], length2 = dx * dx + dy * dy;
  const t = length2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / length2)) : 0;
  return distance(p, [a[0] + t * dx, a[1] + t * dy]);
}

export function nearestRIEdge(drawing: KnotDrawing, p: Vec2): (RISelection & { distance: number }) | undefined {
  let best: (RISelection & { distance: number }) | undefined;
  drawing.components.forEach((c, component) => c.points.forEach((a, edge) => {
    if (!c.closed && edge + 1 === c.points.length) return;
    const b = c.points[(edge + 1) % c.points.length], dx = b.x - a.x, dy = b.y - a.y;
    const l2 = dx * dx + dy * dy;
    if (!l2) return;
    const t = Math.max(.001, Math.min(.999, ((p[0] - a.x) * dx + (p[1] - a.y) * dy) / l2));
    const d = distance(p, [a.x + t * dx, a.y + t * dy]);
    if (!best || d < best.distance) best = { component, edge, t, distance: d };
  }));
  return best;
}

/** Geometric eligibility, independent of any computed knot invariant. */
export function inspectRIDisk(drawing: KnotDrawing, selection: RISelection, radius: number): RIDisk {
  const fallback: RIDisk = { center: [0, 0], radius, edgeKey: '', clearance: 0, direction: [1, 0], valid: false };
  const c = drawing.components[selection.component];
  if (!Number.isInteger(selection.component) || !Number.isInteger(selection.edge) || !c ||
      selection.edge < 0 || selection.edge >= c.points.length || !Number.isFinite(selection.t) ||
      selection.t <= 0 || selection.t >= 1 || !c.closed) return { ...fallback, reason: '请选择闭合曲线的一条线段内部。' };
  const a = asPoint(c.points[selection.edge]), b = asPoint(c.points[(selection.edge + 1) % c.points.length]);
  const length = distance(a, b), center: Vec2 = [a[0] + selection.t * (b[0] - a[0]), a[1] + selection.t * (b[1] - a[1])];
  if (length < DRAWING_LIMITS.minEdge) return { ...fallback, center, reason: '选中线段过短。' };
  const direction: Vec2 = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  let clearance = Math.min(distance(center, a), distance(center, b));
  let nearest = '选中线段的端点';
  drawing.components.forEach((part, ci) => part.points.forEach((p, i) => {
    if (ci === selection.component && i === selection.edge) return;
    if (!part.closed && i + 1 === part.points.length) return;
    const d = segmentDistance(center, asPoint(p), asPoint(part.points[(i + 1) % part.points.length]));
    if (d < clearance) { clearance = d; nearest = `分支 ${ci + 1} 的第 ${i + 1} 条无关线段`; }
  }));
  const disk: RIDisk = { center, radius, edgeKey: drawingEdgeKey(c, selection.edge), clearance, direction, valid: false };
  const analysis = analyzeDrawing(drawing);
  if (!analysis.projection) return { ...disk, reason: analysis.issues[0] ?? '请先确认全部交叉的上下穿。' };
  if (!Number.isFinite(radius) || radius < .001 || radius > 50) return { ...disk, reason: '圆盘半径须在 0.001 与 50 之间。' };
  if (radius + Math.max(1e-6, radius * 1e-5) >= clearance) return { ...disk, reason: `圆盘碰到${nearest}；请缩小半径或改选位置。` };
  if (analysis.crossings.length >= DRAWING_LIMITS.crossings) return { ...disk, reason: '插入后将超过 12 个交叉的精确计算预算。' };
  if (drawing.components.reduce((sum, part) => sum + part.points.length, 0) + 4 > DRAWING_LIMITS.points)
    return { ...disk, reason: '插入需要 4 个新控制点，当前点数预算不足。' };
  return { ...disk, valid: true };
}

export function suggestedRIRadius(drawing: KnotDrawing, selection: RISelection): number {
  const disk = inspectRIDisk(drawing, selection, .001);
  return Math.max(.001, Math.min(.45, disk.clearance * .55));
}

/** The triangle loop is strictly inside the empty disk; the curve outside it is unchanged. */
export function insertRICurl(input: KnotDrawing, selection: RISelection, radius: number, sign: 1 | -1,
  idPrefix: string): RIWitness {
  const before = parseDrawing(input), disk = inspectRIDisk(before, selection, radius);
  if (!disk.valid) throw new Error(disk.reason);
  if ((sign !== 1 && sign !== -1) || !/^[A-Za-z0-9_-]{1,56}$/.test(idPrefix)) throw new Error('RI 符号或控制点标识无效。');
  const ids = new Set(before.components.flatMap(c => [c.id, ...c.points.map(p => p.id)]));
  const insertedPointIds = [0, 1, 2, 3].map(i => `${idPrefix}_${i}`);
  if (insertedPointIds.some(id => ids.has(id))) throw new Error('RI 控制点 ID 与当前图冲突。');
  const [ux, uy] = disk.direction, [cx, cy] = disk.center;
  const added = [[-.8, 0], [.35, .5], [-.35, .5], [.8, 0]].map(([x, y], i) => ({
    id: insertedPointIds[i], x: cx + radius * (ux * x - uy * y), y: cy + radius * (uy * x + ux * y),
  }));
  const after: KnotDrawing = { ...before, choices: {}, components: before.components.map((c, ci) => ci === selection.component ?
    { ...c, points: [...c.points.slice(0, selection.edge + 1), ...added, ...c.points.slice(selection.edge + 1)] } : c) };
  const old = analyzeDrawing(before), fresh = analyzeDrawing(after);
  if (fresh.issues.length || fresh.crossings.length !== old.crossings.length + 1) throw new Error(fresh.issues.join(' ') || 'RI 几何未形成唯一的新交叉。');
  const selectedComponent = after.components[selection.component];
  const oldA = before.components[selection.component].points[selection.edge];
  const oldB = before.components[selection.component].points[(selection.edge + 1) % before.components[selection.component].points.length];
  const leftEdge = `${selectedComponent.id}:${oldA.id}>${added[0].id}`;
  const rightEdge = `${selectedComponent.id}:${added[3].id}>${oldB.id}`;
  const mappedEdge = (hit: DrawingHit) => hit.edgeKey !== disk.edgeKey ? hit.edgeKey : hit.t < selection.t ? leftEdge : rightEdge;
  const correspondence: RICrossingCorrespondence[] = [];
  const used = new Set<string>();
  old.crossings.forEach((hit, beforeIndex) => {
    const pair = [mappedEdge(hit.first), mappedEdge(hit.second)].sort().join('|');
    const afterIndex = fresh.crossings.findIndex(h => h.key === pair), found = fresh.crossings[afterIndex];
    if (!found || distance(hit.point, found.point) > 1e-7 * Math.max(1, radius)) throw new Error('窗外交叉无法逐一对应；RI 已拒绝。');
    const chosen = before.choices[hit.key] === hit.first.edgeKey ? hit.first : hit.second;
    after.choices[found.key] = mappedEdge(chosen);
    used.add(found.key); correspondence.push({ before: hit.key, after: found.key, beforeIndex, afterIndex });
  });
  const addedCrossings = fresh.crossings.filter(h => !used.has(h.key));
  if (addedCrossings.length !== 1) throw new Error('RI 新交叉对应不唯一。');
  const addedCrossing: DrawingCrossing = addedCrossings[0];
  if (distance(addedCrossing.point, disk.center) >= radius) throw new Error('新交叉未落在已检查圆盘内。');
  const [a, b] = [addedCrossing.first.direction, addedCrossing.second.direction];
  const firstSign = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : -1;
  after.choices[addedCrossing.key] = firstSign === sign ? addedCrossing.first.edgeKey : addedCrossing.second.edgeKey;
  const verified = analyzeDrawing(parseDrawing(after));
  if (!verified.projection) throw new Error('RI 后的有向组合图未通过验证。');
  const newCrossingIndex = verified.crossings.findIndex(h => h.key === addedCrossing.key);
  if (crossingSign(verified.projection.diagram.crossings[newCrossingIndex]) !== sign || correspondence.some(m =>
    crossingSign(old.projection!.diagram.crossings[m.beforeIndex]) !== crossingSign(verified.projection!.diagram.crossings[m.afterIndex])))
    throw new Error('RI 交叉符号或窗外方向对应失败。');
  return { version: 1, kind: 'drawing.ri', before, after,
    beforeKey: drawingInputKey(before, old.projection!.diagram), afterKey: drawingInputKey(after, verified.projection.diagram),
    selection: { ...selection }, radius, sign, idPrefix, disk, newCrossing: addedCrossing.key, newCrossingIndex, correspondence, insertedPointIds };
}

/** Rebuilds geometry rather than trusting a witness, its claimed disk, or its polynomials. */
export function verifyRIWitness(witness: RIWitness): RIWitness {
  if (witness.kind !== 'drawing.ri' || witness.version !== 1) throw new Error('RI 见证版本无效。');
  const rebuilt = insertRICurl(witness.before, witness.selection, witness.radius, witness.sign, witness.idPrefix);
  const actualAfter = parseDrawing(witness.after), projection = analyzeDrawing(actualAfter).projection;
  if (!projection || drawingInputKey(actualAfter, projection.diagram) !== rebuilt.afterKey ||
      witness.beforeKey !== rebuilt.beforeKey || witness.afterKey !== rebuilt.afterKey ||
      witness.newCrossing !== rebuilt.newCrossing || witness.newCrossingIndex !== rebuilt.newCrossingIndex ||
      JSON.stringify(witness.correspondence) !== JSON.stringify(rebuilt.correspondence) ||
      JSON.stringify(witness.disk) !== JSON.stringify(rebuilt.disk) ||
      JSON.stringify(witness.insertedPointIds) !== JSON.stringify(rebuilt.insertedPointIds)) throw new Error('RI 见证已过期或被修改。');
  return rebuilt;
}

/** Supported inverse: this explicitly witnessed curl, with the entire current object still bound. */
export function removeRICurl(current: KnotDrawing, witness: RIWitness): KnotDrawing {
  const checked = verifyRIWitness(witness), valid = parseDrawing(current), projection = analyzeDrawing(valid).projection;
  if (!projection || drawingInputKey(valid, projection.diagram) !== checked.afterKey) throw new Error('当前图不再是这份 RI 见证的后图；请撤销其他编辑后再消去。');
  return checked.before;
}
