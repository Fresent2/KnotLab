import { Fragment, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowLeft, ArrowRight, List, Search } from 'lucide-react';
import { historyFor, historyHref, storyChapters, storyEras } from '../../../../packages/knowledge-engine/knot-history';
import { sourceFor, type CitationUse } from '../../../../packages/knowledge-engine/sources';
import { Bibliography, CitationDocument, Cites } from './Bibliography';
import { RecentKnotResearch } from './RecentKnotResearch';
import { ReadingSketch } from './ReadingSketch';
import { CordPhotograph, HistoryTimeline, historyPlates, StoryClosingFigure, StoryPlate } from './HistoryAtlas';
import './knot-history.css';

const manuscripts = import.meta.glob<string>('../../../../data/knowledge/history-stories/*.md', { query: '?raw', import: 'default', eager: true });
const chapters = storyChapters.map(chapter => {
  const raw = manuscripts['../../../../data/knowledge/history-stories/' + chapter.id + '.md'];
  const sections = raw.trim().split(/^## /m).filter(Boolean).map(part => {
    const [heading, ...paragraphs] = part.trim().split(/\s*\n\s*\n\s*/);
    return { heading, paragraphs };
  });
  const legacy = historyFor(chapter.id);
  const original = legacy?.citations.map(c => ({ ...c, supports: c.supports ?? legacy.contribution })) ?? [];
  const additions = chapter.citations.filter(id => !original.some(ref => ref.sourceId === id)).map(sourceId => {
    const work = sourceFor(sourceId)!;
    return { sourceId, locator: work.locators[0], supports: work.supports[0] };
  });
  const references: CitationUse[] = [...original, ...additions];
  const sceneReferences = sections.map((_, i) => references.filter((_, n) => {
    if (original.length && n >= original.length) return i === 1;
    const oldScene = Math.min(n, sections.length - 2);
    return i === (oldScene === 0 ? 0 : oldScene + 1);
  }));
  const searchText = [chapter.id, chapter.year, chapter.title, chapter.keywords, ...references.map(r => sourceFor(r.sourceId)?.authors.join(' ')), raw].join(' ').toLocaleLowerCase();
  return { ...chapter, sections, references, sceneReferences, searchText };
});

type Props = { active: boolean; milestoneId?: string; invalid?: string };

export function KnotHistory({ active, milestoneId, invalid }: Props) {
  const [query, setQuery] = useState('');
  const [era, setEra] = useState('');
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const article = useRef<HTMLElement>(null);
  const directoryButton = useRef<HTMLButtonElement>(null);
  const places = useRef(new Map<string, number>());
  const current = useRef({ active: false, id: '' });
  const selected = chapters.find(chapter => chapter.id === milestoneId) ?? chapters[0];
  const selection = invalid !== undefined ? 'invalid:' + invalid : selected.id;
  const terms = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = chapters.filter(chapter => (!era || chapter.era === era) && terms.every(term => chapter.searchText.includes(term)));
  const index = chapters.indexOf(selected);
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

  return <article ref={article} className="knot-history-page" aria-label="纽结历史" hidden={!active}>
    <header className="history-page-heading"><div><h1>一根绳的历史</h1>
      <p>从石片上留下的一小股纤维，到数学家还在追问的一圈绳。</p></div>
      <HistoryTimeline key={selection} current={index}/><RecentKnotResearch/></header>
    <div className="history-layout">
      <aside className={'history-directory' + (directoryOpen ? ' is-open' : '')} aria-label="历史故事目录" onKeyDown={directoryKeys}>
        <button ref={directoryButton} className="history-directory-toggle" aria-expanded={directoryOpen} onClick={() => setDirectoryOpen(!directoryOpen)}><List size={16}/>{directoryOpen ? '收起目录' : '打开故事目录'}</button>
        <div className="history-directory-body">
          <h2>故事目录</h2>
          <label className="history-search"><Search size={15}/><input aria-label="搜索历史问题、人物或年份" value={query} onChange={e => setQuery(e.target.value)} placeholder="搜索故事、人物或年份"/></label>
          <label className="history-era-filter">历史阶段<select aria-label="筛选历史阶段" value={era} onChange={e => setEra(e.target.value)}><option value="">全部阶段</option>{storyEras.map(item => <option value={item.id} key={item.id}>{item.title}</option>)}</select></label>
          <p className="history-match-count" role="status">{matches.length} 篇故事{(query || era) && <button className="text-button" onClick={() => { setQuery(''); setEra(''); }}>清除筛选</button>}</p>
          {matches.length ? <ol className="history-list">{matches.map(item => <li key={item.id}><a href={historyHref(item.id)} aria-current={selected.id === item.id && invalid === undefined ? 'page' : undefined} onClick={() => setDirectoryOpen(false)}><time>{item.year}</time><strong>{item.title}</strong></a></li>)}</ol> : <p className="history-empty">没有找到故事，可以换一个关键词。</p>}
          <button className="history-directory-close" onClick={closeDirectory}>收起目录</button>
        </div>
      </aside>
      <div className="history-content">
        {invalid !== undefined ? <section className="history-not-found" role="status"><h2>没有找到这个历史节点</h2><a href="#history">从第一篇读起</a></section>
          : <CitationDocument key={selected.id} references={selected.references}><section className="history-milestone" data-history-id={selected.id} aria-label={selected.title}>
            <header className="history-milestone-heading"><p>{storyEras.find(item => item.id === selected.era)?.title} <span>·</span> {selected.year}</p>
              <h2>{selected.title}</h2></header>
            {selected.sections.map((scene, i) => <section className="story-section" key={scene.heading}>
              <h3>{scene.heading}</h3>
              {scene.paragraphs.map((paragraph, j) => <Fragment key={j}>
                <p>{paragraph}{j === scene.paragraphs.length - 1 && <Cites references={selected.sceneReferences[i]}/>}</p>
                {i === 0 && j === 0 && selected.id === 'first-cord' && <CordPhotograph/>}
                {j === 0 && i === (selected.id === 'first-cord' ? 2 : 0) && <ReadingSketch kind={selected.figure} caption={selected.caption}/>}
                {i === 1 && j === Math.max(1, Math.floor(scene.paragraphs.length / 2) - 1) && <StoryPlate plate={historyPlates[selected.id]} jones={selected.id === 'history-jones-1985'}/>}
                {i === selected.sections.length - 1 && j === 0 && <StoryClosingFigure plate={historyPlates[selected.id]}/>}
              </Fragment>)}
            </section>)}
            <Bibliography className="history-primary-sources"/>
            <nav className="history-paging" aria-label="历史故事翻页">{index > 0 ? <a href={historyHref(chapters[index - 1].id)}><ArrowLeft size={15}/>上一篇 · {chapters[index - 1].title}</a> : <span/>}{index + 1 < chapters.length && <a href={historyHref(chapters[index + 1].id)}>下一篇 · {chapters[index + 1].title}<ArrowRight size={15}/></a>}</nav>
          </section></CitationDocument>}
      </div>
    </div>
  </article>;
}
