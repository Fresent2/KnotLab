import type { Vec2, Vec3 } from './embedding';
import type { Projection } from './projection';
import type { KnotDrawing } from './drawing';

/** Stored points define the mathematical PL curve. Display tube radii never enter this model. */
export interface SpatialPoint { id: string; x: number; y: number; z: number }
export interface SpatialComponent {
  id: string;
  points: SpatialPoint[];
  closed: boolean;
  /** Traversal of the stored polygon; reversing orientation does not move its image. */
  orientation: 1 | -1;
  color: string;
  /** Visibility is display-only. Hidden components remain in validation and calculations. */
  visible: boolean;
}
export interface SpatialProjectionSettings { azimuth: number; elevation: number; locked: boolean }
export interface SpatialViewSettings { azimuth: number; elevation: number; zoom: number; target: [number, number, number] }
export interface SpatialKnot {
  format: 'knotlab-spatial';
  version: 1;
  name: string;
  components: SpatialComponent[];
  projection: SpatialProjectionSettings;
  view: SpatialViewSettings;
}
/** Oriented orthonormal frame u × v = n. Observer is on the positive n side. */
export interface SpatialBasis { u: Vec3; v: Vec3; n: Vec3 }
export interface SpatialEdgeRef { component: number; componentId: string; edge: number; from: string; to: string }
export interface SpatialClearance {
  distance: number;
  first: SpatialEdgeRef;
  second: SpatialEdgeRef;
  firstPoint: Vec3;
  secondPoint: Vec3;
}
export interface SpatialValidation {
  status: 'empty' | 'draft' | 'valid' | 'invalid' | 'budget-exceeded';
  valid: boolean;
  issues: string[];
  warnings: string[];
  pointCount: number;
  edgeCount: number;
  /** Absolute numerical tolerances, scaled to the spatial bounding box. */
  tolerance: number;
  closest?: SpatialClearance;
  /** Nonadjacent edge clearance only; adjacent edges intentionally meet at their vertex. */
  minimumDistance?: number;
  /** Minimum Euclidean distance for each pair of distinct spatial components. */
  componentDistances: { first: number; second: number; distance: number }[];
}
export interface SpatialProjectionResult {
  /** Uses the existing Projection/Diagram contract, in mathematical x-right/y-up coordinates. */
  projection: Projection;
  basis: SpatialBasis;
  /** Same coordinates and crossing order as projection, when the old calculation budget allows it. */
  drawing?: KnotDrawing;
  calculationIssues: string[];
  /** Pairwise oriented linking numbers, computed from mixed crossings of this regular projection. */
  linkingNumbers: { first: number; second: number; value: number }[];
}
export interface SpatialAnalysis {
  geometry: SpatialValidation;
  /** All oriented PL paths, including hidden components. */
  paths: Vec3[][];
  basis: SpatialBasis;
  /** Open and invalid drafts still have a shadow, but never a verified Diagram. */
  previewPaths: Vec2[][];
  projection?: Projection;
  drawing?: KnotDrawing;
  projectionIssues: string[];
  calculationIssues: string[];
  linkingNumbers: { first: number; second: number; value: number }[];
  inputKey: string;
}
export const SPATIAL_LIMITS = { points: 1200, components: 8, crossings: 256, coordinate: 500,
  fileBytes: 2_000_000, relativeTolerance: 1e-8, minimumTolerance: 1e-9, minSine: 1e-6 } as const;
export const SPATIAL_COLORS = ['#2563eb', '#e36639', '#8b5cf6', '#0d9488', '#d9468f', '#a16207', '#0891b2', '#6b7280'] as const;
export const DEFAULT_SPATIAL_PROJECTION: SpatialProjectionSettings = { azimuth: 0, elevation: 90, locked: true };
export const DEFAULT_SPATIAL_VIEW: SpatialViewSettings = { azimuth: 28, elevation: 58, zoom: 1, target: [0, 0, 0] };

export function emptySpatialKnot(): SpatialKnot {
  return { format: 'knotlab-spatial', version: 1, name: '我的空间纽结',
    components: [{ id: 'c0', points: [], closed: false, orientation: 1, color: SPATIAL_COLORS[0], visible: true }],
    projection: { ...DEFAULT_SPATIAL_PROJECTION }, view: { ...DEFAULT_SPATIAL_VIEW, target: [0, 0, 0] } };
}

export function orientedSpatialPoints(component: SpatialComponent): SpatialPoint[] {
  if (component.orientation === 1) return component.points;
  return component.closed && component.points.length ? [component.points[0], ...component.points.slice(1).reverse()] : [...component.points].reverse();
}
export const spatialPointVector = (point: SpatialPoint): Vec3 => [point.x, point.y, point.z];

export function spatialBasis(settings: Pick<SpatialProjectionSettings, 'azimuth' | 'elevation'>): SpatialBasis {
  const az = settings.azimuth * Math.PI / 180, el = settings.elevation * Math.PI / 180;
  const sa = Math.sin(az), ca = Math.cos(az), se = Math.sin(el), ce = Math.cos(el);
  return { u: [ca, sa, 0], v: [-sa * se, ca * se, ce], n: [sa * ce, -ca * ce, se] };
}
export const dotSpatial = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export function projectSpatialPoint(point: Vec3, basis: SpatialBasis): Vec3 {
  return [dotSpatial(point, basis.u), dotSpatial(point, basis.v), dotSpatial(point, basis.n)];
}

/** A full mathematical input key. Camera-only changes, colors and visibility do not alter it. */
export function spatialInputKey(knot: SpatialKnot): string {
  const projection = knot.projection.locked ? knot.projection : knot.view;
  return JSON.stringify([knot.version, knot.components.map(c => [c.id, c.closed, c.orientation,
    c.points.map(p => [p.id, p.x, p.y, p.z])]), [projection.azimuth, projection.elevation]]);
}

const record = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const finite = (value: unknown, limit: number) => typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= limit;

/** Parse only the bounded versioned model. Stored results/certificates and unknown fields are discarded.
 * Geometric drafts are permitted; analyzeSpatialKnot must be rerun after every import or edit. */
export function parseSpatialKnot(value: unknown): SpatialKnot {
  if (!record(value) || value.format !== 'knotlab-spatial' || value.version !== 1 ||
      typeof value.name !== 'string' || value.name.length > 160 || !Array.isArray(value.components) ||
      value.components.length < 1) throw new Error('不是受支持的三维空间文件（knotlab-spatial，版本 1）。');
  if (value.components.length > SPATIAL_LIMITS.components) throw new Error(`空间模型最多 ${SPATIAL_LIMITS.components} 个分支。`);
  const ids = new Set<string>();
  const id = (raw: unknown): string => {
    if (typeof raw !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(raw) || ids.has(raw)) throw new Error('分支与控制点 ID 必须合法且全部唯一。');
    ids.add(raw); return raw;
  };
  let count = 0;
  const components = Array.from(value.components, (raw): SpatialComponent => {
    if (!record(raw) || !Array.isArray(raw.points) || typeof raw.closed !== 'boolean' ||
        raw.orientation !== 1 && raw.orientation !== -1 || typeof raw.visible !== 'boolean' ||
        typeof raw.color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(raw.color)) throw new Error('空间分支的方向、颜色或闭合状态无效。');
    const componentId = id(raw.id); count += raw.points.length;
    if (count > SPATIAL_LIMITS.points) throw new Error(`空间模型最多 ${SPATIAL_LIMITS.points} 个控制点。`);
    return { id: componentId, closed: raw.closed, orientation: raw.orientation, color: raw.color, visible: raw.visible,
      points: Array.from(raw.points, (p): SpatialPoint => {
        if (!record(p) || !finite(p.x, SPATIAL_LIMITS.coordinate) || !finite(p.y, SPATIAL_LIMITS.coordinate) || !finite(p.z, SPATIAL_LIMITS.coordinate))
          throw new Error(`空间坐标必须是有限数，且绝对值不超过 ${SPATIAL_LIMITS.coordinate}。`);
        return { id: id(p.id), x: p.x as number, y: p.y as number, z: p.z as number };
      }) };
  });
  const projection = value.projection;
  if (!record(projection) || !finite(projection.azimuth, 36000) || !finite(projection.elevation, 36000) || typeof projection.locked !== 'boolean')
    throw new Error('投影角度或锁定设置无效。');
  const view = value.view;
  if (!record(view) || !finite(view.azimuth, 36000) || !finite(view.elevation, 90) ||
      typeof view.zoom !== 'number' || !Number.isFinite(view.zoom) || view.zoom < 0.05 || view.zoom > 100 ||
      !Array.isArray(view.target) || view.target.length !== 3 || !Array.from(view.target).every(x => finite(x, SPATIAL_LIMITS.coordinate)))
    throw new Error('正交视图设置无效。');
  return { format: 'knotlab-spatial', version: 1, name: value.name, components,
    // In follow-camera mode the validated view is authoritative. Never inherit stale saved projection angles.
    projection: { azimuth: (projection.locked ? projection.azimuth : view.azimuth) as number,
      elevation: (projection.locked ? projection.elevation : view.elevation) as number, locked: projection.locked },
    view: { azimuth: view.azimuth as number, elevation: view.elevation as number, zoom: view.zoom, target: [...view.target] as [number, number, number] } };
}

/** Original xyz positions are exported. No projection or certificate is accepted as stored evidence. */
export function spatialFile(knot: SpatialKnot): SpatialKnot { return parseSpatialKnot(knot); }

export { validateSpatialKnot, spatialSegmentDistance } from './spatial-validation';
export { projectSpatialKnot, analyzeSpatialKnot, findNearbySpatialProjection } from './spatial-projection';
