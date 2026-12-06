import { useMemo, useRef, useState } from 'react';
import { Download, ShieldCheck } from 'lucide-react';
import { makeR3Certificate, r3InputKey, r3Theorem, r3Windows, R3_HEIGHT_TYPES, type R3Certificate } from '../../../../packages/certificate-engine/r3';
import type { SmoothingClaim } from '../../../../packages/certificate-engine/smoothing';
import type { Braid } from '../../../../packages/knot-model/braid';
import { diagramFromBraid } from '../../../../packages/diagram-engine/diagram';
import { auditFor, type KnowledgeSection } from '../../../../packages/knowledge-engine/knowledge';
import { useCalculation } from '../use-calculation';
import { useR3Verification } from '../use-r3-verification';
import { LeanHelp } from './LeanHelp';
import { LeanSource } from './LeanSource';
import { Polynomial } from './MathText';

const emptyBraid: Braid = { strands: 3, word: [] };

export function RiiiCertificatePanel({ braid, onApply, onLearn, onDownload }: {
  braid: Braid;
  onApply: (after: Braid) => void;
  onLearn: (id: string, section?: KnowledgeSection) => void;
  onDownload: (name: string, value: unknown) => void;
}) {
  const windows = useMemo(() => r3Windows(braid), [braid]);
  const [selection, setSelection] = useState<{ braid: Braid; index: number }>();
  const index = selection?.braid === braid ? selection.index : 0;
  const window = windows[index];
  const beforeDiagram = useMemo(() => window && diagramFromBraid(window.before), [window]);
  const afterDiagram = useMemo(() => window && diagramFromBraid(window.after), [window]);
  const before = useCalculation(window?.before ?? emptyBraid, beforeDiagram);
  const after = useCalculation(window?.after ?? emptyBraid, afterDiagram);
  const [intentNumber, setIntentNumber] = useState(0);
  const [edit, setEdit] = useState<{ window: typeof window; changed: boolean }>();
  const changed = Boolean(edit && edit.window === window && edit.changed);
  const session = useRef(crypto.randomUUID());
  const serial = useRef(0);
  const intent = useMemo(() => `${session.current}:${++serial.current}:${intentNumber}`, [braid, window, intentNumber]);
  const generated = useMemo((): { certificate?: R3Certificate; error?: string } => {
    if (!window || !beforeDiagram || !afterDiagram || !before.result || !after.result) return {};
    const b = before.result.bracket.states[0];
    const a = after.result.bracket.states[0];
    const beforeState: SmoothingClaim = { kind: 'bracket.state', version: 1, braid: window.before, diagram: beforeDiagram,
      choices: b.choices, circles: b.circles, contribution: b.contribution };
    const afterState: SmoothingClaim = { kind: 'bracket.state', version: 1, braid: window.after, diagram: afterDiagram,
      choices: a.choices, circles: a.circles, contribution: a.contribution };
    try {
      const certificate = makeR3Certificate(window, beforeState, afterState, intent);
      if (!changed) return { certificate };
      const altered = structuredClone(certificate);
      const [exponent, coefficient] = altered.beforeState.contribution[0];
      altered.beforeState.contribution = [[exponent, (-BigInt(coefficient)).toString()], ...altered.beforeState.contribution.slice(1)];
      altered.intent += ':changed-coefficient';
      altered.inputKey = r3InputKey(altered);
      return { certificate: altered };
    } catch (error) { return { error: String(error) }; }
  }, [window, beforeDiagram, afterDiagram, before.result, after.result, intent, changed]);
  const certificate = generated.certificate;
  const { current, verify, cancel } = useR3Verification(certificate);
  const audit = auditFor(r3Theorem);
  const accepted = current?.verdict === 'accepted';
  const status = accepted ? 'Lean 已核验当前三股 RIII 证书' : current?.verdict === 'pending' ? 'Lean 正在核验当前 RIII 证书' :
    current?.verdict === 'rejected' ? 'Lean 拒绝当前 RIII 证书' : current?.verdict === 'unavailable' ? '本机 RIII 核验不可用' :
      current?.verdict === 'cancelled' ? 'RIII 核验已取消' : '当前 RIII 证书尚未提交 Lean';

  return <section className="lab-section certificate-card" aria-label="当前 RIII 证书">
    <div className="section-title"><div><ShieldCheck size={19} /><h3>三股闭辫 · 当前 RIII 窗口</h3></div></div>
    <p>恰好三股、最多 12 个交叉；连续三个交叉必须来自同一个严格高度次序，窗外完整辫词保持相同。
      核验结论是当前有限环带接线的全部平滑态总和相等。一般平面图 RIII 的局部盘识别仍未形式化。</p>
    {!window ? <p role="status">{braid.strands !== 3 ? '当前不是三股闭辫。请在辫词编辑器设为三股。' :
      '当前没有可认证的连续 RIII 窗口。例如正型窗口为 1, 2, 1；交替正负的循环高度不合法。'}</p> : <>
      <label>当前连续窗口<select aria-label="RIII 连续窗口" value={index} onChange={event => {
        setSelection({ braid, index: Number(event.target.value) });
      }}>{windows.map((item, i) => <option value={i} key={i}>位置 {item.move.offset} · {R3_HEIGHT_TYPES[item.move.heightType].name} · {item.move.reverse ? '右到左' : '左到右'}</option>)}</select></label>
      <div className="table-scroll"><table className="data-table" aria-label="RIII 完整输入及窗口身份"><tbody>
        <tr><th>完整变换前词</th><td><code>{JSON.stringify(window.before.word)}</code></td></tr>
        <tr><th>完整变换后词</th><td><code>{JSON.stringify(window.after.word)}</code></td></tr>
        <tr><th>窗口原始股身份（零起点）</th><td>{window.move.strandIds.join(', ')}</td></tr>
        <tr><th>入窗位置的高度（2 最高）</th><td>{window.move.heights.join(', ')}</td></tr>
        <tr><th>同一个前缀 / 后缀</th><td><code>{JSON.stringify(window.before.word.slice(0, window.move.offset))} / {JSON.stringify(window.before.word.slice(window.move.offset + 3))}</code></td></tr>
      </tbody></table></div>
      {before.busy || after.busy ? <p role="status">Worker 正在计算两侧完整态和及附带态账本…</p> : null}
      {(generated.error || before.error || after.error) && <p className="error-text">{generated.error || before.error || after.error}</p>}
      {certificate && <>
        <p className="muted">提交身份包含完整前后输入、窗口、两个态账本与本次意图。更换输入或窗口立即撤下旧回执。</p>
        <div className="verification-row">
          <button onClick={verify} disabled={current?.verdict === 'pending'}><ShieldCheck size={15} />用 Lean 核验当前 RIII 证书</button>
          <button onClick={cancel} disabled={current?.verdict !== 'pending'}>取消 RIII 核验</button>
          <span role="status" className={'status ' + (accepted ? 'good' : current?.verdict === 'rejected' ? 'bad' : '')}>{status}</span>
        </div>
        {current?.reason && <p className={current.verdict === 'rejected' ? 'error-text' : 'muted'}>{current.stage === 'lean' ? '原生 Lean 检查器：' : ''}{current.reason}</p>}
        {current?.verdict === 'unavailable' && <LeanHelp />}
        <div className="node-links">
          <button disabled={!accepted || changed} onClick={() => onApply(window.after)}>应用已核验 RIII</button>
          <button onClick={() => { setEdit({ window, changed: !changed }); setIntentNumber(n => n + 1); }}>{changed ? '恢复真实态账本' : '改动前态系数'}</button>
          <button onClick={() => setIntentNumber(n => n + 1)}>重新绑定当前输入</button>
          <button onClick={() => onDownload('knotlab-r3-certificate.json', certificate)}><Download size={15} />导出当前 RIII 证书</button>
        </div>
        {changed && <p className="error-text">拒绝实验：前态的首个非零系数已取相反数。请提交本机 Lean，观察真实拒绝；窗口本身未改。</p>}
        <details><summary>两侧完整 A/B 态、圈数与贡献</summary>
          <p>下面各取全 A 态，分别核验真实端口接线。它们不是 RIII 的逐态一一对应；RIII 等式连接的是全部态的和。</p>
          <div className="table-scroll"><table className="data-table"><thead><tr><th>侧</th><th>完整选择</th><th>圈数</th><th>贡献</th></tr></thead><tbody>
            {[['前', certificate.beforeState], ['后', certificate.afterState]].map(([side, state]) => {
              const claim = state as SmoothingClaim;
              return <tr key={String(side)}><th>{String(side)}</th><td>{claim.choices.join('')}</td><td>{claim.circles}</td><td><Polynomial terms={claim.contribution} /></td></tr>;
            })}
          </tbody></table></div>
        </details>
        {before.result && after.result && <details><summary>独立 Worker 全态和比较</summary>
          <div className="table-scroll"><table className="data-table"><tbody>
            <tr><th>变换前 bracket</th><td><Polynomial terms={before.result.bracket.bracket} /></td></tr>
            <tr><th>变换后 bracket</th><td><Polynomial terms={after.result.bracket.bracket} /></td></tr>
          </tbody></table></div><p>这个数值比较用于复核；窗口是否合法由完整词与高度条件决定。</p>
        </details>}
        <details className="json-details"><summary>当前证书 JSON 与输入身份</summary><pre>{JSON.stringify(certificate, null, 2)}</pre></details>
      </>}
    </>}
    <details><summary>真实 Lean 声明、类型、公理与证明正文</summary>
      <p><code>{r3Theorem}</code></p>
      {audit ? <><div className="table-scroll"><pre>{audit.type}</pre></div><p>公理审计：{audit.axioms.join(', ') || '无公理'}。</p></> : <p>本次声明的正式审计导出尚未载入。</p>}
      <LeanSource name={r3Theorem} />
      <p>证明使用 SixPortLayers.wiredBracket_context_r3；具体六端接线与圈数来自 SixPort / PortDiagram。附带态的语义由 SmoothingCheck.check_sound 单独保证。</p>
      <ol>
        <li>从接受拆出版本、预算、原始完整输入与两份态检查条件。
          <button className="text-button" onClick={() => onLearn('KnotLab.R3Check.Header', 'source')}>定义 Header</button></li>
        <li>从真实 before 词取共同前后缀，逐字核对 after、三股身份和严格高度。
          <button className="text-button" onClick={() => onLearn('KnotLab.R3Check.checkCore_sound', 'source')}>引理 checkCore_sound</button></li>
        <li>调用具体六端接线的六种高度恒等式，放回同一个窗外。
          <button className="text-button" onClick={() => onLearn('KnotLab.SixPortLayers.wiredBracket_context_r3', 'source')}>引理 wiredBracket_context_r3</button></li>
        <li>将类型化词与原始完整输入逐字识别，得到提交对象本身的 bracket 相等。
          <button className="text-button" onClick={() => onLearn('KnotLab.R3Check.bracket_of_check', 'source')}>结论 bracket_of_check</button></li>
      </ol>
      <button onClick={() => onLearn(r3Theorem, 'source')}>打开当前检查器声明与自动依赖</button>
      <button onClick={() => onLearn('braid-r3', 'proof')}>返回 RIII 命题及证明范围</button>
      <button onClick={() => onLearn('smoothing-state-check', 'proof')}>追溯单态检查器</button>
    </details>
  </section>;
}
