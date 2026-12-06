import { describe, expect, it } from 'vitest';
import { analyzeDrawing, confirmDrawing, drawingFile, drawingInputKey, emptyDrawing, mirrorDrawing, parseDrawing, reconcileDrawing, reverseDrawing, type KnotDrawing } from '../../packages/geometry-engine/drawing';
import { DRAWING_EXAMPLES, makeDrawingExample, trefoilDrawingShadow } from '../../packages/geometry-engine/drawing-examples';
import { crossingSign, type Diagram } from '../../packages/knot-model/diagram';
import { alexanderOfBraid } from '../../packages/polynomial-engine/alexander';
import { foxAlexanderOfDiagram } from '../../packages/polynomial-engine/fox-alexander';
import { bracketAndJones } from '../../packages/polynomial-engine/bracket';
import { calculateDrawing } from '../../packages/polynomial-engine/drawing-calculation';
import { Laurent } from '../../packages/math-core/laurent';

function valid(drawing: KnotDrawing): Diagram {
  const analysis = analyzeDrawing(drawing);
  expect(analysis.issues).toEqual([]);
  expect(analysis.pending).toEqual([]);
  expect(analysis.projection).toBeDefined();
  return analysis.projection!.diagram;
}
const values = (drawing: KnotDrawing) => {
  const diagram = valid(drawing);
  return { jones: bracketAndJones(diagram).jones, alexander: foxAlexanderOfDiagram(diagram).normalized };
};
const polygon = (points: readonly (readonly [number, number])[], closed = true): KnotDrawing => ({
  ...emptyDrawing(), components: [{ id: 'c0', closed, points: points.map(([x, y], i) => ({ id: `p${i}`, x, y })) }],
});

describe('independent drawing → Fox–Alexander integration', () => {
  it('computes both normalized invariants of a circle constructed from arbitrary blank-canvas points', () => {
    const drawing = polygon([[-2.3, -0.9], [-0.7, -1.6], [1.8, -1.2], [2.1, 0.7], [0.4, 1.9], [-2, 1.1]]);
    expect(values(drawing)).toEqual({ jones: [[0, '1']], alexander: [[0, '1']] });
    expect(foxAlexanderOfDiagram(valid(drawing)).presentation.generators).toHaveLength(1);
    // Empty-canvas editing builds {id, points, closed}; parsing builds {id, closed, points}.
    const edited = { ...drawing, components: drawing.components.map(c => ({ id: c.id, points: c.points, closed: c.closed })) };
    const currentKey = drawingInputKey(edited, valid(edited));
    const parsed = parseDrawing(edited);
    expect(drawingInputKey(parsed, valid(parsed))).toBe(currentKey);
    expect(calculateDrawing(edited, currentKey).bracket.jones).toEqual([[0, '1']]);
  });

  it('computes the independent twelve-point trefoil shadow only after explicit crossing confirmation', () => {
    const shadow = trefoilDrawingShadow();
    const before = analyzeDrawing(shadow);
    expect(before.crossings).toHaveLength(3);
    expect(before.pending).toHaveLength(3);
    expect(before.projection).toBeUndefined();
    const drawing: KnotDrawing = { ...shadow, choices: {} };
    // Tangent determinant is an independent local sign definition, not a braid conversion.
    for (const crossing of before.crossings) {
      const [a, b] = [crossing.first.direction, crossing.second.direction];
      drawing.choices[crossing.key] = a[0] * b[1] - a[1] * b[0] > 0 ? crossing.first.edgeKey : crossing.second.edgeKey;
    }
    const diagram = valid(drawing);
    expect(diagram.crossings.map(crossingSign)).toEqual([1, 1, 1]);
    expect(values(drawing)).toEqual({
      jones: [[-16, '-1'], [-12, '1'], [-4, '1']],
      alexander: [[-1, '1'], [0, '-1'], [1, '1']],
    });
  });

  it.each(DRAWING_EXAMPLES.filter(example => !['hopf', 'unlink'].includes(example.id)))('compares $id geometry with the independent Burau algorithm', example => {
    const drawing = makeDrawingExample(example.id);
    expect(foxAlexanderOfDiagram(valid(drawing)).normalized).toEqual(alexanderOfBraid({ strands: example.braid.strands, word: [...example.braid.word] }).normalized);
  });

  it('keeps link Jones support while rejecting the knot-only Fox cofactor method', () => {
    for (const id of ['hopf', 'unlink']) {
      const diagram = valid(makeDrawingExample(id));
      expect(bracketAndJones(diagram).jones.length).toBeGreaterThan(0);
      expect(() => foxAlexanderOfDiagram(diagram)).toThrow(/单分支/);
    }
  });

  it('survives every cyclic starting-point change of the twelve-point curve', () => {
    const drawing = makeDrawingExample('trefoil'), expected = values(drawing);
    const points = drawing.components[0].points;
    for (let offset = 0; offset < points.length; offset++) {
      const shifted: KnotDrawing = { ...drawing, components: [{ ...drawing.components[0], points: [...points.slice(offset), ...points.slice(0, offset)] }] };
      expect(values(shifted)).toEqual(expected);
      expect(values(parseDrawing(drawingFile(shifted)))).toEqual(expected);
    }
  });

  it('retains the result under translations, positive rotations/scalings and reversal', () => {
    const drawing = makeDrawingExample('trefoil'), expected = values(drawing);
    for (const theta of [0.2, 0.9, 1.8, 3.3, 5.4]) {
      const transformed: KnotDrawing = { ...drawing, components: drawing.components.map(component => ({ ...component,
        points: component.points.map(p => ({ ...p, x: 1.4 * (p.x * Math.cos(theta) - p.y * Math.sin(theta)) + 0.8,
          y: 1.4 * (p.x * Math.sin(theta) + p.y * Math.cos(theta)) - 0.5 })) })) };
      expect(values(reconcileDrawing(drawing, transformed))).toEqual(expected);
    }
    expect(values(reverseDrawing(drawing))).toEqual(expected);
    expect(values(reverseDrawing(reverseDrawing(drawing)))).toEqual(expected);
  });

  it('identifies planar reflection with crossing-switch mirror at the invariant level', () => {
    const drawing = makeDrawingExample('trefoil');
    const reflected: KnotDrawing = { ...drawing, components: drawing.components.map(component => ({ ...component,
      points: component.points.map(p => ({ ...p, x: -p.x })) })) };
    expect(valid(reflected).crossings.map(crossingSign)).toEqual([-1, -1, -1]);
    expect(values(reflected)).toEqual(values(mirrorDrawing(drawing)));
    expect(values(reflected).jones).toEqual(Laurent.fromJSON(values(drawing).jones).invertVariable().toJSON());
    expect(values(reflected).alexander).toEqual(values(drawing).alexander);
  });

  it('recomputes after a genuine crossing change and does not reuse the trefoil result', () => {
    const drawing = makeDrawingExample('trefoil');
    const analysis = analyzeDrawing(drawing), hit = analysis.crossings[0];
    const edited: KnotDrawing = { ...drawing, choices: { ...drawing.choices,
      [hit.key]: drawing.choices[hit.key] === hit.first.edgeKey ? hit.second.edgeKey : hit.first.edgeKey } };
    expect(drawingInputKey(drawing, valid(drawing))).not.toBe(drawingInputKey(edited, valid(edited)));
    expect(values(edited)).toEqual({ jones: [[0, '1']], alexander: [[0, '1']] });
  });

  it('rebuilds imported geometry and rejects a forged diagram despite claimed polynomial/certificate fields', () => {
    const drawing = makeDrawingExample('figure-eight');
    const file = JSON.parse(JSON.stringify(drawingFile(drawing)));
    file.result = { normalized: [[0, '99']] };
    file.leanCertificate = { accepted: true };
    expect(values(parseDrawing(file))).toEqual(values(drawing));
    expect(parseDrawing(file)).not.toHaveProperty('leanCertificate');
    file.diagram.crossings[0].over = 1 - file.diagram.crossings[0].over;
    expect(() => parseDrawing(file)).toThrow(/不一致/);
  });

  it('withdraws the mathematical object for open, vertex-crossing, overlapping and near-tangent input', () => {
    const bad = [
      polygon([[-2, -1], [2, -1], [0, 2]], false),
      polygon([[-2, 0], [2, 0], [1, 1], [0, 0], [-1, 1]]),
      polygon([[-2, 0], [2, 0], [-1, 0], [0, 2]]),
      polygon([[-2, 0], [2, 0], [2, 2], [-2, -0.000001], [2, 0.000001], [-2, 2]]),
    ];
    for (const drawing of bad) {
      expect(analyzeDrawing(drawing).projection).toBeUndefined();
      expect(analyzeDrawing(drawing).issues.length).toBeGreaterThan(0);
      expect(() => confirmDrawing(drawing)).toThrow();
    }
  });
});
