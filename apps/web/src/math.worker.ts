import { createCalculationEngine, type CalculationInput, type CalculationReply } from '../../../packages/polynomial-engine/calculation';

export type { Calculation } from '../../../packages/polynomial-engine/calculation';
export type WorkerRequest = CalculationInput & { requestId: number };
export interface WorkerReply { requestId: number; reply: CalculationReply }

const engine = createCalculationEngine();

self.onmessage = ({ data }: MessageEvent<WorkerRequest>) => {
  self.postMessage({ requestId: data.requestId, reply: engine.calculate(data) } satisfies WorkerReply);
};
