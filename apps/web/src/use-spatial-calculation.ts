import { useEffect, useRef, useState } from 'react';
import type { SpatialKnot } from '../../../packages/geometry-engine/spatial';
import type { DrawingCalculationResult } from '../../../packages/polynomial-engine/drawing-calculation';
import type { SpatialWorkerReply, SpatialWorkerRequest } from './spatial.worker';

/** xyz and projection basis are both in key, so a depth-only edit invalidates all prior evidence. */
export function useSpatialCalculation(model: SpatialKnot, key: string | undefined) {
  const [request, setRequest] = useState<{ key: string; nonce: number }>();
  const [state, setState] = useState<{ key: string; nonce: number; result?: DrawingCalculationResult; error?: string }>();
  const [cancelled, setCancelled] = useState(false);
  const thread = useRef<Worker | undefined>(undefined), sequence = useRef(0), current = useRef(key); current.current = key;
  const wanted = key !== undefined && request?.key === key;
  useEffect(() => {
    const id = ++sequence.current; thread.current?.terminate(); thread.current = undefined;
    if (!wanted || !request || !key) return;
    let worker: Worker;
    try { worker = new Worker(new URL('./spatial.worker.ts', import.meta.url), { type: 'module' }); }
    catch { setState({ key, nonce: request.nonce, error: '无法启动空间计算线程。' }); return; }
    thread.current = worker;
    const live = () => id === sequence.current && thread.current === worker && current.current === key;
    const finish = (value: { result?: DrawingCalculationResult; error?: string }) => {
      if (!live()) return; clearTimeout(timer); setState({ key, nonce: request.nonce, ...value }); worker.terminate(); thread.current = undefined;
    };
    const timer = setTimeout(() => finish({ error: '计算达到 30 秒时限，已停止；请减少当前投影交叉数后重试。' }), 30_000);
    worker.onmessage = ({ data }: MessageEvent<SpatialWorkerReply>) => {
      if (data.requestId !== id || data.requestKey !== key) return;
      finish('result' in data ? { result: data.result } : { error: data.error });
    };
    worker.onerror = () => finish({ error: '空间计算线程失败，请重试当前输入。' });
    worker.onmessageerror = () => finish({ error: '空间计算线程消息无效，请重试当前输入。' });
    worker.postMessage({ requestId: id, requestKey: key, model } satisfies SpatialWorkerRequest);
    return () => { sequence.current++; clearTimeout(timer); worker.terminate(); if (thread.current === worker) thread.current = undefined; };
  }, [key, request, wanted]);
  const accepted = wanted && state?.key === key && state.nonce === request?.nonce ? state : undefined;
  return { result: accepted?.result, error: accepted?.error, busy: Boolean(wanted && !accepted), cancelled,
    start: () => { if (key) { setCancelled(false); setRequest({ key, nonce: (request?.nonce ?? 0) + 1 }); } },
    cancel: () => { sequence.current++; thread.current?.terminate(); thread.current = undefined; setRequest(undefined); setCancelled(true); } };
}
