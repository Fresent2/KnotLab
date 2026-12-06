/** Small, exact integer linear algebra for the surgery teaching experiments.
 * No floating point number participates in a divisibility or rank decision.
 */
export type IntegerMatrix = bigint[][];

export const MAX_INTEGER_DIGITS = 80;
export const MAX_MATRIX_SIZE = 4;

export function absInteger(value: bigint): bigint { return value < 0n ? -value : value; }

export function gcdInteger(left: bigint, right: bigint): bigint {
  let a = absInteger(left), b = absInteger(right);
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}

/** Accept decimal integers only. Reject decimals, exponent notation and unsafe Number coercion. */
export function parseInteger(text: string): bigint {
  const trimmed = text.trim();
  if (!/^[+-]?\d+$/.test(trimmed)) throw new Error('请输入十进制整数，不使用小数或科学计数法。');
  if (trimmed.replace(/^[+-]?0*/, '').length > MAX_INTEGER_DIGITS) {
    throw new Error(`整数最多允许 ${MAX_INTEGER_DIGITS} 位有效数字。`);
  }
  return BigInt(trimmed);
}

export const copyMatrix = (matrix: readonly (readonly bigint[])[]): IntegerMatrix => matrix.map(row => [...row]);
export const identityMatrix = (size: number): IntegerMatrix =>
  Array.from({ length: size }, (_, row) => Array.from({ length: size }, (_, column) => row === column ? 1n : 0n));

export function multiplyMatrices(left: readonly (readonly bigint[])[], right: readonly (readonly bigint[])[]): IntegerMatrix {
  if (left.length === 0 || right.length === 0 || left.some(row => row.length !== right.length) ||
      right.some(row => row.length !== right[0].length)) throw new Error('矩阵乘法维数不匹配。');
  return left.map(row => right[0].map((_, column) => row.reduce((sum, entry, index) => sum + entry * right[index][column], 0n)));
}

export function transposeMatrix(matrix: readonly (readonly bigint[])[]): IntegerMatrix {
  return matrix[0].map((_, column) => matrix.map(row => row[column]));
}

/** A separate Laplace expansion checks small transformation determinants. */
export function determinant(matrix: readonly (readonly bigint[])[]): bigint {
  if (matrix.length === 0) return 1n;
  if (matrix.some(row => row.length !== matrix.length)) throw new Error('行列式需要方阵。');
  if (matrix.length === 1) return matrix[0][0];
  return matrix[0].reduce((sum, entry, column) => sum + (column % 2 ? -entry : entry) *
    determinant(matrix.slice(1).map(row => row.filter((_, index) => index !== column))), 0n);
}

export function matricesEqual(left: readonly (readonly bigint[])[], right: readonly (readonly bigint[])[]): boolean {
  return left.length === right.length && left.every((row, i) => row.length === right[i].length && row.every((entry, j) => entry === right[i][j]));
}

export function assertSmallIntegerMatrix(matrix: readonly (readonly bigint[])[]): void {
  if (!Array.isArray(matrix) || matrix.length < 1 || matrix.length > MAX_MATRIX_SIZE ||
      matrix.some(row => !Array.isArray(row) || row.length !== matrix.length)) {
    throw new Error(`当前 Smith 实验支持 1 至 ${MAX_MATRIX_SIZE} 阶整数方阵。`);
  }
  for (const row of matrix) for (const entry of row) {
    if (typeof entry !== 'bigint' || absInteger(entry).toString().length > MAX_INTEGER_DIGITS) {
      throw new Error(`矩阵元素必须是最多 ${MAX_INTEGER_DIGITS} 位的精确整数。`);
    }
  }
}
