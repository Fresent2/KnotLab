import { ShieldCheck } from 'lucide-react';
import type { CertificateRequest } from '../use-certificate-verification';
import { LeanHelp } from './LeanHelp';

export function CertificateReceipt({ active, verify }: { active?: CertificateRequest; verify: () => void }) {
  const verdict = active?.verdict;
  const status = verdict?.status;
  return <div className="certificate-receipt">
    <span className={'status ' + (status === 'accepted' ? 'good' : status === 'rejected' ? 'bad' : '')} role="status">
      {status === 'accepted' ? 'Lean 已验证当前证书' : status === 'rejected' ? 'Lean 验证失败' :
        status === 'unavailable' ? 'Lean 验证器不可用' : active ? 'Lean 正在验证' : '当前证书尚未提交 Lean'}
    </span>
    {verdict && verdict.status !== 'accepted' && <p className="muted">{verdict.reason}</p>}
    <button type="button" className="button primary" disabled={Boolean(active && !verdict)} onClick={verify}>
      <ShieldCheck size={16} /> 用 Lean 核验当前证书
    </button>
    {status === 'unavailable' && <LeanHelp />}
  </div>;
}
