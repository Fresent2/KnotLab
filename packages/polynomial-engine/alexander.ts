import { Laurent, type LaurentJSON } from '../math-core/laurent';
import { parseBraid, traceBraid, type Braid } from '../knot-model/braid';

type Matrix = Laurent[][];
type MatrixJSON = LaurentJSON[][];
type TwoTerms = readonly [LaurentJSON, LaurentJSON];
const zero = new Laurent();
const one = Laurent.monomial(0);
const t = Laurent.monomial(1);
const tInverse = Laurent.monomial(-1);
const positiveBlock = [[one.subtract(t), t], [one, zero]] as const;
const negativeBlock = [[zero, one], [tInverse, one.subtract(tInverse)]] as const;

function serializeMatrix(matrix: readonly (readonly Laurent[])[]): MatrixJSON {
  return matrix.map(row => row.map(entry => entry.toJSON()));
}

export interface DeterminantTerm {
  entry: LaurentJSON;
  minorDeterminant: LaurentJSON;
  contribution: LaurentJSON;
}

export interface BurauStep {
  generator: number;
  block: MatrixJSON;
  matrix: MatrixJSON;
  /** Two products per changed column in each row, in the order of the two affected positions. */
  addends: readonly (readonly [TwoTerms, TwoTerms])[];
}

function determinant(matrix: Matrix, expansion?: DeterminantTerm[]): Laurent {
  if (matrix.length === 0) return one;
  return matrix[0].reduce((sum, entry, index) => {
    if (entry.equals(zero) && expansion === undefined) return sum;
    const minor = matrix.slice(1).map(row => row.filter((_, column) => column !== index));
    const minorDeterminant = determinant(minor);
    const product = entry.multiply(minorDeterminant);
    const contribution = index % 2 === 0 ? product : product.shift(0, -1n);
    expansion?.push({ entry: entry.toJSON(), minorDeterminant: minorDeterminant.toJSON(), contribution: contribution.toJSON() });
    return sum.add(contribution);
  }, zero);
}

export interface AlexanderResult {
  initial: MatrixJSON;
  steps: readonly BurauStep[];
  burau: MatrixJSON;
  difference: MatrixJSON;
  minor: MatrixJSON;
  determinantTerms: readonly DeterminantTerm[];
  raw: LaurentJSON;
  normalized: LaurentJSON | null;
  shift: number | null;
  sign: number | null;
  componentCount: number;
  atOne: string;
}

/** Take the first principal cofactor of I minus the unreduced Burau matrix. */
export function alexanderOfBraid(input: Braid): AlexanderResult {
  const braid = parseBraid(input);
  const burau: Matrix = Array.from({ length: braid.strands }, (_, i) =>
    Array.from({ length: braid.strands }, (_, j) => i === j ? one : zero));
  const initial = serializeMatrix(burau);
  const steps: BurauStep[] = braid.word.map(generator => {
    const column = Math.abs(generator) - 1;
    const block = generator > 0 ? positiveBlock : negativeBlock;
    const addends = burau.map(row => {
      const left = row[column];
      const right = row[column + 1];
      const leftProducts = [left.multiply(block[0][0]), right.multiply(block[1][0])] as const;
      const rightProducts = [left.multiply(block[0][1]), right.multiply(block[1][1])] as const;
      row[column] = leftProducts[0].add(leftProducts[1]);
      row[column + 1] = rightProducts[0].add(rightProducts[1]);
      return [
        [leftProducts[0].toJSON(), leftProducts[1].toJSON()],
        [rightProducts[0].toJSON(), rightProducts[1].toJSON()],
      ] as const;
    });
    return { generator, block: serializeMatrix(block), matrix: serializeMatrix(burau), addends };
  });
  const difference = burau.map((row, i) => row.map((entry, j) => (i === j ? one : zero).subtract(entry)));
  const minor = difference.slice(1).map(row => row.slice(1));
  const determinantTerms: DeterminantTerm[] = [];
  const raw = determinant(minor, determinantTerms);
  const componentCount = traceBraid(braid).length;

  const entries = raw.entries();
  const atOne = entries.reduce((sum, [, coefficient]) => sum + coefficient, 0n);
  const result: AlexanderResult = { initial, steps, burau: steps.at(-1)?.matrix ?? initial,
    difference: serializeMatrix(difference), minor: serializeMatrix(minor), determinantTerms, raw: raw.toJSON(),
    normalized: null, shift: null, sign: null, componentCount, atOne: atOne.toString() };
  if (componentCount !== 1) return result;
  if (atOne !== 1n && atOne !== -1n) throw new Error('单分支 Alexander 余子式在 t=1 处必须是单位。');
  const shift = -(entries[0][0] + entries[entries.length - 1][0]) / 2;
  if (!Number.isInteger(shift)) throw new Error('不能用整数次移位对称化 Alexander 余子式。');
  const normalized = raw.shift(shift, atOne);
  if (!normalized.equals(normalized.invertVariable())) throw new Error('Alexander 余子式未通过对称性检查。');
  return { ...result, normalized: normalized.toJSON(), shift, sign: Number(atOne) };
}
