import { describe, expect, it } from 'vitest';
import { assertPlanarDiagram, countCircles, diagramFromBraid } from '../../packages/diagram-engine/diagram';
import { embedBraid } from '../../packages/geometry-engine/embedding';
import { projectGeometry } from '../../packages/geometry-engine/projection';
import { crossingSign, type Diagram } from '../../packages/knot-model/diagram';
import { Laurent, type LaurentJSON } from '../../packages/math-core/laurent';
import { alexanderOfBraid } from '../../packages/polynomial-engine/alexander';
import { abelianizedFox, determinantLaurent, determinantLaurentWithLedger, foxAlexanderOfDiagram, localWirtingerFoxRow, normalizeKnotAlexander } from '../../packages/polynomial-engine/fox-alexander';
import { inverseFreeWord, reduceFreeWord, wirtingerOfDiagram, type FreeLetter, type FreeWord } from '../../packages/surgery-engine/diagram-wirtinger';
import library from '../../data/knots/library.json';
import references from '../../data/knots/references.json';

const word = (...letters: number[]): FreeLetter[] => letters.map(letter => ({ generator: Math.abs(letter) - 1, exponent: letter > 0 ? 1 : -1 }));
const sum = (entries: readonly LaurentJSON[]) => entries.reduce((total, entry) => total.add(Laurent.fromJSON(entry)), new Laurent());
const from = (strands: number, braidWord: number[]) => diagramFromBraid({ strands, word: braidWord });
const fox = (strands: number, braidWord: number[]) => foxAlexanderOfDiagram(from(strands, braidWord));
const trefoil: LaurentJSON = [[-1, '1'], [0, '-1'], [1, '1']];
const figureEight: LaurentJSON = [[-1, '-1'], [0, '3'], [1, '-1']];
const zero = new Laurent(), one = Laurent.monomial(0), t = Laurent.monomial(1);

function lettersThrough(length: number): FreeLetter[][] {
  let current: FreeLetter[][] = [[]];
  for (let i = 0; i < length; i++) current = current.flatMap(prefix => [1, -1, 2, -2].map(letter => [...prefix, ...word(letter)]));
  return current;
}

/** Independent Leibniz/permutation determinant for small reference matrices. */
function leibniz(matrix: Laurent[][]): Laurent {
  let result = zero;
  function visit(columns: number[]) {
    if (columns.length === matrix.length) {
      let inversions = 0;
      for (let i = 0; i < columns.length; i++) for (let j = i + 1; j < columns.length; j++) if (columns[i] > columns[j]) inversions++;
      const product = columns.reduce((value, column, row) => value.multiply(matrix[row][column]), one);
      result = result.add(product.shift(0, inversions % 2 ? -1n : 1n));
      return;
    }
    for (let column = 0; column < matrix.length; column++) if (!columns.includes(column)) visit([...columns, column]);
  }
  visit([]);
  return result;
}

function rotatePorts(diagram: Diagram, shifts: number[]): Diagram {
  const remap = (port: number) => 4 * Math.floor(port / 4) + (port % 4 + shifts[Math.floor(port / 4)]) % 4;
  return { isolatedCircles: diagram.isolatedCircles,
    crossings: diagram.crossings.map((crossing, index) => {
      const shift = shifts[index];
      return { over: ((crossing.over + shift) % 2) as 0 | 1,
        incoming: [0, 1, 2, 3].map(port => crossing.incoming[(port - shift + 4) % 4]) as [boolean, boolean, boolean, boolean] };
    }), arcs: diagram.arcs.map(arc => ({ from: remap(arc.from), to: remap(arc.to) })).reverse() };
}

function renameCrossings(diagram: Diagram, permutation: number[]): Diagram {
  const inverse = permutation.map((_, index) => permutation.indexOf(index));
  const remap = (port: number) => 4 * inverse[Math.floor(port / 4)] + port % 4;
  return { isolatedCircles: diagram.isolatedCircles, crossings: permutation.map(index => diagram.crossings[index]),
    arcs: diagram.arcs.map(arc => ({ from: remap(arc.from), to: remap(arc.to) })) };
}

describe('abelianized Fox calculus', () => {
  it('implements identity, generator and inverse-generator derivatives', () => {
    expect(abelianizedFox([], 2).derivatives).toEqual([[], []]);
    expect(abelianizedFox(word(1), 2).derivatives).toEqual([[[0, '1']], []]);
    expect(abelianizedFox(word(-2), 2).derivatives).toEqual([[], [[-1, '-1']]]);
    expect(abelianizedFox(word(1, -2), 2).steps).toEqual([
      { position: 0, generator: 0, letterExponent: 1, prefixExponent: 0, nextPrefixExponent: 1, contribution: [[0, '1']] },
      { position: 1, generator: 1, letterExponent: -1, prefixExponent: 1, nextPrefixExponent: 0, contribution: [[0, '-1']] },
    ]);
  });

  it('adds repeated-generator contributions, including a Reidemeister-I tautological relator', () => {
    expect(abelianizedFox(word(1, 1, -1, -1), 1).derivatives).toEqual([[]]);
    expect(localWirtingerFoxRow(1, 0, 0, 0, 1)).toEqual([[]]);
    expect(localWirtingerFoxRow(1, 0, 0, 0, -1)).toEqual([[]]);
  });

  it('satisfies product, inverse and fundamental identities for all 256 four-letter two-generator words', () => {
    for (const w of lettersThrough(4)) {
      const split = 2;
      const u = abelianizedFox(w.slice(0, split), 2), v = abelianizedFox(w.slice(split), 2);
      const result = abelianizedFox(w, 2);
      expect(result.derivatives).toEqual(u.derivatives.map((entry, j) =>
        Laurent.fromJSON(entry).add(Laurent.fromJSON(v.derivatives[j]).shift(u.exponentSum)).toJSON()));
      const inverse = abelianizedFox(inverseFreeWord(w, 2), 2);
      expect(inverse.derivatives).toEqual(result.derivatives.map(entry => Laurent.fromJSON(entry).shift(-result.exponentSum, -1n).toJSON()));
      expect(sum(result.derivatives).multiply(t.subtract(one)).toJSON()).toEqual(Laurent.monomial(result.exponentSum).subtract(one).toJSON());
    }
  });

  it('is unchanged by free reduction and inserted adjacent inverse pairs', () => {
    for (const w of lettersThrough(4)) {
      const derivative = abelianizedFox(w, 2).derivatives;
      expect(abelianizedFox(reduceFreeWord(w, 2), 2).derivatives).toEqual(derivative);
      for (const letter of [1, -1, 2, -2]) {
        const inserted = [...w.slice(0, 2), ...word(letter, -letter), ...w.slice(2)];
        expect(abelianizedFox(inserted, 2).derivatives).toEqual(derivative);
      }
    }
  });

  it.each([1, -1] as const)('derives the local crossing row for sign %i with every repeated-column pattern', epsilon => {
    for (let o = 0; o < 3; o++) for (let u = 0; u < 3; u++) for (let v = 0; v < 3; v++) {
      const relation: FreeWord = [{ generator: o, exponent: epsilon }, { generator: u, exponent: 1 },
        { generator: o, exponent: -epsilon as 1 | -1 }, { generator: v, exponent: -1 }];
      const row = localWirtingerFoxRow(3, o, u, v, epsilon);
      expect(abelianizedFox(relation, 3).derivatives).toEqual(row);
      expect(sum(row).toJSON()).toEqual([]);
    }
  });

  it('rejects malformed words rather than treating them as zero', () => {
    expect(() => abelianizedFox([{ generator: 1, exponent: 1 }], 1)).toThrow(/生成元/);
    expect(() => abelianizedFox([{ generator: 0, exponent: 0 as 1 }], 1)).toThrow(/指数/);
    expect(() => abelianizedFox([], 0)).toThrow(/数量/);
  });
});

describe('division-free exact Laurent determinants and units', () => {
  it('uses det(empty)=1, handles zero matrices and zero pivots', () => {
    expect(determinantLaurent([]).toJSON()).toEqual([[0, '1']]);
    expect(determinantLaurent([[zero]]).toJSON()).toEqual([]);
    expect(determinantLaurent([[zero, one], [t, zero]]).toJSON()).toEqual([[1, '-1']]);
    expect(determinantLaurent([[zero, zero], [one, t]]).toJSON()).toEqual([]);
  });

  it('tracks signs, negative exponents and coefficients above the floating-point exact range', () => {
    const a = Laurent.monomial(-2, 9007199254740993n);
    const matrix = [[a, one, t], [zero, t, one], [one, zero, a]];
    expect(determinantLaurent(matrix).toJSON()).toEqual(leibniz(matrix).toJSON());
    expect(determinantLaurent([matrix[1], matrix[0], matrix[2]]).toJSON()).toEqual(determinantLaurent(matrix).shift(0, -1n).toJSON());
  });

  it('matches an independent permutation expansion on 24 Laurent matrices through dimension four', () => {
    for (let size = 1; size <= 4; size++) for (let sample = 0; sample < 6; sample++) {
      const matrix = Array.from({ length: size }, (_, i) => Array.from({ length: size }, (_, j) =>
        new Laurent([[(i + 2 * j + sample) % 5 - 2, BigInt((i * 3 + j + sample) % 5 - 2)], [0, BigInt((i + j + 2 * sample) % 3 - 1)]])));
      const result = determinantLaurentWithLedger(matrix);
      expect(result.determinant.toJSON()).toEqual(leibniz(matrix).toJSON());
      expect(sum(result.ledger.expansion.map(term => term.contribution)).toJSON()).toEqual(result.determinant.toJSON());
      expect(result.ledger.subsets).toHaveLength(2 ** size);
    }
  });

  it('rejects non-square or oversized determinant inputs', () => {
    expect(() => determinantLaurent([[one, t]])).toThrow(/方阵/);
    expect(() => determinantLaurent(Array.from({ length: 13 }, () => Array(13).fill(one)))).toThrow(/最多/);
  });

  it('produces one identical normalized representative for any tested Laurent unit multiple', () => {
    const canonical = Laurent.fromJSON(trefoil);
    for (let shift = -8; shift <= 8; shift++) for (const sign of [-1n, 1n]) {
      expect(normalizeKnotAlexander(canonical.shift(shift, sign)).normalized).toEqual(trefoil);
    }
  });

  it('refuses zero, wrong evaluation, odd center and asymmetric knot candidates', () => {
    expect(() => normalizeKnotAlexander(zero)).toThrow(/不能为零/);
    expect(() => normalizeKnotAlexander(one.add(t))).toThrow(/±1/);
    expect(() => normalizeKnotAlexander(new Laurent([[0, 2n], [1, -1n]]))).toThrow(/中心/);
    expect(() => normalizeKnotAlexander(new Laurent([[0, 1n], [1, 2n], [2, -2n]]))).toThrow(/互反/);
  });
});

describe('general planar diagrams → Wirtinger → Fox–Alexander', () => {
  it('retains the infinite-cyclic unknot group, no relations and the empty cofactor', () => {
    const result = fox(1, []);
    expect(result.presentation.generators).toHaveLength(1);
    expect(result.presentation.relations).toEqual([]);
    expect(result.matrix).toEqual([]);
    expect(result.minor).toEqual([]);
    expect(result.deletedRow).toBeNull();
    expect(result.raw).toEqual([[0, '1']]);
    expect(result.normalized).toEqual([[0, '1']]);
  });

  it.each([1, -1])('handles a one-crossing unknot of sign %i with all three arc labels equal', sign => {
    const result = fox(2, [sign]);
    const relation = result.presentation.relations[0];
    expect([relation.over, relation.underIn, relation.underOut]).toEqual([0, 0, 0]);
    expect(result.matrix).toEqual([[[]]]);
    expect(result.normalized).toEqual([[0, '1']]);
  });

  it('traces every actual arc exactly once into a maximal underpass-to-underpass generator', () => {
    const diagram = from(3, [1, -2, 1, -2]);
    const p = wirtingerOfDiagram(diagram);
    expect(p.generators.flatMap(generator => generator.arcIndices).sort((a, b) => a - b)).toEqual(diagram.arcs.map((_, i) => i));
    expect(p.generators.flatMap(generator => generator.ports).sort((a, b) => a - b)).toEqual(Array.from({ length: 16 }, (_, i) => i));
    for (const relation of p.relations) {
      expect(relation.exponent).toBe(crossingSign(diagram.crossings[relation.crossing]));
      expect(relation.abelianizedExponent).toBe(0);
    }
  });

  it('gives the actual trefoil matrix in its own x1,x2,x3 order, with checkable Fox steps', () => {
    const result = fox(2, [1, 1, 1]);
    expect(result.presentation.relations.map(({ over, underIn, underOut }) => [over, underIn, underOut])).toEqual([[2, 1, 0], [0, 2, 1], [1, 0, 2]]);
    expect(result.matrix).toEqual([
      [[[0, '-1']], [[1, '1']], [[0, '1'], [1, '-1']]],
      [[[0, '1'], [1, '-1']], [[0, '-1']], [[1, '1']]],
      [[[1, '1']], [[0, '1'], [1, '-1']], [[0, '-1']]],
    ]);
    expect(result.derivatives.every(derivative => derivative.steps.length === 4)).toBe(true);
    expect(result.raw).toEqual([[0, '1'], [1, '-1'], [2, '1']]);
    expect(result.normalized).toEqual(trefoil);
  });

  it.each(library.filter(knot => knot.components === 1))('matches independent recorded knot-table values and the older Burau engine: $id', ({ id, braid }) => {
    const result = foxAlexanderOfDiagram(diagramFromBraid(braid));
    expect(result.normalized).toEqual(references[id as keyof typeof references].alexanderT);
    expect(result.normalized).toEqual(alexanderOfBraid(braid).normalized);
    expect(result.rowSums.every(row => row.length === 0)).toBe(true);
  });

  it('normalizes every legal cofactor of trefoil, mirror, figure-eight and T(2,5) to the same unit class', () => {
    for (const braid of [{ strands: 2, word: [1, 1, 1] }, { strands: 2, word: [-1, -1, -1] },
      { strands: 3, word: [1, -2, 1, -2] }, { strands: 2, word: [1, 1, 1, 1, 1] }]) {
      const diagram = diagramFromBraid(braid), expected = alexanderOfBraid(braid).normalized;
      for (let row = 0; row < diagram.crossings.length; row++) for (let column = 0; column < diagram.crossings.length; column++) {
        expect(foxAlexanderOfDiagram(diagram, { deletedRow: row, deletedColumn: column }).normalized).toEqual(expected);
      }
    }
  });

  it('preserves the result under RI stabilization and a legal inverse-pair RII insertion', () => {
    expect(fox(3, [1, 1, 1, 2]).normalized).toEqual(trefoil);
    expect(fox(3, [1, 1, 1, -2]).normalized).toEqual(trefoil);
    expect(fox(3, [1, -2, -1, 1, 1, -2]).normalized).toEqual(figureEight);
  });

  it('preserves the result across the explicit braid RIII window with unchanged closure', () => {
    const left = from(3, [1, 2, 1, 1]);
    const right = from(3, [2, 1, 2, 1]);
    expect(countCircles(left)).toBe(1);
    expect(foxAlexanderOfDiagram(left).normalized).toEqual(foxAlexanderOfDiagram(right).normalized);
  });

  it('is unchanged by cyclic port relabeling, arc order, crossing order and complete orientation reversal', () => {
    const diagram = from(3, [1, -2, 1, -2]);
    const rotated = rotatePorts(diagram, [1, 2, 3, 0]);
    const renamed = renameCrossings(rotated, [2, 0, 3, 1]);
    const reversed: Diagram = { ...renamed, crossings: renamed.crossings.map(c => ({ ...c,
      incoming: c.incoming.map(incoming => !incoming) as [boolean, boolean, boolean, boolean] })),
    arcs: renamed.arcs.map(arc => ({ from: arc.to, to: arc.from })) };
    for (const version of [rotated, renamed, reversed]) {
      assertPlanarDiagram(version);
      expect(foxAlexanderOfDiagram(version).normalized).toEqual(figureEight);
    }
  });

  it('works directly on geometric projections and does not need their braid as an algorithm input', () => {
    const projected = projectGeometry(embedBraid({ strands: 2, word: [1, 1, 1] }), 'tilt');
    expect(foxAlexanderOfDiagram(projected.diagram).normalized).toEqual(trefoil);
  });

  it('rejects multi-component links, empty diagrams, bad ports, excess crossings and invalid cofactor indices', () => {
    expect(() => fox(2, [])).toThrow(/单分支/);
    expect(() => fox(2, [1, 1])).toThrow(/单分支/);
    expect(() => foxAlexanderOfDiagram({ crossings: [], arcs: [], isolatedCircles: 0 })).toThrow(/单分支/);
    expect(() => foxAlexanderOfDiagram({ ...from(2, [1]), arcs: [] })).toThrow();
    expect(() => foxAlexanderOfDiagram({ crossings: Array(13).fill({ over: 0, incoming: [true, true, false, false] }), arcs: [], isolatedCircles: 0 })).toThrow(/最多/);
    expect(() => foxAlexanderOfDiagram(from(2, [1]), { deletedRow: 1 })).toThrow(/不存在/);
    expect(() => foxAlexanderOfDiagram(from(1, []), { deletedRow: 0 })).toThrow(/不存在/);
    expect(() => foxAlexanderOfDiagram(from(2, [1]), { deletedColumn: -1 })).toThrow(/不存在/);
  });

  it('cross-checks 128 independently generated single-component braid closures through 12 crossings', () => {
    let state = 0x4b4e4f54;
    const random = () => { state ^= state << 13; state ^= state >>> 17; state ^= state << 5; return state >>> 0; };
    let checked = 0;
    for (let attempt = 0; attempt < 4000 && checked < 128; attempt++) {
      const strands = 2 + random() % 5;
      const length = 1 + random() % 12;
      const braidWord = Array.from({ length }, () => (1 + random() % (strands - 1)) * (random() % 2 ? 1 : -1));
      const braid = { strands, word: braidWord }, diagram = diagramFromBraid(braid);
      if (countCircles(diagram) !== 1) continue;
      expect(foxAlexanderOfDiagram(diagram).normalized, JSON.stringify(braid)).toEqual(alexanderOfBraid(braid).normalized);
      checked++;
    }
    expect(checked).toBe(128);
  }, 30000);

  it('returns a bounded full 12-crossing result with eleven-dimensional exact determinant', () => {
    const result = fox(3, [1, -2, 1, -2, 1, -2, 1, -2, 1, -2, 1, -1]);
    expect(result.minor).toHaveLength(11);
    expect(result.determinant.subsetCount).toBe(2048);
    expect(result.determinant.subsets).toEqual([]);
    expect(result.determinant.expansion).toHaveLength(11);
    expect(JSON.parse(JSON.stringify(result)).normalized).toEqual(result.normalized);
  }, 30000);
});
