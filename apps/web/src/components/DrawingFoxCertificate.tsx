import { Download, ShieldCheck, X } from 'lucide-react';
import { FOX_CERTIFICATE_CROSSINGS, foxCertificateTheorem } from '../../../../packages/certificate-engine/fox';
import type { KnotDrawing } from '../../../../packages/geometry-engine/drawing';
import type { FoxAlexanderResult } from '../../../../packages/polynomial-engine/fox-alexander';
import { useDrawingFoxCertificate } from '../use-drawing-fox-certificate';
import { FoxCoefficientExperiment } from './FoxCoefficientExperiment';
import { LeanHelp } from './LeanHelp';
import { MathText, Polynomial } from './MathText';
import './fox-certificate.css';

export function DrawingFoxCertificate({ drawing, inputKey, result, allowTamper = false }: {
  allowTamper?: boolean; drawing: KnotDrawing; inputKey: string | undefined; result: FoxAlexanderResult | undefined;
}) {
  const { claim, error, receipt, verify, cancel } = useDrawingFoxCertificate(drawing, inputKey, result);
  const status = receipt?.status;
  function download() {
    if (!claim) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(claim, null, 2) + '\n'], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = 'KnotLab-Fox-certificate.json'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <section className="drawing-fox-certificate" aria-label="当前绘图 Fox 计算证书">
    <h3>核验这一次 Fox 计算</h3>
    <p>将当前有向图、生成弧、关系字及完整计算交给本机 Lean。修改几何、方向或交叉后，旧回执立即撤下。</p>
    <div className="verification-row">
      <button type="button" onClick={verify} disabled={!claim || status === 'pending'}><ShieldCheck size={15} /> 用 Lean 核验当前 Fox 计算</button>
      {status === 'pending' && <button type="button" onClick={cancel} aria-label="取消 Fox 证书核验"><X size={15} /> 取消</button>}
      <span role="status" data-testid="drawing-fox-certificate-status" className={'status ' + (status === 'accepted' ? 'good' : status === 'rejected' ? 'bad' : '')}>
        {status === 'accepted' ? 'Lean 已核验当前 Fox 计算' : status === 'pending' ? 'Lean 正在核验当前 Fox 计算' :
          status === 'rejected' ? '当前 Fox 证书被拒绝' : status === 'unavailable' ? '本机 Fox 核验不可用' :
            status === 'cancelled' ? '已取消 Fox 核验' : '当前 Fox 计算尚未提交 Lean'}
      </span>
    </div>
    {error && <p className="muted" data-testid="drawing-fox-certificate-limit">{error}</p>}
    {!result && !error && <p className="muted">先运行当前图的精确计算，再提交证书。当前证书限单分支、最多 {FOX_CERTIFICATE_CROSSINGS} 个交叉。</p>}
    {receipt?.detail && <p className="muted">{receipt.stage === 'transport' ? '传输与当前输入核对：' : ''}{receipt.detail}</p>}
    {status === 'unavailable' && <LeanHelp />}
    {claim && <details>
      <summary>证书内容与证明范围</summary>
      <p>证书绑定几何控制点、方向、完整四端口接线及上下穿选择；还提交每个生成弧、关系字、Fox 前缀贡献、矩阵、删除的行列、原始行列式与规范单位。</p>
      <p>版本 1 固定删除最后关系行和最后生成元列。当前余子式为 <Polynomial terms={claim.raw} variable="t" />，单位为 <Polynomial terms={[[claim.unit.shift, String(claim.unit.sign)]]} variable="t" />，相乘得到 <Polynomial terms={claim.normalized} variable="t" />。</p>
      <p>可靠性定理证明接受的字列表产生提交的 Fox 矩阵和所选余子式。Lean 使用独立的精确行列式核验；计算账本的子集动态规划与此检查器是两条算法路径。</p>
      <p>鼠标几何到组合图的提取仍由有容差的数值算法检查；完整 Alexander 拓扑不变性与 Wirtinger 余子式定理尚未由这份回执覆盖。规范条件 <MathText>{String.raw`\Delta(t)=\Delta(t^{-1}),\quad\Delta(1)=1`}</MathText> 也不替代这些拓扑论证。</p>
      <p>检查器定理：<code>{foxCertificateTheorem}</code></p>
      {receipt?.checkedAt && <p>实际接受时间（本地）：<time dateTime={receipt.checkedAt}>{new Date(receipt.checkedAt).toLocaleString('zh-CN', { hour12: false, timeZoneName: 'short' })}</time></p>}
      <button type="button" onClick={download}><Download size={15} /> 下载当前 Fox 证书 JSON</button>
      <p className="muted">下载的是可重新提交的计算主张；文件中不保存可被信任的接受标记。</p>
      <a href="#theorem/fox-certificate-soundness">阅读本检查器的自然语言证明、Lean 源码与审计</a>
    </details>}
    {allowTamper&&claim&&<FoxCoefficientExperiment claim={claim} originalAccepted={status==='accepted'}/>}
  </section>;
}
