import { illustrationFor, ReadingSketch } from './ReadingSketch';
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, BookOpen, Network, Route } from 'lucide-react';
import { auditFor, declarations, experiments, formalLinks, initialLookup, kindLabel, kindLabels, knowledge,
  knowledgeFor, knowledgeHref, lookupKnowledge, teachingNodeFor, type AuditedDeclaration, type Experiment,
  type KnowledgeLookup, type KnowledgeNode, type KnowledgeSection } from '../../../../packages/knowledge-engine/knowledge';
import { theoremForNode, theoremHref, proofStatusLabels } from '../../../../packages/knowledge-engine/theorems';
import { lessons } from '../../../../packages/knowledge-engine/curriculum';
import { experimentsForNode } from '../../../../packages/knowledge-engine/experiment-navigation';
import { LeanSource } from './LeanSource';
import { MathText } from './MathText';
import { ReadingText } from './ReadingText';
import { nodeLiterature } from '../../../../packages/knowledge-engine/node-literature';
import { Bibliography, CitationDocument } from './Bibliography';
import { NodeHistoryContext } from './CourseHistoryContext';
import { WorkbenchSearch } from './WorkbenchSearch';
import { ReaderNavigation } from './KnowledgeReader';
import { LocalKnowledgeGraph } from './LocalKnowledgeGraph';
import './knowledge.css';

const KnowledgeTeaching = lazy(() => import('./KnowledgeTeaching'));
const topics = [...new Set(knowledge.map(node => node.topic))];

type OpenEntry = (id: string, section?: KnowledgeSection) => void;
type ReadingNavigation = { navigationVersion: number; restorePosition: boolean };

function NodeLinks({ items, onOpen }: { items: KnowledgeNode[]; onOpen: OpenEntry }) {
  return <div className="node-links">{items.map(node => <button key={node.id} onClick={() => onOpen(node.id)}>{node.name}</button>)}</div>;
}

function ResearchEvidence({ proof, focus, onOpen, exact = false, navigationVersion, restorePosition }: {
  proof?: AuditedDeclaration; focus?: KnowledgeSection; onOpen: OpenEntry; exact?: boolean;
} & ReadingNavigation) {
  const [openSource, setOpenSource] = useState(exact || focus === 'source');
  const [openDependencies, setOpenDependencies] = useState(false);
  const evidence = useRef<HTMLElement>(null);
  useEffect(() => {
    if (focus === 'source' || exact && focus === 'proof') {
      setOpenSource(true);
      if (!restorePosition) evidence.current?.scrollIntoView({ block: 'start' });
    }
  }, [focus, exact, navigationVersion, restorePosition]);
  return <section className="teaching-section" aria-label="形式化依据" ref={evidence}>
    <h3 data-reader-heading>形式化状态</h3>
    <div className="verification-row"><span className={'status' + (proof ? ' good' : '')}>
      {proof ? '已编译 · 公理审计通过' : '待 Lean 形式化'}
    </span>{proof && !exact && <code>{proof.name}</code>}</div>
    {proof && <>
      <p>公理依赖 {proof.axioms.length ? proof.axioms.join('、') : '空集'}</p>
      <details open={openSource} onToggle={event => setOpenSource(event.currentTarget.open)}>
        <summary>查看 Lean 源码</summary>{openSource && <LeanSource name={proof.name} />}
      </details>
      {!exact && <button className="text-button" type="button" onClick={() => onOpen(proof.name, 'source')}>定位到此 Lean 声明</button>}
      <details open={openDependencies} onToggle={event => setOpenDependencies(event.currentTarget.open)}>
        <summary>查看全部 Lean 直接依赖</summary>
        {openDependencies && [{ label: '声明类型', values: proof.typeDependencies }, {
          label: proof.theorem ? '证明值' : '定义值', values: proof.valueDependencies,
        }].map(bucket => <div key={bucket.label}>
          <h5>{bucket.label}</h5>
          <ul className="dependency-list">{bucket.values.map(value => <li key={value.name}>
            {auditFor(value.name) ? <button type="button" className="text-button" onClick={() => onOpen(value.name, 'source')}>
              <code>{value.name}</code>
            </button> : <code>{value.name}</code>}
            <small>{value.module}</small>
          </li>)}</ul>
        </div>)}
      </details>
    </>}
  </section>;
}

function DeclarationArticle({ declaration, focus, onOpen, navigationVersion, restorePosition }: {
  declaration: AuditedDeclaration; focus?: KnowledgeSection; onOpen: OpenEntry;
} & ReadingNavigation) {
  const parent = teachingNodeFor(declaration.name, declaration.module);
  const lessonLinks = lessons.filter(lesson => lesson.lean.includes(declaration.name));
  return <>
    <div className="node-type"><BookOpen size={14} /> {declaration.theorem ? 'Lean 定理' : 'Lean 声明'} · {declaration.module}</div>
    <h2 className="declaration-title">{declaration.name}</h2>
    {parent && <p>图解、中文推导和用途可在相关知识条目查阅。</p>}
    {parent && <button onClick={() => onOpen(parent.id)}>图解与应用 · {parent.name}</button>}
    {lessonLinks.length > 0 && <p className="muted">课程中引用此声明的练习 · {lessonLinks.map(lesson => lesson.title).join('、')}</p>}
    {declaration.type&&<details className="declaration-actual-type"><summary>实际 Lean 完整类型</summary><pre><code>{declaration.type}</code></pre></details>}
    <ResearchEvidence proof={declaration} focus={focus} onOpen={onOpen} exact
      navigationVersion={navigationVersion} restorePosition={restorePosition} />
  </>;
}

function TeachingArticle({ node, focus, certificate, onOpen, onExperiment, onLesson, onCertificate,
  navigationVersion, restorePosition }: {
  node: KnowledgeNode; focus?: KnowledgeSection; certificate?: ReactNode; onOpen: OpenEntry;
  onExperiment: (experiment: Experiment) => void; onLesson: (id: string) => void; onCertificate?: () => void;
} & ReadingNavigation) {
  const proof = auditFor(node.lean);
  const registered = theoremForNode(node.id);
  const sketch = illustrationFor(node.id, node.name, registered?.id);
  const certificateSection = useRef<HTMLElement>(null);
  const sections = lessons.filter(lesson => lesson.node === node.id ||
    lesson.workedExample?.steps.some(step => step.basis === node.id));
  const prerequisites = knowledge.filter(candidate => node.prerequisites.includes(candidate.id));
  const related = knowledge.filter(candidate => node.related.includes(candidate.id));
  const formal = formalLinks(node);
  const experiment = experiments.find(candidate => candidate.id === node.experiment);
  const activityLinks = experimentsForNode(node.id);
  const hasCertificate = Boolean(certificate);
  useEffect(() => {
    if (!restorePosition && focus === 'certificate' && hasCertificate) certificateSection.current?.scrollIntoView({ block: 'start' });
  }, [focus, hasCertificate, navigationVersion, restorePosition]);

  return <CitationDocument references={nodeLiterature(node.id)}>
    <div className="node-type"><BookOpen size={14} /> {kindLabel(node.kind)} · {node.topic}</div>
    <h2>{node.name}</h2>
    <p className="muted">{node.english}</p>
    {['kauffman-two','jones','bracket','alexander','fox-derivative','alexander-matrix','fox-wirtinger-row'].includes(node.id)&&<p className="proof-demo-link"><a href="#invariants">不变量脉络 · 同一张三叶图的Alexander、Jones与二元Kauffman</a></p>}
    <NodeHistoryContext nodeId={node.id}/>
    {registered && <div className="registered-proof-link"><a href={theoremHref(registered.id)}>{node.id==='kauffman-two'?'条件 RI 系数命题':'统一定理与双重证明'} · {registered.status} · {proofStatusLabels[registered.status]}</a><a href="#proofs">全库覆盖情况</a></div>}
    {node.id==='kauffman-two'&&<p className="proof-scope">Iteration08加入的 A 级声明只证明“给定正负卷曲律时的归一化抵消”。本节点的一般 Λ 存在唯一性仍依赖所列文献，未在 Lean 中完整形式化。</p>}
    <div className={sketch ? "illustrated-row" : undefined}><div><div className="statement-card"><small>命题与适用条件</small><p><ReadingText>{node.statement}</ReadingText></p></div>
    {node.formula && <MathText block>{node.formula}</MathText>}</div>{sketch && <ReadingSketch {...sketch}/>}</div>
    <div className="node-links knowledge-jumps" aria-label="条目段落">
      <button onClick={() => onOpen(node.id, 'proof')}>{['theorem', 'proposition', 'lemma'].includes(node.kind) ? '跳到证明' : '跳到推导'}</button>
      <button onClick={() => onOpen(node.id, 'uses')}>跳到用途</button>
      {proof && <button onClick={() => onOpen(node.id, 'source')}>跳到 Lean 依据</button>}
      {onCertificate && <button onClick={onCertificate}>查看本次 RII 证书</button>}
    </div>
    {certificate && focus === 'certificate' && <section className="teaching-section certificate-instance" ref={certificateSection}
      aria-label="本次证书">{certificate}</section>}
    <KnowledgeTeaching node={node} focus={focus} onOpen={onOpen}
      navigationVersion={navigationVersion} restorePosition={restorePosition} />
    {certificate && focus !== 'certificate' && <section className="teaching-section certificate-instance" ref={certificateSection}
      aria-label="本次证书">{certificate}</section>}
    {sections.length > 0 && <nav className="node-links" aria-label="相关入门小节">
      {sections.map(lesson => <button onClick={() => onLesson(lesson.id)} key={lesson.id}><BookOpen size={14} />{lesson.title}</button>)}
    </nav>}
    {activityLinks.length > 0 && <section className="knowledge-actual-experiments" aria-label="当前概念的真实实验">
      <h3 data-reader-heading>把概念带回实验</h3>
      <nav>{activityLinks.map(link => <div key={link.href}><a href={link.href}>{link.title}</a><p>{link.purpose}</p></div>)}</nav>
      <p className="knowledge-experiment-scope">先修概念见学习路线；数学证明依赖和 Lean 实际依赖见定理页。</p>
    </section>}
    <LocalKnowledgeGraph key={node.id} node={node} onOpen={onOpen} />
    {related.length > 0 && <div className="knowledge-learning-links" aria-label="相关概念"><NodeLinks items={related} onOpen={onOpen} /></div>}
    {formal.length > 0 && <><h3 data-reader-heading>直接 Lean 依赖</h3><NodeLinks items={formal} onOpen={onOpen} /></>}
    <ResearchEvidence proof={proof} focus={focus} onOpen={onOpen}
      navigationVersion={navigationVersion} restorePosition={restorePosition} />
    {experiment && <button className="primary" onClick={() => onExperiment(experiment)}><Route size={15} /> 在当前结试做 · {experiment.name}</button>}
    <Bibliography label="条目原文出处" legacyUrls={node.sources}/>
  </CitationDocument>;
}

export function KnowledgeLab({ id, focus, pinned, lookup, onLookup, onSelect, onOpen, onExperiment, onLesson,
  certificate, onCertificate, onReturn, onBackToResults, navigationVersion, restorePosition }: {
  id: string; focus?: KnowledgeSection; pinned: boolean; lookup: KnowledgeLookup;
  onLookup: (lookup: KnowledgeLookup) => void; onSelect: OpenEntry; onOpen: OpenEntry;
  onExperiment: (experiment: Experiment) => void; onLesson: (id: string) => void;
  certificate?: ReactNode; onCertificate?: () => void; onReturn?: () => void; onBackToResults: () => void;
} & ReadingNavigation) {
  const results = lookupKnowledge(lookup);
  const selectedId = pinned || results.some(({ item }) => item.id === id) ? id : results[0]?.item.id;
  const node = selectedId ? knowledgeFor(selectedId) : undefined;
  const declaration = selectedId && !node ? auditFor(selectedId) : undefined;
  const activeSection = selectedId === id ? focus : undefined;
  const index = useRef<HTMLElement>(null);
  const article = useRef<HTMLElement>(null);
  function change(next: KnowledgeLookup) {
    const directory = index.current?.closest<HTMLElement>('[data-reader-navigation]');
    if (directory) directory.scrollTop = 0;
    onLookup(next);
  }
  function select(item: { id: string }) {
    onSelect(item.id);
    requestAnimationFrame(() => {
      article.current?.focus({ preventScroll: true });
      article.current?.scrollIntoView({ block: 'nearest' });
    });
  }
  return <div className="lab-content knowledge-content" aria-label="知识图谱">
    <ReaderNavigation><div className="reader-index-navigation">
    <WorkbenchSearch label="搜索知识条目" hint="搜中文、定理、Lean 声明或用途" value={lookup.query}
      onChange={query => change({ ...lookup, query })} onEnter={() => { if (results[0]) select(results[0].item); }} />
    <div className="filter-row knowledge-filters">
      <label>主题 <select aria-label="主题" value={lookup.topic} onChange={event => change({ ...lookup, topic: event.target.value })}>
        <option value="">全部</option>{topics.map(topic => <option key={topic}>{topic}</option>)}</select></label>
      <label>类型 <select aria-label="类型" value={lookup.kind} onChange={event => change({ ...lookup, kind: event.target.value })}>
        <option value="">全部</option>{Object.entries(kindLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
      <label>状态 <select aria-label="状态" value={lookup.status} onChange={event => change({ ...lookup, status: event.target.value })}>
        <option value="">全部</option><option value="audited">已审计</option><option value="open">待形式化</option></select></label>
      <label className="lean-index-filter"><input type="checkbox" checked={lookup.declarationsOnly}
        onChange={event => change({ ...lookup, declarationsOnly: event.target.checked, kind: '', status: '' })} />
        Lean 声明（{declarations.length}）</label>
    </div>
    <div className="knowledge-results">
      <span role="status">{results.length} 个结果</span>
      {pinned && <button type="button" className="text-button" onClick={onBackToResults}>返回检索结果</button>}
    </div>
      <nav ref={index} className="node-index" aria-label="知识节点">
        {results.length === 0 && <div className="search-empty"><p>没有符合当前条件的条目。</p>
          <button type="button" onClick={() => change(initialLookup)}>清除搜索与筛选</button></div>}
        {results.map(({ item, match }) => <button className={item.id === selectedId ? 'active' : ''} key={item.id}
          aria-current={item.id === selectedId ? 'true' : undefined} aria-label={item.title} onClick={() => select(item)}>
          <span className="search-result-title">{item.title}</span><small>{kindLabel(item.kind)}</small>
          {lookup.query.trim() && <span className="search-result-match"><ReadingText>{match && match !== item.title ? match : item.summary}</ReadingText></span>}
        </button>)}
      </nav>
    </div></ReaderNavigation>
    <div className="knowledge-layout">
      {onReturn && <button type="button" className="text-button reader-return" onClick={onReturn}><ArrowLeft size={15} /> 返回刚才的推导</button>}
      {(node || declaration) && <article className="lab-section node-detail" ref={article} tabIndex={-1} key={selectedId}>
        <a className="entry-link" href={knowledgeHref(selectedId!, activeSection)} title="可复制此条目链接">条目链接</a>
        {node && <Suspense fallback={<p role="status">正在载入图解与详细推导…</p>}><TeachingArticle node={node} focus={activeSection} onOpen={onOpen}
          navigationVersion={navigationVersion} restorePosition={restorePosition}
          certificate={node.id === 'certificate-sound' ? certificate : undefined}
          onCertificate={['certificate-sound', 'r2-annular', 'r2-two-strand'].includes(node.id) ? onCertificate : undefined}
          onExperiment={onExperiment} onLesson={onLesson} /></Suspense>}
        {declaration && <DeclarationArticle declaration={declaration} focus={activeSection} onOpen={onOpen}
          navigationVersion={navigationVersion} restorePosition={restorePosition} />}
      </article>}
      {!node && !declaration && <section className="reader-empty"><h2>换一个关键词，继续探索</h2>
        <p>当前筛选没有匹配的知识条目。可以搜索概念、用途或 Lean 声明，也可以清除条件后从目录开始。</p>
        <button type="button" onClick={() => change(initialLookup)}>显示全部知识条目</button></section>}
    </div>
  </div>;
}
