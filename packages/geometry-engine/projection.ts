import { assertPlanarDiagram, diagramFromBraid, diagramSignature } from '../diagram-engine/diagram';
import { type Braid } from '../knot-model/braid';
import { diagramFromEncounters, type Crossing, type Diagram, type Encounter, type Port } from '../knot-model/diagram';
import type { Geometry, Vec2, Vec3 } from './embedding';

export const PROJECTION_LABELS = { xy: 'XY 顶投影', tilt: '倾斜投影 · 24°', edge: 'XZ 侧投影' } as const;
export type ProjectionKind = keyof typeof PROJECTION_LABELS;
const EPSILON = 1e-6;
const DEPTH_EPSILON = 1e-5;
const ANGULAR_EPSILON = 1e-5;
const TWO_PI = Math.PI * 2;

export interface SegmentHit { component: number; edge: number; t: number; depth: number; direction: Vec2 }
export interface ProjectedCrossing { point: Vec2; over: SegmentHit; under: SegmentHit }
export interface Projection {
  kind: ProjectionKind;
  paths: Vec2[][];
  crossings: ProjectedCrossing[];
  diagram: Diagram;
}

interface Edge {
  component: number;
  index: number;
  a: Vec3;
  b: Vec3;
  direction: Vec2;
  length: number;
  bounds: readonly [number, number, number, number];
}

const cross = ([ax, ay]: Vec2, [bx, by]: Vec2) => ax * by - ay * bx;
const dot = ([ax, ay]: Vec2, [bx, by]: Vec2) => ax * bx + ay * by;

function projectPoint([x, y, z]: Vec3, kind: ProjectionKind): Vec3 {
  if (kind === 'edge') return [x, z, -y];
  if (kind === 'tilt') {
    const theta = 24 * Math.PI / 180;
    return [x, Math.cos(theta) * y + Math.sin(theta) * z, -Math.sin(theta) * y + Math.cos(theta) * z];
  }
  return [x, y, z];
}

function makeEdges(components: Vec3[][]): Edge[] {
  return components.flatMap((points, component) => {
    const edges = points.map((a, index): Edge => {
      const b = points[(index + 1) % points.length];
      const direction: Vec2 = [b[0] - a[0], b[1] - a[1]];
      const length = Math.hypot(...direction);
      if (length <= EPSILON) throw new Error('投影退化，至少一条线段缩成了点。');
      return { component, index, a, b, direction, length,
        bounds: [Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1])] };
    });
    edges.forEach((edge, index) => {
      const next = edges[(index + 1) % edges.length];
      if (dot(edge.direction, next.direction) < 0 &&
          Math.abs(cross(edge.direction, next.direction)) <= ANGULAR_EPSILON * edge.length * next.length) {
        throw new Error('投影退化，连续线段发生折返重叠。');
      }
    });
    return edges;
  });
}

function hit(edge: Edge, t: number): SegmentHit {
  return { component: edge.component, edge: edge.index, t, direction: edge.direction,
    depth: edge.a[2] + t * (edge.b[2] - edge.a[2]) };
}

function cut(left: Edge, right: Edge): ProjectedCrossing | undefined {
  const [minX, maxX, minY, maxY] = left.bounds;
  const [minXR, maxXR, minYR, maxYR] = right.bounds;
  if (maxX + EPSILON < minXR || maxXR + EPSILON < minX || maxY + EPSILON < minYR || maxYR + EPSILON < minY) return;
  const difference: Vec2 = [right.a[0] - left.a[0], right.a[1] - left.a[1]];
  const denominator = cross(left.direction, right.direction);
  const almostParallel = Math.abs(denominator) < ANGULAR_EPSILON * left.length * right.length;
  if (almostParallel && Math.abs(cross(difference, left.direction)) <= EPSILON * left.length &&
      Math.abs(cross([right.b[0] - left.a[0], right.b[1] - left.a[1]], left.direction)) <= EPSILON * left.length) {
    throw new Error('投影退化，非相邻线段可能重叠。');
  }
  if (denominator === 0) return;
  const t = cross(difference, right.direction) / denominator;
  const u = cross(difference, left.direction) / denominator;
  if (t < -EPSILON || t > 1 + EPSILON || u < -EPSILON || u > 1 + EPSILON) return;
  if (almostParallel || t <= EPSILON || t >= 1 - EPSILON || u <= EPSILON || u >= 1 - EPSILON) {
    throw new Error('投影退化，穿越靠近顶点或接近切触。');
  }
  const first = hit(left, t);
  const second = hit(right, u);
  if (Math.abs(first.depth - second.depth) < DEPTH_EPSILON) {
    throw new Error('投影退化，不能可靠区分上下穿越。');
  }
  const [over, under] = first.depth > second.depth ? [first, second] : [second, first];
  return { point: [left.a[0] + t * left.direction[0], left.a[1] + t * left.direction[1]], over, under };
}

/** Recover an oriented crossing rotation system directly from sampled spatial edges. */
export function projectGeometry(geometry: Geometry, kind: ProjectionKind): Projection {
  const projected = geometry.components.map(points => points.map(point => projectPoint(point, kind)));
  const edges = makeEdges(projected);
  const hits: ProjectedCrossing[] = [];
  for (let i = 0; i < edges.length; i++) {
    const left = edges[i];
    for (let j = i + 1; j < edges.length; j++) {
      const right = edges[j];
      if (left.component === right.component && (right.index - left.index === 1 ||
          right.index - left.index === projected[left.component].length - 1)) continue;
      const intersection = cut(left, right);
      if (!intersection) continue;
      if (hits.some(({ point }) => Math.hypot(point[0] - intersection.point[0], point[1] - intersection.point[1]) <= DEPTH_EPSILON)) {
        throw new Error('投影退化，出现三重交叉或多个交叉点过近。');
      }
      hits.push(intersection);
    }
  }
  const angle = ([x, y]: Vec2) => (Math.atan2(y, x) - geometry.seamAngle + TWO_PI * 2) % TWO_PI;
  hits.sort((left, right) => angle(left.point) - angle(right.point));
  const encounters: (Encounter & { parameter: number })[][] = projected.map(() => []);
  const crossings = hits.map((intersection, index): Crossing => {
    const ports = [intersection.over, intersection.under].flatMap(segment => {
      const [x, y] = segment.direction;
      return [{ segment, incoming: true, angle: Math.atan2(-y, -x) }, { segment, incoming: false, angle: Math.atan2(y, x) }];
    }).sort((left, right) => left.angle - right.angle);
    for (const segment of [intersection.over, intersection.under]) {
      const inPort = ports.findIndex(port => port.segment === segment && port.incoming) as Port;
      const outPort = ((inPort + 2) % 4) as Port;
      encounters[segment.component].push({ crossing: index, inPort, outPort, parameter: segment.edge + segment.t });
    }
    const over = (ports[0].segment === intersection.over ? 0 : 1) as 0 | 1;
    return { over, incoming: [ports[0].incoming, ports[1].incoming, ports[2].incoming, ports[3].incoming] };
  });
  encounters.forEach(component => component.sort((left, right) => left.parameter - right.parameter));
  const diagram = diagramFromEncounters(crossings, encounters);
  assertPlanarDiagram(diagram);
  return { kind, paths: projected.map(points => points.map(([x, y]) => [x, y])), crossings: hits, diagram };
}

export function matchBraidProjection(braid: Braid, projection: Projection): boolean {
  return projection.kind === 'xy' && diagramSignature(diagramFromBraid(braid)) === diagramSignature(projection.diagram);
}

export function interpolatePoint(points: Vec3[], hit: SegmentHit): Vec3 {
  const left = points[hit.edge];
  const right = points[(hit.edge + 1) % points.length];
  return [left[0] + hit.t * (right[0] - left[0]), left[1] + hit.t * (right[1] - left[1]), left[2] + hit.t * (right[2] - left[2])];
}
