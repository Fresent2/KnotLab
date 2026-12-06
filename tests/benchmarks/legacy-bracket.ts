/** Frozen input implementation, retained only for reproducible Iteration 01 benchmarks. */
import { Laurent, type LaurentJSON } from '../../packages/math-core/laurent';
import { MAX_CROSSINGS } from '../../packages/knot-model/braid';
import type { Diagram } from '../../packages/knot-model/diagram';
import { assertPlanarDiagram, countCircles, writhe } from '../../packages/diagram-engine/diagram';

export const delta = new Laurent([[2, -1n], [-2, -1n]]);

export interface StateTerm {
  choices: ('A' | 'B')[];
  aMinusB: number;
  circles: number;
  contribution: LaurentJSON;
}

export interface BracketResult {
  bracket: LaurentJSON;
  jones: LaurentJSON;
  states: StateTerm[];
  /** Exact sum through each state, in the same order as states. */
  partialSums: LaurentJSON[];
  writhe: number;
  normalization: LaurentJSON;
}

export function legacyBracketAndJones(diagram: Diagram): BracketResult {
  const crossingCount = diagram.crossings.length;
  if (crossingCount > MAX_CROSSINGS) throw new Error(`态求和最多处理 ${MAX_CROSSINGS} 个交叉点。`);
  assertPlanarDiagram(diagram);
  if (crossingCount === 0 && diagram.isolatedCircles === 0) throw new Error('空图超出本实现的非空链环归一化定义域。');
  const loopFactors = new Map<number, Laurent>();
  const states: StateTerm[] = [];
  const partialSums: LaurentJSON[] = [];
  let sum = new Laurent();
  for (let mask = 0; mask < 2 ** crossingCount; mask++) {
    const choices = Array.from({ length: crossingCount }, (_, index) =>
      (mask & (1 << (crossingCount - 1 - index))) === 0 ? 'A' as const : 'B' as const);
    const aMinusB = choices.reduce((total, choice) => total + (choice === 'A' ? 1 : -1), 0);
    const circles = countCircles(diagram, choices);
    let loopFactor = loopFactors.get(circles);
    if (!loopFactor) {
      loopFactor = delta.pow(circles - 1);
      loopFactors.set(circles, loopFactor);
    }
    const contribution = loopFactor.shift(aMinusB);
    states.push({ choices, aMinusB, circles, contribution: contribution.toJSON() });
    sum = sum.add(contribution);
    partialSums.push(sum.toJSON());
  }
  const w = writhe(diagram);
  const normalization = Laurent.monomial(-3 * w, w % 2 === 0 ? 1n : -1n);
  return { states, partialSums, writhe: w, bracket: sum.toJSON(), normalization: normalization.toJSON(),
    jones: sum.multiply(normalization).toJSON() };
}
