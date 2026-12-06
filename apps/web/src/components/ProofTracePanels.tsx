import { useState } from 'react';
import { auditFor, knowledgeHref, type LeanDependency } from '../../../../packages/knowledge-engine/knowledge';
import { proofTraceFor, traceHref, traceLabel } from '../../../../packages/knowledge-engine/proof-traces';
import { theoremFor, type RegisteredTheorem } from '../../../../packages/knowledge-engine/theorems';
import { LeanSource } from './LeanSource';
import { ReadingText } from './ReadingText';
import './proof-traces.css';

export function ProofDefinitions({ theoremId }: { theoremId: string }) {
  const trace=proofTraceFor(theoremId);
  if(!trace)return null;
  return <section className="proof-trace-definitions" aria-label="本命题使用的定义">
    <h2>先固定所用定义</h2>
    <dl>{trace.definitions.map(item=><div key={item.id}>
      <dt><a href={traceHref(item.id)}>{traceLabel(item.id)}</a></dt>
      <dd><ReadingText>{item.reason}</ReadingText></dd>
    </div>)}</dl>
    <a className="proof-demo-link" href={trace.demoHref}>{trace.demoLabel}</a>
    {trace.softwareLimits&&<aside aria-label="软件预算与数学前提的区别"><h3>软件预算另列</h3><p><ReadingText>{trace.softwareLimits}</ReadingText></p></aside>}
  </section>;
}

export function StepTraceDependencies({ theoremId, stepId }: { theoremId:string; stepId:string }) {
  const refs=proofTraceFor(theoremId)?.stepDependencies[stepId];
  if(!refs)return null;
  return <div className="proof-step-references"><h4>这一步使用什么</h4><ul>
    {refs.map(item=><li key={item.id}><a href={traceHref(item.id)}>{traceLabel(item.id)}</a><span> — <ReadingText>{item.reason}</ReadingText></span></li>)}
  </ul><small>中文步骤与引理的对应由作者/代理逐项整理，属于人工编排的教学关系；这不代表真人试用，本轮真人试用人数为 0。实际 Lean 常量依赖在下方另列。</small></div>;
}

/** Direct syntax references extracted by Lean, never inferred from Chinese prose. */
export function LeanDependencyGraph({ names }: { names: string[] }) {
  const [showLibrary,setShowLibrary]=useState(false);
  const declarations=names.map(auditFor).filter((d):d is NonNullable<typeof d>=>Boolean(d));
  if(!declarations.length)return null;
  const edge=(from:string,to:LeanDependency,kind:string)=><li key={from+'|'+kind+'|'+to.name}>
    <span className="formal-edge-kind">{kind}</span>
    <code>{from}</code><span aria-label="引用"> → </span>
    {auditFor(to.name)?<a href={knowledgeHref(to.name)}><code>{to.name}</code></a>:<code>{to.name}</code>}
    <small>{to.module}</small>
  </li>;
  return <details className="formal-dependency-graph">
    <summary>Lean 类型与证明项的自动依赖图</summary>
    <p>每条有向边从声明指向其直接引用的常量。类型边来自 <code>info.type.getUsedConstants</code>，
      证明项边来自 <code>info.value?.getUsedConstants</code>；保留二者的区别。它们是直接语法引用，包含定义、类型类与证明常量，
      不是“最小必要引理集合”。公理审计另作传递闭包。</p>
    <label className="formal-library-filter"><input type="checkbox" checked={showLibrary} onChange={e=>setShowLibrary(e.target.checked)}/>同时显示 Lean / Mathlib 基础常量</label>
    {declarations.map(d=><section key={d.name} aria-label={d.name+' 自动依赖'}>
      <h4><a href={knowledgeHref(d.name)}><code>{d.name}</code></a></h4>
      <p>实际类型引用 {d.typeDependencies.length} 个；实际证明项引用 {d.valueDependencies.length} 个。默认显示项目常量；完整列表已随审计 JSON 导出。</p>
      <ul className="formal-edge-list">
        {d.typeDependencies.filter(x=>showLibrary||x.module.startsWith('KnotLab.')).map(x=>edge(d.name,x,'类型引用 · 自动提取'))}
        {d.valueDependencies.filter(x=>showLibrary||x.module.startsWith('KnotLab.')).map(x=>edge(d.name,x,'证明项引用 · 自动提取'))}
      </ul>
    </section>)}
  </details>;
}

export function ProofContracts({ theorem }: { theorem:RegisteredTheorem }) {
  const trace=proofTraceFor(theorem.id);
  if(!trace)return null;
  const focusStep=(id:string)=>{
    const step=document.getElementById(id);
    if(!step)return;
    const heading=step.querySelector<HTMLElement>('h3')??step;
    // Programmatic heading focus announces the same destination that moves
    // into view, without adding a new stop to the ordinary Tab sequence.
    heading.tabIndex=-1;
    step.scrollIntoView({block:'start'});
    heading.focus({preventScroll:true});
  };
  return <section className="proof-contracts" aria-labelledby="proof-contracts-heading">
    <h2 id="proof-contracts-heading" tabIndex={-1}>中文命题与实际 Lean 类型逐项对照</h2>
    <p>下面的中文对应关系经过逐项审阅。完整类型、源码位置、公理和依赖取自本次实际编译；结构校验只检查引用和导出一致性，不声称自动证明中文与 Lean 语义等价。</p>
    {trace.contracts.map(c=>{
      const actual=theorem.lean.find(x=>x.name===c.name);
      return <article className="proof-contract" key={c.name} data-testid="proof-contract">
        <h3><a href={knowledgeHref(c.name)}><code>{c.name}</code></a></h3>
        <dl><div><dt>量词与定义域</dt><dd><ReadingText>{c.objects}</ReadingText></dd></div>
          <div><dt>实际假设</dt><dd><ReadingText>{c.hypotheses}</ReadingText></dd></div>
          <div><dt>实际结论</dt><dd><ReadingText>{c.conclusion}</ReadingText></dd></div>
          <div><dt>覆盖边界</dt><dd><ReadingText>{c.coverage}</ReadingText></dd></div></dl>
        <p className="proof-covered-steps">对应中文步骤：
          {c.stepIds.map(id=><button type="button" key={id} onClick={()=>focusStep(id)}>
            {theorem.proofSteps.findIndex(s=>s.id===id)+1} · {theorem.proofSteps.find(s=>s.id===id)?.title}
          </button>)}</p>
        {actual&&<details className="proof-actual-declaration">
          <summary>展开实际类型、证明正文与公理</summary>
          <h4>Lean elaborated 类型</h4><pre><code>{actual.type}</code></pre>
          <p><code>{actual.file}:{actual.line}–{actual.endLine}</code> · 以下展示声明及其证明正文，可下载完整模块。</p>
          <LeanSource name={c.name}/>
          <p className="proof-axioms"><code>#print axioms {c.name}</code>：{actual.axioms.length?actual.axioms.join('、'):'不依赖公理'}。当前源码实际编译通过；白名单为 propext、Classical.choice、Quot.sound。</p>
        </details>}
      </article>;
    })}
    <LeanDependencyGraph names={trace.contracts.map(c=>c.name)}/>
  </section>;
}

export function ProofFurtherGaps({ theoremId }: {theoremId:string}) {
  const trace=proofTraceFor(theoremId);
  if(!trace?.gaps.length)return null;
  return <section className="proof-further-gaps" aria-label="从本命题走向拓扑应用的剩余命题">
    <h2>从本命题走向拓扑应用，还需证明什么</h2>
    <p>这些是后续应用需要的独立命题。已完成的条件结论与尚未闭合的拓扑接口分别记录。</p>
    <ol>{trace.gaps.map((g,i)=><li key={g.id+i}>
      <a href={traceHref(g.id)}>{traceLabel(g.id)}</a>{theoremFor(g.id)&&<span className="proof-gap-status"> · 当前 {theoremFor(g.id)!.status}</span>}
      <p><ReadingText>{g.statement}</ReadingText></p><p className="muted">{g.status}</p>
    </li>)}</ol>
  </section>;
}
