import { expect, it } from 'vitest';
import { alexanderOfBraid } from '../../packages/polynomial-engine/alexander';

const alexander = (strands: number, word: number[]) => alexanderOfBraid({ strands, word });

it('normalizes unknot, trefoil, its mirror, and the figure-eight against KnotInfo', () => {
  expect(alexander(1, []).normalized).toEqual([[0, '1']]);
  expect(alexander(2, [1]).normalized).toEqual([[0, '1']]);
  expect(alexander(2, [-1]).normalized).toEqual([[0, '1']]);
  const trefoil = [[-1, '1'], [0, '-1'], [1, '1']];
  expect(alexander(2, [1, 1, 1]).normalized).toEqual(trefoil);
  expect(alexander(2, [-1, -1, -1]).normalized).toEqual(trefoil);
  expect(alexander(3, [1, -2, 1, -2]).normalized).toEqual([[-1, '-1'], [0, '3'], [1, '-1']]);
  expect(alexander(3, [1, 1, 1, 2, -1, 2]).normalized).toEqual([[-1, '2'], [0, '-3'], [1, '2']]);
});

it('returns a matrix and an exact cofactor, preserving the closure under RII', () => {
  const closed = alexander(3, [1, -2, 1, -2]);
  const longer = alexander(3, [1, 2, -2, -2, 1, -2]);
  expect(longer.burau).toEqual(closed.burau);
  expect(longer.minor).toHaveLength(2);
  expect(longer.raw).toEqual(closed.raw);
});

it('keeps the link polynomial up to a unit instead of applying knot normalization', () => {
  const hopf = alexander(2, [1, 1]);
  expect(hopf.normalized).toBeNull();
  expect(hopf.raw).toEqual([[0, '1'], [1, '-1']]);
  expect(alexander(2, []).raw).toEqual([]);
});

it('retains the exact factors, products and result of each Burau layer for the trefoil', () => {
  const result = alexander(2, [1, 1, 1]);
  expect(result.initial).toEqual([[[[0, '1']], []], [[], [[0, '1']]]]);
  expect(result.steps.map(step => step.generator)).toEqual([1, 1, 1]);
  const block = [[[[0, '1'], [1, '-1']], [[1, '1']]], [[[0, '1']], []]];
  expect(result.steps[0].block).toEqual(block);
  expect(result.steps[0].matrix).toEqual(block);
  expect(result.steps[1].addends[0][0]).toEqual([[[0, '1'], [1, '-2'], [2, '1']], [[1, '1']]]);
  expect(result.steps[1].matrix[0][0]).toEqual([[0, '1'], [1, '-1'], [2, '1']]);
  expect(result.steps[2].matrix[1][1]).toEqual([[1, '1'], [2, '-1']]);
  expect(result.difference[1][1]).toEqual([[0, '1'], [1, '-1'], [2, '1']]);
  expect(result.minor[0][0]).toEqual(result.raw);
  expect(result.shift).toBe(-1);
  expect(result.atOne).toBe('1');
});

it('exposes the inverse block and the independently expanded two-by-two figure-eight cofactor', () => {
  const result = alexander(3, [1, -2, 1, -2]);
  expect(result.steps[1].block).toEqual([[[], [[0, '1']]], [[[-1, '1']], [[-1, '-1'], [0, '1']]]]);
  expect(result.steps[1].matrix[0][0]).toEqual(result.steps[0].matrix[0][0]);
  expect(result.minor).toEqual([[[[0, '1']], [[1, '-1']]], [[[-2, '1'], [-1, '-1']], [[-2, '-1'], [-1, '2']]]]);
  expect(result.determinantTerms.map(term => term.contribution)).toEqual([[[-2, '-1'], [-1, '2']], [[-1, '1'], [0, '-1']]]);
  expect(result.raw).toEqual([[-2, '-1'], [-1, '3'], [0, '-1']]);
});
