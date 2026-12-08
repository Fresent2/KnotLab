import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, BookOpen, CheckCircle2, Download, Search } from 'lucide-react';
import { registeredTheorems, theoremFor, theoremHref, theoremRegistry, proofStatusLabels,
  type ProofStatus, type RegisteredTheorem } from '../../../../packages/knowledge-engine/theorems';
import { auditFor, knowledgeHref, knowledgeLabel } from '../../../../packages/knowledge-engine/knowledge';
import { courseHref, lessons } from '../../../../packages/knowledge-engine/curriculum';
import { sources } from '../../../../packages/knowledge-engine/sources';
import { LeanSource } from './LeanSource';
import { ReadingText } from './ReadingText';
import { MathText } from './MathText';
import { Bibliography, CitationDocument, Cites } from './Bibliography';
import { KnowledgeFigure } from './KnowledgeFigures';
import { figureReferences, TextbookFigure, textbookFigures } from './TextbookFigure';
import teachingData from '../../../../data/knowledge/teaching.json';
import { proofTraceFor } from '../../../../packages/knowledge-engine/proof-traces';
import { ProofDefinitions, StepTraceDependencies, ProofContracts, ProofFurtherGaps } from './ProofTracePanels';
import { rememberProofLink } from './ProofReturnLink';
import { illustrationFor, ReadingSketch } from './ReadingSketch';
import './proof-registry.css';

const statuses: ProofStatus[] = ['A','B','C','D','E'];
const lessonTitle = (id: string) => lessons.find(l => l.id === id)?.title ?? id;
const proofPositions = new Map<string, number>();
const teachingFigures = teachingData as Record<string, {figure?: {caption: string; panels: string[][]}}>;
function downloadJSON(value: unknown, filename: string) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));
  const link = document.createElement('a'); link.href=url; link.download=filename;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function ProofStatusBadge({ status }: {status: ProofStatus}) {
  return <span className={'proof-badge proof-status-'+status}>{status} · {proofStatusLabels[status]}</span>;
}
function ProofArticle({ theorem }: {theorem: RegisteredTheorem}) {
  const [compare, setCompare] = useState(false);
  const trace = proofTraceFor(theorem.id);
  const sketch = illustrationFor(theorem.id, theorem.name, theorem.nodeIds[0]);
  const classicFigure = theorem.nodeIds.map(id => ({id, figure:teachingFigures[id]?.figure})).find(item => item.figure);
  const figureIds = theorem.figureIds?.length ? theorem.figureIds : textbookFigures.filter(figure=>figure.theoremIds.some(id=>id===theorem.id)).map(figure=>figure.id);
  const references = [...theorem.references, ...figureReferences(figureIds)];
  for (const url of theorem.legacySources ?? []) {
    const work = sources.find(item => item.url === url);
    if (work && !references.some(item => item.sourceId === work.id)) {
      references.push({ sourceId: work.id, locator: '', supports: '条目原有书目所引的数学背景。' });
    }
  }
  if (!references.length && theorem.id === 'braid-r3') references.push({
    sourceId: 'artin-braids', locator: '辫群的相邻生成元关系', supports: '三股交换的辫关系。'
  });
  if (!references.length && theorem.id === 'matching-algebra') references.push({
    sourceId: 'kauffman-tl-notes', locator: 'Temperley–Lieb 图的乘法', supports: '端口配对通过叠接相乘的图演算背景。'
  });
  const navigateSection = (id: string) => {
    const heading = document.getElementById(id);
    heading?.scrollIntoView({behavior:'smooth',block:'start'});
    heading?.focus({preventScroll:true});
  };
  return <CitationDocument references={references}><article className={'proof-article'+(compare?' proof-compare':'')} onClick={event=>rememberProofLink(event,theorem.id)}>
    <a className="proof-back" href="#proofs"><ArrowLeft size={16}/>全部定理与覆盖率</a>
    <header className="proof-title"><span className="proof-eyebrow">{theorem.domain} · {theorem.english}</span>
      <h1>{theorem.name}</h1>{trace&&<p className="proof-one-sentence" data-testid="proof-one-sentence"><ReadingText>{trace.summary}</ReadingText></p>}<ProofStatusBadge status={theorem.status}/>
      <p className="proof-scope">{theorem.leanCoverage==='complete'?'本条所列陈述有完整匹配的正式代码。':theorem.leanCoverage==='partial'?'正式代码仅覆盖明确列出的中间结论。':theorem.leanCoverage==='instance'?'固定算例的审计不代表一般算法证明。':'本条完整结论尚无匹配的正式证明。'}
        {!theorem.naturalComplete&&' 中文内容仍是证明提纲，尚不计入完整证明。'}</p>
    </header>
    <nav className="proof-article-nav" aria-label="定理页内导航">
      <button onClick={()=>navigateSection('proof-statement')}>陈述与假设</button>
      <button onClick={()=>navigateSection('proof-natural')}>自然语言证明</button>
      <button onClick={()=>navigateSection('proof-dependencies')}>证明依赖</button>
      {trace&&<button onClick={()=>navigateSection('proof-contracts-heading')}>逐项核对范围</button>}
      {theorem.lean.length>0&&<button onClick={()=>navigateSection('proof-code')}>Lean 代码</button>}
      <button onClick={()=>navigateSection('proof-references')}>文献来源</button>
    </nav>
    {theorem.motivation&&<section className="proof-motivation"><h2>为什么需要这个结论</h2><p><ReadingText>{theorem.motivation}</ReadingText></p></section>}
    <div className={sketch ? "illustrated-row" : undefined}><section aria-labelledby="proof-statement"><h2 id="proof-statement" tabIndex={-1}>数学陈述</h2>
      <p><ReadingText>{theorem.statement}</ReadingText> <Cites references={theorem.references} /></p>
      {theorem.formula&&<div className="proof-formula"><MathText block>{theorem.formula}</MathText></div>}
      <h3>对象与假设</h3><ul>{theorem.hypotheses.map((h,i)=><li key={i}><ReadingText>{h}</ReadingText></li>)}</ul>
    </section>{sketch && <ReadingSketch {...sketch}/>}</div>
    <ProofDefinitions theoremId={theorem.id}/>
    {figureIds.length>0&&<section className="proof-geometric-intuition" aria-label="证明中的数学图解"><h2>几何与组合解释</h2>
      {figureIds.map(id=><TextbookFigure id={id} key={id}/>)}</section>}
    {classicFigure?.figure&&!figureIds.length&&<section className="proof-geometric-intuition" aria-label="证明中的数学图解">
      <h2>几何与组合解释</h2><KnowledgeFigure node={classicFigure.id} figure={classicFigure.figure}/>
    </section>}
    {Boolean(theorem.unprovedDependencies?.length)&&<aside className="proof-open-dependencies" aria-label="尚未在项目内部闭合的证明依赖">
      <strong>本条论证使用了尚未在项目内完整证明的经典结论</strong>
      <p>下方会说明使用位置与假设。可跳转检查这些依赖的证明状态；本条的推导完成与整条依赖链完成分别记录。</p>
      <ul>{theorem.unprovedDependencies!.map(id=><li key={id}><a href={theoremHref(id)}>{theoremFor(id)?.name??id}</a><ProofStatusBadge status={theoremFor(id)?.status??'D'}/></li>)}</ul>
    </aside>}
    <section><div className="proof-section-heading"><h2 id="proof-natural" tabIndex={-1}>自然语言证明{!theorem.naturalComplete?' · 尚未完成':''}</h2>
      {theorem.lean.length>0&&<button onClick={()=>setCompare(!compare)} aria-pressed={compare}>{compare?'返回连续阅读':'对照 Lean 步骤'}</button>}</div>
      <p className="proof-strategy"><strong>思路：</strong><ReadingText>{theorem.strategy}</ReadingText></p>
      {theorem.proofSteps.length===0?<p>此条保留完整陈述及文献入口；下方列出必须完成的证明义务。暂无完整本地证明。</p>:
        theorem.proofSteps.map((step,i)=><div className="proof-step" id={step.id} key={step.id}>
          <div><h3><span className="proof-step-number" aria-hidden="true">{String(i+1).padStart(2,'0')}</span>{step.title}</h3>
            <p><ReadingText>{step.text}</ReadingText></p>{step.formula&&<div className="proof-formula"><MathText block>{step.formula}</MathText></div>}
            {step.basis&&<p className="proof-step-basis">{step.basisRole==='application'?'后续应用还需：':'本步依据：'}<a href={auditFor(step.basis)?knowledgeHref(step.basis):theoremFor(step.basis)?theoremHref(step.basis):knowledgeHref(step.basis)}>{theoremFor(step.basis)?.name??knowledgeLabel(step.basis)}</a>{step.basisRole==='application'&&theoremFor(step.basis)&&<ProofStatusBadge status={theoremFor(step.basis)!.status}/>}</p>}
            <StepTraceDependencies theoremId={theorem.id} stepId={step.id}/>
          </div>
          {step.lean?.length?<div className="proof-step-code">{step.lean.map(name=><details key={name} open={compare||undefined}>
            <summary>本步对应 Lean · {name.split('.').at(-1)}</summary><LeanSource name={name}/></details>)}</div>:null}
        </div>)}
      {theorem.naturalComplete&&<p className="proof-conclusion"><CheckCircle2 size={17}/>以上论证只给出陈述中列出的结论；其假设与对象范围须一并保留。</p>}
    </section>
    <ProofContracts theorem={theorem}/>
    {theorem.lean.length>0&&<section><h2 id="proof-code" tabIndex={-1}>正式代码与实际审计</h2>
      <p>Lean {theoremRegistry.audit.leanVersion} / Mathlib {theoremRegistry.audit.mathlibVersion}。以下类型、imports、源码位置和公理来自当前发布源码的实际构建与导出。它们不等于当前绘图结果的实时证书。</p>
      {theorem.lean.map(item=><details className="proof-formal" key={item.name}>
        <summary><code>{item.name}</code><span>展开类型、imports 与完整模块</span></summary>
        <h3>完整类型</h3><pre><code>{item.type}</code></pre>
        <h3>模块 imports</h3><pre><code>{item.imports.map(s=>'import '+s).join('\n')}</code></pre>
        <LeanSource name={item.name}/>
        <p className="proof-axioms">公理：{item.axioms.length?item.axioms.join(' · '):'无外部公理'}。{item.compiled?'实际构建与白名单审计通过。':'尚未通过当前构建。'}</p>
      </details>)}
      <details className="proof-audit"><summary>当前构建依据与源码哈希</summary><dl>
        <dt>Lean / Mathlib</dt><dd>4.24.0 / 4.24.0</dd><dt>审计声明 / 定理</dt><dd>{theoremRegistry.audit.declarations} / {theoremRegistry.audit.theorems}（技术声明数，不能替代教学定理覆盖率）</dd>
        <dt>源码 SHA-256</dt><dd><code>{theoremRegistry.audit.sourceHash}</code></dd><dt>包内完整日志</dt><dd><code>{theoremRegistry.audit.evidencePath}</code></dd>
      </dl><button onClick={()=>downloadJSON({audit:theoremRegistry.audit,theoremId:theorem.id,formal:theorem.lean},theorem.id+'-lean-audit.json')}><Download size={15}/>下载本条审计记录</button></details>
    </section>}
    {theorem.example&&<section><h2>计算与应用</h2><p><ReadingText>{theorem.example}</ReadingText></p>
      <div className="proof-links">{theorem.lessonIds.slice(0,4).map(id=><a key={id} href={courseHref(id)}><BookOpen size={16}/>{lessonTitle(id)}</a>)}
      {(theorem.domain.includes('Fox')||theorem.domain.includes('Jones'))&&<a href="#draw"><ArrowUpRight size={16}/>进入自由绘图实验</a>}</div>
    </section>}
    {Boolean(theorem.pitfalls?.length)&&<section className="proof-pitfalls"><h2>适用边界与常见误解</h2><ul>{theorem.pitfalls!.map((text,i)=><li key={i}><ReadingText>{text}</ReadingText></li>)}</ul></section>}
    <section><h2 id="proof-dependencies" tabIndex={-1}>证明依赖</h2>
      <h3>人工整理的数学依赖</h3>{theorem.dependencies.length?<ul className="proof-dependency-list">{theorem.dependencies.map(id=><li key={id}><a href={theoremHref(id)}>{theoremFor(id)?.name??id}</a><ProofStatusBadge status={theoremFor(id)?.status??'D'}/></li>)}</ul>:<p>本条未登记独立教学定理级前置证明；所用基础结构见对象、imports 与实际声明依赖。</p>}
      {Boolean(theorem.definitionDependencies?.length)&&<><h3>证明所用定义</h3><div className="proof-links">{theorem.definitionDependencies?.map(id=><a key={id} href={knowledgeHref(id)}>{knowledgeLabel(id)}</a>)}</div></>}
      {theorem.learningPrerequisites.length>0&&<><h3>学习前置知识 · 人工教学整理</h3><p className="proof-small">来源：知识节点 prerequisites 与定理审查记录，由项目作者/代理维护；这些先修边不是 Lean 提取的形式证明依赖。</p><div className="proof-links">{theorem.learningPrerequisites.map(id=><a key={id} href={knowledgeHref(id)}>{knowledgeLabel(id)}</a>)}</div></>}
      {theorem.leanDependencies.length>0&&<details><summary>Lean 实际直接证明依赖 · {theorem.leanDependencies.length} 个</summary><p>从 elaborated proof term 的常量引用导出；与人工课程路线分别保存。</p><ul className="proof-code-deps">{theorem.leanDependencies.map(name=><li key={name}>{auditFor(name)?<a href={knowledgeHref(name)}><code>{name}</code></a>:<code>{name}</code>}</li>)}</ul></details>}
    </section>
    <ProofFurtherGaps theoremId={theorem.id}/>
    {theorem.obligations.length>0&&<section className="proof-obligations"><h2>尚未完成的证明义务</h2><ul>{theorem.obligations.map((g,i)=><li key={i}><ReadingText>{g}</ReadingText></li>)}</ul></section>}
    <section><h2>关联课程</h2>
      {theorem.lessonIds.length>0&&<div className="proof-links">{theorem.lessonIds.map(id=><a key={id} href={courseHref(id)}>{lessonTitle(id)}</a>)}</div>}
      <p className="proof-small">唯一 ID：<code>{theorem.id}</code>。课程中的重复引用归并到本记录，不重复计数。</p>
    </section>
    {references.length || theorem.legacySources?.length
      ? <Bibliography headingId="proof-references" legacyUrls={theorem.legacySources}/>
      : <section className="reading-bibliography" aria-label="参考文献"><h2 id="proof-references" tabIndex={-1}>参考文献</h2>
        <ol>{theorem.lean.map((declaration, i) => <li key={declaration.name}><details className="bibliography-entry">
          <summary><span className="bibliography-number">[{i + 1}]</span><span>KnotLab. <cite>{declaration.name}</cite>. {declaration.file.split('/').pop()}，第 {declaration.line} 行。</span></summary>
          <div className="bibliography-detail"><a href={knowledgeHref(declaration.name, 'source')}>查看声明与证明</a>
            {' · '}<a href={'https://github.com/Fresent2/KnotLab/blob/main/' + declaration.file + '#L' + declaration.line} target="_blank" rel="noreferrer">仓库原文</a></div>
        </details></li>)}</ol></section>}
  </article></CitationDocument>;
}
export function TheoremRegistryView({ theoremId }: {theoremId?: string}) {
  const [query,setQuery]=useState('');const [status,setStatus]=useState('');const scroll=useRef<HTMLDivElement>(null);
  const theorem=theoremId?theoremFor(theoremId):undefined;
  useEffect(()=>{
    const key=theoremId??'proof-index';
    let previous=proofPositions.get(key)??0;
    if(!proofPositions.has(key))try{const saved=Number(sessionStorage.getItem('knotlab-proof-position:'+key));if(Number.isFinite(saved)&&saved>=0)previous=saved;}catch{/* Session storage can be unavailable. */}
    let restoring=true;
    const frame=requestAnimationFrame(()=>{scroll.current?.scrollTo(0,0);window.scrollTo({top:previous,behavior:'instant'});restoring=false;});
    const remember=()=>{if(restoring)return;const top=window.scrollY;proofPositions.set(key,top);try{sessionStorage.setItem('knotlab-proof-position:'+key,String(top));}catch{/* Reading remains usable without storage. */}};
    window.addEventListener('scroll',remember,{passive:true});
    return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',remember);};
  },[theoremId]);
  const summary=theoremRegistry.summary;
  const filtered=registeredTheorems.filter(t=>(!status||t.status===status)&&(!query||[t.name,t.english,t.id,t.statement,...t.leanNames].some(x=>x.toLowerCase().includes(query.toLowerCase()))));
  return <div ref={scroll} className="proof-workspace" data-testid="proof-workspace">{theorem?<ProofArticle key={theorem.id} theorem={theorem}/>:<div className="proof-index">
    <header className="proof-index-header"><span className="proof-eyebrow">KNOTLAB · PROOF LIBRARY</span><h1>每一条结论，都有清楚的证明边界。</h1>
      <p>统一收录知识节点、课程正文中的数学命题与固定算例。先看完整陈述，再读中文论证和实际 Lean 源码；尚未完成的工作继续留在这里。</p></header>
    <p className="proof-demo-link"><a href="#invariants">不变量脉络：用同一三叶图比较 Alexander、Jones 与二元 Kauffman</a></p>
    <div className="proof-metrics" aria-label="教学定理证明覆盖统计">
      <div><strong>{summary.independentTeachingTheorems}</strong><span>独立教学定理</span></div>
      <div><strong>{summary.naturalComplete}</strong><span>完整中文证明</span></div>
      <div><strong>{summary.leanComplete}</strong><span>完整匹配 Lean</span></div>
      <div><strong>{summary.dualComplete}<small> / {summary.independentTeachingTheorems}</small></strong><span>完整双重证明 · {summary.dualCoveragePercent}%</span></div>
    </div>
    <p className="proof-count-note">原100条教学命题的完整Lean仍为48/100；Iteration08新增1条明确以卷曲律为前提的Kauffman系数命题，未闭合旧几何缺口。Iteration09仍为101条独立教学命题，完整匹配Lean为49条。</p>
    <p className="proof-count-note">Iteration10 深化课程与历史阅读，保留上述全部证明状态；新增解释、习题和历史关系不计作新增定理或 Lean 证明。<a href="#history">从历史问题进入课程</a></p>
    <p className="proof-count-note">另列 {summary.instanceRecords} 个固定实例；实例不计入教学定理分母。本轮补全 {theoremRegistry.increment.newNaturalProofs} 条自然语言证明，完整双重证明增加 {theoremRegistry.increment.newDualProofs} 条；新增 Lean theorem {theoremRegistry.increment.newLeanTheorems} 条，其中完整匹配新的教学定理 {theoremRegistry.increment.newFormalCoreTheorems} 条。底层审计共 {theoremRegistry.audit.declarations} 项，与教学覆盖率分开统计。</p>
    <div className="proof-filters"><label className="proof-search"><Search size={17}/><input aria-label="检索定理与 Lean 声明" value={query} onChange={e=>setQuery(e.target.value)} placeholder="检索定理、主题或 Lean 名称"/></label>
      <select value={status} onChange={e=>setStatus(e.target.value)} aria-label="筛选证明完成状态"><option value="">全部证明状态</option>{statuses.map(s=><option key={s} value={s}>{s} · {proofStatusLabels[s]} ({summary.byStatus[s]})</option>)}</select>
    </div>
    <div className="proof-status-legend">{statuses.map(s=><button className={status===s?'selected':''} key={s} onClick={()=>setStatus(status===s?'':s)}><ProofStatusBadge status={s}/></button>)}</div>
    <p className="proof-small" role="status">显示 {filtered.length} 条；每个 ID 只计一次。</p>
    <div className="proof-record-list">{filtered.map(t=><a className="proof-record" key={t.id} href={theoremHref(t.id)}>
      <div><span className="proof-record-domain">{t.domain}</span><h2>{t.name}</h2><p><ReadingText>{t.statement}</ReadingText></p></div><div className="proof-record-end"><ProofStatusBadge status={t.status}/><ArrowUpRight size={18}/></div>
    </a>)}</div>
    {filtered.length===0&&<p>没有匹配的记录。可以清除搜索或改变证明状态。</p>}
    <details className="proof-method"><summary>统计口径、原始基线与本轮增量</summary><ul>{theoremRegistry.methodology.map((m,i)=><li key={i}>{m}</li>)}</ul>
      <p>最早原始基线的49个独立教学节点按当前口径回审：A={theoremRegistry.baseline.oldNodeReview.dualComplete}；进一步识别旧课程正文的隐含命题后，基线范围扩大。扩大清单不等于新增证明。</p>
      <button onClick={()=>downloadJSON(theoremRegistry,'KnotLab-theorem-registry.json')}><Download size={16}/>下载完整定理注册表</button></details>
  </div>}</div>;
}
