import { useState } from 'react';
import { ArrowRight, BookOpen, Compass, PenLine } from 'lucide-react';
import paths from '../../../../data/knowledge/learning-paths.json';
import caseBook from '../../../../data/knowledge/case-studies.json';
import { lessons } from '../../../../packages/knowledge-engine/curriculum';
import { prerequisiteRoute } from '../../../../packages/knowledge-engine/learning-routes';
import { Laurent, type LaurentJSON } from '../../../../packages/math-core/laurent';
import { MathText } from './MathText';
import { ReadingText } from './ReadingText';
import { SpatialLearningCases } from './SpatialLearningCases';
import './learning-roadmap.css';

const lessonFor = (id: string) => lessons.find(lesson => lesson.id === id)!;
const polynomial = (value: unknown, variable = 't') => Laurent.fromJSON(value as LaurentJSON).toLatex(variable);

type Props = { onLesson: (id: string) => void; onDraw?: (example?: string) => void };
export function LearningRoadmap({ onLesson, onDraw }: Props) {
  const [active, setActive] = useState(paths.stages[0].id);
  const [mode, setMode] = useState<'systematic' | 'question'>('systematic');
  const [goalId, setGoalId] = useState(paths.goals[0].id);
  const [openCases, setOpenCases] = useState<Record<string, boolean>>({});
  const goal = paths.goals.find(item => item.id === goalId) ?? paths.goals[0];
  const goalRoute = prerequisiteRoute(goal.targets);
  return <section className="learning-roadmap" aria-label="七单元学习路线">
    <header className="roadmap-heading"><p className="eyebrow">KNOTLAB ACADEMY · 学习路线</p><h2>从一条曲线，走进低维拓扑</h2>
      <p>从亲手画出的空间曲线开始，学会把几何写成组合数据，再理解多项式、基本群、覆盖空间和手术。七个学习单元串起 {lessons.length} 节连续讲义，每一步都说明为什么学、怎样验证，以及下一步会解决什么问题。</p>
      <div className="roadmap-heading-actions"><button className="primary" onClick={() => onLesson('read-diagram')}><BookOpen size={16} /> 从第一课开始</button>
        <a className="academy-spatial-link" href="#spatial"><PenLine size={16} /> 从空白空间画一个结</a>
        <a href="#proofs">全库证明完成情况</a></div>
    </header>
    <div className="roadmap-reading-contract"><Compass size={20} /><p><strong>同一主题的三种阅读深度</strong><br />几何直觉帮助提出问题；定义与证明解释为何成立；计算与深入把例题、可修改实验和 Lean 连起来。经典大定理的证明提纲会明确标记。</p></div>
    <div className="academy-route-tabs" role="group" aria-label="选择学习路线">
      <button aria-pressed={mode === 'systematic'} onClick={() => setMode('systematic')}><strong>路线 A · 系统学习</strong><span>按七个单元，从几何走到低维流形</span></button>
      <button aria-pressed={mode === 'question'} onClick={() => setMode('question')}><strong>路线 B · 从问题出发</strong><span>选择目标，只展开有依据的先修路径</span></button>
    </div>
    {mode === 'question' && <section className="academy-goal-route" aria-label="按数学问题学习">
      <label>我现在想解决的问题<select value={goalId} onChange={event => setGoalId(event.target.value)} aria-label="选择数学学习目标">{paths.goals.map(item => <option value={item.id} key={item.id}>{item.title}</option>)}</select></label>
      <p>{goal.why}</p><p className="goal-route-count">以下 {goalRoute.length} 课由课程先修关系逐层展开；如果已掌握某项，可直接进入后面的课程。</p>
      <ol className="academy-prerequisite-route">{goalRoute.map(id => <li key={id}><button onClick={() => onLesson(id)}>{lessonFor(id).title}</button>{goal.targets.includes(id) && <span>目标课程</span>}</li>)}</ol>
      <a href={goal.experimentHref}>直接打开相应数学实验 →</a>
      <p className="goal-route-provenance">这是人工策划的学习先修关系。数学证明依赖及 Lean 实际依赖在定理页另行列出。</p>
    </section>}
    {mode === 'systematic' && <>
    <div className="learning-stage-list">{paths.stages.map(stage => <article className={`learning-stage ${active === stage.id ? 'is-active' : ''}`} key={stage.id}>
      <button className="learning-stage-toggle" aria-expanded={active === stage.id} onClick={() => setActive(active === stage.id ? '' : stage.id)}>
        <span className="learning-stage-number">{String(stage.number).padStart(2, '0')}</span><span><small>{stage.subtitle}</small><strong>{stage.title}</strong></span><span className="stage-lesson-count">{stage.lessons.length} 课</span></button>
      <p className="learning-stage-outcome"><ReadingText>{stage.outcome}</ReadingText></p>
      {active === stage.id && <div className="learning-stage-body"><p className="learning-stage-motivation"><strong>为什么现在学：</strong>{stage.motivation}</p><nav aria-label={`${stage.title}课程`}>
        {stage.lessons.map((id, index) => <button key={id} onClick={() => onLesson(id)}><span>{index + 1}</span>{lessonFor(id).title}<ArrowRight size={14} /></button>)}</nav>
        <p><strong>单元综合任务：</strong><ReadingText>{stage.capstone}</ReadingText></p><a href={stage.experimentHref}>从真实空间对象开始这个单元的实验 →</a></div>}
    </article>)}</div>
    </>}
    <SpatialLearningCases />
    <section className="roadmap-cases" aria-label="跨模块完整计算案例"><h3 data-reader-heading>闭辫案例的逐格计算账本</h3><p>每个固定案例保存实际图、全部状态、关系字、Fox 矩阵和余子式。展开账本先手算，再进入可修改的工作台；固定案例数据与当前手绘输入分别标记。</p>
      {caseBook.cases.map(entry => <details className="roadmap-case" key={entry.id} onToggle={event => { const open = event.currentTarget.open; setOpenCases(current => current[entry.id] === open ? current : { ...current, [entry.id]: open }); }}><summary><span>{entry.title}</span><small>{entry.states.length} 个完整平滑态</small></summary>
        <div className="roadmap-case-content"><h4>{entry.question}</h4><p><ReadingText>{entry.prediction}</ReadingText></p><div className="roadmap-case-actions"><button onClick={() => onLesson(entry.lesson)}>阅读相应讲义</button>
          {entry.drawExample && (onDraw ? <button className="primary" onClick={() => onDraw(entry.drawExample!)}>载入可修改的绘图案例</button> : <a href={`#draw?example=${entry.drawExample}`}>载入可修改的绘图案例</a>)}</div>
          {openCases[entry.id] && <CaseLedger entry={entry} />}
          <p><ReadingText>{entry.conclusion}</ReadingText></p><p className="roadmap-case-scope"><ReadingText>{entry.verification}</ReadingText></p>
          <a href={entry.reference.source} target="_blank" rel="noreferrer">独立结表或原文参考</a>
        </div></details>)}
    </section>
    <section className="roadmap-manifolds"><h3 data-reader-heading>下一站：从结的外部构造流形</h3><p><ReadingText>{'平凡结的零填充给出第一同调 $\\mathbb Z$，无穷斜率经线填充给出零群；Hopf 整数标架 $(2,2)$ 的链接矩阵有 Smith 因子 $(1,3)$，余核为 $\\mathbb Z/3\\mathbb Z$。这些群不负责分类所有三维流形。'}</ReadingText></p>
      <nav><a href="#course/exterior-peripheral">纽结外部与经纬线</a><a href="#course/dehn-filling-group">Dehn 填充的群关系</a><a href="#course/framed-link-homology">带标架链环与 Kirby 入门</a></nav></section>
  </section>;
}

function CaseLedger({ entry }: { entry: typeof caseBook.cases[number] }) {
  const [selected, setSelected] = useState({ row: 0, column: 0 });
  const derivative = entry.fox.derivatives[selected.row];
  const contributions = derivative?.steps.filter(step => step.generator === selected.column) ?? [];
  return <div className="case-ledger">
    <h4>1. 图、方向与 PD</h4><p>固定闭辫 {JSON.stringify(entry.braid)}，{entry.diagram.crossings.length} 个交叉，独立圆环 {entry.diagram.isolatedCircles} 个。PD 编码还须连同方向及独立圆环数读取。</p><pre>{JSON.stringify(entry.pd)}</pre>
    <h4>2. 全部平滑态与每一项</h4><div className="case-table-scroll"><table><thead><tr><th>状态</th><th>a−b</th><th>圈数 k</th><th>完整 Laurent 贡献</th></tr></thead><tbody>{entry.states.map((state, i) => <tr key={i}><td>{state.choices.join('') || '空状态'}</td><td>{state.aMinusB}</td><td>{state.circles}</td><td><MathText>{state.contributionLatex}</MathText></td></tr>)}</tbody></table></div>
    <h4>3. 态和、writhe 与变量替换</h4><MathText block>{`\\langle D\\rangle=${entry.bracketLatex}`}</MathText><p><MathText>{`w(D)=${entry.writhe}`}</MathText>；用同一份原图方向取校正因子：</p><MathText block>{`(-A^3)^{-w}=${entry.normalizationLatex}`}</MathText><p>逐项令 <MathText>{'A=t^{-1/4}'}</MathText>，得到：</p><MathText block>{`V(t)=${entry.jonesLatex}`}</MathText>
    <h4>4. 经线生成元与真实关系字</h4><MathText block>{entry.fox.presentationLatex}</MathText>{entry.fox.relations.map(relation => <div key={relation.crossing}><p>C{relation.crossing + 1}：上穿 x{relation.over + 1}，下穿入 x{relation.underIn + 1}，下穿出 x{relation.underOut + 1}，ε={relation.exponent}。</p><MathText block>{`${relation.wordLatex}=1`}</MathText></div>)}
    <h4>5. Fox 微分与 Alexander 矩阵</h4>{entry.fox.matrix.length ? <><p>点击一格，查看该关系字中哪些字母贡献到这一列。</p><div className="case-table-scroll"><table className="case-fox-matrix"><thead><tr><th>交叉 / 生成元</th>{entry.fox.matrix[0].map((_, j) => <th key={j}>x{j + 1}</th>)}</tr></thead><tbody>{entry.fox.matrix.map((row, i) => <tr key={i}><th>C{i + 1}</th>{row.map((cell, j) => <td key={j}><button aria-pressed={selected.row === i && selected.column === j} aria-label={`案例 ${entry.id} 矩阵 C${i + 1} x${j + 1}`} onClick={() => setSelected({ row: i, column: j })}><MathText>{polynomial(cell)}</MathText></button></td>)}</tr>)}</tbody></table></div>
      <div className="case-cell-trace" aria-live="polite"><strong>C{selected.row + 1}，x{selected.column + 1} 的逐字贡献</strong>{contributions.length ? contributions.map(step => <p key={step.position}>字母位置 {step.position + 1}；符号 {step.letterExponent === 1 ? '+' : '−'}；读入前指数 {step.prefixExponent}；贡献 <MathText>{polynomial(step.contribution)}</MathText>。</p>) : <p>该生成元未出现在这个关系字中，导数为0。</p>}</div></> : <p>无交叉：一个生成元、零关系；删除唯一生成元后矩阵为空。</p>}
    <h4>6. 删行列与行列式</h4><p>{entry.fox.deletedRow === null ? '没有关系行可删；取空矩阵行列式1。' : `删除关系行 C${entry.fox.deletedRow + 1} 和生成元列 x${entry.fox.deletedColumn + 1}。`}</p><MathText block>{`Q=${entry.fox.minorLatex},\\qquad\\det Q=${entry.fox.rawLatex}`}</MathText>
    {entry.fox.determinant.expansion.length > 0 && <div className="case-determinant-trace"><p>第一行按列展开；每项已经包含交错符号：</p>{entry.fox.determinant.expansion.map(term => <p key={term.column}>第 {term.column + 1} 列：<MathText>{`${term.sign === 1 ? '+' : '-'}(${polynomial(term.entry)})(${polynomial(term.minorDeterminant)})=${polynomial(term.contribution)}`}</MathText></p>)}</div>}
    <h4>7. 单位归一化与独立 Burau 对照</h4><p>只乘单位 <MathText>{`${entry.fox.sign < 0 ? '-' : ''}t^{${entry.fox.shift}}`}</MathText>，检查反演对称及 <MathText>{'\\Delta(1)=1'}</MathText>。</p><MathText block>{`\\Delta(t)=${entry.fox.normalizedLatex}`}</MathText><p>同一可信闭辫的 Burau 原始余子式：</p><MathText block>{entry.burau.rawLatex}</MathText><p>其规范代表：</p><MathText block>{entry.burau.normalizedLatex}</MathText>
    {entry.id === 'trefoil' && <><h4>8. 固定 Seifert 矩阵的手算</h4><p>沿用已核对的三叶基与正推离约定，先转置再相减：</p><MathText block>{'S=\\begin{pmatrix}-1&0\\\\1&-1\\end{pmatrix},\\quad S-tS^{\\mathsf T}=\\begin{pmatrix}t-1&-t\\\\1&t-1\\end{pmatrix}'}</MathText><MathText block>{'\\det(S-tS^{\\mathsf T})=(t-1)^2+t=1-t+t^2'}</MathText><p>乘 t⁻¹ 得到同一规范值。曲面与基的几何验证来自课内指定来源；这不是通用 Seifert 构造器。</p></>}
    {entry.id === 'figure-eight' && <><h4>8. 作者文献中固定 Seifert 矩阵的手算</h4><p>Bar-Natan–van der Veen 作者稿 §8.4，pp.43–44 的八字结基给出下面矩阵；这里只复算该固定例的行列式。</p><MathText block>{'S=\\begin{pmatrix}-1&0\\\\-1&1\\end{pmatrix},\\quad S-tS^{\\mathsf T}=\\begin{pmatrix}t-1&t\\\\-1&1-t\\end{pmatrix}'}</MathText><MathText block>{'\\det(S-tS^{\\mathsf T})=-(t-1)^2+t=-t^2+3t-1'}</MathText><p>乘 t⁻¹ 得 3−t−t⁻¹。未实现从任意手绘图自动构造这张 Seifert 曲面和基。</p><a href="https://katlas.math.toronto.edu/drorbn/AcademicPensieve/Projects/PG/PG@240212.pdf" target="_blank" rel="noreferrer">核读的作者稿与矩阵位置</a></>}
  </div>;
}

