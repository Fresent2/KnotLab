import { describe, expect, it } from 'vitest';
import { countCircles, diagramFromBraid } from '../../packages/diagram-engine/diagram';
import { bracketAndJones } from '../../packages/polynomial-engine/bracket';
import { normalizedStateDegrees } from '../../packages/knowledge-engine/jones-state-degrees';

describe('normalized state exponents', () => {
  it('matches every individually expanded state for curls, links, mirrors and crossingless circles', () => {
    for (const braid of [{ strands: 1, word: [] }, { strands: 3, word: [] }, { strands: 2, word: [1] },
      { strands: 2, word: [-1,-1,-1] }, { strands: 2, word: [1,1] }, { strands: 3, word: [1,-2,1,-2] }]) {
      const diagram = diagramFromBraid(braid);
      const result = bracketAndJones(diagram);
      for (const state of result.states) {
        const degrees = normalizedStateDegrees(diagram, state.choices);
        const exponents = state.contribution.map(([e]) => e - 3 * result.writhe);
        expect(degrees.highest).toBe(Math.max(...exponents));
        expect(degrees.lowest).toBe(Math.min(...exponents));
        expect(degrees.residue).toBe(2 * ((countCircles(diagram) - 1) % 2));
      }
    }
  });
  it('rejects empty inputs and incomplete states', () => {
    expect(() => normalizedStateDegrees({ crossings: [], arcs: [], isolatedCircles: 0 }, [])).toThrow();
    expect(() => normalizedStateDegrees(diagramFromBraid({ strands: 2, word: [1] }), [])).toThrow();
  });
});
