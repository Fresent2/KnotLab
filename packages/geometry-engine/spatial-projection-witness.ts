import type { Vec2 } from './embedding';
import { analyzeSpatialKnot, parseSpatialKnot, spatialBasis, spatialInputKey, type SpatialKnot } from './spatial';
import { assertPlanarDiagram, countCircles, diagramSignature } from '../diagram-engine/diagram';
import { crossingSign, diagramFromEncounters, type Encounter, type Port } from '../knot-model/diagram';
import * as R from './spatial-witness-exact';
import { canonicalWitnessData, publicEdge, sharedEndpoint, spatialGeometryKey, witnessEdges, witnessModelIssues, type ExactEdge } from './spatial-witness-model';
import { SPATIAL_WITNESS_LIMITS, type ProjectionEvidence, type ProjectionEvidenceCrossing, type ProjectionEvidenceHit,
  type ProjectionEvidenceResult, type ProjectionEvidenceRecheck } from './spatial-witness-types';
export type { ProjectionEvidence, ProjectionEvidenceResult, ProjectionEvidenceRecheck, ProjectionEvidenceCrossing, ProjectionEvidenceHit } from './spatial-witness-types';

interface ProjectedEdge { source: ExactEdge; key: string; a: R.Q3; b: R.Q3; direction: R.Q2 }
interface ExactHit { edge: ProjectedEdge; parameter: R.Q; depth: R.Q; xyz: R.Q3 }
interface ExactCrossing { key: string; point: R.Q2; first: ExactHit; second: ExactHit }
const xy = (p: R.Q3): R.Q2 => [p[0], p[1]];
const plane = (p: R.Q3): R.Q3 => [p[0], p[1], R.ZERO];
const minus2 = (a: R.Q2, b: R.Q2): R.Q2 => [R.sub(a[0], b[0]), R.sub(a[1], b[1])];
const display2 = (a: R.Q2): Vec2 => [R.number(a[0]), R.number(a[1])];
const exact2 = (a: R.Q2): [string, string] => [R.text(a[0]), R.text(a[1])];
function hit(edge: ProjectedEdge, parameter: R.Q): ExactHit {
  return { edge, parameter, depth: R.lerp(edge.a, edge.b, parameter)[2], xyz: R.lerp(edge.source.qa, edge.source.qb, parameter) };
}
function publicHit(item: ExactHit, inPort: number, outPort: number): ProjectionEvidenceHit {
  return { edge: item.edge.source.index, parameter: R.number(item.parameter), parameterExact: R.text(item.parameter),
    point: R.xyz(item.xyz), pointExact: R.exactXYZ(item.xyz), depth: R.number(item.depth), depthExact: R.text(item.depth),
    direction: display2(item.edge.direction), directionExact: exact2(item.edge.direction), inPort, outPort };
}

/** Independent complete scan from xyz and the actual binary64 basis.
 * The exact claim is for this one rational linear projection, not an ideal transcendental frame or an angle neighbourhood. */
export function createProjectionEvidence(input: SpatialKnot): ProjectionEvidenceResult {
  try {
    const model = parseSpatialKnot(input), issues = witnessModelIssues(model);
    if (issues.length) return { status: 'uncertain', issues };
    const basis = spatialBasis(model.projection), u = R.vec(basis.u), v = R.vec(basis.v), n = R.vec(basis.n);
    if (R.sign(R.dot(u, R.cross(v, n))) <= 0) throw new Error('投影的实际有限数基未通过精确正定向可逆检查。');
    const transform = (p: R.Q3): R.Q3 => [R.dot(p, u), R.dot(p, v), R.dot(p, n)];
    const original = witnessEdges(model);
    // L1 bounding-box diameter bounds its Euclidean diameter from above; the margin is compared EXACTLY.
    const coordinateRanges = [0, 1, 2].map(k => R.sub(original.reduce((m, e) => R.max(m, e.qa[k]), original[0].qa[k]),
      original.reduce((m, e) => R.min(m, e.qa[k]), original[0].qa[k])));
    const diameterUpper = coordinateRanges.reduce(R.add, R.ZERO);
    const minimumDepth = R.max(R.q(1n, 1_000_000n), R.div(diameterUpper, R.q(10_000_000n)));
    const edges: ProjectedEdge[] = original.map(source => {
      const a = transform(source.qa), b = transform(source.qb), direction = minus2(xy(b), xy(a));
      if (!R.sign(direction[0]) && !R.sign(direction[1])) throw new Error(`边 ${source.index} 的投影精确退化为点。`);
      return { source, key: `${source.componentId}:${source.from}>${source.to}`, a, b, direction };
    });
    const enumeration = { totalPairs: 0, adjacentPairs: 0, disjointPairs: 0, crossingPairs: 0 };
    const found: ExactCrossing[] = [];
    // Every unordered pair is classified. No supplied crossing list can short-circuit this scan.
    for (let i = 0; i < edges.length; i++) for (let j = i + 1; j < edges.length; j++) {
      enumeration.totalPairs++;
      const a = edges[i], b = edges[j], shared = sharedEndpoint(a.source, b.source);
      if (shared) {
        enumeration.adjacentPairs++;
        const intersection = R.segmentIntersection(plane(a.a), plane(a.b), plane(b.a), plane(b.b)), allowed = plane(transform(shared));
        if (!intersection.points || !intersection.points.every(p => R.same(p, allowed))) throw new Error(`相邻投影边 ${i}/${j} 除共同顶点外重叠。`);
        continue;
      }
      const det = R.cross2(a.direction, b.direction), w = minus2(xy(b.a), xy(a.a));
      if (!R.sign(det)) {
        const intersection = R.segmentIntersection(plane(a.a), plane(a.b), plane(b.a), plane(b.b));
        if (intersection.points) throw new Error(`非相邻投影边 ${i}/${j} 共线接触或重叠。`);
        enumeration.disjointPairs++; continue;
      }
      const s = R.div(R.cross2(w, b.direction), det), t = R.div(R.cross2(w, a.direction), det);
      if (!R.unit(s) || !R.unit(t)) { enumeration.disjointPairs++; continue; }
      if (!R.strictUnit(s) || !R.strictUnit(t)) throw new Error(`投影边 ${i}/${j} 的交点恰在顶点；不属于本正则投影证据。`);
      const point = xy(R.lerp(a.a, a.b, s));
      if (found.some(c => R.eq(c.point[0], point[0]) && R.eq(c.point[1], point[1]))) throw new Error('精确投影中存在三重或重合交叉。');
      const firstHit = hit(a, s), secondHit = hit(b, t);
      const depthDelta = R.sub(firstHit.depth, secondHit.depth), absoluteDepth = R.sign(depthDelta) < 0 ? R.neg(depthDelta) : depthDelta;
      if (R.cmp(absoluteDepth, minimumDepth) <= 0) throw new Error(`投影边 ${i}/${j} 的精确深度差未超过保守安全阈值 ${R.text(minimumDepth)}。`);
      const [first, second] = a.key < b.key ? [firstHit, secondHit] : [secondHit, firstHit];
      found.push({ key: `${first.edge.key}|${second.edge.key}`, point, first, second });
      enumeration.crossingPairs++;
      if (found.length > SPATIAL_WITNESS_LIMITS.crossings) throw new Error(`本独立证据最多 ${SPATIAL_WITNESS_LIMITS.crossings} 个交叉。`);
    }
    found.sort((a, b) => a.first.edge.source.component - b.first.edge.source.component || a.first.edge.source.edge - b.first.edge.source.edge ||
      R.cmp(a.first.parameter, b.first.parameter) || a.key.localeCompare(b.key));
    const encounters: (Encounter & { edge: number; parameter: R.Q })[][] = model.components.map(() => []);
    const crossings: ProjectionEvidenceCrossing[] = found.map((item, index) => {
      const over = R.cmp(item.first.depth, item.second.depth) > 0 ? item.first : item.second, under = over === item.first ? item.second : item.first;
      const ports = [over, under].flatMap(segment => [
        { segment, incoming: true, direction: segment.edge.direction.map(R.neg) as R.Q2 },
        { segment, incoming: false, direction: segment.edge.direction },
      ]).sort((a, b) => Math.atan2(R.number(a.direction[1]), R.number(a.direction[0])) - Math.atan2(R.number(b.direction[1]), R.number(b.direction[0])));
      // atan2 only chooses a start port. All four cyclic turns are independently verified with exact signs.
      if (ports.some((p, i) => R.sign(R.cross2(p.direction, ports[(i + 1) % 4].direction)) <= 0)) throw new Error('四端口排序未通过精确逆时针转向检查。');
      const inOut = (segment: ExactHit): [number, number] => [ports.findIndex(p => p.segment === segment && p.incoming), ports.findIndex(p => p.segment === segment && !p.incoming)];
      for (const segment of [item.first, item.second]) {
        const [inPort, outPort] = inOut(segment);
        if ((inPort + 2) % 4 !== outPort) throw new Error('对径端口检查失败。');
        encounters[segment.edge.source.component].push({ crossing: index, inPort: inPort as Port, outPort: outPort as Port,
          edge: segment.edge.source.edge, parameter: segment.parameter });
      }
      const vertex = { over: (ports[0].segment === over ? 0 : 1) as 0 | 1,
        incoming: ports.map(p => p.incoming) as [boolean, boolean, boolean, boolean] };
      const determinantSign = R.sign(R.cross2(over.edge.direction, under.edge.direction));
      if (determinantSign !== crossingSign(vertex)) throw new Error('精确切向量符号与既有四端口符号不一致。');
      const depthDifference = R.sub(over.depth, under.depth), firstPorts = inOut(item.first), secondPorts = inOut(item.second);
      return { index, key: item.key, point: display2(item.point), pointExact: exact2(item.point),
        first: publicHit(item.first, ...firstPorts), second: publicHit(item.second, ...secondPorts),
        overEdge: over.edge.source.index, underEdge: under.edge.source.index,
        depthDifference: R.number(depthDifference), depthDifferenceExact: R.text(depthDifference),
        ports: ports.map(p => ({ edge: p.segment.edge.source.index, incoming: p.incoming })),
        ...vertex, sign: determinantSign as 1 | -1 };
    });
    encounters.forEach(visits => visits.sort((a, b) => a.edge - b.edge || R.cmp(a.parameter, b.parameter)));
    const diagram = diagramFromEncounters(crossings.map(c => ({ over: c.over, incoming: c.incoming })), encounters);
    assertPlanarDiagram(diagram);
    if (countCircles(diagram) !== model.components.length) throw new Error('独立投影重建后的有向分支数不一致。');
    const signature = diagramSignature(diagram);
    // This final comparison connects the independently enumerated exact evidence to the current UI's numerical extraction.
    const legacy = analyzeSpatialKnot(model);
    if (!legacy.projection) throw new Error(`现有编辑器安全策略拒绝此投影：${[...legacy.geometry.issues, ...legacy.projectionIssues].join(' ')}`);
    if (signature !== diagramSignature(legacy.projection.diagram)) throw new Error('独立精确枚举与现有浮点提取器的 Diagram 不一致，不能发布证据。');
    if (legacy.projection.crossings.length !== crossings.length || crossings.some((crossing, i) => {
      const old = legacy.projection!.crossings[i], over = original[crossing.overEdge], under = original[crossing.underEdge];
      return old.over.component !== over.component || old.over.edge !== over.edge || old.under.component !== under.component || old.under.edge !== under.edge;
    })) throw new Error('独立枚举与现有提取器的实际交叉边对应不一致，不能用同构图掩盖几何对应差异。');
    const evidence: ProjectionEvidence = { format: 'knotlab-projection-evidence', version: 1, arithmetic: 'exact-binary64-rational-v1',
      scope: 'one-fixed-rational-linear-projection', model, geometryKey: spatialGeometryKey(model), inputKey: spatialInputKey(model), basis,
      edges: original.map(publicEdge), crossings, minimumDepthDifference: R.number(minimumDepth), minimumDepthDifferenceExact: R.text(minimumDepth),
      diagram, diagramSignature: signature, enumeration };
    canonicalWitnessData(evidence);
    return { status: 'verified', issues: [], evidence };
  } catch (error) { return { status: 'uncertain', issues: [error instanceof Error ? error.message : '独立投影证据生成失败。'] }; }
}

/** Re-enumerates ALL edge pairs and compares all exact parameters, ports and signs; a claimed complete list is untrusted. */
export function recheckProjectionEvidence(value: unknown, current?: SpatialKnot): ProjectionEvidenceRecheck {
  try {
    const canonical = canonicalWitnessData(value);
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('不是投影证据对象。');
    const candidate = value as ProjectionEvidence;
    if (candidate.format !== 'knotlab-projection-evidence' || candidate.version !== 1) throw new Error('不支持的投影证据版本。');
    const result = createProjectionEvidence(candidate.model);
    if (!result.evidence) throw new Error(result.issues.join(' '));
    if (canonical !== canonicalWitnessData(result.evidence)) throw new Error('交叉枚举、参数、深度、端口或身份与独立完整重算不一致。');
    if (current && spatialInputKey(parseSpatialKnot(current)) !== result.evidence.inputKey) throw new Error('投影证据不属于当前 xyz/方向/数学投影。');
    return { accepted: true, status: 'verified', issues: [], evidence: result.evidence };
  } catch (error) { return { accepted: false, status: 'invalid', issues: [error instanceof Error ? error.message : '投影证据复核失败。'] }; }
}
export function projectionEvidenceFile(evidence: ProjectionEvidence): ProjectionEvidence {
  const result = recheckProjectionEvidence(evidence);
  if (!result.accepted || !result.evidence) throw new Error(result.issues.join(' '));
  return result.evidence;
}
