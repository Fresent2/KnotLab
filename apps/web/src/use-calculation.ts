import { useEffect, useRef, useState } from 'react';
import type { R2Certificate } from '../../../packages/certificate-engine/r2';
import type { Braid } from '../../../packages/knot-model/braid';
import type { Diagram } from '../../../packages/knot-model/diagram';
import type { Calculation, WorkerReply, WorkerRequest } from './math.worker';
import type { AlexanderResult } from '../../../packages/polynomial-engine/alexander';

export function useCalculation(braid: Braid, diagram: Diagram | undefined, compareMatching = false, certificate?: R2Certificate, allowBraidOnly = false) {
  const [state, setState] = useState<{
    diagram?: Diagram; braid: Braid; compareMatching: boolean; certificate?: R2Certificate; result?: Calculation; alexander?: AlexanderResult; error?: string;
  }>();
  const [cancelled, setCancelled] = useState<{ braid: Braid; diagram?: Diagram }>();
  const workerRef = useRef<{ worker: Worker; busy: boolean } | null>(null);
  const sequence = useRef(0);
  const isCancelled = cancelled?.diagram === diagram && cancelled?.braid === braid;

  useEffect(() => () => {
    sequence.current++;
    workerRef.current?.worker.terminate();
    workerRef.current = null;
  }, []);

  useEffect(() => {
    const requestId = ++sequence.current;
    // An idle worker retains its last exact Burau calculation. A running obsolete
    // request is terminated so quick input changes never queue expensive sums.
    if (workerRef.current?.busy) {
      workerRef.current.worker.terminate();
      workerRef.current = null;
    }
    if ((!diagram && !allowBraidOnly) || isCancelled) return;
    let client = workerRef.current;
    try {
      client ??= { worker: new Worker(new URL('./math.worker.ts', import.meta.url), { type: 'module' }), busy: false };
    } catch {
      setState({ diagram, braid, compareMatching, certificate, error: '无法启动代数计算线程。' });
      return;
    }
    workerRef.current = client;
    client.busy = true;
    const { worker } = client;
    worker.onmessage = ({ data }: MessageEvent<WorkerReply>) => {
      if (workerRef.current !== client || data.requestId !== requestId || sequence.current !== requestId) return;
      client.busy = false;
      setState({ diagram, braid, compareMatching, certificate, ...data.reply });
    };
    worker.onerror = () => {
      if (workerRef.current !== client || sequence.current !== requestId) return;
      worker.terminate();
      workerRef.current = null;
      setState({ diagram, braid, compareMatching, certificate, error: '无法启动代数计算线程。' });
    };
    worker.postMessage({ requestId, braid, diagram, compareMatching, certificate } satisfies WorkerRequest);
    return () => { sequence.current++; };
  }, [braid, diagram, isCancelled, compareMatching, certificate, allowBraidOnly]);
  const current = !isCancelled && state?.diagram === diagram && state?.braid === braid &&
    state.compareMatching === compareMatching && state.certificate === certificate ? state : undefined;
  return { ...current, alexander: current?.result?.alexander ?? current?.alexander,
    busy: Boolean((diagram || allowBraidOnly) && !isCancelled && !current), cancelled: isCancelled,
    cancel: () => setCancelled({ braid, diagram }), resume: () => setCancelled(undefined) };
}
