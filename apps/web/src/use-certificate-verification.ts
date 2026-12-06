import { useEffect, useRef, useState } from 'react';

export interface Evidence { title: string; value: unknown }
type Verdict = { status: 'accepted'; theorem: string; strands?: number } | { status: 'rejected' | 'unavailable'; reason: string };
export interface CertificateRequest { target: Evidence; verdict?: Verdict }

export function useCertificateVerification(evidence?: Evidence) {
  const [live, setLive] = useState<CertificateRequest>();
  const request = useRef<AbortController | null>(null);
  const active = live?.target === evidence ? live : undefined;

  useEffect(() => {
    setLive(undefined);
    return () => {
      request.current?.abort();
      request.current = null;
    };
  }, [evidence]);

  async function verify() {
    if (!evidence) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const pending: CertificateRequest = { target: evidence };
    setLive(pending);
    let verdict: Verdict;
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}api/verify-certificate`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(evidence.value), signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]) });
      const result = await response.json();
      if (controller.signal.aborted) return;
      if (result.status === 'accepted' && response.ok && result.theorem === 'KnotLab.Certificate.check_sound') {
        verdict = { status: result.status, theorem: result.theorem, strands: result.strands };
      } else if ((result.status === 'rejected' || result.status === 'unavailable') && typeof result.reason === 'string') {
        verdict = { status: result.status, reason: result.reason };
      } else throw new Error('Unexpected Lean verification response');
    } catch {
      if (controller.signal.aborted) return;
      verdict = { status: 'unavailable', reason: '无法连接本机 Lean 验证接口。' };
    }
    setLive(current => current === pending ? { ...pending, verdict } : current);
  }

  return { active, verify };
}
