import type { Vec2 } from './embedding';
import type { Projection } from './projection';

export interface NeighborhoodCurve { points: readonly Vec2[]; closed: boolean }
export interface NeighborhoodCrossing {
  point: Vec2;
  branches: readonly { component: number; edge: number; t: number }[];
}

function segmentDistance(p: Vec2, a: Vec2, b: Vec2): number {
  const dx = b[0] - a[0], dy = b[1] - a[1], squared = dx * dx + dy * dy;
  if (squared === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / squared));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}

/** Conservative disks for local crossing glyphs, not a geometric validity test.
 * A disk stays before incident-edge endpoints and away from every other edge
 * and crossing. Its radius scales with the actual geometry; no pixel tolerance
 * is used to alter the mathematical diagram. Callers must warn when the disk
 * is too small to distinguish at the current display scale.
 */
export function crossingNeighborhoodRadii(curves: readonly NeighborhoodCurve[],
  crossings: readonly NeighborhoodCrossing[], maximum = .3): number[] {
  return crossings.map((crossing, index) => {
    let radius = maximum;
    for (const branch of crossing.branches) {
      const path = curves[branch.component]?.points;
      const a = path?.[branch.edge], b = path?.[(branch.edge + 1) % (path?.length || 1)];
      if (!a || !b || !(branch.t > 0 && branch.t < 1)) return 0;
      radius = Math.min(radius, .8 * Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.min(branch.t, 1 - branch.t));
    }
    for (let other = 0; other < crossings.length; other++) {
      if (other !== index) radius = Math.min(radius, .4 * Math.hypot(
        crossing.point[0] - crossings[other].point[0], crossing.point[1] - crossings[other].point[1]));
    }
    curves.forEach((curve, component) => {
      const edgeCount = curve.closed ? curve.points.length : Math.max(0, curve.points.length - 1);
      for (let edge = 0; edge < edgeCount; edge++) {
        if (crossing.branches.some(branch => branch.component === component && branch.edge === edge)) continue;
        radius = Math.min(radius, .8 * segmentDistance(crossing.point, curve.points[edge],
          curve.points[(edge + 1) % curve.points.length]));
      }
    });
    return Number.isFinite(radius) && radius > 0 ? radius : 0;
  });
}

export function projectionCrossingRadii(projection: Projection, maximum = .3): number[] {
  return crossingNeighborhoodRadii(projection.paths.map(points => ({ points, closed: true })),
    projection.crossings.map(crossing => ({ point: crossing.point, branches: [crossing.over, crossing.under] })), maximum);
}
