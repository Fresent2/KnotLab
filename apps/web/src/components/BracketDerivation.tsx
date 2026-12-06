import { ChevronLeft, ChevronRight } from 'lucide-react';
import { crossingSign, type Diagram } from '../../../../packages/knot-model/diagram';
import type { Braid } from '../../../../packages/knot-model/braid';
import { auditFor, type KnowledgeSection } from '../../../../packages/knowledge-engine/knowledge';
import type { BracketResult } from '../../../../packages/polynomial-engine/bracket';
import { SmoothingSketch } from './DiagramView';
import { MathText, Polynomial } from './MathText';
import { SmoothingReceipt } from './SmoothingReceipt';

const steps = ['平滑与数圈', '逐项相加', '交叉符号与 Writhe', '乘归一化因子', '换成变量 t'];
const choices = ['A', 'B'] as const;
const stateName = (state: BracketResult['states'][number]) => state.choices.join('') || '空状态';
const signedCoefficient = (value: string) => value.replace('-', '−');

export type DerivationProgress = { step: number; smoothingIndex: number; sumIndex: number; term?: number };
export const initialDerivation: DerivationProgress = { step: 0, smoothingIndex: 0, sumIndex: 0 };

export function visibleSmoothingIndex(progress: DerivationProgress): number | undefined {
  if (progress.step === 0) return progress.smoothingIndex;
  if (progress.step === 1) return progress.sumIndex;
}

const statements = [
  {
    formula: 'A^{a-b}\\delta^{k-1},\\qquad \\delta=-A^2-A^{-2}',
    declaration: 'KnotLab.PortDiagram.localSmoothing_partner',
    description: '在标准闭辫的四端口编号下，局部 A/B 配对与 Lean 平滑层一致。带前提的压缩定理说明何时能略去中继接缝并保留圈数。',
    related: 'KnotLab.PortDiagram.smoothedCircleCount_eq_annular',
  },
  {
    formula: '\\langle D\\rangle=\\sum_s A^{a(s)-b(s)}\\delta^{k(s)-1}',
    declaration: 'KnotLab.StateWiring.wiredBracket',
    description: 'Lean 的环带定义逐态取闭合接线图的圈数，再把所有贡献相加。对应定理要求正股数及合法的辫生成元。',
    related: 'KnotLab.AnnularBraid.bracket_eq_wiredBracket',
  },
  {
    formula: 'w(D)=\\sum_c\\operatorname{sign}(c)',
    declaration: 'KnotLab.TwoStrand.writhe',
    description: '这里的 Lean 定义对闭辫的有符号生成元取符号和。正负各贡献 +1 或 −1。图中的符号按定向的上穿和下穿方向读取。',
  },
  {
    formula: 'f_D(A)=(-A^3)^{-w(D)}\\langle D\\rangle',
    declaration: 'KnotLab.TwoStrand.normalization',
    description: 'Lean 在整数 Laurent 环中用符号与整数指数给出归一化因子。环带 Jones 定义把这个因子乘到 bracket 上。',
    related: 'KnotLab.AnnularBraid.jones',
  },
  {
    formula: 'A^m\\longmapsto t^{-m/4},\\qquad V(t)=f_D(t^{-1/4})',
    declaration: 'KnotLab.AnnularBraid.jones',
    description: 'Lean 的 Jones 定义保留 A 的整数指数。界面按数学约定把每个指数 m 写成 t 的 −m/4 次幂，系数照抄，链环的分数指数也精确保留。',
  },
];

function DerivationBasis({ step, matched, onLearn }: {
  step: number; matched: boolean; onLearn: (id: string, section?: KnowledgeSection) => void;
}) {
  const { formula, declaration, description, related } = statements[step];
  return <details className="derivation-basis" key={step}>
    <summary>公式与 Lean 依据</summary>
    <div className="derivation-equation"><MathText>{formula}</MathText></div>
    <p>{description}</p>
    <p className="muted">{matched
      ? '当前 XY 图已通过数值端口核对。平滑与逐项相加可将当前一项提交 Lean，核对闭辫接线、圈数和系数。'
      : '当前步骤使用此投影的组合图。下方闭辫声明供查阅，当前投影的逐端口对应未建立。'}</p>
    {[declaration, ...(related ? [related] : [])].map(name => <div className="derivation-declaration" key={name}>
      <div><code>{name}</code> <span className={auditFor(name) ? 'status good' : 'status'}>
        {auditFor(name) ? '已编译 · 公理审计通过' : '声明审计待生成'}
      </span></div>
      <button type="button" className="text-button" onClick={() => onLearn(name, 'source')}>在知识图谱查看声明</button>
    </div>)}
  </details>;
}

export function BracketDerivation({ braid, diagram, result, selected, select, progress, onChange, matched, onRead, onLearn,
  range = [0, steps.length - 1] }: {
  braid: Braid; diagram: Diagram; result: BracketResult; selected: number | null; select: (index: number) => void;
  progress: DerivationProgress; onChange: (progress: DerivationProgress) => void; matched: boolean;
  onRead?: () => void; onLearn: (id: string, section?: KnowledgeSection) => void; range?: readonly [number, number];
}) {
  const { step, smoothingIndex, sumIndex } = progress;
  const state = result.states[smoothingIndex];
  const addend = result.states[sumIndex];
  const crossing = selected === null ? undefined : diagram.crossings[selected];
  const as = (state.choices.length + state.aMinusB) / 2;
  const bs = state.choices.length - as;
  const signs = diagram.crossings.map(crossingSign);
  const previous = result.partialSums[sumIndex - 1] ?? [];
  const accumulated = result.partialSums[sumIndex];
  const traced = result.jones.find(([exponent]) => exponent === progress.term);
  const origin = traced && result.bracket.find(([exponent]) => exponent === traced[0] - result.normalization[0][0]);

  function smooth(choice: 'A' | 'B') {
    if (selected === null || !crossing) return;
    const place = 2 ** (state.choices.length - 1 - selected);
    const next = smoothingIndex + (choice === state.choices[selected] ? 0 : choice === 'B' ? place : -place);
    onChange({ ...progress, smoothingIndex: next });
  }

  return <section className="derivation-panel" aria-label="逐步推导">
    <header className="derivation-heading">
      <h2>{steps[step]}</h2><span className="muted">{step - range[0] + 1} / {range[1] - range[0] + 1}</span>
    </header>
    <div className="derivation-step" key={step}>
      {step === 0 && <>
        {crossing && selected !== null ? <>
          <p>选 C{selected + 1} 的接法。其余交叉保持当前选择。</p>
          <div className="local-smoothing" role="group" aria-label={`C${selected + 1} 的平滑接法`}>
            {choices.map(choice => <button key={choice} type="button" className={state.choices[selected] === choice ? 'active' : ''}
              aria-label={`${choice} 平滑`} aria-pressed={state.choices[selected] === choice} onClick={() => smooth(choice)}>
              <SmoothingSketch crossing={crossing} choice={choice} />{choice} 平滑
            </button>)}
          </div>
        </> : <p>{diagram.crossings.length ? '点选原图的一个交叉，试试两种接法。' : '图中没有交叉，直接数独立圆环。'}</p>}
        <dl className="derivation-values" aria-live="polite" aria-atomic="true">
          <div><dt>当前状态</dt><dd><code data-testid="smoothing-state">{stateName(state)}</code></dd></div>
          <div><dt>闭环数</dt><dd data-testid="smoothing-circle-count">{state.circles}</dd></div>
          <div><dt>本态贡献</dt><dd className="derivation-equation" data-testid="smoothing-contribution"><Polynomial terms={state.contribution} /></dd></div>
        </dl>
        <p>有 {as} 个 A、{bs} 个 B。第一个圈权重为 1，其余 {state.circles - 1} 个圈各乘一个 δ。</p>
        {state.circles > 1 && <p className="muted">点平滑图上的圈号，沿高亮的线走一圈。再点同一编号可恢复全图。</p>}
        <div className="derivation-equation"><MathText>{`A^{${as}-${bs}}\\,\\delta^{${state.circles}-1}`}</MathText></div>
      </>}
      {step === 1 && <>
        <p>每个状态贡献一项。加到同次幂时，把它们的系数相加。</p>
        <div className="derivation-items">
          <button disabled={sumIndex === 0} onClick={() => onChange({ ...progress, sumIndex: sumIndex - 1 })}>上一项</button>
          <span>第 {sumIndex + 1} / {result.states.length} 项 · <code>{stateName(addend)}</code></span>
          <button disabled={sumIndex + 1 === result.states.length} onClick={() => onChange({ ...progress, sumIndex: sumIndex + 1 })}>下一项</button>
        </div>
        <dl className="derivation-values" aria-live="polite" aria-atomic="true">
          <div><dt>之前的和</dt><dd className="derivation-equation"><Polynomial terms={previous} /></dd></div>
          <div><dt>加上本态</dt><dd className="derivation-equation"><Polynomial terms={addend.contribution} /></dd></div>
          <div><dt>{sumIndex + 1 === result.states.length ? 'Bracket' : '累加结果'}</dt>
            <dd className="derivation-equation" data-testid="bracket-running-sum"><Polynomial terms={accumulated} /></dd></div>
        </dl>
        <details className="derivation-coefficients"><summary>核对同次幂的系数</summary>
          <div className="table-scroll"><table className="data-table" aria-label="同次幂的系数相加">
            <thead><tr><th scope="col">幂</th><th scope="col">之前</th><th scope="col">本项</th><th scope="col">相加后</th></tr></thead>
            <tbody>{addend.contribution.map(([exponent, coefficient]) => <tr key={exponent}>
              <th scope="row"><Polynomial terms={[[exponent, '1']]} /></th>
              <td>{signedCoefficient(previous.find(([power]) => power === exponent)?.[1] ?? '0')}</td>
              <td>{signedCoefficient(coefficient)}</td>
              <td>{signedCoefficient(accumulated.find(([power]) => power === exponent)?.[1] ?? '0')}</td>
            </tr>)}</tbody>
          </table></div>
        </details>
        {result.states.length <= 16 && <div className="derivation-state-list" role="group" aria-label="全部平滑状态">
          {result.states.map((entry, index) => <button type="button" key={index} aria-pressed={index === sumIndex}
            onClick={() => onChange({ ...progress, sumIndex: index })}>{stateName(entry)}</button>)}
        </div>}
      </>}
      {step === 2 && <>
        <p>点一个符号，在原图中找到这处交叉。把所有符号相加。</p>
        <div className="derivation-state-list" role="group" aria-label="交叉符号">
          {signs.map((sign, index) => <button type="button" key={index} aria-pressed={selected === index}
            onClick={() => select(index)}>C{index + 1} {sign === 1 ? '+1' : '−1'}</button>)}
        </div>
        <div className="derivation-equation" data-testid="guided-writhe"><MathText>{
          `w(D)=${signs.length ? signs.map(sign => sign === 1 ? '1' : '(-1)').join('+') + '=' : ''}${result.writhe}`
        }</MathText></div>
      </>}
      {step === 3 && <>
        <p>把刚得到的 bracket 乘以由 Writhe 决定的单项式。每一项都乘同一个因子。</p>
        <dl className="derivation-values">
          <div><dt>Bracket</dt><dd className="derivation-equation"><Polynomial terms={result.bracket} /></dd></div>
          <div><dt>归一化因子</dt><dd className="derivation-equation" data-testid="normalization-factor"><Polynomial terms={result.normalization} /></dd></div>
          <div><dt>归一化后的 A 式</dt><dd className="derivation-equation" data-testid="normalized-jones-a"><Polynomial terms={result.jones} /></dd></div>
        </dl>
        <div className="derivation-equation"><MathText>{`(-A^3)^{-(${result.writhe})}`}</MathText></div>
      </>}
      {step === 4 && <>
        <p>把各项的 A 指数乘以 −1/4，得到对应的 t 指数。</p>
        <div className="derivation-exponents" role="group" aria-label="逐项换元">
          {result.jones.map(term => <button key={term[0]} type="button" aria-pressed={progress.term === term[0]}
            onClick={() => onChange({ ...progress, term: term[0] })}>
            <Polynomial terms={[term]} /> <span aria-hidden="true">→</span> <Polynomial terms={[term]} jones />
          </button>)}
        </div>
        {traced && origin && <dl className="derivation-values" data-testid="jones-term-trace" aria-label="选中项的来路">
          <div><dt>Bracket 原项</dt><dd><Polynomial terms={[origin]} /></dd></div>
          <div><dt>乘校正因子</dt><dd><Polynomial terms={result.normalization} /></dd></div>
          <div><dt>归一化后的 A 项</dt><dd><Polynomial terms={[traced]} /></dd></div>
          <div><dt>换元后的 t 项</dt><dd><Polynomial terms={[traced]} jones /></dd></div>
        </dl>}
        <dl className="derivation-values"><div><dt>Jones <MathText>{'V(t)'}</MathText></dt>
          <dd className="derivation-equation" data-testid="guided-jones"><Polynomial terms={result.jones} jones /></dd></div></dl>
      </>}
      <DerivationBasis step={step} matched={matched} onLearn={onLearn} />
      {step < 2 && (matched
        ? <SmoothingReceipt key={(step === 0 ? state : addend).choices.join('')} braid={braid} diagram={diagram}
            state={step === 0 ? state : addend} onLearn={() => onLearn('smoothing-state-check', 'proof')} />
        : <p className="muted">当前投影的平滑由组合算法计算。选用已逐端口核对的 XY 图可提交单态 Lean 核验。</p>)}
      {onRead && <button type="button" className="text-button" onClick={onRead}>读这一步的中文讲解</button>}
    </div>
    <nav className="derivation-navigation" aria-label="推导步骤">
      <button type="button" disabled={step === range[0]} onClick={() => onChange({ ...progress, step: step - 1 })}><ChevronLeft size={15} /> 上一步</button>
      <button type="button" className="primary" disabled={step === range[1]} onClick={() => onChange({ ...progress, step: step + 1 })}>下一步 <ChevronRight size={15} /></button>
    </nav>
  </section>;
}
