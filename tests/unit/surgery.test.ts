import { describe, expect, it } from 'vitest';
import { abelianGroupLabel, analyzeSlope, determinant, gcdInteger, matricesEqual, multiplyMatrices,
  parseInteger, sameUnorientedSlope, smithNormalForm, framedLinkMatrix, slideFramingMatrix,
  getWirtingerPreset, mapWirtingerToDiagram, type IntegerMatrix, type SmithResult } from '../../packages/surgery-engine';
import { embedBraid, SAMPLING_OPTIONS } from '../../packages/geometry-engine/embedding';
import { matchBraidProjection, projectGeometry } from '../../packages/geometry-engine/projection';

function combinations(size: number, count: number): number[][] {
  if (count === 0) return [[]];
  return Array.from({ length: size }, (_, first) => combinations(size - first - 1, count - 1)
    .map(rest => [first, ...rest.map(index => index + first + 1)])).flat();
}

/** Independent determinantal-divisor oracle: Δ_k is gcd of every k × k minor.
 * It never performs the Euclidean transformations used by smithNormalForm.
 */
function minorDivisors(matrix: IntegerMatrix): bigint[] {
  return Array.from({ length: matrix.length }, (_, index) => {
    const choices = combinations(matrix.length, index + 1);
    let divisor = 0n;
    for (const rows of choices) for (const columns of choices) {
      divisor = gcdInteger(divisor, determinant(rows.map(row => columns.map(column => matrix[row][column]))));
    }
    return divisor;
  });
}

function checkSmith(matrix: IntegerMatrix, result: SmithResult) {
  const divisors = minorDivisors(matrix);
  let product = 1n;
  for (let index = 0; index < matrix.length; index++) {
    product *= result.diagonal[index][index];
    expect(product).toBe(divisors[index]);
  }
  expect(matricesEqual(multiplyMatrices(multiplyMatrices(result.left, matrix), result.right), result.diagonal)).toBe(true);
  expect([1n, -1n]).toContain(determinant(result.left));
  expect([1n, -1n]).toContain(determinant(result.right));
  // Replay the public operation trace independently, including exact snapshots.
  let replay = matrix.map(row => [...row]);
  for (const step of result.steps.slice(1)) {
    const target = step.target!, source = step.source!, factor = step.multiple!;
    switch (step.operation) {
      case 'swap-rows': [replay[target], replay[source]] = [replay[source], replay[target]]; break;
      case 'swap-columns': for (const row of replay) [row[target], row[source]] = [row[source], row[target]]; break;
      case 'add-row': replay[target] = replay[target].map((entry, index) => entry + factor * replay[source][index]); break;
      case 'add-column': for (const row of replay) row[target] += factor * row[source]; break;
      case 'negate-row': replay[target] = replay[target].map(entry => -entry); break;
    }
    expect(replay).toEqual(step.matrix);
  }
  expect(replay).toEqual(result.diagonal);
}

describe('primitive Dehn slopes with preferred longitude', () => {
  it.each([
    [1n, 0n, 'infinity', '0'], [0n, 1n, 'zero', 'ℤ'], [1n, 1n, 'integer', '0'],
    [5n, 2n, 'rational', 'ℤ/5ℤ'], [-5n, 2n, 'rational', 'ℤ/5ℤ'], [-1n, 0n, 'infinity', '0'],
  ] as const)('handles slope (%s,%s)', (p, q, kind, homology) => {
    const result = analyzeSlope(p, q);
    expect(result.primitive).toBe(true);
    expect(result.kind).toBe(kind);
    expect(abelianGroupLabel(result.homology!)).toBe(homology);
  });

  it('rejects nonprimitive and zero pairs without replacing them by another input', () => {
    for (const [p, q] of [[2n, 4n], [-2n, -4n], [0n, 0n], [2n, 0n]]) {
      const result = analyzeSlope(p, q);
      expect(result.p).toBe(p); expect(result.q).toBe(q);
      expect(result.primitive).toBe(false); expect(result.homology).toBeNull(); expect(result.normalized).toBeNull();
    }
  });

  it('identifies simultaneous sign reversal but not arbitrary sign changes or nonprimitive pairs', () => {
    expect(sameUnorientedSlope({ p: 5n, q: 2n }, { p: -5n, q: -2n })).toBe(true);
    expect(sameUnorientedSlope({ p: 5n, q: 2n }, { p: -5n, q: 2n })).toBe(false);
    expect(sameUnorientedSlope({ p: 2n, q: 4n }, { p: 1n, q: 2n })).toBe(false);
    expect(analyzeSlope(-5n, -2n).normalized).toEqual({ p: 5n, q: 2n });
  });

  it('parses and calculates integers beyond Number precision without coercion', () => {
    const p = parseInteger('9007199254740993');
    expect(p).toBe(9007199254740993n);
    expect(analyzeSlope(p, 2n).homology!.torsion).toEqual([p]);
    for (const bad of ['', '1.2', '1e3', '0x10', 'NaN', '1'.repeat(81)]) expect(() => parseInteger(bad)).toThrow();
    expect(parseInteger(' -00012 ')).toBe(-12n);
  });
});

describe('Wirtinger presets tied to actual oriented diagrams', () => {
  it('traces all six trefoil diagram arcs into three arcs ending exactly at undercrossings', () => {
    const preset = getWirtingerPreset('trefoil');
    expect(preset.generators.map(generator => [generator.id, generator.arcIndices])).toEqual([
      ['x', [3, 4]], ['y', [5, 0]], ['z', [1, 2]],
    ]);
    expect(preset.generators.flatMap(generator => generator.arcIndices).sort()).toEqual([0, 1, 2, 3, 4, 5]);
    expect(preset.relations.map(relation => relation.latex)).toEqual(['x=yzy^{-1}', 'z=xyx^{-1}', 'y=zxz^{-1}']);
    expect(preset.relations.map(relation => relation.abelianizedLatex)).toEqual(['[x]=[z]', '[z]=[y]', '[y]=[x]']);
    expect(smithNormalForm(preset.abelianizationMatrix).invariantFactors).toEqual([1n, 1n]);
    expect(abelianGroupLabel(preset.homology)).toBe('ℤ');
  });

  it('retains the crossing-free unknot generator and rejects unsupported presets', () => {
    const preset = getWirtingerPreset('unknot');
    expect(preset.generators.map(generator => generator.id)).toEqual(['x']);
    expect(preset.relations).toEqual([]);
    expect(preset.diagram.isolatedCircles).toBe(1);
    expect(abelianGroupLabel(preset.homology)).toBe('ℤ');
    expect(() => getWirtingerPreset('figure-eight' as 'trefoil')).toThrow(/预设/);
  });

  it('maps the generator arcs by oriented ports at every supported geometric sampling, not by array position', () => {
    const preset = getWirtingerPreset('trefoil');
    for (const samples of SAMPLING_OPTIONS) {
      const projection = projectGeometry(embedBraid(preset.braid, samples), 'xy');
      expect(matchBraidProjection(preset.braid, projection)).toBe(true);
      // Reverse the actual arc array to require a real identity mapping.
      const diagram = { ...projection.diagram, arcs: [...projection.diagram.arcs].reverse() };
      const mapped = mapWirtingerToDiagram(preset, diagram);
      for (const generator of mapped) {
        const traversed = generator.arcIndices.map(index => diagram.arcs[index]);
        expect(traversed).toHaveLength(2);
        const first = traversed[0], last = traversed[1];
        expect(Math.floor(first.from / 4)).toBe(generator.startCrossing);
        expect(Math.floor(last.to / 4)).toBe(generator.endCrossing);
        expect(Math.floor(first.to / 4)).toBe(Math.floor(last.from / 4));
        expect((first.to + 2) % 4).toBe(last.from % 4);
      }
    }
    expect(() => mapWirtingerToDiagram(preset, getWirtingerPreset('unknot').diagram)).toThrow(/不匹配/);
  });
});

describe('exact Smith form and framed-link homology', () => {
  it.each([
    { matrix: [[2n, 1n], [1n, 2n]], diagonal: [1n, 3n], group: 'ℤ/3ℤ' },
    { matrix: [[2n, 0n], [0n, 2n]], diagonal: [2n, 2n], group: 'ℤ/2ℤ ⊕ ℤ/2ℤ' },
    { matrix: [[0n, 0n], [0n, 0n]], diagonal: [0n, 0n], group: 'ℤ^2' },
    { matrix: [[1n, 1n], [1n, 1n]], diagonal: [1n, 0n], group: 'ℤ' },
    { matrix: [[-6n, 0n], [0n, 10n]], diagonal: [2n, 30n], group: 'ℤ/2ℤ ⊕ ℤ/30ℤ' },
    { matrix: [[0n, 1n], [1n, 0n]], diagonal: [1n, 1n], group: '0' },
    { matrix: [[0n]], diagonal: [0n], group: 'ℤ' },
    { matrix: [[-7n]], diagonal: [7n], group: 'ℤ/7ℤ' },
  ])('finds canonical invariants for $matrix', ({ matrix, diagonal, group }) => {
    const result = smithNormalForm(matrix);
    expect(result.diagonal.map((row, index) => row[index])).toEqual(diagonal);
    expect(abelianGroupLabel(result)).toBe(group);
    checkSmith(matrix, result);
  });

  it('checks every small 2×2 integer matrix against minors and the full transformation witness', () => {
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++)
      for (let c = -2; c <= 2; c++) for (let d = -2; d <= 2; d++) {
        const matrix = [[BigInt(a), BigInt(b)], [BigInt(c), BigInt(d)]];
        checkSmith(matrix, smithNormalForm(matrix));
      }
  });

  it('covers determinantal divisors for rank-deficient and nondividing 3×3/4×4 inputs', () => {
    const cases: IntegerMatrix[] = [
      // SageMath's published smith_form example has diagonal (1,3,0).
      [[0n, 1n, 2n], [3n, 4n, 5n], [6n, 7n, 8n]],
      [[4n, 0n, 0n], [0n, 6n, 0n], [0n, 0n, 9n]],
      [[2n, 4n, 6n], [4n, 8n, 12n], [-2n, -4n, -6n]],
      [[0n, 3n, 5n], [7n, 11n, 13n], [17n, 19n, 23n]],
      [[6n, 0n, 0n, 0n], [0n, 10n, 0n, 0n], [0n, 0n, 15n, 0n], [0n, 0n, 0n, 21n]],
      [[0n, 2n, 4n, 6n], [2n, 0n, 3n, 9n], [4n, 3n, 0n, 7n], [6n, 9n, 7n, 0n]],
    ];
    let seed = 73471;
    for (let trial = 0; trial < 40; trial++) {
      const size = trial % 2 ? 3 : 4;
      cases.push(Array.from({ length: size }, () => Array.from({ length: size }, () => {
        seed = (seed * 48271) % 2147483647;
        return BigInt(seed % 41 - 20);
      })));
    }
    for (const matrix of cases) checkSmith(matrix, smithNormalForm(matrix));
    expect(smithNormalForm(cases[0]).diagonal.map((row, index) => row[index])).toEqual([1n, 3n, 0n]);
  });

  it('retains arbitrary precision in singular and nonsingular large examples', () => {
    const huge = 900719925474099312345678901n;
    for (const matrix of [[[huge, 0n], [0n, huge]], [[huge, 1n], [1n, huge]], [[huge, huge], [huge, huge]]]) {
      checkSmith(matrix, smithNormalForm(matrix));
    }
  });

  it('uses actual linking numbers and preserves the cokernel under a unimodular congruence', () => {
    const matrix = framedLinkMatrix([2n, 2n], [[0n, 1n], [1n, 0n]]);
    expect(matrix).toEqual([[2n, 1n], [1n, 2n]]);
    const slide = slideFramingMatrix(matrix, 0, 1);
    expect(slide.matrix).toEqual([[6n, 3n], [3n, 2n]]);
    expect(smithNormalForm(slide.matrix).invariantFactors).toEqual(smithNormalForm(matrix).invariantFactors);
    expect(() => framedLinkMatrix([2n, 2n], [[0n, 1n], [-1n, 0n]])).toThrow(/对称/);
  });

  it('rejects malformed, oversized and inexact inputs explicitly', () => {
    for (const matrix of [[], [[1n, 2n]], [[1n], [2n]], Array.from({ length: 5 }, () => Array(5).fill(0n)),
      [[10n ** 81n]], [[1 as unknown as bigint]]]) expect(() => smithNormalForm(matrix)).toThrow();
    expect(() => slideFramingMatrix([[1n]], 0, 0)).toThrow();
  });
});
