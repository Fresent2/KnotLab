import { BookOpen, ChartNoAxesColumnIncreasing, Crosshair, Fingerprint, PanelRightClose, ScanLine } from 'lucide-react';
import { countCircles, pdCode, writhe } from '../../../../packages/diagram-engine/diagram';
import type { Braid } from '../../../../packages/knot-model/braid';
import { crossingSign, type Diagram } from '../../../../packages/knot-model/diagram';
import type { Calculation } from '../math.worker';
import { MathText, Polynomial } from './MathText';

export function Inspector({ braid, diagram, calculation, selected, busy, onSelect, onAlgebra, onLearn, onClose }: {
  braid: Braid; diagram?: Diagram; calculation?: Calculation; selected: number | null; busy: boolean;
  onSelect: (index: number) => void; onAlgebra: () => void; onLearn: (id: string) => void; onClose: () => void;
}) {
  const pd = diagram ? pdCode(diagram) : [];
  const crossing = diagram && selected !== null ? diagram.crossings[selected] : undefined;
  return <aside className="inspector" aria-label="数学检查器">
    <div className="pane-heading"><Fingerprint size={16} /><h2>数学检查器</h2><button className="icon-button" aria-label="折叠数学检查器" onClick={onClose}><PanelRightClose size={16} /></button></div>
    <div className="inspector-body">
      <div className="metric-strip">
        <div><strong data-testid="crossing-count">{diagram?.crossings.length ?? '—'}</strong><small>交叉</small></div>
        <div><strong>{diagram ? countCircles(diagram) : '—'}</strong><small>分支</small></div>
        <div><strong>{diagram ? writhe(diagram) : '—'}</strong><small>Writhe</small></div>
      </div>
      <section className="inspector-section">
        <div className="mini-title"><ScanLine size={15} /><h3>组合编码</h3><button className="icon-button" aria-label="了解 PD 编码" onClick={() => onLearn('pd')}><BookOpen size={14} /></button></div>
        <div className="braid-word"><small>{braid.strands} 股辫</small><code data-testid="braid-word">[{braid.word.join(', ')}]</code></div>
        <details open>
          <summary>PD code</summary>
          {pd.length > 0 ? <div className="pd-list" data-testid="pd-code">{pd.map((tuple, index) => <button className={selected === index ? 'active' : ''} key={index} onClick={() => onSelect(index)}>
            <span>C{index + 1}</span><code>[{tuple.join(', ')}]</code><small>{diagram && crossingSign(diagram.crossings[index]) > 0 ? '+' : '−'}</small>
          </button>)}</div> : <p className="muted">{diagram ? `${diagram.isolatedCircles} 个独立圆环，PD 元组为空。` : '等待有效投影。'}</p>}
        </details>
        {crossing && selected !== null && <div className="selected-info">
          <Crosshair size={14} /><div><strong>C{selected + 1} · {crossingSign(crossing) > 0 ? '正交叉' : '负交叉'}</strong>
            <span>下穿弧 a{pd[selected][0]}、a{pd[selected][2]}<br />上穿弧 a{pd[selected][1]}、a{pd[selected][3]}</span></div>
        </div>}
      </section>
      <section className="inspector-section invariant-section">
        <div className="mini-title"><ChartNoAxesColumnIncreasing size={16} /><h3>多项式不变量</h3></div>
        {calculation ? <dl className="polynomial-list">
          <div><dt>Jones <MathText>{'V(t)'}</MathText></dt><dd data-testid="jones-polynomial"><Polynomial terms={calculation.bracket.jones} jones /></dd></div>
          <div><dt>Kauffman bracket</dt><dd><Polynomial terms={calculation.bracket.bracket} /></dd></div>
          <div><dt>Alexander <MathText>{'\\Delta(t)'}</MathText>{!calculation.alexander.normalized && ' · 相差单位'}</dt><dd>
            <Polynomial terms={calculation.alexander.normalized ?? calculation.alexander.raw} variable="t" /></dd></div>
        </dl> : <p className="muted">{busy ? '正在精确计算…' : '当前无计算结果。'}</p>}
        <button className="wide-action" onClick={onAlgebra}>查看推导与状态</button>
      </section>
    </div>
  </aside>;
}
