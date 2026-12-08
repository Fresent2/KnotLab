import { assertPlanarDiagram, countCircles, writhe } from '../diagram-engine/diagram';
import type { Diagram } from '../knot-model/diagram';

/** Highest and lowest A exponents of this state's contribution after writhe correction.
 * Consecutive powers of delta differ by four. No other states need to be expanded.
 */
export function normalizedStateDegrees(diagram: Diagram, choices: readonly ('A' | 'B')[]) {
  assertPlanarDiagram(diagram);
  if (choices.some(choice => choice !== 'A' && choice !== 'B')) throw new RangeError('平滑必须为 A 或 B。');
  const circles = countCircles(diagram, choices);
  if (!circles) throw new RangeError('空图没有单圈归一化的 Jones 值。');
  const aMinusB = choices.reduce((sum, choice) => sum + (choice === 'A' ? 1 : -1), 0);
  const shift = aMinusB - 3 * writhe(diagram);
  const spread = 2 * (circles - 1);
  const highest = shift + spread;
  return { circles, highest, lowest: shift - spread, residue: ((highest % 4) + 4) % 4 };
}
