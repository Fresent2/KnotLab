import { describe, expect, it } from 'vitest';
import { makeCertificate } from '../../packages/certificate-engine/r2';
import { countCircles, diagramFromBraid } from '../../packages/diagram-engine/diagram';
import { embedBraid } from '../../packages/geometry-engine/embedding';
import { projectGeometry } from '../../packages/geometry-engine/projection';
import type { Diagram, Port } from '../../packages/knot-model/diagram';
import { Laurent } from '../../packages/math-core/laurent';
import { alexanderOfBraid } from '../../packages/polynomial-engine/alexander';
import { bracketAndJones, delta } from '../../packages/polynomial-engine/bracket';
import { createCalculationEngine } from '../../packages/polynomial-engine/calculation';
import { braidBracketByMatching } from '../../packages/polynomial-engine/tangle-bracket';
import { legacyBracketAndJones } from '../benchmarks/legacy-bracket';

const trefoil = { strands: 2, word: [1, 1, 1] };
const boundaryBraid = { strands: 6, word: [1, -2, 3, -4, 5, -1, 2, -3, 4, -5, 3, -2] };

describe('arc-contracted state enumeration', () => {
  it('preserves every state and prefix sum at the 4096-state input boundary', () => {
    const diagram = diagramFromBraid(boundaryBraid);
    const result = bracketAndJones(diagram);
    expect(result).toEqual(legacyBracketAndJones(diagram));
    expect(result.states.map(state => state.circles)).toEqual(result.states.map(state => countCircles(diagram, state.choices)));
    expect(result.bracket).toEqual(braidBracketByMatching(boundaryBraid));
  });

  it('uses each actual crossing rotation and overpass when contracting arcs', () => {
    const original = diagramFromBraid(trefoil);
    const rotations = [1, 2, 3];
    const rotatePort = (port: number) => 4 * Math.floor(port / 4) + (port % 4 + rotations[Math.floor(port / 4)]) % 4;
    const rotated: Diagram = {
      isolatedCircles: original.isolatedCircles,
      crossings: original.crossings.map((crossing, index) => ({
        over: (crossing.over + rotations[index]) % 2 as 0 | 1,
        incoming: [0, 1, 2, 3].map(port => crossing.incoming[(port + 4 - rotations[index]) % 4 as Port]) as [boolean, boolean, boolean, boolean],
      })),
      arcs: original.arcs.map(({ from, to }) => ({ from: rotatePort(from), to: rotatePort(to) })),
    };
    expect(bracketAndJones(rotated)).toEqual(legacyBracketAndJones(rotated));
    expect(bracketAndJones(rotated).jones).toEqual(bracketAndJones(original).jones);
  });

  it('retains isolated circles, including the six-strand empty word', () => {
    for (const braid of [{ strands: 6, word: [] }, { strands: 6, word: [1, -1] }]) {
      const diagram = diagramFromBraid(braid);
      const result = bracketAndJones(diagram);
      expect(result).toEqual(legacyBracketAndJones(diagram));
      expect(result.bracket).toEqual(delta.pow(5).toJSON());
    }
  });
});

describe('worker-local computation reuse', () => {
  it('computes Burau once across XY, tilted and re-created XY projections of the same braid', () => {
    const engine = createCalculationEngine();
    const geometry = embedBraid(trefoil);
    const expectedAlexander = alexanderOfBraid(trefoil);
    for (const projection of ['xy', 'tilt', 'xy'] as const) {
      const diagram = projectGeometry(geometry, projection).diagram;
      const reply = engine.calculate({ braid: structuredClone(trefoil), diagram, compareMatching: false });
      expect('result' in reply).toBe(true);
      if ('result' in reply) {
        expect(reply.result.alexander).toEqual(expectedAlexander);
        expect(reply.result.bracket).toEqual(bracketAndJones(diagram));
      }
    }
    expect(engine.statistics()).toEqual({ alexanderComputations: 1, alexanderCacheHits: 2, bracketComputations: 3, matchingComputations: 0 });
  });

  it('invalidates the cache on either strand count or signed word and retains only the last braid', () => {
    const engine = createCalculationEngine();
    const braids = [trefoil, { strands: 2, word: [-1, -1, -1] }, { strands: 1, word: [] }, { strands: 2, word: [] }, trefoil];
    for (const braid of braids) {
      const reply = engine.calculate({ braid, compareMatching: false });
      expect(reply).toEqual({ alexander: alexanderOfBraid(braid) });
    }
    expect(engine.statistics().alexanderComputations).toBe(5);
    expect(engine.statistics().alexanderCacheHits).toBe(0);
  });

  it('does not leak cached results into invalid input, while a failed projection retains the current braid matrix', () => {
    const engine = createCalculationEngine();
    engine.calculate({ braid: trefoil, diagram: diagramFromBraid(trefoil), compareMatching: false });
    const invalidBraid = engine.calculate({ braid: { strands: 0, word: [] }, compareMatching: false });
    expect('error' in invalidBraid).toBe(true);
    expect('alexander' in invalidBraid || 'result' in invalidBraid).toBe(false);
    const figureEight = { strands: 3, word: [1, -2, 1, -2] };
    const invalidDiagram = engine.calculate({ braid: figureEight, diagram: { crossings: [], arcs: [], isolatedCircles: 0 }, compareMatching: false });
    expect('error' in invalidDiagram).toBe(true);
    expect('result' in invalidDiagram).toBe(false);
    if ('alexander' in invalidDiagram) expect(invalidDiagram.alexander).toEqual(alexanderOfBraid(figureEight));
    else throw new Error('The current braid should remain available when its projection fails.');
  });

  it('keeps the independent matching check and re-evaluates each certificate window', () => {
    const engine = createCalculationEngine();
    const certificates = [makeCertificate(trefoil, 'r2.insert', 0, 1), makeCertificate(trefoil, 'r2.insert', 2, -1)];
    for (const certificate of certificates) {
      const reply = engine.calculate({ braid: trefoil, diagram: diagramFromBraid(trefoil), compareMatching: true, certificate });
      expect('result' in reply).toBe(true);
      if ('result' in reply) {
        expect(reply.result.matchingBracket).toEqual(reply.result.bracket.bracket);
        expect(reply.result.windowClosure?.through).toEqual(reply.result.bracket.bracket);
        expect(Laurent.fromJSON(reply.result.windowClosure!.inversePair).equals(Laurent.fromJSON(reply.result.bracket.bracket))).toBe(true);
      }
    }
    expect(engine.statistics()).toEqual({ alexanderComputations: 1, alexanderCacheHits: 1, bracketComputations: 2, matchingComputations: 1 });
  });

  it('continues to reject a malformed certificate after a previous successful request', () => {
    const engine = createCalculationEngine();
    const certificate = makeCertificate(trefoil, 'r2.insert', 1, 1);
    engine.calculate({ braid: trefoil, diagram: diagramFromBraid(trefoil), compareMatching: true, certificate });
    const reply = engine.calculate({ braid: trefoil, diagram: diagramFromBraid(trefoil), compareMatching: true,
      certificate: { ...certificate, after: { ...certificate.after, word: [-1, ...certificate.after.word.slice(1)] } } });
    expect('error' in reply).toBe(true);
    expect('result' in reply).toBe(false);
  });
});
