import { parseSpatialKnot, spatialInputKey, type SpatialKnot } from '../../../packages/geometry-engine/spatial';
import { certifyVertexMotion, recheckVertexMotionWitness, spatialGeometryKey } from '../../../packages/geometry-engine/spatial-witness';
import { createProjectionEvidence, recheckProjectionEvidence } from '../../../packages/geometry-engine/spatial-projection-witness';
import type { VertexMotionRequest, VertexMotionResult, VertexMotionRecheck, ProjectionEvidenceResult, ProjectionEvidenceRecheck } from '../../../packages/geometry-engine/spatial-witness-types';

export type SpatialEvidenceJob =
  | { kind: 'motion'; model: SpatialKnot; request: VertexMotionRequest }
  | { kind: 'motion-recheck'; model: SpatialKnot; witness: unknown }
  | { kind: 'projection'; model: SpatialKnot }
  | { kind: 'projection-recheck'; model: SpatialKnot; evidence: unknown };
export type SpatialEvidenceOutput =
  | { kind: 'motion'; value: VertexMotionResult; rechecked: boolean }
  | { kind: 'motion-recheck'; value: VertexMotionRecheck }
  | { kind: 'projection'; value: ProjectionEvidenceResult; rechecked: boolean }
  | { kind: 'projection-recheck'; value: ProjectionEvidenceRecheck };
export interface SpatialEvidenceRequest { requestId: number; bindingKey: string; job: SpatialEvidenceJob }
export type SpatialEvidenceReply = { requestId: number; bindingKey: string } & ({ output: SpatialEvidenceOutput } | { error: string });

/** Entire exact scans run away from pointer events. No saved acceptance flag is trusted. */
self.onmessage = ({ data }: MessageEvent<SpatialEvidenceRequest>) => {
  const requestId = data?.requestId, bindingKey = data?.bindingKey;
  let reply: SpatialEvidenceReply;
  try {
    if (!Number.isSafeInteger(requestId) || requestId < 1 || typeof bindingKey !== 'string' || bindingKey.length > 500_000 || !data.job)
      throw new Error('证据检查请求无效。');
    const job = data.job, model = parseSpatialKnot(job.model);
    const expected = job.kind === 'motion' || job.kind === 'motion-recheck' ? spatialGeometryKey(model) : spatialInputKey(model);
    if (expected !== bindingKey) throw new Error('证据请求与当前数学输入不一致。');
    let output: SpatialEvidenceOutput;
    switch (job.kind) {
      case 'motion': {
        const value = certifyVertexMotion(model, job.request);
        const check = recheckVertexMotionWitness(value, model);
        if (!check.accepted) throw new Error('运动见证未通过重新计算：' + check.issues.join(' '));
        output = { kind: 'motion', value, rechecked: true }; break;
      }
      case 'motion-recheck': output = { kind: 'motion-recheck', value: recheckVertexMotionWitness(job.witness, model) }; break;
      case 'projection': {
        const value = createProjectionEvidence(model);
        const checked = value.evidence ? recheckProjectionEvidence(value.evidence, model) : undefined;
        if (checked && !checked.accepted) throw new Error('投影证据未通过重新扫描：' + checked.issues.join(' '));
        output = { kind: 'projection', value, rechecked: Boolean(checked?.accepted) }; break;
      }
      case 'projection-recheck': output = { kind: 'projection-recheck', value: recheckProjectionEvidence(job.evidence, model) }; break;
      default: throw new Error('不支持的证据检查类型。');
    }
    reply = { requestId, bindingKey, output };
  } catch (error) {
    reply = { requestId, bindingKey, error: error instanceof Error ? error.message : '证据检查失败。' };
  }
  self.postMessage(reply);
};
