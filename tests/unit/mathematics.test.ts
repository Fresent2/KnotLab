import { jonesValueAtInteger } from '../../packages/knowledge-engine/jones-skein';
import { describe, expect, it } from 'vitest';
import library from '../../data/knots/library.json';
import references from '../../data/knots/references.json';
import checkerCases from '../fixtures/r2-cases.json';
import { checkCertificate, makeCertificate } from '../../packages/certificate-engine/r2';
import { assertPlanarDiagram, countCircles, diagramFromBraid, pdCode, writhe } from '../../packages/diagram-engine/diagram';
import { embedBraid, SAMPLING_OPTIONS } from '../../packages/geometry-engine/embedding';
import { matchBraidProjection, projectGeometry } from '../../packages/geometry-engine/projection';
import { mirrorBraid, parseBraid, torusBraid } from '../../packages/knot-model/braid';
import { Laurent } from '../../packages/math-core/laurent';
import { alexanderOfBraid } from '../../packages/polynomial-engine/alexander';
import { bracketAndJones } from '../../packages/polynomial-engine/bracket';

const trefoil = { strands: 2, word: [1, 1, 1] };
const evaluateBraid = (strands: number, word: number[]) => bracketAndJones(diagramFromBraid({ strands, word }));

describe('Laurent arithmetic', () => {
  it('is exact beyond the floating-point integer range and cancels zeros', () => {
    const value = new Laurent([[2, 9007199254740993n], [2, 2n], [-1, -1n]]);
    expect(value.multiply(value).coefficient(4)).toBe(9007199254740995n ** 2n);
    expect(value.subtract(value).toJSON()).toEqual([]);
    expect(Laurent.fromJSON(value.invertVariable().toJSON()).coefficient(-2)).toBe(9007199254740995n);
  });

  it('handles negative powers of units and fractional exponents in the display', () => {
    expect(Laurent.monomial(3, -1n).pow(-3).toJSON()).toEqual([[-9, '-1']]);
    expect(() => Laurent.monomial(2, 2n).pow(-1)).toThrow();
    expect(Laurent.monomial(-10, -1n).toLatex('t', -1, 4)).toBe('-t^{\\frac{5}{2}}');
  });
});

describe('oriented diagrams', () => {
  it('enforces signed adjacent generators and bounds on imported data', () => {
    for (const word of [[0], [2], [1.5], Array(13).fill(1)]) {
      expect(() => parseBraid({ strands: 2, word })).toThrow();
    }
    expect(() => parseBraid({ strands: 0, word: [] })).toThrow();
    expect(pdCode(diagramFromBraid(trefoil))).toHaveLength(3);
    expect(writhe(diagramFromBraid(trefoil))).toBe(3);
  });

  it('rejects a genus-one rotation system and repeated ports', () => {
    const diagram = diagramFromBraid({ strands: 2, word: [1] });
    expect(() => assertPlanarDiagram({ ...diagram, arcs: [{ from: 2, to: 0 }, { from: 3, to: 1 }] })).toThrow(/亏格/);
    expect(() => assertPlanarDiagram({ ...diagram, arcs: [{ from: 2, to: 0 }, { from: 2, to: 1 }] })).toThrow(/端口/);
  });

  it('traces torus-link components rather than repeatedly traversing one curve', () => {
    const diagram = diagramFromBraid(torusBraid(4, 4));
    expect(countCircles(diagram)).toBe(4);
    expect(embedBraid(torusBraid(4, 4)).components).toHaveLength(4);
    expect(countCircles(diagramFromBraid({ strands: 3, word: [1] }))).toBe(2);
    expect(torusBraid(3, -2).word).toEqual([-2, -1, -2, -1]);
  });
});

describe('spatial projection', () => {
  it.each(library)('recovers the exact oriented $id closure across sample levels', ({ braid, components }) => {
    for (const samples of SAMPLING_OPTIONS) {
      const projection = projectGeometry(embedBraid(braid, samples), 'xy');
      expect(matchBraidProjection(braid, projection)).toBe(true);
      expect(countCircles(projection.diagram)).toBe(components);
    }
  });

  it('rejects the edge-on circle without emitting a diagram and calculates a generic tilt', () => {
    expect(() => projectGeometry(embedBraid({ strands: 1, word: [] }), 'edge')).toThrow(/退化/);
    const tiltedTrefoil = projectGeometry(embedBraid(trefoil), 'tilt');
    expect(bracketAndJones(tiltedTrefoil.diagram).jones).toEqual(evaluateBraid(2, [1, 1, 1]).jones);
  });
});

describe('bracket and Jones state sum', () => {
  it('distinguishes the empty diagram, unknot and unlink', () => {
    expect(() => bracketAndJones({ crossings: [], arcs: [], isolatedCircles: 0 })).toThrow(/空图/);
    expect(evaluateBraid(1, []).jones).toEqual([[0, '1']]);
    expect(evaluateBraid(2, []).bracket).toEqual([[-2, '-1'], [2, '-1']]);
    expect(evaluateBraid(3, []).bracket).toEqual([[-4, '1'], [0, '2'], [4, '1']]);
  });

  it('explains each contribution before summing and normalizing', () => {
    const result = evaluateBraid(2, [1, 1, 1]);
    expect(result.states).toHaveLength(8);
    expect(result.states[0]).toEqual({ choices: ['A', 'A', 'A'], aMinusB: 3, circles: 2, contribution: [[1, '-1'], [5, '-1']] });
    expect(result.bracket).toEqual([[-7, '1'], [-3, '-1'], [5, '-1']]);
    expect(result.normalization).toEqual([[-9, '-1']]);
  });

  it('agrees with independent reference values for the seven standard examples', () => {
    for (const { id, braid } of library) {
      const reference = references[id as keyof typeof references];
      const resolved = evaluateBraid(braid.strands, braid.word);
      const alexander = alexanderOfBraid(braid);
      expect(resolved.jones, id).toEqual(reference.jonesA);
      expect(alexander.normalized ?? alexander.raw, id).toEqual(reference.alexanderT);
    }
  });

  it('inverts the variable under spatial reflection', () => {
    const original = bracketAndJones(diagramFromBraid(trefoil));
    const reflected = bracketAndJones(diagramFromBraid(mirrorBraid(trefoil)));
    expect(Laurent.fromJSON(original.jones).invertVariable().toJSON()).toEqual(reflected.jones);
  });

  it('has the RⅠ bracket factor on the one-crossing stabilized unknot', () => {
    expect(evaluateBraid(2, [1]).bracket).toEqual([[3, '-1']]);
    expect(evaluateBraid(2, [-1]).bracket).toEqual([[-3, '-1']]);
    expect(evaluateBraid(2, [1]).jones).toEqual([[0, '1']]);
    expect(evaluateBraid(2, [-1]).jones).toEqual([[0, '1']]);
  });

  it('preserves bracket and Jones on RII and the braid instance of RIII', () => {
    const short = evaluateBraid(3, [1, -2, 1, -2]);
    const long = evaluateBraid(3, [1, -2, -1, 1, 1, -2]);
    expect(short.bracket).toEqual(long.bracket);
    expect(short.jones).toEqual(long.jones);
    const left = evaluateBraid(3, [-2, 1, 2, 1, -2, 1]);
    const right = evaluateBraid(3, [-2, 2, 1, 2, -2, 1]);
    expect(left.bracket).toEqual(right.bracket);
    expect(left.jones).toEqual(right.jones);
  });
});

describe('RII certificates', () => {
  const certificate = makeCertificate(trefoil, 'r2.insert', 1, -1);
  it('accepts either sign and direction, preserving the unchanged strips', () => {
    expect(checkCertificate(certificate).accepted).toBe(true);
    const removal = makeCertificate(certificate.after, 'r2.remove', 1, -1);
    expect(removal.after).toEqual(trefoil);
    expect(checkCertificate(removal).accepted).toBe(true);
    expect(checkCertificate(makeCertificate(trefoil, 'r2.insert', 3, 1)).accepted).toBe(true);
  });

  it('rejects fabricated signs, boundaries, endpoint data, or context', () => {
    const { move, after } = certificate;
    for (const payload of [null, { ...certificate, version: 2 },
      { ...certificate, move: { ...move, generator: 1 } },
      { ...certificate, move: { ...move, offset: 99 } },
      { ...certificate, move: { ...move, boundary: { ...move.boundary, outer: 3 } } },
      { ...certificate, after: { ...after, word: [-1, ...after.word.slice(1)] } },
      { ...certificate, after: { ...after, strands: 3 } },
      { ...certificate, move: { ...move, kind: 'r3' } }]) {
      expect(checkCertificate(payload).accepted).toBe(false);
    }
    expect(() => makeCertificate(trefoil, 'r2.remove', 0, 1)).toThrow(/相邻逆/);
  });

  it.each(checkerCases)('agrees with the shared Lean certificate case: $name', ({ accepted, certificate }) => {
    expect(checkCertificate(certificate).accepted).toBe(accepted);
  });
});

it('reads normalized Jones values as exact fractions at integer t', () => {
  const positive = bracketAndJones(diagramFromBraid({strands: 2, word: [1, 1, 1]})).jones;
  const negative = bracketAndJones(diagramFromBraid({strands: 2, word: [-1, -1, -1]})).jones;
  expect(jonesValueAtInteger(positive, 2n)).toEqual({numerator: -6n, denominator: 1n});
  expect(jonesValueAtInteger(negative, 2n)).toEqual({numerator: 9n, denominator: 16n});
  expect(jonesValueAtInteger(negative, -1n)).toEqual({numerator: -3n, denominator: 1n});
  expect(jonesValueAtInteger([[4, '2']], -2n)).toEqual({numerator: -1n, denominator: 1n});
  expect(jonesValueAtInteger(positive, 0n)).toEqual({numerator: 0n, denominator: 1n});
  expect(() => jonesValueAtInteger(negative, 0n)).toThrow();
  expect(() => jonesValueAtInteger([[2, '1']], 1n)).toThrow();
});
