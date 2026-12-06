import { diagramSignature } from '../../../../packages/diagram-engine/diagram';
import { analyzeDrawing, drawingInputKey } from '../../../../packages/geometry-engine/drawing';
import { makeDrawingExample } from '../../../../packages/geometry-engine/drawing-examples';
import type { FoxAlexanderResult } from '../../../../packages/polynomial-engine/fox-alexander';
import type { DiagramArcGroup } from './DiagramView';

/** One immutable teaching input: both existing engines receive this exact Diagram. */
export function canonicalInvariantTrefoil() {
  const drawing = makeDrawingExample('trefoil');
  const analysis = analyzeDrawing(drawing);
  if (!analysis.projection) throw new Error('教学三叶结未通过既有图提取检查。');
  const projection = analysis.projection;
  return { drawing, projection, diagram: projection.diagram,
    inputKey: drawingInputKey(drawing, projection.diagram),
    diagramKey: diagramSignature(projection.diagram) };
}

export const INVARIANT_ARC_COLORS = ['#7150bd', '#087f78', '#b25427'] as const;
/** The historical kernel's generic word “meridian” does not specify positive geometric orientation. */
export const INVARIANT_CONVENTION_CLARIFICATION = '程序选定生成元 x_i=μ_i⁻¹；μ_i 是上方基点约定的几何正经线。程序交换化 x_i→t，因此几何正经线 μ_i→t⁻¹。原 presentation.convention 字段忠实保留为旧核输出，其“经线”不另指几何正向。';

/** These are the actual Diagram arcs traced by the Fox presentation, not drawn substitutes. */
export function invariantArcGroups(result: FoxAlexanderResult): DiagramArcGroup[] {
  return result.presentation.generators.map(generator => ({
    id: `x${generator.index + 1}`,
    color: INVARIANT_ARC_COLORS[generator.index % INVARIANT_ARC_COLORS.length],
    arcIndices: generator.arcIndices,
    ...(result.presentation.relations.length === 0 ? { isolatedComponents: [0] } : {}),
  }));
}

export function originalMinorCell(result: FoxAlexanderResult, row: number, column: number) {
  const rows = result.matrix.map((_, i) => i).filter(i => i !== result.deletedRow);
  const columns = result.presentation.generators.map((_, i) => i).filter(i => i !== result.deletedColumn);
  if (!Number.isInteger(row) || !Number.isInteger(column) || rows[row] === undefined || columns[column] === undefined) {
    throw new Error('余子式中没有这一格。');
  }
  return { row: rows[row], column: columns[column] };
}

export type KauffmanPort = 0 | 1 | 2 | 3;
export type KauffmanPair = readonly [KauffmanPort, KauffmanPort];
// Counterclockwise in the oriented mathematical plane: NE, NW, SW, SE.
export const KAUFFMAN_PORTS = [[136, 44], [44, 44], [44, 136], [136, 136]] as const;
export const KAUFFMAN_OUTSIDE = [[0, 3], [1, 2]] as const satisfies readonly KauffmanPair[];
export const KAUFFMAN_LOCAL_PAIRINGS = {
  crossing: [[0, 2], [1, 3]],
  zero: [[0, 1], [2, 3]],
  infinity: [[0, 3], [1, 2]],
} as const satisfies Record<string, readonly KauffmanPair[]>;

/** Finite connectivity of the displayed closure, independent of any polynomial value. */
export function kauffmanClosedComponentCount(inside: readonly KauffmanPair[]) {
  const neighbours = Array.from({ length: 4 }, () => new Set<number>());
  for (const [a, b] of [...inside, ...KAUFFMAN_OUTSIDE]) {
    neighbours[a].add(b); neighbours[b].add(a);
  }
  const seen = new Set<number>();
  let count = 0;
  for (let start = 0; start < 4; start++) {
    if (seen.has(start)) continue;
    count++;
    const pending = [start]; seen.add(start);
    while (pending.length) for (const next of neighbours[pending.pop()!]) {
      if (!seen.has(next)) { seen.add(next); pending.push(next); }
    }
  }
  return count;
}

/** A tiny display ring for the cited circle/curl laws; not a general Kauffman evaluator. */
export type BivariateTerm = readonly [a: number, z: number, coefficient: string];
export type BivariateTerms = readonly BivariateTerm[];

function collect(terms: readonly (readonly [number, number, bigint])[]): BivariateTerm[] {
  const table = new Map<string, bigint>();
  for (const [a, z, c] of terms) {
    if (!Number.isSafeInteger(a) || !Number.isSafeInteger(z)) throw new Error('二元指数必须为整数。');
    const key = `${a},${z}`; table.set(key, (table.get(key) ?? 0n) + c);
  }
  return [...table].filter(([, c]) => c !== 0n).map(([key, c]): BivariateTerm => {
    const [a, z] = key.split(',').map(Number); return [a, z, c.toString()];
  }).sort((x, y) => y[0] - x[0] || y[1] - x[1]);
}

export function multiplyBivariate(left: BivariateTerms, right: BivariateTerms): BivariateTerm[] {
  return collect(left.flatMap(([a, z, c]) => right.map(([b, w, d]) => [a + b, z + w, BigInt(c) * BigInt(d)] as const)));
}

export function bivariateLatex(terms: BivariateTerms): string {
  if (!terms.length) return '0';
  return terms.map(([a, z, text], index) => {
    const c = BigInt(text), magnitude = c < 0n ? -c : c;
    const monomial = (a ? `a${a === 1 ? '' : `^{${a}}`}` : '') + (z ? `z${z === 1 ? '' : `^{${z}}`}` : '');
    return (c < 0n ? '-' : index ? '+' : '') + (magnitude !== 1n || !monomial ? magnitude.toString() : '') + monomial;
  }).join('');
}

export function kauffmanCurlExample(writhe: -1 | 0 | 1) {
  // Λ(O)=1, Λ(curl±)=a^(±1)Λ(O) are the cited defining rules.
  // Multiplication below performs the normalization, rather than storing its answer.
  const circle: BivariateTerms = [[0, 0, '1']];
  const curlFactor: BivariateTerms = [[writhe, 0, '1']];
  const regular = multiplyBivariate(curlFactor, circle);
  const correction: BivariateTerms = [[-writhe, 0, '1']];
  return { writhe, circle, curlFactor, regular, correction,
    normalized: multiplyBivariate(correction, regular),
    scope: '由单圆值及卷曲律计算这个固定例子；没有实现任意输入的二元 Kauffman 多项式。' };
}

/** Solving a+a⁻¹=z(1+δ) for this fixed four-port closure. */
export function kauffmanExtraCircleFactor(): BivariateTerm[] {
  return multiplyBivariate([[1, 0, '1'], [-1, 0, '1'], [0, 1, '-1']], [[0, -1, '1']]);
}
