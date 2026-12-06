import { BookOpen, ExternalLink } from 'lucide-react';
import { curriculum, lessons } from '../../../../packages/knowledge-engine/curriculum';
import { knowledgeLabel } from '../../../../packages/knowledge-engine/knowledge';
import sourceMap from '../../../../data/knowledge/source-map.json';
import { sources } from '../../../../packages/knowledge-engine/sources';
import { WorkbenchSearch } from './WorkbenchSearch';
import { ReaderNavigation } from './KnowledgeReader';
import { ReadingDetails } from './ReadingDetails';

export interface SourceFilter { query: string; chapter: string }

export function SourceCatalog({ onLesson, onNode, filter, onFilter }: {
  onLesson: (id: string) => void; onNode: (id: string) => void;
  filter: SourceFilter; onFilter: (filter: SourceFilter) => void;
}) {
  const { query, chapter } = filter;
  const chapterLessons = new Set(curriculum.find(item => item.id === chapter)?.lessons.map(lesson => lesson.id));
  const term = query.trim().toLocaleLowerCase();
  const filtered = sources.filter(source => (!chapter || source.lessonIds.some(id => chapterLessons.has(id))) &&
    (!term || [source.title, ...source.authors, ...source.supports, source.id].join(' ').toLocaleLowerCase().includes(term)));
  return <section className="source-catalog" aria-label="课程文献索引">
    <header className="reading-header"><p className="eyebrow">READ & TRACE</p><h2>每一步，都能找到出处</h2>
      <p>按作品合并镜像。下方列出实际核读的章节，以及采用这些材料的课程和条目。</p></header>
    <ReaderNavigation><div className="reader-source-navigation">
    <h3>查找文献</h3><p className="muted">按作者、结论或课程章节缩小范围。</p>
    <div className="source-catalog-tools">
      <WorkbenchSearch label="搜索文献" hint="作者、标题或支持的结论" value={query} onChange={query => onFilter({ ...filter, query })} />
      <label>课程章节 <select value={chapter} aria-label="文献所属章节" onChange={event => onFilter({ ...filter, chapter: event.target.value })}>
        <option value="">全部章节</option>{curriculum.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select></label>
    </div>
    <p className="reader-source-count">{filtered.length} / {sources.length} 份作品</p>
    {(query || chapter) && <button type="button" onClick={() => onFilter({ query: '', chapter: '' })}>清除文献筛选</button>}
    <p className="muted">点击正文中的课程或知识条目继续阅读；返回索引时会保留筛选和位置。</p>
    </div></ReaderNavigation>
    <p className="muted" role="status">{filtered.length} 份作品 · 全索引 {sources.filter(item => item.readStatus === 'read').length} 份已核读指定段落</p>
    {!filtered.length && <div className="search-empty"><p>没有找到这些条件下的文献。</p><button onClick={() => onFilter({ query: '', chapter: '' })}>清除文献筛选</button></div>}
    <div className="source-catalog-list">{filtered.map(source => <article className="source-card" key={source.id}>
      <div className="source-card-heading"><BookOpen size={18} /><div><h3 data-reader-heading>{source.title}</h3><p>{source.authors.join(' · ')} · {source.year ?? '年份未标'}</p></div></div>
      <span className="evidence-tag">{source.readStatus === 'read' ? '已核读指定段落' : '仅题录 · 延伸阅读'}</span>
      <p className="source-locator">{source.locators.join('；')}</p>
      <ul>{source.supports.map((support, index) => <li key={index}>{support}</li>)}</ul>
      <a href={source.url} target="_blank" rel="noreferrer">打开原文 <ExternalLink size={13} /></a>
      <div className="node-links" aria-label="采用此文献的页面">{source.lessonIds.map(id => <button key={id} onClick={() => onLesson(id)}>
        课程 · {lessons.find(lesson => lesson.id === id)?.title ?? id}</button>)}
        {source.nodeIds.map(id => <button key={id} onClick={() => onNode(id)}>条目 · {knowledgeLabel(id)}</button>)}
      </div>
      {sourceMap.some(mapping => mapping.sourceId === source.id) && <ReadingDetails disclosureKey={`source-map:${source.id}`} className="source-course-map"><summary>原文如何进入内置课程</summary>{sourceMap.filter(mapping => mapping.sourceId === source.id).map(mapping => <div key={mapping.lessonId} className="source-map-row">
        <h4>{lessons.find(lesson => lesson.id === mapping.lessonId)?.title}</h4><p>{mapping.locators.join('；')}</p>
        <p>内置定义 {mapping.definitionSections.length} 段 · 命题 {mapping.theoremSections.length} 段 · 论证 {mapping.proofSections.length} 段 · 自检练习 {mapping.exerciseQuestions.length} 道</p>
        <p>{mapping.formalDeclarations.length ? `对应 ${mapping.formalDeclarations.length} 条实际 Lean 声明，具体覆盖见正文。` : '本课所引拓扑论证仍依赖文献，未声明已经形式化。'}</p>
        <button className="text-button" onClick={() => onLesson(mapping.lessonId)}>打开课程与内嵌实验</button>
      </div>)}</ReadingDetails>}
      <ReadingDetails disclosureKey={`source-license:${source.id}`}><summary>核读记录与素材许可</summary><p>{source.readNote}</p><p>{source.licenseNote}</p><code>{source.id}</code></ReadingDetails>
    </article>)}</div>
  </section>;
}
