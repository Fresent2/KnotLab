import { useMemo, useState } from 'react';
import { embedBraid } from '../../../../packages/geometry-engine/embedding';
import { matchBraidProjection, projectGeometry } from '../../../../packages/geometry-engine/projection';
import { abelianGroupLabel, getWirtingerPreset, mapWirtingerToDiagram, smithNormalForm,
  type WirtingerPresetId } from '../../../../packages/surgery-engine';
import { DiagramView } from './DiagramView';
import { MathText } from './MathText';
import { ReadingText } from './ReadingText';
import { LeanSource } from './LeanSource';
import { auditFor } from '../../../../packages/knowledge-engine/knowledge';

const ARC_COLORS: Record<string, string> = { x: '#087e8b', y: '#b26323', z: '#7854aa' };
const matrixLatex = (matrix: readonly (readonly bigint[])[]) => `\\begin{pmatrix}${matrix.map(row => row.join('&')).join('\\\\')}\\end{pmatrix}`;
const LEAN_PROOFS = [
  ['共轭在交换化中消失', 'KnotLab.Surgery.wirtinger_abelianizes'],
  ['消去第三个生成元', 'KnotLab.Surgery.trefoil_wirtinger_iff'],
  ['第三条交叉关系是冗余的', 'KnotLab.Surgery.trefoil_third_relation'],
  ['交换化后的商群同构于 ℤ', 'KnotLab.Surgery.trefoilAbelianEquiv'],
] as const;

/** Finite presets whose colored arcs are mapped through their actual oriented port diagram. */
export function WirtingerExperiment({ preset, onPreset }: {
  preset: WirtingerPresetId; onPreset: (preset: WirtingerPresetId) => void;
}) {
  const data = useMemo(() => getWirtingerPreset(preset), [preset]);
  const view = useMemo(() => {
    try {
      const projection = projectGeometry(embedBraid(data.braid), 'xy');
      if (!matchBraidProjection(data.braid, projection)) throw new Error('当前投影与已核对的预设不匹配。');
      const groups = mapWirtingerToDiagram(data, projection.diagram).map(generator => ({
        id: generator.id, color: ARC_COLORS[generator.id], arcIndices: generator.arcIndices,
        isolatedComponents: preset === 'unknot' ? [0] : undefined,
      }));
      return { projection, groups, error: undefined };
    } catch (error) { return { projection: undefined, groups: [], error: error instanceof Error ? error.message : '无法构造当前预设。' }; }
  }, [data, preset]);
  const [selection, setSelection] = useState<{ preset: WirtingerPresetId; arc: string; crossing: number | null }>({ preset, arc: 'x', crossing: preset === 'trefoil' ? 1 : null });
  const [proofOpen, setProofOpen] = useState(false);
  const selected = selection.preset === preset ? selection : { preset, arc: 'x', crossing: preset === 'trefoil' ? 1 : null };
  const relation = data.relations.find(item => item.crossing === selected.crossing);
  const chooseArc = (arc: string) => setSelection({ preset, arc,
    crossing: data.relations.find(item => item.over === arc)?.crossing ?? null });
  const chooseCrossing = (crossing: number) => setSelection({ preset, crossing, arc: data.relations[crossing].over });
  const smith = useMemo(() => smithNormalForm(data.abelianizationMatrix), [data]);
  return <div className="surgery-wirtinger" data-testid="wirtinger-experiment">
    <p>先预测：同一条弧经过上穿点时是否需要新生成元？点击彩色弧和交叉点，再检查三个共轭关系如何交换化。</p>
    <div className="surgery-chip-row" role="group" aria-label="Wirtinger 预设">
      <button aria-pressed={preset === 'trefoil'} onClick={() => onPreset('trefoil')}>正三叶结</button>
      <button aria-pressed={preset === 'unknot'} onClick={() => onPreset('unknot')}>平凡结</button>
    </div>
    <div className="surgery-visual-grid">
      <div className="surgery-diagram">
        <DiagramView projection={view.projection} error={view.error} selected={selected.crossing} directions={false}
          arcLabels={false} showSigns localDirections onSelect={chooseCrossing} arcGroups={view.groups}
          selectedArc={selected.arc} onArcSelect={chooseArc} />
        <p className="surgery-scope">彩色弧在下穿点结束，在上穿点继续；经线环路绕过这些弧，它们才是群生成元。</p>
      </div>
      <div className="surgery-controls">
        <h4>1 · 从弧到生成元</h4>
        <div className="surgery-chip-row" role="group" aria-label="经线生成元">
          {data.generators.map(generator => <button key={generator.id} aria-pressed={selected.arc === generator.id}
            onClick={() => chooseArc(generator.id)} style={{ borderColor: ARC_COLORS[generator.id] }}>
            <span style={{ color: ARC_COLORS[generator.id] }}>●</span> 生成元 {generator.id}
          </button>)}
        </div>
        {data.generators.length > 1 && <p className="surgery-scope">当前高亮生成元 {selected.arc} 对应的弧，其他弧淡显；点击生成元或彩色弧可以切换。</p>}
        <h4>2 · 从交叉到关系</h4>
        {data.relations.length ? <div className="surgery-relation-list">
          {data.relations.map(item => <button key={item.crossing} aria-pressed={selected.crossing === item.crossing}
            onClick={() => chooseCrossing(item.crossing)} aria-label={`交叉关系 C${item.crossing + 1}`}>
            <span>C{item.crossing + 1}</span> <MathText>{item.latex}</MathText>
          </button>)}
        </div> : <p>平凡结图没有交叉，只有一个生成元 x，没有关系。</p>}
        <div className="surgery-result" aria-live="polite" aria-label="当前 Wirtinger 关系">
          {relation ? <>
            <p><strong>C{relation.crossing + 1}</strong>：上穿 {relation.over}；下穿入弧 {relation.underIn} → 出弧 {relation.underOut}。</p>
            <MathText block>{relation.latex}</MathText>
            <p>交换化后，共轭的上穿生成元抵消：</p>
            <MathText block>{`[${relation.underOut}]=[${relation.over}]+[${relation.underIn}]-[${relation.over}]=[${relation.underIn}]`}</MathText>
          </> : <MathText block>{'\\pi_1(E(U))\\cong\\langle x\\mid\\ \\rangle\\cong\\mathbb Z'}</MathText>}
        </div>
      </div>
    </div>
    <h4>3 · 先写群表示，再交换化</h4>
    <MathText block>{data.presentationLatex}</MathText>
    {preset === 'trefoil' && <details className="surgery-derivation surgery-elimination">
      <summary>展开消元：为什么得到 xyx = yxy？</summary>
      <p><ReadingText>{String.raw`用 $C_2$ 的 $z=xyx^{-1}$ 代入 $C_1$，再依次在右侧乘 $y$、乘 $x$：`}</ReadingText></p>
      <MathText block>{'x=y(xyx^{-1})y^{-1}\\quad\\Longleftrightarrow\\quad xy=yxyx^{-1}\\quad\\Longleftrightarrow\\quad xyx=yxy.'}</MathText>
      <p><ReadingText>{String.raw`$C_3$ 也由这个关系推出。保留三条交叉关系用于看图；消去 $z$ 后得到二生成元表示。`}</ReadingText></p>
      <MathText block>{data.reducedPresentationLatex}</MathText>
    </details>}
    <p>交换化将乘法改为加法，保留每个关系中的指数和。下面矩阵的行对应生成元 {data.generators.map(item => item.id).join('、')}，列对应交叉关系；每列是“出弧 − 入弧”。</p>
    <MathText block>{`${matrixLatex(data.abelianizationMatrix)}\\ \\xrightarrow{\\text{整数行列变换}}\\ ${matrixLatex(smith.diagonal)}`}</MathText>
    <p className="surgery-result"><strong>一阶同调：{abelianGroupLabel(data.homology)}</strong>。{preset === 'trefoil' ? '三个生成元在交换化中相等，且没有非零整数倍关系。' : '一个自由生成元，没有关系。'}</p>
    {preset === 'trefoil' && <details className="surgery-derivation surgery-lean-proof" onToggle={event => setProofOpen(event.currentTarget.open)}>
      <summary>Lean 代码：共轭、消元与交换化的证明</summary>
      <p>下面读取项目正式模块的对应声明。证明覆盖抽象群中的等价变形与整数商群；将具体纽结外部的基本群识别为这个表示仍使用课程中的拓扑论证。单段沿用模块的变量和类型类，下载完整模块可保留编译上下文。</p>
      {proofOpen && LEAN_PROOFS.map(([title, name]) => {
        const audit = auditFor(name);
        return <section key={name}><h4>{title}</h4>
          <p className="surgery-scope">{audit ? `已编译 · 公理审计通过；依赖 ${audit.axioms.length ? audit.axioms.join('、') : '空集'}。` : '当前数据中尚无此声明的编译审计记录。'}</p>
          <LeanSource name={name} /><a href={`#lean/${name}/source`}>查看声明与形式依赖</a>
        </section>;
      })}
    </details>}
    <p className="surgery-scope">{data.convention} {data.scope} Smith 矩阵由精确整数算法计算，并检查 U A V = D；此处没有发出当前输入的 Lean 证书。</p>
  </div>;
}
