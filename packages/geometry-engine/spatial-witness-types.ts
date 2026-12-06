import type { Vec2, Vec3 } from './embedding';
import type { Diagram } from '../knot-model/diagram';
import type { SpatialBasis, SpatialKnot } from './spatial';

/** Canonical exact rational, e.g. "0", "-3/8". binary64 inputs are not rounded to a grid. */
export type ExactRational = string;
export type ExactVec3 = [ExactRational, ExactRational, ExactRational];
export type ExactVec2 = [ExactRational, ExactRational];
export const SPATIAL_WITNESS_LIMITS = { points: 160, components: 4, crossings: 128, fileBytes: 2_000_000,
  coordinateBits: 256, minimumSweepSineSquared: '1/100000000000000000000' } as const;
export interface VertexMotionRequest { componentId: string; pointId: string; to: Vec3 }
export interface WitnessEdge {
  index: number; component: number; componentId: string; edge: number;
  from: string; to: string; a: Vec3; b: Vec3;
}
export interface SweptTriangle {
  edge: number; anchor: Vec3; from: Vec3; to: Vec3;
  normalExact: ExactVec3; areaSquaredExact: ExactRational; scaleSquaredExact: ExactRational;
  sineSquaredExact: ExactRational; minimumSineSquaredExact: ExactRational;
  guard: 'passed' | 'degenerate' | 'near-degenerate';
}
export interface MotionPairCheck {
  phase: 'initial' | 'sweep' | 'moving-pair'; first: number; second: number;
  result: 'disjoint' | 'shared-endpoint' | 'nonoverlap'; method: string;
}
export interface MotionCollision {
  kind: 'initial-edge-contact' | 'swept-edge-contact' | 'moving-edge-degeneracy';
  firstEdge: number; secondEdge?: number; time: number; timeExact: ExactRational;
  point: Vec3; pointExact: ExactVec3;
}
export interface VertexMotionResult {
  format: 'knotlab-vertex-motion-witness'; version: 1;
  arithmetic: 'exact-binary64-rational-v1';
  status: 'certified' | 'blocked' | 'uncertain'; reasons: string[];
  before: SpatialKnot; request: VertexMotionRequest;
  beforeGeometryKey: string; afterGeometryKey: string;
  edges: WitnessEdge[]; triangles: SweptTriangle[]; pairChecks: MotionPairCheck[];
  collision?: MotionCollision;
  summary: { points: number; fixedPairs: number; sweepPairs: number; movingPairs: number; identityMotion: boolean };
}
export interface VertexMotionRecheck {
  accepted: boolean; status: VertexMotionResult['status'] | 'invalid'; issues: string[];
  result?: VertexMotionResult; matchesCurrent?: 'before' | 'after' | 'both' | 'neither';
}
export interface ProjectionEvidenceHit {
  edge: number; parameter: number; parameterExact: ExactRational;
  point: Vec3; pointExact: ExactVec3;
  depth: number; depthExact: ExactRational;
  direction: Vec2; directionExact: ExactVec2;
  inPort: number; outPort: number;
}
export interface ProjectionEvidenceCrossing {
  index: number; key: string; point: Vec2; pointExact: ExactVec2;
  first: ProjectionEvidenceHit; second: ProjectionEvidenceHit;
  overEdge: number; underEdge: number; depthDifference: number; depthDifferenceExact: ExactRational;
  ports: { edge: number; incoming: boolean }[]; over: 0 | 1;
  incoming: [boolean, boolean, boolean, boolean]; sign: 1 | -1;
}
export interface ProjectionEvidence {
  format: 'knotlab-projection-evidence'; version: 1;
  arithmetic: 'exact-binary64-rational-v1';
  scope: 'one-fixed-rational-linear-projection';
  model: SpatialKnot; geometryKey: string; inputKey: string; basis: SpatialBasis;
  edges: WitnessEdge[]; crossings: ProjectionEvidenceCrossing[];
  minimumDepthDifference: number; minimumDepthDifferenceExact: ExactRational;
  diagram: Diagram; diagramSignature: string;
  enumeration: { totalPairs: number; adjacentPairs: number; disjointPairs: number; crossingPairs: number };
}
export interface ProjectionEvidenceResult {
  status: 'verified' | 'uncertain'; issues: string[]; evidence?: ProjectionEvidence;
}
export interface ProjectionEvidenceRecheck {
  accepted: boolean; status: 'verified' | 'invalid'; issues: string[]; evidence?: ProjectionEvidence;
}
