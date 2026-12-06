import { useEffect, useRef, useState } from 'react';
import type { SpatialEvidenceJob, SpatialEvidenceOutput, SpatialEvidenceReply, SpatialEvidenceRequest } from './spatial-evidence.worker';

/** Motion binds geometry only; projection binds geometry plus the effective direction. */
export function useSpatialEvidence(bindingKey: string) {
  const [request, setRequest] = useState<{ key: string; nonce: number; job: SpatialEvidenceJob }>();
  const [state, setState] = useState<{ key: string; nonce: number; output?: SpatialEvidenceOutput; error?: string }>();
  const [cancelled, setCancelled] = useState(false);
  const thread = useRef<Worker | undefined>(undefined), sequence = useRef(0), nonce = useRef(0), currentKey = useRef(bindingKey);
  currentKey.current = bindingKey;
  const wanted = request?.key === bindingKey;
  useEffect(() => {
    const id = ++sequence.current;
    thread.current?.terminate(); thread.current = undefined;
    if (!wanted || !request) return;
    let worker: Worker;
    try { worker = new Worker(new URL('./spatial-evidence.worker.ts', import.meta.url), { type: 'module' }); }
    catch { setState({ key: bindingKey, nonce: request.nonce, error: '无法启动证据检查线程。' }); return; }
    thread.current = worker;
    let settled = false;
    const live = () => !settled && sequence.current === id && thread.current === worker && currentKey.current === bindingKey;
    const finish = (value: { output?: SpatialEvidenceOutput; error?: string }) => {
      if (!live()) return;
      settled = true; clearTimeout(timer); setState({ key: bindingKey, nonce: request.nonce, ...value });
      worker.terminate(); thread.current = undefined;
    };
    const timer = setTimeout(() => finish({ error: '证据检查达到 30 秒时限，已停止。原模型未改变；可减少控制点后重试。' }), 30_000);
    worker.onmessage = ({ data }: MessageEvent<SpatialEvidenceReply>) => {
      if (data.requestId !== id || data.bindingKey !== bindingKey) return;
      finish('output' in data ? { output: data.output } : { error: data.error });
    };
    worker.onerror = () => finish({ error: '证据检查线程失败。原模型未改变，请重试。' });
    worker.onmessageerror = () => finish({ error: '证据检查返回了无法读取的消息。' });
    worker.postMessage({ requestId: id, bindingKey, job: request.job } satisfies SpatialEvidenceRequest);
    return () => { settled = true; sequence.current++; clearTimeout(timer); worker.terminate(); if (thread.current === worker) thread.current = undefined; };
  }, [bindingKey, request, wanted]);
  const accepted = wanted && state?.key === bindingKey && state.nonce === request?.nonce ? state : undefined;
  return {
    output: accepted?.output, error: accepted?.error, busy: Boolean(wanted && !accepted), cancelled,
    start: (job: SpatialEvidenceJob) => { setCancelled(false); setRequest({ key: bindingKey, nonce: ++nonce.current, job }); },
    cancel: () => { sequence.current++; thread.current?.terminate(); thread.current = undefined; setRequest(undefined); setCancelled(true); },
    reset: () => { sequence.current++; thread.current?.terminate(); thread.current = undefined; setRequest(undefined); setState(undefined); setCancelled(false); },
  };
}
