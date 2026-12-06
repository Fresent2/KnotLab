import { Laurent, type LaurentJSON } from '../math-core/laurent';
import type { Diagram } from '../knot-model/diagram';
import { MAX_CROSSINGS } from '../knot-model/braid';
import { validateFreeWord, wirtingerOfDiagram, type DiagramWirtingerPresentation, type FreeWord } from '../surgery-engine/diagram-wirtinger';

export type FoxMatrixJSON = LaurentJSON[][];
const zero = new Laurent();
const one = Laurent.monomial(0);

export interface FoxContribution {
  position: number;
  generator: number;
  letterExponent: 1 | -1;
  prefixExponent: number;
  nextPrefixExponent: number;
  /** The contribution to this generator column after every x_i is sent to t. */
  contribution: LaurentJSON;
}
export interface AbelianizedFoxResult {
  derivatives: LaurentJSON[];
  steps: FoxContribution[];
  exponentSum: number;
}

/**
 * ab(∂word/∂x_j): a positive x_j contributes t^p; a negative x_j contributes
 * −t^(p−1), where p is the exponent sum of the prefix BEFORE this letter.
 * This is the product rule in Z[F] followed by x_i ↦ t, not commutative differentiation.
 */
export function abelianizedFox(word: FreeWord, generatorCount: number): AbelianizedFoxResult {
  validateFreeWord(word, generatorCount);
  const derivatives = Array.from({ length: generatorCount }, () => zero);
  let prefixExponent = 0;
  const steps = word.map((letter, position): FoxContribution => {
    const contribution = Laurent.monomial(prefixExponent + (letter.exponent === -1 ? -1 : 0), BigInt(letter.exponent));
    derivatives[letter.generator] = derivatives[letter.generator].add(contribution);
    const result = { position, generator: letter.generator, letterExponent: letter.exponent,
      prefixExponent, nextPrefixExponent: prefixExponent + letter.exponent, contribution: contribution.toJSON() };
    prefixExponent += letter.exponent;
    return result;
  });
  return { derivatives: derivatives.map(entry => entry.toJSON()), steps, exponentSum: prefixExponent };
}

/** (1−t^epsilon)e_o + t^epsilon e_u − e_v; repeated columns MUST add. */
export function localWirtingerFoxRow(generatorCount: number, over: number, underIn: number, underOut: number, exponent: 1 | -1): LaurentJSON[] {
  validateFreeWord([{ generator: over, exponent }, { generator: underIn, exponent: 1 }, { generator: underOut, exponent: -1 }], generatorCount);
  const row = Array.from({ length: generatorCount }, () => zero);
  const power = Laurent.monomial(exponent);
  row[over] = row[over].add(one.subtract(power));
  row[underIn] = row[underIn].add(power);
  row[underOut] = row[underOut].subtract(one);
  return row.map(entry => entry.toJSON());
}

export interface DeterminantSubset {
  columns: number[];
  rows: number;
  value: LaurentJSON;
}
export interface FoxDeterminantTerm {
  column: number;
  sign: 1 | -1;
  entry: LaurentJSON;
  minorDeterminant: LaurentJSON;
  contribution: LaurentJSON;
}
export interface FoxDeterminantLedger {
  algorithm: 'subset-dynamic-programming';
  dimension: number;
  subsetCount: number;
  transitionCount: number;
  /** Full recurrence values for dimensions ≤ 5; larger cases retain a first-row expansion. */
  subsets: DeterminantSubset[];
  expansion: FoxDeterminantTerm[];
}

function checkedMatrix(matrix: readonly (readonly Laurent[])[]): number {
  const size = matrix.length;
  if (size > MAX_CROSSINGS) throw new Error(`Laurent 行列式当前最多 ${MAX_CROSSINGS} 阶。`);
  if (matrix.some(row => row.length !== size || row.some(entry => !(entry instanceof Laurent)))) {
    throw new Error('精确行列式需要由 Laurent 多项式构成的方阵。');
  }
  return size;
}

function determinantDP(matrix: readonly (readonly Laurent[])[], capture = false) {
  const size = checkedMatrix(matrix);
  const table: Laurent[] = new Array<Laurent>(1 << size);
  table[0] = one;
  const subsets: DeterminantSubset[] = capture ? [{ columns: [], rows: 0, value: one.toJSON() }] : [];
  let transitionCount = 0;
  for (let mask = 1; mask < table.length; mask++) {
    const columns = Array.from({ length: size }, (_, column) => column).filter(column => (mask & (1 << column)) !== 0);
    const row = columns.length - 1;
    let value = zero;
    columns.forEach((column, position) => {
      // Last-row Laplace expansion in the sorted chosen columns.
      const sign = (row + position) % 2 === 0 ? 1n : -1n;
      value = value.add(matrix[row][column].multiply(table[mask ^ (1 << column)]).shift(0, sign));
      transitionCount++;
    });
    table[mask] = value;
    if (capture) subsets.push({ columns, rows: row + 1, value: value.toJSON() });
  }
  return { value: table[table.length - 1], subsets, transitionCount };
}

/** Exact division-free determinant, O(n·2^n) ring operations; det(empty)=1. */
export function determinantLaurent(matrix: readonly (readonly Laurent[])[]): Laurent {
  return determinantDP(matrix).value;
}

export function determinantLaurentWithLedger(matrix: readonly (readonly Laurent[])[]) {
  const size = checkedMatrix(matrix);
  const result = determinantDP(matrix, size <= 5);
  const expansion = size === 0 ? [] : matrix[0].map((entry, column): FoxDeterminantTerm => {
    const minor = matrix.slice(1).map(row => row.filter((_, j) => j !== column));
    const minorDeterminant = determinantLaurent(minor);
    const sign = column % 2 === 0 ? 1 as const : -1 as const;
    return { column, sign, entry: entry.toJSON(), minorDeterminant: minorDeterminant.toJSON(),
      contribution: entry.multiply(minorDeterminant).shift(0, BigInt(sign)).toJSON() };
  });
  const ledger: FoxDeterminantLedger = { algorithm: 'subset-dynamic-programming', dimension: size,
    subsetCount: 1 << size, transitionCount: result.transitionCount, subsets: result.subsets, expansion };
  return { determinant: result.value, ledger };
}

/**
 * Only for a knot's nonzero Alexander unit class: the normalized representative
 * must satisfy Δ(t)=Δ(t⁻¹), Δ(1)=1. Failure is an error, never coefficient repair.
 */
export function normalizeKnotAlexander(raw: Laurent) {
  const entries = raw.entries();
  if (entries.length === 0) throw new Error('单结的 Alexander 余子式不能为零：请检查输入和约定。');
  const atOne = entries.reduce((sum, [, coefficient]) => sum + coefficient, 0n);
  if (atOne !== 1n && atOne !== -1n) throw new Error('单结 Alexander 余子式在 t=1 必须为 ±1。');
  const centerTwice = entries[0][0] + entries[entries.length - 1][0];
  if (centerTwice % 2 !== 0) throw new Error('单结 Alexander 指数中心不是整数，无法按既定单位归一化。');
  const shift = -centerTwice / 2;
  const sign = atOne === 1n ? 1 : -1;
  const normalized = raw.shift(shift, BigInt(sign));
  if (!normalized.equals(normalized.invertVariable())) throw new Error('Alexander 余子式不满足单结互反性：拒绝人为对称化。');
  return { normalized: normalized.toJSON(), shift, sign, atOne: atOne.toString() };
}

export interface FoxAlexanderResult {
  algorithm: 'wirtinger-fox';
  componentCount: 1;
  presentation: DiagramWirtingerPresentation;
  derivatives: AbelianizedFoxResult[];
  matrix: FoxMatrixJSON;
  rowSums: LaurentJSON[];
  deletedRow: number | null;
  deletedColumn: number;
  minor: FoxMatrixJSON;
  determinant: FoxDeterminantLedger;
  raw: LaurentJSON;
  normalized: LaurentJSON;
  shift: number;
  sign: number;
  atOne: string;
  normalizedAtOne: '1';
  scope: string;
}

/**
 * Standard Wirtinger-cofactor theorem for a validated planar diagram of one knot.
 * It is NOT an Alexander-ideal engine for arbitrary group presentations or links.
 */
export function foxAlexanderOfDiagram(diagram: Diagram, options: { deletedRow?: number; deletedColumn?: number } = {}): FoxAlexanderResult {
  const presentation = wirtingerOfDiagram(diagram);
  const count = presentation.generators.length;
  const derivatives = presentation.relations.map(relation => abelianizedFox(relation.word, count));
  const matrix = derivatives.map(result => result.derivatives);
  const rowSums = matrix.map(row => row.reduce((sum, entry) => sum.add(Laurent.fromJSON(entry)), zero).toJSON());
  presentation.relations.forEach((relation, index) => {
    if (relation.abelianizedExponent !== 0 || derivatives[index].exponentSum !== 0) throw new Error('Wirtinger 关系的交换化必须为 1。');
    if (rowSums[index].length !== 0) throw new Error('Alexander 矩阵行系数和必须为零。');
    const local = localWirtingerFoxRow(count, relation.over, relation.underIn, relation.underOut, relation.exponent);
    if (JSON.stringify(local) !== JSON.stringify(matrix[index])) throw new Error('前缀 Fox 微分与局部共轭公式不一致。');
  });
  const deletedRow = matrix.length ? (options.deletedRow ?? matrix.length - 1) : null;
  const deletedColumn = options.deletedColumn ?? count - 1;
  if (!Number.isSafeInteger(deletedColumn) || deletedColumn < 0 || deletedColumn >= count ||
    (deletedRow !== null && (!Number.isSafeInteger(deletedRow) || deletedRow < 0 || deletedRow >= matrix.length)) ||
    (matrix.length === 0 && options.deletedRow !== undefined)) throw new Error('待删除的关系行或生成元列不存在。');
  const minor = matrix.filter((_, row) => row !== deletedRow).map(row => row.filter((_, column) => column !== deletedColumn));
  const exact = determinantLaurentWithLedger(minor.map(row => row.map(entry => Laurent.fromJSON(entry))));
  const raw = exact.determinant.toJSON();
  const normalized = normalizeKnotAlexander(exact.determinant);
  return { algorithm: 'wirtinger-fox', componentCount: 1, presentation, derivatives, matrix, rowSums,
    deletedRow, deletedColumn, minor, determinant: exact.ledger, raw, ...normalized, normalizedAtOne: '1',
    scope: '单分支、最多 12 交叉的有效有向平面图；完整整数 Laurent 运算。至多 6 交叉可另行提交本机 Fox 检查器，只有当前输入的实际接受回执才表示相应代数计算已获 Lean 核验。' };
}
