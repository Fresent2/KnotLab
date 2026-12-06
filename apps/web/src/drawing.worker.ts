import { calculateDrawing, type DrawingCalculationResult } from '../../../packages/polynomial-engine/drawing-calculation';
import type { KnotDrawing } from '../../../packages/geometry-engine/drawing';

export interface DrawingWorkerRequest { requestId: number; requestKey: string; drawing: KnotDrawing; referenceExample?: string }
export type DrawingWorkerReply = { requestId: number; requestKey: string } &
  ({ result: DrawingCalculationResult } | { error: string });
self.onmessage = ({ data }: MessageEvent<DrawingWorkerRequest>) => {
  const requestId = data?.requestId, requestKey = data?.requestKey;
  let reply: DrawingWorkerReply;
  try {
    if (!Number.isSafeInteger(requestId) || requestId < 1 || typeof requestKey !== 'string' || requestKey.length > 250_000) throw new Error('绘图计算请求无效。');
    reply = { requestId, requestKey, result: calculateDrawing(data.drawing, requestKey, data.referenceExample) };
  } catch (error) { reply = { requestId, requestKey, error: error instanceof Error ? error.message : '绘图精确计算失败。' }; }
  self.postMessage(reply);
};
