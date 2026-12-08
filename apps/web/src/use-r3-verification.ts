import { useEffect, useRef, useState } from 'react';
import { r3Theorem, type R3Certificate } from '../../../packages/certificate-engine/r3';

type Verdict = 'pending' | 'accepted' | 'rejected' | 'unavailable' | 'cancelled';
interface Receipt { certificate: R3Certificate; verdict: Verdict; reason?: string; stage?: string }

/** Both object intent and full certificate identity must survive until the reply. */
export function useR3Verification(certificate: R3Certificate | undefined) {
  const [receipt, setReceipt] = useState<Receipt>();
  const active = useRef<AbortController | null>(null);
  const sequence = useRef(0);
  useEffect(() => {
    sequence.current++;
    active.current?.abort();
    return () => { sequence.current++; active.current?.abort(); };
  }, [certificate]);
  const current = receipt?.certificate === certificate ? receipt : undefined;

  async function verify() {
    if (!certificate) return;
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    const request = ++sequence.current;
    setReceipt({ certificate, verdict: 'pending' });
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}api/verify-r3`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(certificate),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(20_000)]),
      });
      const reply = await response.json();
      if (controller.signal.aborted || request !== sequence.current) return;
      if (response.ok && reply.status === 'accepted' && reply.theorem === r3Theorem &&
        reply.inputKey === certificate.inputKey && reply.strands === 3) {
        setReceipt({ certificate, verdict: 'accepted' });
      } else if (reply.status === 'rejected') {
        setReceipt({ certificate, verdict: 'rejected', reason: String(reply.reason ?? ''), stage: reply.stage });
      } else setReceipt({ certificate, verdict: 'unavailable', reason: String(reply.reason ?? '没有取得匹配当前完整证书的本机回执。') });
    } catch {
      if (!controller.signal.aborted && request === sequence.current) {
        setReceipt({ certificate, verdict: 'unavailable', reason: '静态教学站不能运行本机 Lean；请在固定工具链构建后使用本机工作台。' });
      }
    }
  }
  function cancel() {
    sequence.current++;
    active.current?.abort();
    if (certificate) setReceipt({ certificate, verdict: 'cancelled' });
  }
  return { current, verify, cancel };
}
