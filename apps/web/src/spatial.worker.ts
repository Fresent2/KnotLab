import { analyzeSpatialKnot, parseSpatialKnot, spatialInputKey, type SpatialKnot } from '../../../packages/geometry-engine/spatial';
import { drawingInputKey } from '../../../packages/geometry-engine/drawing';
import { calculateDrawing, type DrawingCalculationResult } from '../../../packages/polynomial-engine/drawing-calculation';

export interface SpatialWorkerRequest { requestId: number; requestKey: string; model: SpatialKnot }
export type SpatialWorkerReply = { requestId: number; requestKey: string } & ({ result: DrawingCalculationResult } | { error: string });
self.onmessage = ({ data }: MessageEvent<SpatialWorkerRequest>) => {
  const requestId = data?.requestId, requestKey = data?.requestKey;
  let reply: SpatialWorkerReply;
  try {
    if (!Number.isSafeInteger(requestId) || requestId < 1 || typeof requestKey !== 'string' || requestKey.length > 500_000) throw new Error('空间计算请求无效。');
    const model = parseSpatialKnot(data.model);
    if (spatialInputKey(model) !== requestKey) throw new Error('空间几何与当前投影版本不一致。');
    const analysis = analyzeSpatialKnot(model);
    if (!analysis.geometry.valid || !analysis.projection || !analysis.drawing) throw new Error([...analysis.geometry.issues, ...analysis.projectionIssues, ...analysis.calculationIssues].join(' ') || '当前空间对象尚不可计算。');
    reply = { requestId, requestKey, result: calculateDrawing(analysis.drawing, drawingInputKey(analysis.drawing, analysis.projection.diagram)) };
  } catch (error) { reply = { requestId, requestKey, error: error instanceof Error ? error.message : '空间纽结计算失败。' }; }
  self.postMessage(reply);
};
