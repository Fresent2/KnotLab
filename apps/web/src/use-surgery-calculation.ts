import { useEffect, useRef, useState } from 'react';
import type { IntegerMatrix, SlopeAnalysis, SmithResult } from '../../../packages/surgery-engine';
import type { SurgeryCalculationInput, SurgeryCalculationResult, SurgeryWorkerReply, SurgeryWorkerRequest } from './surgery.worker';

export type { SurgeryCalculationInput } from './surgery.worker';

export interface SurgeryCalculationState {
  status: 'idle' | 'pending' | 'ready' | 'error';
  busy: boolean;
  requestKey?: string;
  slope?: SlopeAnalysis;
  matrix?: IntegerMatrix;
  smith?: SmithResult;
  error?: string;
}

/** A full value key keeps equivalent inline objects from restarting the same request. */
function keyFor(input: SurgeryCalculationInput): string {
  return input.kind === 'slope' ? `slope:${input.p},${input.q}`
    : `matrix:${input.matrix.length}:${input.matrix.map(row => `${row.length}:${row.join(',')}`).join(';')}`;
}

/** Undefined input cancels a previous calculation, e.g. while editing an invalid integer draft. */
export function useSurgeryCalculation(input: SurgeryCalculationInput | undefined): SurgeryCalculationState {
  const requestKey = input && keyFor(input);
  const [state, setState] = useState<{
    requestKey: string; requestId: number; result?: SurgeryCalculationResult; error?: string;
  }>();
  const sequence = useRef(0);
  const workerRef = useRef<{ worker: Worker; busy: boolean } | null>(null);

  useEffect(() => () => {
    sequence.current++;
    workerRef.current?.worker.terminate();
    workerRef.current = null;
  }, []);

  useEffect(() => {
    const requestId = ++sequence.current;
    if (workerRef.current?.busy) {
      workerRef.current.worker.terminate();
      workerRef.current = null;
    }
    if (!input || !requestKey) return;
    let client = workerRef.current;
    try {
      client ??= { worker: new Worker(new URL('./surgery.worker.ts', import.meta.url), { type: 'module' }), busy: false };
    } catch {
      setState({ requestKey, requestId, error: '无法启动手术计算线程。' });
      return;
    }
    workerRef.current = client;
    client.busy = true;
    const { worker } = client;
    const active = () => workerRef.current === client && sequence.current === requestId;
    const fail = (message: string) => {
      if (!active()) return;
      worker.terminate();
      workerRef.current = null;
      setState({ requestKey, requestId, error: message });
    };
    worker.onmessage = ({ data }: MessageEvent<SurgeryWorkerReply>) => {
      if (!active() || data.requestId !== requestId || data.requestKey !== requestKey) return;
      if ('result' in data && data.result.kind !== input.kind) {
        fail('手术计算线程返回了不匹配的结果。');
        return;
      }
      client.busy = false;
      setState({ requestKey, requestId, ...('result' in data ? { result: data.result } : { error: data.error }) });
    };
    worker.onerror = () => fail('手术计算线程发生错误，当前输入尚未得到结果。');
    worker.onmessageerror = () => fail('无法读取手术计算线程的精确整数结果。');
    try { worker.postMessage({ requestId, requestKey, input } satisfies SurgeryWorkerRequest); }
    catch { fail('无法向手术计算线程发送当前输入。'); }
    // The value key intentionally replaces object identity: a parent may create an
    // equivalent BigInt array on every render without changing the mathematical input.
    return () => { sequence.current++; };
  }, [requestKey]);

  if (!requestKey) return { status: 'idle', busy: false };
  const current = state?.requestKey === requestKey && state.requestId === sequence.current ? state : undefined;
  if (!current) return { status: 'pending', busy: true, requestKey };
  if (current.error !== undefined) return { status: 'error', busy: false, requestKey, error: current.error };
  const result = current.result;
  return result?.kind === 'slope'
    ? { status: 'ready', busy: false, requestKey, slope: result.slope }
    : result?.kind === 'matrix'
      ? { status: 'ready', busy: false, requestKey, matrix: result.matrix, smith: result.smith }
      : { status: 'pending', busy: true, requestKey };
}
