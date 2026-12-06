import { useEffect, useRef, useState } from 'react';
import type { KnotDrawing } from '../../../packages/geometry-engine/drawing';
import type { DrawingCalculationResult } from '../../../packages/polynomial-engine/drawing-calculation';
import type { DrawingWorkerReply, DrawingWorkerRequest } from './drawing.worker';

/** A request is explicit. Geometry edits synchronously hide old output before effects run. */
export function useDrawingCalculation(drawing: KnotDrawing, inputKey: string | undefined, referenceExample?: string) {
  const [requested, setRequested] = useState<{ key: string; nonce: number }>();
  const [state, setState] = useState<{ key: string; nonce: number; result?: DrawingCalculationResult; error?: string }>();
  const [cancelled, setCancelled] = useState(false);
  const worker = useRef<Worker | undefined>(undefined);
  const sequence = useRef(0);
  // Cancellation clears `requested`, but must never recycle a previous nonce.
  // Otherwise a same-key retry can expose a cached pre-cancellation result.
  const requestNonce = useRef(0);
  const activeKey = useRef(inputKey);
  activeKey.current = inputKey;
  const wanted = inputKey !== undefined && requested?.key === inputKey;
  useEffect(() => {
    const id = ++sequence.current;
    worker.current?.terminate(); worker.current = undefined;
    if (!wanted || !requested || !inputKey) return;
    let thread: Worker;
    try { thread = new Worker(new URL('./drawing.worker.ts', import.meta.url), { type: 'module' }); }
    catch { setState({ key: inputKey, nonce: requested.nonce, error: '无法启动绘图计算 Worker。' }); return; }
    worker.current = thread;
    const live = () => sequence.current === id && worker.current === thread && activeKey.current === inputKey;
    thread.onmessage = ({ data }: MessageEvent<DrawingWorkerReply>) => {
      if (!live() || data.requestId !== id || data.requestKey !== inputKey) return;
      setState({ key: inputKey, nonce: requested.nonce, ...('result' in data ? { result: data.result } : { error: data.error }) });
      thread.terminate(); worker.current = undefined;
    };
    const fail = () => { if (live()) { setState({ key: inputKey, nonce: requested.nonce, error: '绘图计算线程失败；请重试当前输入。' }); thread.terminate(); worker.current = undefined; } };
    thread.onerror = fail; thread.onmessageerror = fail;
    thread.postMessage({ requestId: id, requestKey: inputKey, drawing, referenceExample } satisfies DrawingWorkerRequest);
    return () => { sequence.current++; thread.terminate(); if (worker.current === thread) worker.current = undefined; };
  }, [inputKey, requested, wanted, referenceExample]);
  const current = wanted && state?.key === inputKey && state.nonce === requested?.nonce ? state : undefined;
  return { result: current?.result, error: current?.error, busy: Boolean(wanted && !current), cancelled,
    start: () => { if (inputKey) { setCancelled(false); setRequested({ key: inputKey, nonce: ++requestNonce.current }); } },
    cancel: () => { sequence.current++; worker.current?.terminate(); worker.current = undefined; setRequested(undefined); setCancelled(true); },
  };
}
