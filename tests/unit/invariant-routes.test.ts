import { describe, expect, it } from 'vitest';
import { traceSmoothingCircles } from '../../packages/diagram-engine/diagram';
import { analyzeDrawing, mirrorDrawing } from '../../packages/geometry-engine/drawing';
import { makeDrawingExample } from '../../packages/geometry-engine/drawing-examples';
import { crossingSign } from '../../packages/knot-model/diagram';
import { Laurent } from '../../packages/math-core/laurent';
import { bracketAndJones } from '../../packages/polynomial-engine/bracket';
import { calculateDrawing } from '../../packages/polynomial-engine/drawing-calculation';
import { canonicalInvariantTrefoil, invariantArcGroups, KAUFFMAN_LOCAL_PAIRINGS, KAUFFMAN_OUTSIDE,
  kauffmanClosedComponentCount, kauffmanCurlExample, kauffmanExtraCircleFactor, multiplyBivariate, originalMinorCell } from '../../apps/web/src/components/invariant-route-model';

describe('Iteration08 same-diagram invariant routes', () => {
  const reference = canonicalInvariantTrefoil();
  const result = calculateDrawing(reference.drawing, reference.inputKey, 'trefoil');
  const fox = result.alexander!;

  it('recomputes both complete ledgers from the actual 12-point oriented trefoil, with identical Diagram identity', () => {
    expect(reference.drawing.components[0].points).toHaveLength(12);
    expect(reference.diagram.crossings.map(crossingSign)).toEqual([1, 1, 1]);
    expect(fox.presentation.diagramKey).toBe(reference.diagramKey);
    expect(result.bracket.writhe).toBe(3);
    // These are regression expectations, never production input to either engine.
    expect(result.bracket.jones).toEqual([[-16, '-1'], [-12, '1'], [-4, '1']]);
    expect(fox.normalized).toEqual([[-1, '1'], [0, '-1'], [1, '1']]);
    expect(result.comparison?.bracketAgrees).toBe(true);
    expect(result.comparison?.alexanderAgrees).toBe(true);
    expect(() => calculateDrawing(reference.drawing, reference.inputKey + 'tampered')).toThrow(/请求不一致/);
  });

  it('each visible state traces all original arcs into the displayed circle count and contributes to the actual sum', () => {
    expect(result.bracket.states).toHaveLength(8);
    const names = new Set(result.bracket.states.map(state => state.choices.join('')));
    expect(names.size).toBe(8);
    let accumulated = new Laurent();
    result.bracket.states.forEach((state, index) => {
      const traced = traceSmoothingCircles(reference.diagram, state.choices);
      expect(traced.circles.length + traced.isolatedCircles).toBe(state.circles);
      expect(traced.circles.flat().map(step => step.arc).sort((a, b) => a - b)).toEqual(reference.diagram.arcs.map((_, i) => i));
      accumulated = accumulated.add(Laurent.fromJSON(state.contribution));
      expect(accumulated.toJSON()).toEqual(result.bracket.partialSums[index]);
    });
    expect(accumulated.toJSON()).toEqual(result.bracket.bracket);
  });

  it('links every Fox column to actual under-to-under arcs and every minor cell to its original matrix indices', () => {
    const groups = invariantArcGroups(fox);
    expect(groups.map(group => group.id)).toEqual(['x1', 'x2', 'x3']);
    expect(groups.flatMap(group => group.arcIndices).sort((a, b) => a - b)).toEqual(reference.diagram.arcs.map((_, index) => index));
    groups.forEach((group, index) => group.arcIndices.forEach(arc => expect(fox.presentation.generatorOfArc[arc]).toBe(index)));
    expect(fox.deletedRow).toBe(2); expect(fox.deletedColumn).toBe(2);
    fox.minor.forEach((row, i) => row.forEach((entry, j) => {
      const original = originalMinorCell(fox, i, j);
      expect(entry).toEqual(fox.matrix[original.row][original.column]);
      expect(fox.presentation.relations[original.row].crossing).toBe(original.row);
    }));
    expect(() => originalMinorCell(fox, 2, 0)).toThrow(/没有/);
    expect(() => originalMinorCell(fox, 0, -1)).toThrow(/没有/);
  });

  it('uses one fixed outside closure to obtain one crossing component, one zero-smoothed circle and two infinity circles', () => {
    expect(KAUFFMAN_OUTSIDE).toEqual([[0, 3], [1, 2]]);
    expect(kauffmanClosedComponentCount(KAUFFMAN_LOCAL_PAIRINGS.crossing)).toBe(1);
    expect(kauffmanClosedComponentCount(KAUFFMAN_LOCAL_PAIRINGS.zero)).toBe(1);
    expect(kauffmanClosedComponentCount(KAUFFMAN_LOCAL_PAIRINGS.infinity)).toBe(2);
    // z(1+δ_F)=a+a^-1, with δ_F computed from the circle/curl equation.
    expect(multiplyBivariate([...kauffmanExtraCircleFactor(), [0, 0, '1']], [[0, 1, '1']])).toEqual([[1, 0, '1'], [-1, 0, '1']]);
  });

  it('normalizes only the stated finite curl laws and matches Jones specialization on real positive and negative RI diagrams', () => {
    for (const writhe of [0, 1, -1] as const) expect(kauffmanCurlExample(writhe).normalized).toEqual([[0, 0, '1']]);
    const positive = makeDrawingExample('ri-unknot');
    for (const drawing of [positive, mirrorDrawing(positive)]) {
      const diagram = analyzeDrawing(drawing).projection!.diagram;
      const actual = bracketAndJones(diagram);
      expect(diagram.crossings).toHaveLength(1);
      expect(Math.abs(actual.writhe)).toBe(1);
      const finite = kauffmanCurlExample(actual.writhe as 1 | -1);
      const specialized = finite.regular.reduce((sum, [a, z, coefficient]) => {
        expect(z).toBe(0);
        return sum.add(new Laurent([[3 * a, BigInt(coefficient) * (a % 2 === 0 ? 1n : -1n)]]));
      }, new Laurent());
      expect(specialized.toJSON()).toEqual(actual.bracket);
      expect(actual.jones).toEqual([[0, '1']]);
    }
  });
});
