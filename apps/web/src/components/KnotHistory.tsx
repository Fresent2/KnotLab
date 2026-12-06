import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, History, List, Search } from 'lucide-react';
import { courseHref, lessons } from '../../../../packages/knowledge-engine/curriculum';
import { knowledgeHref, knowledgeLabel } from '../../../../packages/knowledge-engine/knowledge';
import { findHistory, historyFor, historyHref, historyMilestones, knotHistory } from '../../../../packages/knowledge-engine/knot-history';
import { sourceFor } from '../../../../packages/knowledge-engine/sources';
import { theoremFor, theoremHref } from '../../../../packages/knowledge-engine/theorems';
import { ReadingText } from './ReadingText';
import { SourceReferences } from './SourceReferences';
import { TextbookFigure } from './TextbookFigure';
import './knot-history.css';

type Props = { active: boolean; milestoneId?: string; invalid?: string };

/** A sourced problem history; its arrows never stand for formal proof dependencies. */
export function KnotHistory({ active, milestoneId, invalid }: Props) {
  const [query, setQuery] = useState('');
  const [era, setEra] = useState('');
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [compare, setCompare] = useState(false);
  const [disclosures, setDisclosures] = useState<Record<string, boolean>>({});
  const article = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const directoryButton = useRef<HTMLButtonElement>(null);
  const places = useRef(new Map<string, number>());
  const current = useRef({ active: false, id: '' });
  const selected = historyFor(milestoneId) ?? historyMilestones[0];
  const selection = invalid !== undefined ? 'invalid:' + invalid : selected?.id ?? '';
  const matches = findHistory(query, era);
  const index = historyMilestones.findIndex(item => item.id === selected?.id);
  const relations = knotHistory.relations.filter(edge => edge.from === selected?.id || edge.to === selected?.id);
  const citations = selected?.citations.map(c => ({ sourceId: c.sourceId, locator: c.locator, supports: c.supports ?? selected.contribution }));
  const evidenceSources = new Set(historyMilestones.flatMap(item => item.citations.map(c => c.sourceId)));

  useLayoutEffect(() => {
    const previous = current.current;
    current.current = { active, id: selection };
    if (!active) return;
    if (previous.active && previous.id === selection) return;
    const target = places.current.get(selection) ?? 0;
    let stopped = false;
    let frame = 0;
    const stop = () => { stopped = true; observer?.disconnect(); cancelAnimationFrame(frame); };
    const restore = () => {
      if (stopped) return;
      window.scrollTo({ top: target, behavior: 'instant' });
      if (document.documentElement.scrollHeight - innerHeight + 2 >= target) stop();
    };
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { frame = requestAnimationFrame(restore); }) : undefined;
    if (article.current) observer?.observe(article.current);
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('keydown', stop);
    frame = requestAnimationFrame(restore);
    return () => {
      stop();
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', stop);
    };
  }, [active, selection]);

  useEffect(() => {
    const remember = () => { if (current.current.active) places.current.set(current.current.id, scrollY); };
    window.addEventListener('scroll', remember, { passive: true });
    return () => window.removeEventListener('scroll', remember);
  }, []);

  function toggle(key: string) { setDisclosures(value => ({ ...value, [key]: !value[key] })); }
  function select() { setDirectoryOpen(false); setCompare(false); }
  function directoryKeys(event: KeyboardEvent<HTMLElement>) {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>('.history-list a'));
    const at = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (at < 0 || !links.length) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? links.length - 1
      : Math.max(0, Math.min(links.length - 1, at + (event.key === 'ArrowDown' ? 1 : -1)));
    links[next].focus();
  }
  function closeDirectory() { setDirectoryOpen(false); directoryButton.current?.focus(); }

  return <article ref={article} className="knot-history-page" aria-label="结理论历史课程" hidden={!active}>
    <header className="history-page-heading">
      <p className="history-eyebrow"><History size={16}/> 结理论的问题与方法</p>
      <h1>{knotHistory.title}</h1>
      <p><ReadingText>{knotHistory.introduction}</ReadingText></p>
      <div className="history-page-meta"><span>{historyMilestones.length} 个历史节点</span><span>{evidenceSources.size} 份所引作品</span><a href="#academy">回到课程学院 <ArrowRight size={14}/></a></div>
    </header>
    <details className="history-reading-guide"><summary>怎样把历史读成一条数学学习路线</summary>
      <ol>{knotHistory.readingGuide.map((text, i) => <li key={i}><ReadingText>{text}</ReadingText></li>)}</ol>
      <p>出版年、数学定理成立与本项目的证明状态分别记录。历史关系由人工依据文献整理，形式依赖仍以 Lean 的实际类型和证明项为准。</p>
    </details>
    <div className="history-layout">
      <aside className={'history-directory' + (directoryOpen ? ' is-open' : '')} aria-label="历史节点目录" onKeyDown={directoryKeys}>
        <button ref={directoryButton} className="history-directory-toggle" aria-expanded={directoryOpen} onClick={() => setDirectoryOpen(value => !value)}><List size={16}/> {directoryOpen ? '收起历史目录' : '查找历史节点'}</button>
        <div className="history-directory-body">
          <h2>按问题找到这一站</h2>
          <label className="history-search"><Search size={15}/><input aria-label="搜索历史问题、人物或年份" value={query} onChange={e => setQuery(e.target.value)} placeholder="如：结表、Fox、归一化"/></label>
          <label className="history-era-filter">历史阶段<select aria-label="筛选历史阶段" value={era} onChange={e => setEra(e.target.value)}><option value="">全部阶段</option>{knotHistory.eras.map(item => <option value={item.id} key={item.id}>{item.title}</option>)}</select></label>
          <p className="history-match-count" role="status">找到 {matches.length} 个节点{(query || era) && <button className="text-button" onClick={() => { setQuery(''); setEra(''); }}>清除筛选</button>}</p>
          {matches.length ? <ol className="history-list">{matches.map(item => <li key={item.id}><a href={historyHref(item.id)} aria-current={selected?.id === item.id && invalid === undefined ? 'page' : undefined} onClick={select}><time>{item.yearLabel}</time><strong>{item.title}</strong><span>{item.question}</span></a></li>)}</ol> : <p className="history-empty">没有匹配的节点。可以用问题关键词搜索，或清除筛选；右侧保留你正在阅读的节点。</p>}
          <p className="history-keyboard-note">目录链接支持上下方向键、Home／End；按 Enter 打开。</p>
          <button className="history-directory-close" onClick={closeDirectory}>收起目录并返回按钮</button>
        </div>
      </aside>
      <div className="history-content">
        <div className="history-view-tabs" role="group" aria-label="历史阅读方式"><button aria-pressed={!compare} onClick={() => setCompare(false)}>阅读这一站</button><button aria-pressed={compare} onClick={() => setCompare(true)}>跨时代比较</button></div>
        {invalid !== undefined ? <section className="history-not-found" role="status"><h2>没有找到这个历史节点</h2><p>该链接没有对应的已发布条目。</p><a href="#history">返回历史课程起点</a></section>
          : compare ? <section className="history-comparison" aria-label="历史方法比较"><h2>同一个分类问题，为什么会有不同工具</h2><p>先比较各自保留的信息和适用条件，再判断计算或证明能支持什么结论。</p>
            {knotHistory.comparisonQuestions.map(item => <section key={item.id} className="history-comparison-question"><h3><ReadingText>{item.question}</ReadingText></h3><details open={Boolean(disclosures[item.id + ':hint'])} onToggle={e => { const open = e.currentTarget.open; setDisclosures(value => value[item.id + ':hint'] === open ? value : { ...value, [item.id + ':hint']: open }); }}><summary>思考提示</summary><p><ReadingText>{item.hint}</ReadingText></p></details><button className="text-button" aria-expanded={Boolean(disclosures[item.id])} onClick={() => toggle(item.id)}>核对答案与理由</button>{disclosures[item.id] && <p className="history-answer"><ReadingText>{item.answer}</ReadingText></p>}</section>)}
            <p><a href="#invariants">回到同一张图的实际 Jones／Fox 账本</a></p>
          </section> : selected && <section className="history-milestone" aria-label={selected.title} data-history-id={selected.id}>
            <header className="history-milestone-heading"><p>{knotHistory.eras.find(item => item.id === selected.eraId)?.title} <span>·</span> {selected.yearLabel}</p><h2 ref={heading} tabIndex={-1}>{selected.title}</h2><a className="lesson-link" href={historyHref(selected.id)}>本节点链接</a></header>
            <section className="history-problem"><h3>当时需要解决什么</h3><p><ReadingText>{selected.question}</ReadingText></p></section>
            <section className="history-contribution"><h3>这项工作改变了什么</h3><p><ReadingText>{selected.contribution}</ReadingText></p></section>
            <div className="history-explanation">{selected.explanation.map((text, i) => <p key={i}><ReadingText>{text}</ReadingText></p>)}</div>
            {selected.figureIds.map(id => <TextbookFigure key={id} id={id}/>)}
            <section className="history-boundary"><h3>它能说明什么，边界在哪里</h3><p><ReadingText>{selected.boundary}</ReadingText></p></section>
            <section className="history-primary-sources"><h3>回到原文核查</h3><SourceReferences references={citations}/><ul>{selected.citations.map((c, i) => <li key={c.sourceId + i}><strong>{c.locator}</strong><span> · </span><ReadingText>{c.readScope}</ReadingText>{' '}<a href={c.url} target="_blank" rel="noreferrer">核对这一出处</a></li>)}</ul></section>
            {selected.theoremIds.length > 0 && <section className="history-proof-status"><h3>本项目目前证明到了哪里</h3><p>以下状态来自当前定理注册表；原文中的经典结论与本项目的形式化进度分开呈现。</p><ul>{selected.theoremIds.map(id => { const theorem = theoremFor(id); return theorem && <li key={id}><a href={theoremHref(id)}>{theorem.name}</a><span className="history-status-badge">{theorem.status}</span><span>{theorem.naturalComplete ? '自然证明完整' : '自然证明仍有缺口'}；{theorem.leanCoverage === 'complete' ? '完整匹配 Lean' : theorem.leanCoverage === 'partial' ? 'Lean 部分覆盖' : '完整 Lean 仍缺'}</span></li>; })}</ul></section>}
            <section className="history-course-bridge"><h3><BookOpen size={18}/> 在课程中把这一步算清楚</h3><nav aria-label="本历史节点关联课程">{selected.lessonIds.map(id => <a key={id} href={courseHref(id)}>{lessons.find(item => item.id === id)?.title ?? id}<ArrowRight size={14}/></a>)}</nav>{selected.nodeIds.length > 0 && <p className="history-node-links">相关对象：{selected.nodeIds.map(id => <a key={id} href={knowledgeHref(id)}>{knowledgeLabel(id)}</a>)}</p>}</section>
            <section className="history-activity" aria-label="本节点学习任务"><h3>带着问题做一次实验</h3><p><ReadingText>{selected.activity.question}</ReadingText></p><details open={Boolean(disclosures[selected.id + ':activity-hint'])} onToggle={e => { const open = e.currentTarget.open; setDisclosures(value => value[selected.id + ':activity-hint'] === open ? value : { ...value, [selected.id + ':activity-hint']: open }); }}><summary>查看提示</summary><p><ReadingText>{selected.activity.hint}</ReadingText></p></details><button className="text-button" aria-expanded={Boolean(disclosures[selected.id + ':activity-answer'])} onClick={() => toggle(selected.id + ':activity-answer')}>查看答案与理由</button>{disclosures[selected.id + ':activity-answer'] && <p className="history-answer"><ReadingText>{selected.activity.answer}</ReadingText></p>}<a className="history-experiment-link" href={selected.activity.experimentEntry}>{selected.activity.experimentLabel}<ArrowRight size={14}/></a></section>
            {relations.length > 0 && <section className="history-connections"><h3>这一步怎样通向其他方法</h3><p className="muted">以下是有文献依据的历史／教学关系，由人工整理；不表示数学蕴含或 Lean 依赖。</p>{relations.map(edge => { const from = historyFor(edge.from), to = historyFor(edge.to); return <article key={edge.id}><span className="history-relation-kind">{knotHistory.kindLabels[edge.kind]}</span><h4><a href={historyHref(edge.from)}>{from?.title}</a><span aria-label="关系方向"> → </span><a href={historyHref(edge.to)}>{to?.title}</a></h4><strong>{edge.label}</strong><p><ReadingText>{edge.meaning}</ReadingText></p><p className="muted"><ReadingText>{edge.boundary}</ReadingText></p><p className="history-relation-sources">依据：{edge.sourceIds.map(id => { const s = sourceFor(id); return s && <a key={id} href={s.url} target="_blank" rel="noreferrer">{s.authors.join('、')} · {s.year}</a>; })}</p></article>; })}</section>}
            <nav className="history-paging" aria-label="历史节点翻页">{index > 0 ? <a href={historyHref(historyMilestones[index - 1].id)}><ArrowLeft size={14}/> 上一站 · {historyMilestones[index - 1].yearLabel}</a> : <span/>}{index + 1 < historyMilestones.length ? <a href={historyHref(historyMilestones[index + 1].id)}>下一站 · {historyMilestones[index + 1].yearLabel}<ArrowRight size={14}/></a> : <a href="#academy">回到课程学院<ArrowRight size={14}/></a>}</nav>
          </section>}
      </div>
    </div>
  </article>;
}
