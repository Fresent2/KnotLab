import { absInteger, assertSmallIntegerMatrix, copyMatrix, determinant, identityMatrix, MAX_INTEGER_DIGITS,
  matricesEqual, multiplyMatrices, transposeMatrix, type IntegerMatrix } from './integer';
import type { AbelianGroup } from './slopes';

export interface SmithStep {
  operation: 'start' | 'swap-rows' | 'swap-columns' | 'add-row' | 'add-column' | 'negate-row';
  description: string;
  /** Full exact matrix after this operation, for an auditable teaching trace. */
  matrix: IntegerMatrix;
  target?: number;
  source?: number;
  multiple?: bigint;
}

export interface SmithResult extends AbelianGroup {
  input: IntegerMatrix;
  diagonal: IntegerMatrix;
  /** left * input * right = diagonal; both transforms have determinant ±1. */
  left: IntegerMatrix;
  right: IntegerMatrix;
  invariantFactors: bigint[];
  rank: number;
  steps: SmithStep[];
  verified: true;
}

/** Exact Smith reduction for 1–4 square integer matrices.
 * Euclidean row/column reductions lower a nonzero pivot until it divides every
 * entry of the remaining block. All operations are unimodular and recorded.
 * Before returning we independently check U A V = D, determinants and divisibility.
 * This verifies the returned witness; it is not a Lean certificate for the JS program.
 */
export function smithNormalForm(input: readonly (readonly bigint[])[]): SmithResult {
  assertSmallIntegerMatrix(input);
  const original = copyMatrix(input), matrix = copyMatrix(input), size = matrix.length;
  const left = identityMatrix(size), right = identityMatrix(size);
  const steps: SmithStep[] = [{ operation: 'start', description: '原矩阵 A', matrix: copyMatrix(matrix) }];
  const record = (step: Omit<SmithStep, 'matrix'>) => {
    if (steps.length >= 4096) throw new Error('整数变换超过本实验的 4096 步限制，未返回未经检查的结果。');
    if (matrix.some(row => row.some(entry => absInteger(entry).toString(2).length > 4096))) {
      throw new Error('中间整数超过本实验的资源范围，未返回未经检查的结果。');
    }
    steps.push({ ...step, matrix: copyMatrix(matrix) });
  };
  const swapRows = (a: number, b: number) => {
    if (a === b) return;
    [matrix[a], matrix[b]] = [matrix[b], matrix[a]];
    [left[a], left[b]] = [left[b], left[a]];
    record({ operation: 'swap-rows', target: a, source: b, description: `R${a + 1} ↔ R${b + 1}` });
  };
  const swapColumns = (a: number, b: number) => {
    if (a === b) return;
    for (const target of [matrix, right]) for (const row of target) [row[a], row[b]] = [row[b], row[a]];
    record({ operation: 'swap-columns', target: a, source: b, description: `C${a + 1} ↔ C${b + 1}` });
  };
  const addRow = (target: number, source: number, multiple: bigint) => {
    if (multiple === 0n) return;
    for (const rows of [matrix, left]) rows[target] = rows[target].map((entry, column) => entry + multiple * rows[source][column]);
    record({ operation: 'add-row', target, source, multiple,
      description: `R${target + 1} ← R${target + 1} ${multiple < 0n ? '−' : '+'} ${absInteger(multiple)}R${source + 1}` });
  };
  const addColumn = (target: number, source: number, multiple: bigint) => {
    if (multiple === 0n) return;
    for (const rows of [matrix, right]) for (const row of rows) row[target] += multiple * row[source];
    record({ operation: 'add-column', target, source, multiple,
      description: `C${target + 1} ← C${target + 1} ${multiple < 0n ? '−' : '+'} ${absInteger(multiple)}C${source + 1}` });
  };
  for (let pivot = 0; pivot < size; pivot++) {
    let first: [number, number] | undefined;
    for (let row = pivot; row < size; row++) for (let column = pivot; column < size; column++) {
      if (matrix[row][column] !== 0n && (!first || absInteger(matrix[row][column]) < absInteger(matrix[first[0]][first[1]]))) first = [row, column];
    }
    if (!first) break;
    swapRows(pivot, first[0]); swapColumns(pivot, first[1]);
    for (;;) {
      let reduced = false;
      for (let row = pivot + 1; row < size; row++) {
        if (matrix[row][pivot] === 0n) continue;
        addRow(row, pivot, -(matrix[row][pivot] / matrix[pivot][pivot]));
        if (matrix[row][pivot] !== 0n) swapRows(row, pivot);
        reduced = true; break;
      }
      if (reduced) continue;
      for (let column = pivot + 1; column < size; column++) {
        if (matrix[pivot][column] === 0n) continue;
        addColumn(column, pivot, -(matrix[pivot][column] / matrix[pivot][pivot]));
        if (matrix[pivot][column] !== 0n) swapColumns(column, pivot);
        reduced = true; break;
      }
      if (reduced) continue;
      let offendingRow = -1;
      for (let row = pivot + 1; row < size; row++) for (let column = pivot + 1; column < size; column++) {
        if (matrix[row][column] % matrix[pivot][pivot] !== 0n) offendingRow = row;
      }
      if (offendingRow < 0) break;
      // The pivot column is already clear. Adding this row leaves the pivot
      // fixed but exposes a non-divisible entry for the next Euclidean reduction.
      addRow(pivot, offendingRow, 1n);
    }
    if (matrix[pivot][pivot] < 0n) {
      matrix[pivot] = matrix[pivot].map(entry => -entry);
      left[pivot] = left[pivot].map(entry => -entry);
      record({ operation: 'negate-row', target: pivot, description: `R${pivot + 1} ← −R${pivot + 1}` });
    }
  }
  const invariantFactors = matrix.map((row, index) => row[index]).filter(entry => entry !== 0n);
  const canonical = matrix.every((row, i) => row.every((entry, j) => i === j ? entry >= 0n : entry === 0n)) &&
    invariantFactors.every((entry, index) => index === 0 || entry % invariantFactors[index - 1] === 0n) &&
    matrix.slice(invariantFactors.length).every(row => row.every(entry => entry === 0n));
  if (!canonical || !matricesEqual(multiplyMatrices(multiplyMatrices(left, original), right), matrix) ||
      absInteger(determinant(left)) !== 1n || absInteger(determinant(right)) !== 1n) {
    throw new Error('Smith 变换的独立整数见证检查失败，结果不可使用。');
  }
  return { input: original, diagonal: matrix, left, right, invariantFactors, rank: invariantFactors.length,
    freeRank: size - invariantFactors.length, torsion: invariantFactors.filter(entry => entry > 1n), steps, verified: true };
}

/** Build the presentation matrix of an integer framed link.
 * Off-diagonal entries are pairwise oriented linking numbers; framings occupy the diagonal.
 */
export function framedLinkMatrix(framings: readonly bigint[], linking: readonly (readonly bigint[])[]): IntegerMatrix {
  const matrix = copyMatrix(linking);
  if (framings.length !== matrix.length) throw new Error('每个链环分支需要一个整数标架。');
  assertSmallIntegerMatrix(matrix);
  for (let row = 0; row < matrix.length; row++) {
    for (let column = 0; column < matrix.length; column++) {
      if (row !== column && matrix[row][column] !== matrix[column][row]) throw new Error('链接矩阵必须对称。');
    }
    matrix[row][row] = framings[row];
  }
  assertSmallIntegerMatrix(matrix);
  return matrix;
}

/** Algebraic effect of replacing e_target by e_target + multiple e_source.
 * The output is Pᵀ A P, not a claim that a proposed geometric handle slide is legal.
 */
export function slideFramingMatrix(input: readonly (readonly bigint[])[], target: number, source: number, multiple = 1n) {
  assertSmallIntegerMatrix(input);
  if (typeof multiple !== 'bigint' || absInteger(multiple).toString().length > MAX_INTEGER_DIGITS) throw new Error('换基系数超出精确整数输入范围。');
  if (![target, source].every(index => Number.isInteger(index) && index >= 0 && index < input.length) || target === source) {
    throw new Error('换基需要两个不同的有效分支。');
  }
  if (!matricesEqual(input, transposeMatrix(input))) throw new Error('标架矩阵必须对称。');
  const basis = identityMatrix(input.length);
  basis[source][target] = multiple;
  const matrix = multiplyMatrices(multiplyMatrices(transposeMatrix(basis), input), basis);
  return { matrix, basis };
}
