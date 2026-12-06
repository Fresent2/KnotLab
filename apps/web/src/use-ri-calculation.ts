import { useEffect, useRef, useState } from 'react';
import type { RIWitness } from '../../../packages/geometry-engine/drawing-ri';
import type { RICalculation } from '../../../packages/polynomial-engine/drawing-ri';
import type { RIWorkerReply, RIWorkerRequest } from './ri.worker';

export function useRICalculation(witness: RIWitness | undefined, currentKey: string | undefined) {
  const [request, setRequest] = useState<{ key: string; nonce: number }>();
  const [state, setState] = useState<{ key: string; nonce: number; result?: RICalculation; error?: string }>();
  const worker = useRef<Worker | undefined>(undefined), sequence = useRef(0), liveKey = useRef(currentKey);
  liveKey.current = currentKey;
  const eligible = witness && (currentKey === witness.afterKey || currentKey === witness.beforeKey);
  const wanted = eligible && request?.key === currentKey;
  useEffect(() => {
    const id = ++sequence.current;
    worker.current?.terminate(); worker.current = undefined;
    if (!wanted || !witness || !currentKey || !request) return;
    const key = currentKey, nonce = request.nonce;
    let thread: Worker;
    try { thread = new Worker(new URL('./ri.worker.ts', import.meta.url), { type: 'module' }); }
    catch { setState({ key, nonce, error: '无法启动 RI 精确核算 Worker。' }); return; }
    worker.current = thread;
    const live = () => sequence.current === id && worker.current === thread && liveKey.current === key;
    thread.onmessage = ({ data }: MessageEvent<RIWorkerReply>) => {
      if (!live() || data.id !== id || data.key !== key) return;
      setState({ key, nonce, ...('result' in data ? { result: data.result } : { error: data.error }) });
      thread.terminate(); worker.current = undefined;
    };
    const fail = () => { if (live()) { setState({ key, nonce, error: 'RI 核算线程失败，请重新检查。' }); thread.terminate(); worker.current = undefined; } };
    thread.onerror = fail; thread.onmessageerror = fail;
    thread.postMessage({ key, id, witness } satisfies RIWorkerRequest);
    return () => { sequence.current++; thread.terminate(); if (worker.current === thread) worker.current = undefined; };
  }, [wanted, request, witness, currentKey]);
  const current = wanted && state?.key === currentKey && state.nonce === request?.nonce ? state : undefined;
  return { result: current?.result, error: current?.error, busy: Boolean(wanted && !current),
    start: () => { if (eligible && currentKey) setRequest({ key: currentKey, nonce: (request?.nonce ?? 0) + 1 }); },
    cancel: () => { sequence.current++; worker.current?.terminate(); worker.current = undefined; setRequest(undefined); } };
}
