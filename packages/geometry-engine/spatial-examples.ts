import { embedBraid } from './embedding';
import type { Vec3 } from './embedding';
import { emptySpatialKnot, SPATIAL_COLORS, type SpatialComponent, type SpatialKnot } from './spatial';

export const SPATIAL_EXAMPLES = [
  { id: 'unknot', name: '平凡纽结', description: '同一平面中的十六边形，可逐点编辑真实 x、y、z。' },
  { id: 'trefoil', name: '正三叶结', description: '真实空间闭合折线；默认投影有三个正交叉。' },
  { id: 'mirror-trefoil', name: '镜像三叶结', description: '正三叶结的空间反射 z ↦ −z，而不是改变观察方向。' },
  { id: 'figure-eight', name: '八字结', description: '从三股闭辫 σ₁σ₂⁻¹σ₁σ₂⁻¹ 的空间嵌入保存为可编辑坐标。' },
  { id: 'cinquefoil', name: 'T(2,5)', description: '由两股闭辫 σ₁⁵ 的空间嵌入给出的五交叉样例。' },
  { id: 'hopf', name: 'Hopf 链环', description: '位于不同平面的两个多边形圆环，相互套接。' },
  { id: 'unlink', name: '无链接双环', description: '两个互相分离的空间圆环，可分别移动及反向。' },
  { id: 'trefoil-and-circle', name: '三叶结与分离圆环', description: '一个三叶结分支与一个空间圆环；展示多分支编辑。' },
] as const;
export type SpatialExampleId = typeof SPATIAL_EXAMPLES[number]['id'];

function component(points: readonly Vec3[], index: number): SpatialComponent {
  return { id: `c${index}`, closed: true, orientation: 1, color: SPATIAL_COLORS[index % SPATIAL_COLORS.length], visible: true,
    points: points.map(([x, y, z], i) => ({ id: `c${index}p${i}`, x, y, z })) };
}
const circle = (samples: number, point: (angle: number) => Vec3) =>
  Array.from({ length: samples }, (_, i) => point(2 * Math.PI * (i + 0.137) / samples));

/** All presets are actual xyz polygons. Once loaded they use exactly the same editable model as a blank canvas. */
export function makeSpatialExample(id: string): SpatialKnot {
  const item = SPATIAL_EXAMPLES.find(example => example.id === id);
  if (!item) throw new Error('未知的空间纽结案例。');
  const knot = emptySpatialKnot(); knot.name = item.name;
  if (id === 'unknot') knot.components = [component(circle(16, t => [2 * Math.cos(t), 2 * Math.sin(t), 0]), 0)];
  else if (id === 'trefoil' || id === 'mirror-trefoil' || id === 'trefoil-and-circle') {
    const points = circle(36, t => [0.85 * (Math.sin(t) + 2 * Math.sin(2 * t)),
      0.85 * (Math.cos(t) - 2 * Math.cos(2 * t)), 0.85 * Math.sin(3 * t)]);
    knot.components = [component(points.map(([x, y, z]) => [x, y, id === 'mirror-trefoil' ? -z : z]), 0)];
    if (id === 'trefoil-and-circle') knot.components.push(component(circle(20, t => [4.5 + Math.cos(t), Math.sin(t), 0.4]), 1));
  } else if (id === 'hopf') {
    knot.components = [component(circle(32, t => [-0.7 + 1.2 * Math.cos(t), 1.2 * Math.sin(t), 0]), 0),
      component(circle(32, t => [0.7 + 1.2 * Math.cos(t), 0, -1.2 * Math.sin(t)]), 1)];
    knot.projection = { azimuth: 13, elevation: 57, locked: true };
  } else if (id === 'unlink') knot.components = [
    component(circle(20, t => [-1.8 + 1.1 * Math.cos(t), 1.1 * Math.sin(t), 0]), 0),
    component(circle(20, t => [1.8 + 1.1 * Math.cos(t), 1.1 * Math.sin(t), 0.45]), 1)];
  else {
    const braid = id === 'figure-eight' ? { strands: 3, word: [1, -2, 1, -2] } : { strands: 2, word: [1, 1, 1, 1, 1] };
    knot.components = embedBraid(braid, 15).components.map(component);
  }
  return knot;
}
