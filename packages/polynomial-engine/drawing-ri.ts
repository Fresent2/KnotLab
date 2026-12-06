import { verifyRIWitness, type RIWitness } from '../geometry-engine/drawing-ri';
import { Laurent, type LaurentJSON } from '../math-core/laurent';
import { calculateDrawing } from './drawing-calculation';

export interface RICalculation {
  beforeKey: string; afterKey: string; sign: 1 | -1; beforeWrithe: number; afterWrithe: number;
  beforeBracket: LaurentJSON; afterBracket: LaurentJSON; curlFactor: LaurentJSON;
  beforeJones: LaurentJSON; afterJones: LaurentJSON; bracketCompensates: boolean;
  writheCompensates: boolean; jonesAgrees: boolean;
  beforeAlexander?: LaurentJSON; afterAlexander?: LaurentJSON; alexanderAgrees?: boolean;
}

/** Geometry eligibility is checked first. Polynomial equality is only a subsequent diagnostic. */
export function calculateRIWitness(input: RIWitness): RICalculation {
  const witness = verifyRIWitness(input);
  const before = calculateDrawing(witness.before, witness.beforeKey), after = calculateDrawing(witness.after, witness.afterKey);
  const factor = Laurent.monomial(3 * witness.sign, -1n);
  const bracketCompensates = Laurent.fromJSON(before.bracket.bracket).multiply(factor).equals(Laurent.fromJSON(after.bracket.bracket));
  const writheCompensates = after.bracket.writhe - before.bracket.writhe === witness.sign;
  const jonesAgrees = Laurent.fromJSON(before.bracket.jones).equals(Laurent.fromJSON(after.bracket.jones));
  const alexanderAgrees = before.alexander && after.alexander ?
    Laurent.fromJSON(before.alexander.normalized).equals(Laurent.fromJSON(after.alexander.normalized)) : undefined;
  if (!bracketCompensates || !writheCompensates || !jonesAgrees || alexanderAgrees === false)
    throw new Error('合法 RI 几何后的精确代数交叉检查失败；请保留输入并报告此异常。');
  return { beforeKey: witness.beforeKey, afterKey: witness.afterKey, sign: witness.sign,
    beforeWrithe: before.bracket.writhe, afterWrithe: after.bracket.writhe,
    beforeBracket: before.bracket.bracket, afterBracket: after.bracket.bracket, curlFactor: factor.toJSON(),
    beforeJones: before.bracket.jones, afterJones: after.bracket.jones, bracketCompensates, writheCompensates, jonesAgrees,
    beforeAlexander: before.alexander?.normalized, afterAlexander: after.alexander?.normalized, alexanderAgrees };
}
