import { analyzeDrawing, drawingInputKey, parseDrawing, type KnotDrawing } from '../geometry-engine/drawing';
import { DRAWING_EXAMPLES, makeDrawingExample } from '../geometry-engine/drawing-examples';
import { bracketAndJones, type BracketResult } from './bracket';
import { foxAlexanderOfDiagram, type FoxAlexanderResult } from './fox-alexander';
import { alexanderOfBraid } from './alexander';
import { braidBracketByMatching } from './tangle-bracket';
import type { LaurentJSON } from '../math-core/laurent';
import { Laurent } from '../math-core/laurent';

export interface DrawingCalculationResult {
  bracket: BracketResult;
  alexander?: FoxAlexanderResult;
  alexanderError?: string;
  comparison?: { example: string; scope: string; burau?: LaurentJSON; matchingBracket: LaurentJSON;
    alexanderAgrees?: boolean; bracketAgrees: boolean };
}

/** Worker entry point re-extracts the current drawing. Saved results never enter this function. */
export function calculateDrawing(input: unknown, requestKey: string, referenceExample?: string): DrawingCalculationResult {
  const drawing: KnotDrawing = parseDrawing(input);
  const analysis = analyzeDrawing(drawing);
  if (!analysis.projection) throw new Error(analysis.issues.join(' ') || '请先明确确认每个交叉的上下穿。');
  const { diagram } = analysis.projection;
  if (drawingInputKey(drawing, diagram) !== requestKey) throw new Error('绘图版本与计算请求不一致。');
  const result: DrawingCalculationResult = { bracket: bracketAndJones(diagram) };
  try { result.alexander = foxAlexanderOfDiagram(diagram); }
  catch (error) { result.alexanderError = error instanceof Error ? error.message : 'Fox–Alexander 计算失败。'; }
  const example = DRAWING_EXAMPLES.find(item => item.id === referenceExample);
  if (example) {
    const original = makeDrawingExample(example.id), originalDiagram = analyzeDrawing(original).projection!.diagram;
    if (drawingInputKey(original, originalDiagram) === requestKey) {
      const braid = { strands: example.braid.strands, word: [...example.braid.word] };
      const burau = alexanderOfBraid(braid);
      const matchingBracket = braidBracketByMatching(braid);
      result.comparison = { example: example.name,
        scope: '未经编辑的固定教学案例与其已核对闭辫的独立算法对照；不适用于一般自定义绘图。',
        burau: burau.normalized ?? undefined, matchingBracket,
        alexanderAgrees: result.alexander && burau.normalized ? Laurent.fromJSON(result.alexander.normalized).equals(Laurent.fromJSON(burau.normalized)) : undefined,
        bracketAgrees: Laurent.fromJSON(matchingBracket).equals(Laurent.fromJSON(result.bracket.bracket)) };
      if (!result.comparison.bracketAgrees || result.comparison.alexanderAgrees === false) throw new Error('固定案例的独立算法对照失败。');
    }
  }
  return result;
}
