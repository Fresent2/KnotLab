import { embedBraid } from './embedding';
import { projectGeometry } from './projection';
import { analyzeDrawing, drawingEdgeKey, mirrorDrawing, type KnotDrawing } from './drawing';
import { crossingSign } from '../knot-model/diagram';
import type { Braid } from '../knot-model/braid';

export const DRAWING_EXAMPLES = [
  { id: 'unknot', name: '平凡纽结', braid: { strands: 1, word: [] } },
  { id: 'trefoil', name: '正三叶结', braid: { strands: 2, word: [1, 1, 1] } },
  { id: 'mirror-trefoil', name: '镜像三叶结', braid: { strands: 2, word: [-1, -1, -1] } },
  { id: 'figure-eight', name: '八字结', braid: { strands: 3, word: [1, -2, 1, -2] } },
  { id: 'cinquefoil', name: 'T(2,5)', braid: { strands: 2, word: [1, 1, 1, 1, 1] } },
  { id: 'ri-unknot', name: '一个 RI 卷曲', braid: { strands: 2, word: [1] } },
  { id: 'hopf', name: '正 Hopf 链环', braid: { strands: 2, word: [1, 1] } },
  { id: 'unlink', name: '无链接双环', braid: { strands: 2, word: [] } },
] as const;

/** A small independent PL trefoil shadow, also used by real mouse-event tests. */
export function trefoilDrawingShadow(): KnotDrawing {
  const points = Array.from({ length: 12 }, (_, i) => {
    const t = 2 * Math.PI * i / 12 + 0.117;
    return { id: `p${i}`, x: (Math.sin(t) + 2 * Math.sin(2 * t)) * 0.85,
      y: (Math.cos(t) - 2 * Math.cos(2 * t)) * 0.85 };
  });
  return { format: 'knotlab-drawing', version: 1, name: '正三叶结 · 十二点折线',
    components: [{ id: 'c0', closed: true, points }], choices: {} };
}

export function makeDrawingExample(id: string): KnotDrawing {
  const selected = DRAWING_EXAMPLES.find(example => example.id === id);
  if (!selected) throw new Error('未知的绘图案例。');
  if (id === 'trefoil' || id === 'mirror-trefoil') {
    let drawing = trefoilDrawingShadow();
    const analysis = analyzeDrawing(drawing);
    // Set each actual tangent determinant positive, respecting the project's convention.
    drawing = { ...drawing, choices: Object.fromEntries(analysis.crossings.map(hit => {
      const [x, y] = hit.first.direction, [u, v] = hit.second.direction;
      return [hit.key, x * v - y * u > 0 ? hit.first.edgeKey : hit.second.edgeKey];
    })) };
    if (analyzeDrawing(drawing).projection?.diagram.crossings.some(c => crossingSign(c) !== 1)) throw new Error('三叶案例交叉符号不一致。');
    return id === 'mirror-trefoil' ? { ...mirrorDrawing(drawing), name: selected.name } : drawing;
  }
  if (id === 'unknot') return { format: 'knotlab-drawing', version: 1, name: selected.name,
    components: [{ id: 'c0', closed: true, points: Array.from({ length: 16 }, (_, i) =>
      ({ id: `p${i}`, x: 2 * Math.cos(2 * Math.PI * i / 16), y: 2 * Math.sin(2 * Math.PI * i / 16) })) }], choices: {} };
  const braid: Braid = { strands: selected.braid.strands, word: [...selected.braid.word] };
  const projection = projectGeometry(embedBraid(braid, 15), 'xy');
  const drawing: KnotDrawing = { format: 'knotlab-drawing', version: 1, name: selected.name, choices: {},
    components: projection.paths.map((path, c) => ({ id: `c${c}`, closed: true,
      points: path.map(([x, y], i) => ({ id: `c${c}p${i}`, x, y })) })) };
  const analysis = analyzeDrawing(drawing);
  for (const hit of analysis.crossings) {
    const original = projection.crossings.find(p => Math.hypot(p.point[0] - hit.point[0], p.point[1] - hit.point[1]) < 1e-6);
    if (!original) throw new Error('案例交叉匹配失败。');
    drawing.choices[hit.key] = drawingEdgeKey(drawing.components[original.over.component], original.over.edge);
  }
  if (!analyzeDrawing(drawing).projection) throw new Error('案例未通过几何检查。');
  return drawing;
}
