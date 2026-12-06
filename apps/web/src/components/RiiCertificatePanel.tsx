import { useMemo } from 'react';
import { Download, FlaskConical, ShieldCheck } from 'lucide-react';
import { checkCertificate } from '../../../../packages/certificate-engine/r2';
import { diagramFromBraid } from '../../../../packages/diagram-engine/diagram';
import { auditFor, type KnowledgeSection } from '../../../../packages/knowledge-engine/knowledge';
import { Laurent } from '../../../../packages/math-core/laurent';
import { useCalculation } from '../use-calculation';
import type { CertificateRequest, Evidence } from '../use-certificate-verification';
import { CertificateReceipt } from './CertificateReceipt';
import { MathText, Polynomial } from './MathText';

const emptyBraid = { strands: 1, word: [] };

export function RiiCertificatePanel({ evidence, active, verify, onLearn, onDownload, onHistory }: {
  evidence: Evidence; active?: CertificateRequest; verify: () => void;
  onLearn: (id: string, section?: KnowledgeSection) => void; onDownload: (name: string, value: unknown) => void;
  onHistory: () => void;
}) {
  const local = useMemo(() => checkCertificate(evidence.value), [evidence]);
  const certificate = local.accepted ? local.certificate : undefined;
  const beforeDiagram = useMemo(() => certificate && diagramFromBraid(certificate.before), [certificate]);
  const afterDiagram = useMemo(() => certificate && diagramFromBraid(certificate.after), [certificate]);
  const before = useCalculation(certificate?.before ?? emptyBraid, beforeDiagram, true, certificate);
  const after = useCalculation(certificate?.after ?? emptyBraid, afterDiagram, true);
  const annularAudit = auditFor('KnotLab.AnnularBraid.invariants_of_check');
  const accepted = annularAudit && certificate && active?.target === evidence &&
    active.verdict?.status === 'accepted' && active.verdict.strands === certificate.before.strands;
  const windowClosure = before.result?.windowClosure;
  const [short, long] = certificate?.move.kind === 'r2.remove' ? [after.result, before.result] : [before.result, after.result];
  const windowAgreement = windowClosure && short && long &&
    Laurent.fromJSON(windowClosure.through).equals(Laurent.fromJSON(short.bracket.bracket)) &&
    Laurent.fromJSON(windowClosure.inversePair).equals(Laurent.fromJSON(long.bracket.bracket));
  const matchingAgreement = [before.result, after.result].every(result => result?.matchingBracket &&
    Laurent.fromJSON(result.matchingBracket).equals(Laurent.fromJSON(result.bracket.bracket)));

  return <>
    <section className="lab-section certificate-card">
      <div className="section-title"><div><ShieldCheck size={19} /><h4>本次证书</h4></div>
        <button onClick={() => onDownload('knotlab-certificate.json', evidence.value)}><Download size={15} /> 导出证书</button>
      </div>
      <div className="verification-row">
        <strong>{evidence.title}</strong>
        <span className={'status ' + (local.accepted ? 'good' : 'bad')}>{local.accepted ? '组合算法检查通过' : '组合算法验证失败'}</span>
      </div>
      {!local.accepted && <p className="error-text">{local.reason}</p>}
      {certificate && <p>位置 {certificate.move.offset}，相邻股 {certificate.move.boundary.inner} 与 {certificate.move.boundary.outer}，
        有向窗口 <MathText>{`\\left(\\sigma_{${Math.abs(certificate.move.generator)}}^{${Math.sign(certificate.move.generator)}},\\sigma_{${Math.abs(certificate.move.generator)}}^{${-Math.sign(certificate.move.generator)}}\\right)`}</MathText>。</p>}
      <CertificateReceipt active={active} verify={verify} />
      {accepted && <p role="status">当前 {certificate.before.strands} 股证书已通过 Lean 检查，满足环带闭包定理的条件。</p>}
      <details className="json-details"><summary>证书 JSON</summary><pre>{JSON.stringify(evidence.value, null, 2)}</pre></details>
      <div className="node-links">
        <button onClick={() => onLearn('certificate-sound', 'proof')}>读证书可靠性的证明</button>
        <button onClick={() => onLearn('r2-annular', 'proof')}>读闭辫的 RII 多项式不变性</button>
        <button onClick={onHistory}>返回操作历史</button>
      </div>
    </section>
    {certificate && <section className="lab-section">
      <div className="section-title"><div><FlaskConical size={18} /><h3>变换前后 · 独立态求和</h3></div></div>
      {before.result && after.result ? <>
        <div className="table-scroll"><table className="data-table comparison"><thead><tr><th></th><th>变换前</th><th>变换后</th></tr></thead>
          <tbody><tr><th>交叉数</th><td>{certificate.before.word.length}</td><td>{certificate.after.word.length}</td></tr>
            <tr><th>Writhe</th><td>{before.result.bracket.writhe}</td><td>{after.result.bracket.writhe}</td></tr>
            <tr><th>Bracket</th><td><Polynomial terms={before.result.bracket.bracket} /></td><td><Polynomial terms={after.result.bracket.bracket} /></td></tr>
            <tr><th>Jones</th><td><Polynomial terms={before.result.bracket.jones} jones /></td><td><Polynomial terms={after.result.bracket.jones} jones /></td></tr></tbody></table></div>
        <p className="muted">计算比较：{Laurent.fromJSON(before.result.bracket.bracket).equals(Laurent.fromJSON(after.result.bracket.bracket)) &&
          Laurent.fromJSON(before.result.bracket.jones).equals(Laurent.fromJSON(after.result.bracket.jones)) ? '两个多项式均一致' : '计算结果存在差异'}。</p>
        <p className={matchingAgreement ? 'muted' : 'error-text'}>{matchingAgreement
          ? '算法交叉核对通过。变换两侧的边界配对算法各自与整图态求和一致。'
          : '算法交叉核对发现差异。边界配对算法与整图态求和结果不一致。'}</p>
        {windowClosure && <details>
          <summary>四端局部窗口的闭包计算</summary>
          <p>沿证书位置切开环带，仅闭合窗口以外的股。用同一个外部展开计算各局部配对的闭包值。</p>
          <table className="data-table" aria-label="四端窗口的闭包值">
            <thead><tr><th>窗口内展开</th><th>与外部配对闭合的 bracket</th></tr></thead>
            <tbody>
              <tr><td>贯通配对 I</td><td><Polynomial terms={windowClosure.through} /></td></tr>
              <tr><td>回接配对 E</td><td><Polynomial terms={windowClosure.turn} /></td></tr>
              <tr><td>逆交叉对</td><td><Polynomial terms={windowClosure.inversePair} /></td></tr>
            </tbody>
          </table>
          <p className={windowAgreement ? 'muted' : 'error-text'}>{windowAgreement
            ? '窗外分解与整图态求和分别一致。'
            : '窗外分解与整图态求和存在差异。'}</p>
        </details>}
      </> : <p>{before.error ?? after.error ?? '正在计算两侧的精确多项式…'}</p>}
    </section>}
  </>;
}
