import { describe, expect, it } from 'vitest';
import { BoundaryMatching, closureCircles, closeSpectatorStrands, stackMatchings } from '../../packages/diagram-engine/tangle';
import { diagramFromBraid } from '../../packages/diagram-engine/diagram';
import { makeCertificate } from '../../packages/certificate-engine/r2';
import { bracketAndJones } from '../../packages/polynomial-engine/bracket';
import { braidBracketByMatching, evaluateRIIClosure } from '../../packages/polynomial-engine/tangle-bracket';
import { Laurent } from '../../packages/math-core/laurent';
import library from '../../data/knots/library.json';

/** Recursively join endpoint zero to an odd position, then fill the two disjoint intervals. */
function noncrossingPartners(ends: number): number[][] {
  if (ends === 0) return [[]];
  const matchings: number[][] = [];
  for (let mate = 1; mate < ends; mate += 2) {
    for (const inside of noncrossingPartners(mate - 1)) {
      for (const outside of noncrossingPartners(ends - mate - 1)) {
        matchings.push([mate, ...inside.map(i => i + 1), 0, ...outside.map(i => i + mate + 1)]);
      }
    }
  }
  return matchings;
}

/** Traverse the whole three-layer graph directly without intermediate compression or union–find. */
function directTriple(upper: BoundaryMatching, middle: BoundaryMatching, lower: BoundaryMatching) {
  const middleStart = upper.partners.length;
  const lowerStart = middleStart + middle.partners.length;
  const total = lowerStart + lower.partners.length;
  const neighbors = [
    ...upper.partners.map(mate => [mate]),
    ...middle.partners.map(mate => [middleStart + mate]),
    ...lower.partners.map(mate => [lowerStart + mate]),
  ];
  for (const [start, width] of [[middleStart, upper.bottom], [lowerStart, middle.bottom]]) {
    for (let column = 0; column < width; column++) {
      const above = start - 1 - column;
      const below = start + column;
      neighbors[above].push(below);
      neighbors[below].push(above);
    }
  }
  const exterior = Array.from({ length: upper.top + lower.bottom }, (_, index) =>
    index < upper.top ? index : total - lower.bottom + index - upper.top);
  const exteriorIndices = new Map(exterior.map((point, index) => [point, index]));
  const partners = new Array<number>(exterior.length);
  const seen = new Set<number>();
  let circles = 0;
  for (let start = 0; start < total; start++) {
    if (seen.has(start)) continue;
    const pending = [start];
    const ends: number[] = [];
    while (pending.length) {
      const point = pending.pop()!;
      if (seen.has(point)) continue;
      seen.add(point);
      const endpoint = exteriorIndices.get(point);
      if (endpoint !== undefined) ends.push(endpoint);
      pending.push(...neighbors[point]);
    }
    if (ends.length === 0) circles++;
    else {
      expect(ends).toHaveLength(2);
      const [first, second] = ends;
      partners[first] = second;
      partners[second] = first;
    }
  }
  return { partners, circles };
}

describe('planar boundary matchings', () => {
  const through = BoundaryMatching.identity(2);
  const turn = BoundaryMatching.turnback(2, 0);

  it('counts annular and turnback closures by alternating connected components', () => {
    expect(closureCircles(through, through)).toBe(2);
    expect(closureCircles(turn, through)).toBe(1);
    expect(closureCircles(turn, turn)).toBe(2);
  });

  it('counts an internal circle in E² and an entirely closed cap-cup composite', () => {
    expect(stackMatchings(turn, turn)).toEqual({ boundary: turn, circles: 1 });
    const cup = new BoundaryMatching(0, 2, [1, 0]);
    const cap = new BoundaryMatching(2, 0, [1, 0]);
    expect(stackMatchings(cup, cap)).toEqual({ boundary: BoundaryMatching.identity(0), circles: 1 });
    expect(stackMatchings(cap, cup)).toEqual({ boundary: turn, circles: 0 });
  });

  it('rejects crossing pairs, invalid involutions and incompatible boundary widths', () => {
    expect(() => new BoundaryMatching(2, 2, [2, 3, 0, 1])).toThrow('交错');
    expect(() => new BoundaryMatching(2, 2, [1, 2, 3, 0])).toThrow('对合');
    expect(() => stackMatchings(through, BoundaryMatching.identity(3))).toThrow('端点数');
    expect(() => closureCircles(through, new BoundaryMatching(0, 4, turn.partners))).toThrow('边界必须一致');
  });

  it('reconstructs the three-strand Temperley–Lieb relation by gluing', () => {
    const left = BoundaryMatching.turnback(3, 0);
    const right = BoundaryMatching.turnback(3, 1);
    const first = stackMatchings(left, right);
    expect(first.circles).toBe(0);
    expect(stackMatchings(first.boundary, left)).toEqual({ boundary: left, circles: 0 });
  });

  it('agrees with full-graph paths and circle counts for all triples of widths zero through three', () => {
    const widths = [0, 1, 2, 3];
    const layers = widths.map(top => widths.flatMap(bottom => (top + bottom) % 2 === 0
      ? noncrossingPartners(top + bottom).map(pairs => new BoundaryMatching(top, bottom, pairs))
      : []));
    let checked = 0;
    for (const upper of layers.flat()) {
      for (const middle of layers[upper.bottom]) {
        for (const lower of layers[middle.bottom]) {
          const left = stackMatchings(upper, middle);
          const right = stackMatchings(middle, lower);
          const leftFirst = stackMatchings(left.boundary, lower);
          const rightFirst = stackMatchings(upper, right.boundary);
          const direct = directTriple(upper, middle, lower);
          expect(leftFirst.boundary.partners).toEqual(direct.partners);
          expect(rightFirst.boundary.partners).toEqual(direct.partners);
          expect(left.circles + leftFirst.circles).toBe(direct.circles);
          expect(right.circles + rightFirst.circles).toBe(direct.circles);
          checked++;
        }
      }
    }
    expect(checked).toBe(372);
  });

  it('keeps the turnback and exactly one circle at every supported adjacent position', () => {
    for (let width = 2; width <= 6; width++) {
      for (let column = 0; column + 1 < width; column++) {
        const basis = BoundaryMatching.turnback(width, column);
        expect(stackMatchings(basis, basis)).toEqual({ boundary: basis, circles: 1 });
      }
    }
  });
});

describe('four-end RII exterior', () => {
  it('distinguishes a free spectator circle from a path through a spectator', () => {
    const boundary = BoundaryMatching.identity(2);
    expect(closeSpectatorStrands(BoundaryMatching.identity(3), 0)).toEqual({ boundary, circles: 1 });
    expect(closeSpectatorStrands(BoundaryMatching.turnback(3, 1), 0)).toEqual({ boundary, circles: 0 });
  });

  it('evaluates I and E differently on an exterior with a crossing touching the spectator', () => {
    const certificate = makeCertificate({ strands: 3, word: [2] }, 'r2.insert', 0, 1);
    // The two exterior smoothings give Aδ + A⁻¹ = −A³ times the exterior I.
    const result = evaluateRIIClosure(certificate);
    expect(result.through).toEqual([[1, '1'], [5, '1']]);
    expect(result.turn).toEqual([[3, '-1']]);
    expect(result.inversePair).toEqual(result.through);
  });

  it('agrees with independent state sums on either side of every certified cut in the sample words', () => {
    for (let strands = 2; strands <= 6; strands++) {
      const word = Array.from({ length: strands + 2 }, (_, index) => (index % (strands - 1) + 1) * (index % 2 ? -1 : 1));
      const short = { strands, word };
      const expectedShort = bracketAndJones(diagramFromBraid(short)).bracket;
      for (let offset = 0; offset <= word.length; offset++) {
        for (let left = 1; left < strands; left++) {
          for (const generator of [-left, left]) {
            const insertion = makeCertificate(short, 'r2.insert', offset, generator);
            const removal = makeCertificate(insertion.after, 'r2.remove', offset, generator);
            const result = evaluateRIIClosure(insertion);
            expect(result.through).toEqual(expectedShort);
            expect(result.inversePair).toEqual(bracketAndJones(diagramFromBraid(insertion.after)).bracket);
            expect(evaluateRIIClosure(removal)).toEqual(result);
          }
        }
      }
    }
  });

  it('requires a structurally valid RII window before extracting an exterior', () => {
    const certificate = makeCertificate({ strands: 3, word: [2] }, 'r2.insert', 0, 1);
    expect(() => evaluateRIIClosure({ ...certificate, after: { strands: 3, word: [1, -1, -2] } })).toThrow('不匹配');
  });
});

describe('closed braid bracket cross-check', () => {
  it.each(library)('agrees with the diagram state sum on $id', ({ braid }) => {
    expect(braidBracketByMatching(braid)).toEqual(bracketAndJones(diagramFromBraid(braid)).bracket);
  });

  it('normalizes a single signed crossing to the unlink with one fewer component', () => {
    const circleFactor = new Laurent([[-2, -1n], [2, -1n]]);
    for (let strands = 2; strands <= 6; strands++) {
      const unlink = circleFactor.pow(strands - 2);
      for (let position = 1; position < strands; position++) {
        for (const sign of [-1, 1]) {
          const braid = { strands, word: [sign * position] };
          // The crossing closes as one curl, leaving the other strands as independent circles.
          const expectedBracket = unlink.shift(3 * sign, -1n).toJSON();
          expect(braidBracketByMatching(braid)).toEqual(expectedBracket);
          const diagram = bracketAndJones(diagramFromBraid(braid));
          expect(diagram.bracket).toEqual(expectedBracket);
          expect(diagram.jones).toEqual(unlink.toJSON());
        }
      }
    }
  });

  it('agrees on all 341 signed three-strand words through length four', () => {
    const strands = 3;
    const generators = [1, -1, 2, -2];
    let words: number[][] = [[]];
    for (let length = 0; length <= 4; length++) {
      for (const word of words) {
        const braid = { strands, word };
        expect(braidBracketByMatching(braid)).toEqual(bracketAndJones(diagramFromBraid(braid)).bracket);
      }
      words = words.flatMap(word => generators.map(generator => [...word, generator]));
    }
  });

  it('respects both inverse crossing orders on nontrivial four-strand contexts', () => {
    const before = { strands: 4, word: [1, -2, 3, 2, -3] };
    for (const generator of [1, -1, 2, -2, 3, -3]) {
      const { after } = makeCertificate(before, 'r2.insert', 2, generator);
      expect(braidBracketByMatching(after)).toEqual(braidBracketByMatching(before));
      expect(braidBracketByMatching(after)).toEqual(bracketAndJones(diagramFromBraid(after)).bracket);
    }
  });

  it('agrees at the supported six-strand, twelve-crossing boundary', () => {
    const braid = { strands: 6, word: [1, -2, 3, -4, 5, -1, 2, -3, 4, -5, 3, -2] };
    const original = bracketAndJones(diagramFromBraid(braid));
    expect(original.states).toHaveLength(4096);
    expect(braidBracketByMatching(braid)).toEqual(original.bracket);
  });
});
