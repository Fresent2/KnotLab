import { analyzeSlope, assertSmallIntegerMatrix, smithNormalForm,
  type IntegerMatrix, type SlopeAnalysis, type SmithResult } from '../../../packages/surgery-engine';

/** BigInt values cross the Worker boundary by structured clone, never through Number or JSON. */
export type SurgeryCalculationInput =
  | { kind: 'slope'; p: bigint; q: bigint }
  | { kind: 'matrix'; matrix: readonly (readonly bigint[])[] };

export type SurgeryCalculationResult =
  | { kind: 'slope'; slope: SlopeAnalysis }
  | { kind: 'matrix'; matrix: IntegerMatrix; smith: SmithResult };

export interface SurgeryWorkerRequest {
  requestId: number;
  requestKey: string;
  input: SurgeryCalculationInput;
}

export type SurgeryWorkerReply = { requestId: number; requestKey: string } &
  ({ result: SurgeryCalculationResult } | { error: string });

const inBounds = (value: unknown): value is bigint =>
  typeof value === 'bigint' && value >= -1_000_000n && value <= 1_000_000n;

/** Repeat the teaching UI's boundary checks inside the worker before invoking the exact kernel. */
function calculate(input: SurgeryCalculationInput): SurgeryCalculationResult {
  if (!input || typeof input !== 'object') throw new Error('手术计算请求无效。');
  if (input.kind === 'slope') {
    if (!inBounds(input.p) || !inBounds(input.q)) throw new Error('本实验输入范围为 −1,000,000 到 1,000,000 的整数。');
    return { kind: 'slope', slope: analyzeSlope(input.p, input.q) };
  }
  if (input.kind === 'matrix') {
    assertSmallIntegerMatrix(input.matrix);
    if (!input.matrix.every(row => row.every(inBounds))) throw new Error('本实验输入范围为 −1,000,000 到 1,000,000 的整数。');
    const smith = smithNormalForm(input.matrix);
    return { kind: 'matrix', matrix: smith.input, smith };
  }
  throw new Error('不支持此手术计算类型。');
}

self.onmessage = ({ data }: MessageEvent<SurgeryWorkerRequest>) => {
  const requestId = data?.requestId, requestKey = data?.requestKey;
  let reply: SurgeryWorkerReply;
  try {
    if (!Number.isSafeInteger(requestId) || requestId < 1 || typeof requestKey !== 'string' || requestKey.length > 1024) {
      throw new Error('手术计算请求标识无效。');
    }
    reply = { requestId, requestKey, result: calculate(data.input) };
  } catch (error) {
    reply = { requestId, requestKey, error: error instanceof Error ? error.message : '手术整数计算失败。' };
  }
  self.postMessage(reply);
};
