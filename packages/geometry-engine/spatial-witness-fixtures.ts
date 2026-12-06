import { emptySpatialKnot, parseSpatialKnot, type SpatialKnot } from './spatial';
import type { Vec3 } from './embedding';
import type { VertexMotionRequest, VertexMotionResult } from './spatial-witness-types';

export type VertexMotionFixtureId = 'safe' | 'blocked' | 'uncertain';
export interface VertexMotionFixture { id: VertexMotionFixtureId; name: string; description: string;
  before: SpatialKnot; request: VertexMotionRequest; expectedStatus: VertexMotionResult['status']; }
function model(name: string, paths: Vec3[][]): SpatialKnot {
  const knot = emptySpatialKnot(); knot.name = name;
  knot.components = paths.map((points, c) => ({ id: `c${c}`, closed: true, orientation: 1, color: c ? '#e36639' : '#2563eb', visible: true,
    points: points.map(([x, y, z], i) => ({ id: `p${c}_${i}`, x, y, z })) }));
  knot.view = { azimuth: 25, elevation: 38, zoom: 1, target: [0, 0, 0] };
  knot.projection = { azimuth: 25, elevation: 68, locked: true };
  return parseSpatialKnot(knot);
}
export function makeVertexMotionFixture(id: VertexMotionFixtureId): VertexMotionFixture {
  if (id === 'blocked') return { id, name: '端点合法，中途穿越', description: 'V 从 z=-1 到 z=1；t=1/2 在原点撞上第二分支的第一条边。',
    before: model('中途穿越反例', [[[-2, 0, 0], [0, 0, -1], [2, 0, 0], [2, -3, 0], [-2, -3, 0]],
      [[0, -1, 0], [0, 1, 0], [0, 1, 2], [0, -1, 2]]]),
    request: { componentId: 'c0', pointId: 'p0_1', to: [0, 0, 1] }, expectedStatus: 'blocked' };
  const before = model(id === 'safe' ? '安全单顶点运动' : '接近退化的运动', [[[-2, 0, 0], [0, 2, 0], [2, 0, 0], [2, -2, 0], [-2, -2, 0]]]);
  return { id, name: id === 'safe' ? '完整扫掠安全' : '边界保守不确定',
    description: id === 'safe' ? '顶点沿 z 轴抬高；完整扫掠只与允许的邻接固定端点相接。' : '左扫掠三角几乎共线；严格有理角度阈值未通过，并非发现碰撞。',
    before, request: { componentId: 'c0', pointId: 'p0_1', to: id === 'safe' ? [0, 2, 1] : [0.5, 2.5, 1e-12] },
    expectedStatus: id === 'safe' ? 'certified' : 'uncertain' };
}
export const VERTEX_MOTION_FIXTURE_IDS: readonly VertexMotionFixtureId[] = ['safe', 'blocked', 'uncertain'];
