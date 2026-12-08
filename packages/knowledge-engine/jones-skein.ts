import { diagramFromBraid } from '../diagram-engine/diagram';
import { parseBraid, traceBraid, type Braid } from '../knot-model/braid';
import { gcdInteger } from '../surgery-engine/integer';
import { Laurent, type LaurentJSON } from '../math-core/laurent';
import { bracketAndJones } from '../polynomial-engine/bracket';

/** Oriented, downward braid strands. Smoothing at a slot removes its generator. */
export function jonesSkeinAt(input: Braid, slot: number) {
  const { strands, word } = parseBraid(input);
  if (!Number.isInteger(slot) || slot < 0 || slot >= word.length) throw new RangeError('请选择辫词中存在的交叉。');
  const generator = Math.abs(word[slot]);
  function evaluate(replacement: number[]) {
    const braid = { strands, word: [...word.slice(0, slot), ...replacement, ...word.slice(slot + 1)] };
    const { jones, writhe } = bracketAndJones(diagramFromBraid(braid));
    return { braid, components: traceBraid(braid).length, writhe, jones };
  }
  const plus = evaluate([generator]);
  const minus = evaluate([-generator]);
  const smooth = evaluate([]);
  // Results use integral A exponents, with t = A^-4 and sqrt(t) = A^-2.
  const left = Laurent.fromJSON(plus.jones).shift(4).subtract(Laurent.fromJSON(minus.jones).shift(-4));
  const zero = Laurent.fromJSON(smooth.jones);
  const right = zero.shift(-2).subtract(zero.shift(2));
  return { plus, minus, smooth, left: left.toJSON(), right: right.toJSON(), equal: left.equals(right) };
}

/** Evaluate a normalized A expansion at t = A^(-4) when the t powers are integral. */
export function jonesValueAtInteger(normalizedA: LaurentJSON, t: bigint) {
  const powers = Laurent.fromJSON(normalizedA).entries().map(([degree, coefficient]) => {
    if (degree % 4 !== 0) throw new RangeError('此取值需要整数 t 次幂。');
    return { exponent: BigInt(-degree / 4), coefficient };
  });
  const offset = powers.reduce((shift, term) => term.exponent < -shift ? -term.exponent : shift, 0n);
  if (t === 0n && offset > 0n) throw new RangeError('负幂不能在零点取值。');
  const denominator = t ** offset;
  const numerator = powers.reduce((sum, term) => sum + term.coefficient * t ** (term.exponent + offset), 0n);
  const common = gcdInteger(numerator, denominator) * (denominator < 0n ? -1n : 1n);
  return { numerator: numerator / common, denominator: denominator / common };
}
