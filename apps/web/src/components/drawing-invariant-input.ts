import { diagramSignature } from '../../../../packages/diagram-engine/diagram';
import { analyzeDrawing, drawingInputKey, parseDrawing, type KnotDrawing } from '../../../../packages/geometry-engine/drawing';
import type { Vec2 } from '../../../../packages/geometry-engine/embedding';
import type { Projection, SegmentHit } from '../../../../packages/geometry-engine/projection';

/** An explicit drawing handoff. The intent is separate from geometric equality. */
export interface InvariantDrawingInput {
  intent: number;
  sourceRevision: number;
  current: boolean;
  revokedReason?: string;
  drawing: KnotDrawing;
  projection: Projection;
  diagram: Projection['diagram'];
  inputKey: string;
  diagramKey: string;
}

/** Copies only the bounded drawing schema; no saved answer or certificate survives. */
export function createInvariantDrawingInput(value: unknown, intent: number, sourceRevision: number): InvariantDrawingInput {
  if (!Number.isSafeInteger(intent) || intent < 1 || !Number.isSafeInteger(sourceRevision) || sourceRevision < 0) {
    throw new Error('同图推导的发送意图与输入版本必须是非负整数。');
  }
  const drawing = parseDrawing(value);
  const analysis = analyzeDrawing(drawing);
  if (!analysis.projection) {
    throw new Error(analysis.issues.join(' ') || `还有 ${analysis.pending.length} 个交叉未确认上下穿；当前输入没有可供计算的 Diagram。`);
  }
  const projection = analysis.projection;
  return { intent, sourceRevision, current: true, drawing, projection, diagram: projection.diagram,
    inputKey: drawingInputKey(drawing, projection.diagram), diagramKey: diagramSignature(projection.diagram) };
}

/** Display-only positive similarity. Original xyz/xy, edge indices and Diagram stay unchanged. */
export function fitInvariantProjection(projection: Projection): { projection: Projection; scale: number; center: Vec2 } {
  const points = projection.paths.flat();
  if (!points.length) return { projection, scale: 1, center: [0, 0] };
  const xs = points.map(point => point[0]), ys = points.map(point => point[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const center: Vec2 = [(minX + maxX) / 2, (minY + maxY) / 2];
  const scale = 4.55 / Math.max(maxX - minX, maxY - minY);
  const position = ([x, y]: Vec2): Vec2 => [(x - center[0]) * scale, (y - center[1]) * scale];
  const hit = (value: SegmentHit): SegmentHit => ({ ...value, direction: [value.direction[0] * scale, value.direction[1] * scale] });
  return { scale, center, projection: { ...projection, paths: projection.paths.map(path => path.map(position)),
    crossings: projection.crossings.map(crossing => ({ point: position(crossing.point), over: hit(crossing.over), under: hit(crossing.under) })) } };
}

export const INVARIANT_STATE_PAGE_SIZE = 32;
/** Bounded DOM pages do not truncate the calculation or the downloadable ledger. */
export function invariantStatePage(count: number, requestedPage: number) {
  const pages = Math.max(1, Math.ceil(count / INVARIANT_STATE_PAGE_SIZE));
  const page = Math.max(0, Math.min(pages - 1, Number.isInteger(requestedPage) ? requestedPage : 0));
  return { page, pages, start: page * INVARIANT_STATE_PAGE_SIZE, end: Math.min(count, (page + 1) * INVARIANT_STATE_PAGE_SIZE) };
}
