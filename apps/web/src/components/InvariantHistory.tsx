import research from '../../../../data/knowledge/iteration-09/history-research.json';
import { knowledgeHref, knowledgeLabel } from '../../../../packages/knowledge-engine/knowledge';
import { theoremFor, theoremHref } from '../../../../packages/knowledge-engine/theorems';
import { MathText } from './MathText';
import { Bibliography, CitationDocument, Cites } from './Bibliography';
import { historyMilestones, historyHref } from '../../../../packages/knowledge-engine/knot-history';
import './invariant-history.css';

/** Original-source reading records, separate from the current diagram's computed ledger. */
export function InvariantHistory(){
  const specialization=research.substitutions.find(s=>s.id==='original-sum-to-bracket')!;
  const example=research.workedExamples.find(s=>s.id==='source-trefoil-specialization')!;
  const cofactor=theoremFor('alexander-cofactor-theorem')!;
  const existence = research.existenceUniqueness;
  const timeline = [
    ...research.history.map(item => ({ id: item.id, year: item.year, title: item.title, text: item.contribution,
      question: item.problem, boundary: item.boundary, formula: item.formula, normalization: item.normalization,
      citations: [{ sourceId: item.sourceId, locator: item.locator, supports: item.contribution }] })),
    { id: 'history-kauffman-existence-1990', year: 1990, title: '和式 Kauffman 的一般存在与唯一性', text: existence.summary,
      question: '', boundary: existence.projectStatus, formula: '', normalization: '',
      citations: [{ sourceId: existence.sourceId, locator: existence.statementLocator + '；' + existence.proofLocator, supports: existence.summary }] },
    ...historyMilestones.filter(item => ['history-homfly-1985', 'history-witten-1989', 'history-khovanov-2000'].includes(item.id))
      .map(item => ({ id: item.id, year: item.year, title: item.title, text: item.contribution, question: item.question,
        boundary: item.boundary, formula: '', normalization: '',
        citations: item.citations.map(c => ({ ...c, supports: c.supports ?? item.contribution })) })),
  ].sort((a, b) => a.year - b.year);
  const edges = research.relations.filter(edge => edge.kind !== 'not-asserted');
  const references = [...timeline.flatMap(item => item.citations),
    ...edges.map(edge => ({ sourceId: edge.sourceId, locator: edge.locator, supports: edge.label })),
    { sourceId: specialization.sourceId, locator: specialization.locator, supports: '和式 Kauffman 到 Jones 的特化与归一化。' },
    { sourceId: example.sourceId!, locator: example.locator!, supports: '固定三叶二元式的原始输入。' },
    { sourceId: 'kauffman-regular-isotopy-1990', locator: 'pp. 422–423，Fig. 4(1)；§VII，p. 466', supports: '双圆因子与 Dubrovnik 约定。' },
  ];
  return <CitationDocument references={references}><article className="invariant-history" aria-label="不变量历史与数学关系">
    <header><h2>这些理论各自解决什么问题</h2><p>从区域矩阵、辫群迹读到平滑态和同调。每一站都可以追到提出这个问题的原文。</p></header>
    <p className="invariant-boundary-note"><a href="#history">阅读完整的结理论历史</a></p>
    <ol className="invariant-timeline">{timeline.map(item => <li key={item.id}>
      <div className="invariant-year">{item.year}</div><section><h3><a href={historyHref(item.id)}>{item.title}</a></h3>
        {item.question && <p>{item.question}</p>}<p>{item.text} <Cites references={item.citations}/></p>
        {item.formula && <MathText block>{item.formula}</MathText>}{item.normalization && <MathText block>{item.normalization}</MathText>}
        <p className="muted">{item.boundary}</p>
        {item.id === 'history-kauffman-existence-1990' && <a href={theoremHref('kauffman-ri-normalization')}>核对条件 RI 命题</a>}
      </section></li>)}</ol>

    <h2>数学关系：每条边具体意味着什么</h2>
    <div className="invariant-relation-map" role="group" aria-label="带含义的三条不变量关系图">
      {edges.map(edge=><article key={edge.id}>
        <div className="invariant-semantic-edge"><a href={edge.from==='diagram'?'#draw':knowledgeHref(edge.from)}>{edge.from==='diagram'?'同一有向结图':knowledgeLabel(edge.from)}</a>
          <span><strong>{edge.label}</strong><span aria-hidden="true"> → </span></span>
          <a href={edge.to==='alexander'?theoremHref(cofactor.id):knowledgeHref(edge.to)}>{edge.to==='alexander'?'Fox–Alexander 单位类':knowledgeLabel(edge.to)}</a></div>
        <MathText block>{edge.formula}</MathText>
        <ul>{edge.conditions.map(condition=><li key={condition}>{condition}</li>)}</ul>
        <p>{edge.implementation}</p>
        {edge.id==='relation-diagram-alexander'&&<p aria-label="一般余子式当前证明状态">一般余子式：{cofactor.naturalComplete?'自然证明完整':'自然证明尚未完整'}，状态 {cofactor.status}；{cofactor.leanCoverage==='complete'?'完整 Lean 已匹配':'完整 Lean 仍缺'}。<a href={theoremHref(cofactor.id)}>查看既有余子式命题的证明与具体缺口</a></p>}
        <Cites references={[edge]}/>
        <small>边的含义与条件：项目代理依据所列原始文献整理；这不是 Lean 提取的形式依赖。</small>
      </article>)}
    </div>
    <p className="invariant-boundary-note">{research.relations.find(edge=>edge.kind==='not-asserted')?.implementation}</p>

    <h2>二元 F 特化为 Jones：把换元和归一化都写全</h2>
    <MathText block>{specialization.formula}</MathText>
    <MathText block>{specialization.normalization!}</MathText>
    <p>{specialization.targetRing}</p>
    <ol>{specialization.proofSteps?.map((step,i)=><li key={i}>{step}</li>)}</ol>
    <Cites references={[specialization]}/>
    <section className="invariant-source-example" aria-label="文献三叶式的可复核特化">
      <h3>固定三叶例：独立代数核对文献式</h3>
      <p>下面的二元式来自文献固定三叶图。它的特化结果与独立保留的固定12点正三叶参考图的实际 Jones 结果对照，与当前编辑输入无关；本项目没有声称从该参考图自动提取了二元 F。</p>
      <MathText block>{'F_T(a,z)=(a^{-2}+a^{-4})z^2+(a^{-3}+a^{-5})z-2a^{-2}-a^{-4}'}</MathText>
      <ol>{example.steps.map((step,i)=><li key={i}><MathText>{step}</MathText></li>)}</ol>
      <p>{example.scope} 生成器使用独立整数系数双 Laurent 展开，原始输入、运算与断言保存在随包研究证据中。</p>
      {'sourceId' in example&&example.sourceId&&<Cites references={[{ sourceId: example.sourceId }]}/>}
    </section>
    <details className="invariant-convention-note"><summary>原文排印差异与 Dubrovnik 约定</summary>
      <p>1990原论文印刷p.422末段的双圆因子出现“+1”，而p.423 Figure4(1)及同盘外四图关系给出“−1”。本项目采用可直接核对的
        <MathText>{'\\delta_F=z^{-1}(a+a^{-1})-1'}</MathText>。将四图闭合成两个卷曲圆、一个单圆和一个双圆，就得到 <MathText>{'a+a^{-1}=z(1+\\delta_F)'}</MathText>。</p>
      <p>Dubrovnik 使用差式关系；不能只把和号换成减号就沿用所有交叉、平滑和变量标签。所选原文§VII的正负卷曲仍是a与a⁻¹。</p>
      <p>本页不借助 Dubrovnik 转换完成任何新证明。完整核读范围、原文省略一般转换证明的情况及有限检查，见随包 INVARIANT-SOURCE-REVIEW。</p>
      <Cites references={[{sourceId:'kauffman-regular-isotopy-1990'}]}/>
    </details>
    <h2>比较不变量能读出什么</h2>
    <p>同图计算允许核查每条路线自己的定义、规范和中间量。一次三叶例相等不能证明两个不变量一般互相决定；非平凡的不变量值相同也不能证明两个结同痕。</p>
    <ul>{research.limitations.map(item=><li key={item}>{item}</li>)}</ul>
    <Bibliography />
  </article></CitationDocument>;
}
