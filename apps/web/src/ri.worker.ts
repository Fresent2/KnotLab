import { calculateRIWitness, type RICalculation } from '../../../packages/polynomial-engine/drawing-ri';
import type { RIWitness } from '../../../packages/geometry-engine/drawing-ri';

export interface RIWorkerRequest { key: string; id: number; witness: RIWitness }
export type RIWorkerReply = { key: string; id: number } & ({ result: RICalculation } | { error: string });
self.onmessage = ({ data }: MessageEvent<RIWorkerRequest>) => {
  const { key, id } = data;
  try {
    if (key !== data.witness.beforeKey && key !== data.witness.afterKey) throw new Error('RI 请求未绑定当前图。');
    self.postMessage({ key, id, result: calculateRIWitness(data.witness) } satisfies RIWorkerReply);
  } catch (error) { self.postMessage({ key, id, error: error instanceof Error ? error.message : 'RI 核算失败。' } satisfies RIWorkerReply); }
};
