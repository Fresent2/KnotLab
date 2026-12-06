import { diagramFromBraid, diagramSignature } from '../../packages/diagram-engine/diagram';
import { embedBraid } from '../../packages/geometry-engine/embedding';
import { projectGeometry } from '../../packages/geometry-engine/projection';
import { analyzeDrawing, drawingEdgeKey, type KnotDrawing } from '../../packages/geometry-engine/drawing';

export const TWELVE_CROSSING_BRAID = { strands: 3, word: [...Array<number>(11).fill(1), 2] };

/** A bounded performance fixture, not an interactive curve-simplification tool.
 * Sampling is reduced only here; the complete oriented rotation signature is
 * then checked against the original braid before accepting the fixture.
 */
export function twelveCrossingDrawing(): KnotDrawing {
  const dense = embedBraid(TWELVE_CROSSING_BRAID, 15);
  const reduced = { ...dense, components: dense.components.map(path => path.filter((_, i) => i % 3 === 0)) };
  const projection = projectGeometry(reduced, 'xy');
  if (diagramSignature(projection.diagram) !== diagramSignature(diagramFromBraid(TWELVE_CROSSING_BRAID))) {
    throw new Error('The performance fixture changed its directed crossing structure during sampling.');
  }
  const drawing: KnotDrawing = { format: 'knotlab-drawing', version: 1, name: '12 交叉预算测试：σ₁¹¹σ₂', choices: {},
    components: projection.paths.map((path, component) => ({ id: `c${component}`, closed: true,
      points: path.map(([x, y], index) => ({ id: `c${component}p${index}`, x, y })) })) };
  const analysis = analyzeDrawing(drawing);
  if (analysis.issues.length || analysis.crossings.length !== 12 || drawing.components.length !== 1) {
    throw new Error(`Invalid performance fixture: ${analysis.issues.join(' ')}`);
  }
  for (const crossing of analysis.crossings) {
    const original = projection.crossings.find(hit => Math.hypot(hit.point[0] - crossing.point[0], hit.point[1] - crossing.point[1]) < 1e-7);
    if (!original) throw new Error('Cannot match the actual sampled crossing.');
    drawing.choices[crossing.key] = drawingEdgeKey(drawing.components[original.over.component], original.over.edge);
  }
  if (!analyzeDrawing(drawing).projection) throw new Error('The confirmed performance fixture is invalid.');
  return drawing;
}
