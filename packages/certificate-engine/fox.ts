import { analyzeDrawing, drawingInputKey, parseDrawing, type KnotDrawing } from '../geometry-engine/drawing';
import { diagramSignature } from '../diagram-engine/diagram';
import type { Diagram } from '../knot-model/diagram';
import type { LaurentJSON } from '../math-core/laurent';
import { foxAlexanderOfDiagram, type AbelianizedFoxResult, type FoxAlexanderResult, type FoxMatrixJSON } from '../polynomial-engine/fox-alexander';
import type { DiagramWirtingerGenerator, DiagramWirtingerRelation } from '../surgery-engine/diagram-wirtinger';

/** The browser's exact calculation still supports 12 crossings; this checker has its own budget. */
export const FOX_CERTIFICATE_CROSSINGS = 6;
export const FOX_CERTIFICATE_LIMIT = 262_144;
export const foxCertificateTheorem = 'KnotLab.FoxCheck.check_sound';
export const foxCertificateKind = 'fox.alexander';

/**
 * A claim, never an acceptance receipt. The compiled Lean checker independently
 * checks the port/generator/word data and exact algebra. The geometry-to-port
 * extraction is a separately labelled numerical/TypeScript boundary.
 *
 * Determinants use the last relation and generator deletion, with det([])=1.
 * Display-only LaTeX and the TypeScript subset-DP ledger are deliberately not
 * included in this claim: the actual matrix/minor and every Fox prefix are.
 */
export interface DrawingFoxCertificate {
  kind: typeof foxCertificateKind;
  version: 1;
  inputKey: string;
  drawing: KnotDrawing;
  diagram: Diagram;
  presentation: {
    generators: DiagramWirtingerGenerator[];
    relations: Pick<DiagramWirtingerRelation, 'crossing' | 'over' | 'underIn' | 'underOut' | 'exponent' | 'word'>[];
    generatorOfArc: number[];
    generatorOfPort: number[];
  };
  fox: { derivatives: AbelianizedFoxResult[]; rowSums: LaurentJSON[] };
  matrix: FoxMatrixJSON;
  deletedRow: number | null;
  deletedColumn: number;
  minor: FoxMatrixJSON;
  raw: LaurentJSON;
  unit: { shift: number; sign: number };
  normalized: LaurentJSON;
}

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Object property order is irrelevant; array order, booleans and integer strings are exact. */
function sameData(left: unknown, right: unknown): boolean {
  if (left === right) return true;
  if (Array.isArray(left) || Array.isArray(right)) return Array.isArray(left) && Array.isArray(right) &&
    left.length === right.length && left.every((value, index) => sameData(value, right[index]));
  if (!object(left) || !object(right)) return false;
  const keys = Object.keys(left);
  return keys.length === Object.keys(right).length && keys.every(key => Object.hasOwn(right, key) && sameData(left[key], right[key]));
}

/** Serialize a CURRENT Worker result without blessing it as Lean verified. */
export function makeDrawingFoxCertificate(drawing: KnotDrawing, inputKey: string, result: FoxAlexanderResult): DrawingFoxCertificate {
  const safe = parseDrawing(drawing);
  const analysis = analyzeDrawing(safe);
  if (!analysis.projection) throw new Error('Fox 证书需要已闭合、无歧义且明确确认上下穿的当前绘图。');
  const diagram = analysis.projection.diagram;
  if (diagram.crossings.length > FOX_CERTIFICATE_CROSSINGS) {
    throw new Error(`当前实时 Fox 证书最多 ${FOX_CERTIFICATE_CROSSINGS} 个交叉；精确多项式计算仍支持 12 个交叉。`);
  }
  if (inputKey !== drawingInputKey(safe, diagram) || result.presentation.diagramKey !== diagramSignature(diagram)) {
    throw new Error('绘图、组合图、计算结果与证书输入版本不一致。');
  }
  if (analysis.components !== 1 || result.componentCount !== 1) throw new Error('当前 Fox 证书只支持单分支纽结。');
  if (result.deletedRow !== (diagram.crossings.length ? diagram.crossings.length - 1 : null) ||
      result.deletedColumn !== result.presentation.generators.length - 1) {
    throw new Error('版本 1 Fox 证书固定删除最后关系行与最后生成元列。');
  }
  const certificate: DrawingFoxCertificate = {
    kind: foxCertificateKind, version: 1, inputKey, drawing: safe, diagram,
    presentation: {
      generators: result.presentation.generators,
      relations: result.presentation.relations.map(({ crossing, over, underIn, underOut, exponent, word }) =>
        ({ crossing, over, underIn, underOut, exponent, word })),
      generatorOfArc: result.presentation.generatorOfArc,
      generatorOfPort: result.presentation.generatorOfPort,
    },
    fox: { derivatives: result.derivatives, rowSums: result.rowSums }, matrix: result.matrix,
    deletedRow: result.deletedRow, deletedColumn: result.deletedColumn, minor: result.minor,
    raw: result.raw, unit: { shift: result.shift, sign: result.sign }, normalized: result.normalized,
  };
  const text = JSON.stringify(certificate);
  if (new TextEncoder().encode(text).byteLength > FOX_CERTIFICATE_LIMIT) throw new Error('Fox 证书超过 256 KiB 传输预算。');
  // A downloaded or submitted claim is an immutable snapshot of this result,
  // even when the caller subsequently edits its original arrays.
  return JSON.parse(text) as DrawingFoxCertificate;
}

export type DrawingFoxPreflight = { accepted: true; certificate: DrawingFoxCertificate } |
  { accepted: false; reason: string };

export type DrawingFoxInputCheck = { accepted: true; inputKey: string; drawing: KnotDrawing; diagram: Diagram } |
  { accepted: false; reason: string };

/**
 * Transport boundary only: bind the current numerical geometry, direction and
 * over/under choices to the complete directed Diagram and key. It intentionally
 * does not recompute or accept the submitted Fox algebra. The HTTP bridge sends
 * that algebra unchanged to Lean, so an erroneous matrix is really rejected by
 * the compiled checker rather than by a second TypeScript calculation.
 */
export function checkDrawingFoxInput(value: unknown, expectedInputKey?: string): DrawingFoxInputCheck {
  try {
    if (!object(value) || value.kind !== foxCertificateKind || value.version !== 1 ||
        typeof value.inputKey !== 'string' || !object(value.drawing) || !object(value.diagram)) {
      throw new Error('不是受支持的版本 1 Fox 计算证书。');
    }
    if (expectedInputKey !== undefined && value.inputKey !== expectedInputKey) throw new Error('证书不属于当前绘图输入。');
    if (new TextEncoder().encode(JSON.stringify(value)).byteLength > FOX_CERTIFICATE_LIMIT) throw new Error('Fox 证书超过 256 KiB 传输预算。');
    const drawing = parseDrawing({ ...value.drawing, diagram: value.diagram });
    const analysis = analyzeDrawing(drawing);
    if (!analysis.projection || analysis.components !== 1) throw new Error('Fox 证书需要已确认的有效单分支绘图。');
    const diagram = analysis.projection.diagram;
    if (diagram.crossings.length > FOX_CERTIFICATE_CROSSINGS) throw new Error(`实时 Fox 证书只支持至多 ${FOX_CERTIFICATE_CROSSINGS} 个交叉。`);
    if (value.inputKey !== drawingInputKey(drawing, diagram)) throw new Error('证书输入键与完整几何、方向及上下穿信息不一致。');
    return { accepted: true, inputKey: value.inputKey, drawing, diagram };
  } catch (error) {
    return { accepted: false, reason: error instanceof Error ? error.message : 'Fox 输入绑定无效。' };
  }
}

/**
 * Defensive full TypeScript check for exported JSON. This is NOT the Lean
 * reliability theorem and MUST NOT produce a Lean-accepted UI state.
 * HTTP uses checkDrawingFoxInput, not this function, to retain true Lean
 * rejection of altered mathematical claims.
 */
export function checkDrawingFoxCertificate(value: unknown, expectedInputKey?: string): DrawingFoxPreflight {
  try {
    const bound = checkDrawingFoxInput(value, expectedInputKey);
    if (!bound.accepted) return bound;
    const expected = makeDrawingFoxCertificate(bound.drawing, bound.inputKey, foxAlexanderOfDiagram(bound.diagram));
    if (!sameData(value, expected)) throw new Error('提交的生成弧、关系字、Fox 贡献、矩阵、余子式或规范单位与当前输入不一致。');
    return { accepted: true, certificate: expected };
  } catch (error) {
    return { accepted: false, reason: error instanceof Error ? error.message : 'Fox 证书数据无效。' };
  }
}
