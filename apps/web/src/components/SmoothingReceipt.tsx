import { ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { smoothingTheorem, type SmoothingClaim } from '../../../../packages/certificate-engine/smoothing';
import type { Braid } from '../../../../packages/knot-model/braid';
import type { Diagram } from '../../../../packages/knot-model/diagram';
import type { StateTerm } from '../../../../packages/polynomial-engine/bracket';
import { LeanHelp } from './LeanHelp';

type Verdict = 'pending' | 'accepted' | 'rejected' | 'unavailable';

export function SmoothingReceipt({ braid, diagram, state, onLearn }: { braid: Braid; diagram: Diagram; state: StateTerm; onLearn: () => void }) {
  const claim = useMemo<SmoothingClaim>(() => ({
    kind: 'bracket.state', version: 1, braid, diagram,
    choices: state.choices, circles: state.circles, contribution: state.contribution,
  }), [braid, diagram, state]);
  const [receipt, setReceipt] = useState<{ claim: SmoothingClaim; verdict: Verdict; detail?: string }>();
  const status = receipt?.claim === claim ? receipt.verdict : undefined;
  const active = useRef<AbortController>(null);
  useEffect(() => () => active.current?.abort(), [claim]);

  async function verify() {
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    setReceipt({ claim, verdict: 'pending' });
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}api/verify-smoothing`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(claim),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(20_000)]),
      });
      const reply = await response.json();
      if (controller.signal.aborted) return;
      if (response.ok && reply.status === 'accepted' && reply.theorem === smoothingTheorem && reply.circles === claim.circles) {
        setReceipt({ claim, verdict: 'accepted' });
      } else if (reply.status === 'rejected') {
        setReceipt({ claim, verdict: 'rejected' });
      } else {
        setReceipt({ claim, verdict: 'unavailable', detail: typeof reply.reason === 'string' ? reply.reason : undefined });
      }
    } catch {
      if (!controller.signal.aborted) setReceipt({ claim, verdict: 'unavailable' });
    }
  }

  return <section className="smoothing-receipt" aria-label="当前平滑态 Lean 核验">
    <div className="verification-row">
      <button type="button" onClick={verify} disabled={status === 'pending'}>
        <ShieldCheck size={15} /> 用 Lean 核验本态
      </button>
      <span role="status" className={'status ' + (status === 'accepted' ? 'good' : status === 'rejected' ? 'bad' : '')}>
        {status === 'accepted' ? 'Lean 已核验当前平滑态' : status === 'pending' ? 'Lean 正在核验本态' :
          status === 'rejected' ? 'Lean 拒绝本态' : status === 'unavailable' ? '本机 Lean 核验不可用' : '本态尚未提交 Lean'}
      </span>
    </div>
    <p className="muted">
      {status === 'rejected' ? '本机检查器拒绝了提交的端口图、A/B 选择、圈数或贡献。' :
        status === 'unavailable' ? (receipt?.detail ?? '请检查本机工作台与已构建的 Lean 检查器。') :
          '核验当前完整的 A/B 选择、弧接线、圈数和这一项的 Laurent 系数。'}
    </p>
    {status === 'accepted' && <button type="button" className="text-button" onClick={onLearn}>查看本态回执的 Lean 证明</button>}
    {status === 'unavailable' && <LeanHelp />}
  </section>;
}
