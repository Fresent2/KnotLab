import { Laurent, type LaurentJSON } from '../math-core/laurent';
import { MAX_CROSSINGS } from '../knot-model/braid';
import type { Diagram } from '../knot-model/diagram';
import { assertPlanarDiagram, smoothing, writhe } from '../diagram-engine/diagram';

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

/**
 * Contract the fixed diagram arcs before enumerating smoothings. Every port lies
 * on exactly one arc after assertPlanarDiagram, so an arc can be a vertex of
 * the quotient graph. Contracting these edges preserves connected components.
 * Only the two smoothing edges at each crossing vary between states.
 *
 * The independent port-graph countCircles / traceSmoothingCircles implementations
 * remain the reference for tests and for drawing the selected state.
 */
function prepareCircleCounter(diagram: Diagram): (mask: number) => number {
  const arcOfPort = new Uint8Array(4 * diagram.crossings.length);
  diagram.arcs.forEach(({ from, to }, arc) => {
    arcOfPort[from] = arc;
    arcOfPort[to] = arc;
  });
  const pairs = diagram.crossings.map((crossing, index) => (['A', 'B'] as const).map(choice =>
    smoothing(crossing, choice).flatMap(([left, right]) => [arcOfPort[4 * index + left], arcOfPort[4 * index + right]])));
  const parent = new Uint8Array(diagram.arcs.length);
  const root = (vertex: number) => {
    while (parent[vertex] !== vertex) {
      parent[vertex] = parent[parent[vertex]];
      vertex = parent[vertex];
    }
    return vertex;
  };
  return mask => {
    for (let arc = 0; arc < parent.length; arc++) parent[arc] = arc;
    let components = parent.length;
    pairs.forEach((choices, index) => {
      const pairing = choices[(mask >> (pairs.length - 1 - index)) & 1];
      for (let pair = 0; pair < 4; pair += 2) {
        const left = root(pairing[pair]);
        const right = root(pairing[pair + 1]);
        if (left !== right) {
          parent[left] = right;
          components--;
        }
      }
    });
    return components + diagram.isolatedCircles;
  };
}

export function bracketAndJones(diagram: Diagram): BracketResult {
  const crossingCount = diagram.crossings.length;
  if (crossingCount > MAX_CROSSINGS) throw new Error(`态求和最多处理 ${MAX_CROSSINGS} 个交叉点。`);
  assertPlanarDiagram(diagram);
  if (crossingCount === 0 && diagram.isolatedCircles === 0) throw new Error('空图超出本实现的非空链环归一化定义域。');
  const countStateCircles = prepareCircleCounter(diagram);
  const loopFactors = new Map<number, Laurent>();
  const states: StateTerm[] = [];
  const partialSums: LaurentJSON[] = [];
  let sum = new Laurent();
  for (let mask = 0; mask < 2 ** crossingCount; mask++) {
    const choices = Array.from({ length: crossingCount }, (_, index) =>
      (mask & (1 << (crossingCount - 1 - index))) === 0 ? 'A' as const : 'B' as const);
    const aMinusB = choices.reduce((total, choice) => total + (choice === 'A' ? 1 : -1), 0);
    const circles = countStateCircles(mask);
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
