import { useEffect, useMemo, useRef, useState } from 'react';
import { foxCertificateTheorem, makeDrawingFoxCertificate, type DrawingFoxCertificate } from '../../../packages/certificate-engine/fox';
import type { KnotDrawing } from '../../../packages/geometry-engine/drawing';
import type { FoxAlexanderResult } from '../../../packages/polynomial-engine/fox-alexander';

export type FoxReceiptStatus = 'pending' | 'accepted' | 'rejected' | 'unavailable' | 'cancelled';
interface Receipt {
  claim: DrawingFoxCertificate;
  status: FoxReceiptStatus;
  detail?: string;
  checkedAt?: string;
  stage?: 'transport' | 'lean';
}

/** Receipts belong to one immutable claim, with synchronous hiding and asynchronous cancellation. */
export function useDrawingFoxCertificate(drawing: KnotDrawing, inputKey: string | undefined, result: FoxAlexanderResult | undefined) {
  const prepared = useMemo(() => {
    if (!inputKey || !result) return {};
    try { return { claim: makeDrawingFoxCertificate(drawing, inputKey, result) }; }
    catch (error) { return { error: error instanceof Error ? error.message : '无法为当前输入构造 Fox 证书。' }; }
  }, [drawing, inputKey, result]);
  const claim = prepared.claim;
  const [receipt, setReceipt] = useState<Receipt>();
  const activeClaim = useRef(claim);
  activeClaim.current = claim;
  const request = useRef<AbortController | undefined>(undefined);
  const current = claim && receipt?.claim === claim ? receipt : undefined;

  useEffect(() => () => {
    request.current?.abort();
    request.current = undefined;
  }, [claim]);

  async function verify() {
    if (!claim) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const pending: Receipt = { claim, status: 'pending' };
    setReceipt(pending);
    const live = () => !controller.signal.aborted && request.current === controller && activeClaim.current === claim;
    let verdict: Receipt;
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}api/verify-fox`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(claim),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(20_000)]),
      });
      const reply: unknown = await response.json();
      if (!live()) return;
      if (typeof reply !== 'object' || reply === null) throw new Error('Invalid checker reply');
      const data = reply as Record<string, unknown>;
      if (response.ok && data.status === 'accepted' && data.theorem === foxCertificateTheorem && data.inputKey === claim.inputKey) {
        verdict = { claim, status: 'accepted', checkedAt: new Date().toISOString(), stage: 'lean' };
      } else if ((data.status === 'rejected' || data.status === 'unavailable') && typeof data.reason === 'string') {
        verdict = { claim, status: data.status, detail: data.reason,
          stage: data.stage === 'transport' || data.stage === 'lean' ? data.stage : undefined };
      } else throw new Error('Reply is not bound to this Fox claim');
    } catch {
      if (!live()) return;
      verdict = { claim, status: 'unavailable', detail: '未收到与当前输入一致的真实 Lean 回执。普通静态站没有本机检查器。' };
    }
    if (!live()) return;
    setReceipt(currentReceipt => currentReceipt === pending ? verdict : currentReceipt);
    request.current = undefined;
  }

  function cancel() {
    request.current?.abort();
    request.current = undefined;
    if (claim) setReceipt({ claim, status: 'cancelled' });
  }

  return { claim, error: prepared.error, receipt: current, verify, cancel };
}
