import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, Workflow } from 'lucide-react';
import { PROJECTION_LABELS, type Projection } from '../../../../packages/geometry-engine/projection';
import type { Braid } from '../../../../packages/knot-model/braid';
import { courseHref, curriculum, derivationTargets, isAlexanderTarget, lessons, type CourseLesson, type SurgeryExperiment } from '../../../../packages/knowledge-engine/curriculum';
import { auditFor, knowledge, type KnowledgeSection } from '../../../../packages/knowledge-engine/knowledge';
import type { useCalculation } from '../use-calculation';
import { AlexanderCofactor, BurauTrace, startLayer, type AlexanderProgress } from './AlexanderLab';
import { BracketDerivation, visibleSmoothingIndex, type DerivationProgress } from './BracketDerivation';
import { DiagramReading, MirrorComparison } from './CoursePractice';
import { DiagramView, SmoothingStateView } from './DiagramView';
import { LeanSource } from './LeanSource';
import { MathText } from './MathText';
import { ReadingText } from './ReadingText';
import { Bibliography, CitationDocument, Cites } from './Bibliography';
import { CourseMarginNotes, CourseReading } from './CourseReading';
import { CourseLecture, LessonRecord } from './CourseLecture';
import { figureReferences } from './TextbookFigure';
import { CourseHistoryContext } from './CourseHistoryContext';
import { LessonStudyGuide, studyExperimentHref } from './LessonStudyGuide';
import { SurgeryExperimentView } from './SurgeryLab';
import { ReaderNavigation } from './KnowledgeReader';
import { getReadingScroll, scrollReadingTo } from './reading-scroll';
import './course.css';

export type CourseMode = 'read' | 'practice' | 'index';
type Progress = { derivation: DerivationProgress; matrix: AlexanderProgress; crossing: number | null; component?: number };
type Bookmarks = { source: object; visit: number; byLesson: Record<string, Progress>; last: Progress };
type Props = {
  visible: boolean; mode: CourseMode; onMode: (mode: CourseMode) => void;
  lessonId: string; onLesson: (id: string) => void; visit: number;
  braid: Braid; label: string; projection?: Projection; projectionError?: string; matched: boolean;
  selected: number | null; onSelect: (index: number) => void; defaultCrossing: number;
  calculation: ReturnType<typeof useCalculation>; derivation: DerivationProgress; matrix: AlexanderProgress;
  onNode: (id: string, section?: KnowledgeSection) => void; onRii: () => void; onWorkbench?: () => void;
  onExample?: (id: string) => void;
  onExperiment?: (config: SurgeryExperiment) => void;
};

function LessonEvidence({ lesson, open, toggle, onNode }: {
  lesson: CourseLesson; open: boolean; toggle: () => void; onNode: (id: string, section?: KnowledgeSection) => void;
}) {
  const node = knowledge.find(item => item.id === lesson.node)!;
  return <section className="course-evidence" aria-label="本节数学依据">
    <button type="button" className="course-disclosure" aria-expanded={open} onClick={toggle}>
      <BookOpen size={16} /> {lesson.lean.length ? '本节公式与 Lean 依据' : '本节公式与文献依据'} <ChevronDown size={16} /></button>
    {open && <div className="course-evidence-body">
      <MathText block>{lesson.formula}</MathText><p><ReadingText>{lesson.basis}</ReadingText> <Cites references={lesson.references} /></p>
      {lesson.evidence && <p className="evidence-scope">{lesson.evidence.scope}</p>}
      {lesson.lean.map(name => {
        const declaration = auditFor(name)!;
        return <div className="course-declaration" key={name}>
          <p><strong>{declaration.theorem ? '已审计定理' : '已审计定义'}</strong> <code>{name}</code></p>
          <LeanSource name={name} />
          <button type="button" className="text-button" onClick={() => onNode(name, 'source')}>定位到此 Lean 声明</button>
        </div>;
      })}
      <button className="text-button" onClick={() => onNode(lesson.node)}>查阅知识节点 · {node.name} <ArrowRight size={14} /></button>
    </div>}
  </section>;
}

export function CourseLab({ visible, mode, onMode, lessonId, onLesson, visit, braid, label, projection, projectionError,
  matched, selected, onSelect, defaultCrossing, calculation, derivation, matrix, onNode, onRii, onWorkbench, onExample, onExperiment }: Props) {
  const [bookmarks, setBookmarks] = useState<Bookmarks>();
  const [disclosures, setDisclosures] = useState<Record<string, boolean>>({});
  const [experimentConfigs, setExperimentConfigs] = useState<Record<string, SurgeryExperiment>>({});
  const [chapterPlaces, setChapterPlaces] = useState<Record<string, string>>({});
  const launch = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLHeadingElement>(null);
  const scrollPosition = useRef(0);
  if (!visible) return null;
  const chapter = curriculum.find(item => item.lessons.some(item => item.id === lessonId))!;
  const section = chapter.lessons.findIndex(item => item.id === lessonId);
  const lesson = chapter.lessons[section];
  const position = lessons.findIndex(item => item.id === lessonId);
  const practicing = mode === 'practice';
  const source = projection ?? braid;
  const book = bookmarks?.source === source ? bookmarks : undefined;
  const continuingVisit = book?.visit === visit;
  const step = derivationTargets.indexOf(lesson.target);
  const target = lesson.target;
  const topologyLesson = ['topology', 'wirtinger', 'dehn', 'surgery-matrix'].includes(target);
  const experimentConfig = experimentConfigs[lesson.id] ?? lesson.experiment;
  const rememberExperiment = (config: SurgeryExperiment) => setExperimentConfigs(current => ({ ...current, [lesson.id]: config }));
  const matrixLesson = isAlexanderTarget(target);
  const layerLesson = target === 'layer' || target === 'cell' || target === 'product';
  const lastMatrix = continuingVisit ? book.last.matrix : matrix;
  const count = braid.word.length;
  const selectedLayer = matched && selected !== null ? selected + 1 : undefined;
  // Only a checked XY projection identifies a crossing with a Burau generator.
  const firstLayer = Math.min(count, selectedLayer ?? (lastMatrix.layer || 1));
  const matrixAt = (layer: number) => startLayer(layer, braid.word[layer - 1]);
  const saved = continuingVisit ? book.byLesson[lesson.id] : undefined;
  const initial: Progress = saved ?? {
    crossing: selected,
    derivation: { ...(continuingVisit ? book.last.derivation : derivation), step: Math.max(0, step) },
    matrix: lesson.target === 'origin' ? matrixAt(0)
      : layerLesson && lastMatrix.layer !== firstLayer ? matrixAt(firstLayer) : lastMatrix,
  };
  const work = saved && layerLesson && matched && selectedLayer !== undefined && saved.crossing !== selected
    ? { ...saved, crossing: selected, matrix: matrixAt(selectedLayer) } : initial;
  function remember(next: Progress) {
    setBookmarks({ source, visit, byLesson: { ...book?.byLesson, [lesson.id]: next }, last: next });
  }
  function selectCrossing(index: number) {
    onSelect(index);
    if (layerLesson && matched) remember({ ...work, crossing: index, matrix: work.matrix.layer === index + 1 ? work.matrix : matrixAt(index + 1) });
  }
  function selectMatrix(next: AlexanderProgress) {
    remember({ ...work, matrix: next, crossing: matched && next.layer > 0 ? next.layer - 1 : selected });
    if (matched && next.layer > 0) onSelect(next.layer - 1);
  }
  function go(id: string) {
    const next = curriculum.find(item => item.lessons.some(item => item.id === id))!;
    setChapterPlaces(current => ({ ...current, [chapter.id]: lesson.id, [next.id]: id }));
    onLesson(id);
    requestAnimationFrame(() => header.current?.focus({ preventScroll: true }));
  }
  function toggle(key: string) {
    setDisclosures(current => ({ ...current, [key]: !current[key] }));
  }
  function enter() {
    scrollPosition.current = getReadingScroll(header.current);
    const needsCrossing = ['ports', 'crossing', 'smooth', 'writhe'].includes(target) || (layerLesson && matched);
    const selectedForEntry = selected ?? (needsCrossing && projection?.diagram.crossings.length ? defaultCrossing : null);
    if (selected === null && selectedForEntry !== null) onSelect(selectedForEntry);
    remember({ ...work, crossing: selectedForEntry,
      matrix: !saved && layerLesson && matched && selectedForEntry !== null && work.matrix.layer !== selectedForEntry + 1
        ? matrixAt(selectedForEntry + 1) : work.matrix });
    onMode('practice');
    requestAnimationFrame(() => {
      header.current?.focus({ preventScroll: true });
      scrollReadingTo(header.current, 0);
    });
  }
  function back() {
    onMode('read');
    requestAnimationFrame(() => {
      launch.current?.focus({ preventScroll: true });
      scrollReadingTo(header.current, scrollPosition.current);
    });
  }
  function focusReadingTarget(selector: string) {
    const target = header.current?.closest('article')?.querySelector<HTMLElement>(selector);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start' });
  }
  const { result, alexander } = calculation;
  const diagram = projection?.diagram;
  const stateIndex = step >= 0 ? visibleSmoothingIndex(work.derivation) : undefined;
  const state = stateIndex === undefined ? undefined : result?.bracket.states[stateIndex];
  const art = <section className="viewer course-figure" aria-label="本节原结图">
    <div className="viewer-heading"><Workflow size={16} /><h3>原结图</h3><span>{projection && PROJECTION_LABELS[projection.kind]}</span></div>
    <DiagramView projection={projection} error={projectionError} selected={selected} onSelect={selectCrossing}
      directions arcLabels={lesson.target === 'ports'} highlightComponent={practicing ? work.component : undefined}
      localDirections={target === 'crossing' || target === 'writhe' || (practicing && step >= 0 && work.derivation.step === 2)}
      showSigns={target === 'crossing' || target === 'writhe' || (practicing && step >= 0 && work.derivation.step === 2)} />
    <div className="course-caption"><strong>{label}</strong><span>{!diagram ? '投影不可用' : selected !== null ? `已选 C${selected + 1}`
      : diagram.crossings.length ? '可点选交叉' : '无交叉'}</span></div>
  </section>;
  const pending = <div className="course-message" role="status"><p>{calculation.error ?? projectionError ??
    (calculation.cancelled ? '计算已取消。' : '正在精确计算…')}</p>
    {calculation.busy && <button onClick={calculation.cancel}>取消计算</button>}
    {calculation.cancelled && <button onClick={calculation.resume}>重新计算</button>}</div>;
  const formula = <LessonEvidence lesson={lesson} open={Boolean(disclosures[lesson.id])} toggle={() => toggle(lesson.id)} onNode={onNode} />;
  const answerKey = lesson.id + '-answer';
  const references = [
    ...(lesson.references ?? []), ...(lesson.sections ?? []).flatMap(section => section.references ?? []),
    ...(lesson.workedExample?.steps ?? []).flatMap(step => step.references ?? []),
    ...figureReferences((lesson.sections ?? []).flatMap(section => section.figures ?? [])),
  ];
  const bibliography = <Bibliography label="本节原文出处" legacyUrls={knowledge.find(node => node.id === lesson.node)?.sources} />;
  return <CitationDocument references={references}><section className="course" aria-label="纽结入门课程">
    <p className="course-invariant-entry"><a href="#invariants">不变量脉络 · 同一张有向三叶图的三条理论路线</a></p>
    <ReaderNavigation><div className="reader-course-navigation">
    <div className="course-navigation">
      <nav className="course-chapters" aria-label="课程章节">{curriculum.map((item, i) =>
        <button key={item.id} aria-pressed={item.id === chapter.id} onClick={() => go(chapterPlaces[item.id] ?? item.lessons[0].id)}>
          <small>第{['零', '一', '二', '三', '四', '五', '六', '七'][curriculum[0].id === 'topology-bridge' ? i : i + 1]}章</small><strong>{item.title}</strong></button>)}</nav>
      <label className="course-picker">本章小节 <select aria-label="选择课程小节" value={lesson.id} onChange={event => go(event.target.value)}>
        {curriculum.map(item => <optgroup key={item.id} label={item.title}>{item.lessons.map((entry, i) =>
          <option key={entry.id} value={entry.id}>{i + 1}. {entry.title}</option>)}</optgroup>)}</select></label>
    </div>
      <nav className="course-outline" aria-label="本章小节"><h3>{chapter.title}</h3>
        {chapter.lessons.map((entry, i) => <button key={entry.id} aria-current={entry.id === lesson.id ? 'step' : undefined} onClick={() => go(entry.id)}>
          <span>{i + 1}</span>{entry.title}</button>)}</nav>
    </div></ReaderNavigation>
    <div className={practicing ? 'course-practice' : 'course-reader'}>
      <article className="course-article">
        {practicing && <button className="text-button course-back" onClick={back}><ArrowLeft size={15} /> 返回本节讲解</button>}
        <header className="course-heading"><p>{chapter.title} <span>·</span> 第 {section + 1} / {chapter.lessons.length} 节</p>
          <h2 ref={header} tabIndex={-1}>{lesson.title}</h2>
          {!practicing && <a className="lesson-link" href={courseHref(lesson.id)} title="可复制此小节链接；固定例题可在页面中载入">本节链接</a>}
          {!practicing && lesson.id === 'jones-variable' && <button className="text-button course-skein-jump" onClick={() => focusReadingTarget('.skein-lesson h4')}>进入三图关系实验 <ArrowRight size={14}/></button>}
          {!practicing && <button className="text-button course-note-jump" onClick={() => focusReadingTarget('.course-margin-notes > h3')}>读本节批注</button>}</header>
        {!practicing && <LessonRecord lesson={lesson} onLesson={go} />}
        {practicing && topologyLesson && lesson.experiment ? <>
          <SurgeryExperimentView key={lesson.id + '-practice'} config={experimentConfig!} onOpen={onExperiment} onChange={rememberExperiment} />
          {formula}
        </> : practicing ? <>
          <div className="course-work">
            <div className="course-drawings">{art}
              {projection && state && <section className="viewer course-figure"><div className="viewer-heading"><h3>计算用平滑态</h3></div>
                <SmoothingStateView projection={projection} choices={state.choices} expectedCircles={state.circles} selected={selected} onSelect={selectCrossing} />
                <div className="course-caption"><strong>{state.choices.join('') || '空状态'}</strong><span>{state.circles} 圈</span></div></section>}
            </div>
            <div className="course-calculation" aria-label="本节计算步骤">
              {matrixLesson ? <>
                <p className="course-provenance">{matched ? '当前 XY 图已逐端口核对。第 r 个交叉对应闭辫的第 r 层。'
                  : '此处从当前闭辫的辫词计算。此投影未与辫层建立交叉对应。'}</p>
                {alexander ? (target === 'minor' || target === 'unit'
                  ? <AlexanderCofactor result={alexander} part={target} />
                  : <BurauTrace result={alexander} focus={target} progress={work.matrix} onChange={selectMatrix} />) : pending}
              </> : !diagram || !projection ? pending : step >= 0 ? (result
                ? <BracketDerivation braid={braid} diagram={diagram} result={result.bracket} selected={selected} select={onSelect}
                    progress={work.derivation} onChange={next => remember({ ...work, derivation: next })} matched={matched} onLearn={onNode} /> : pending)
                : lesson.target === 'mirror' ? (result ? <MirrorComparison braid={braid} diagram={diagram} original={result} /> : pending)
                : <DiagramReading target={lesson.target} projection={projection} selected={selected} component={work.component}
                    onComponent={component => remember({ ...work, component })} matched={matched} canShowRii={matched && braid.strands >= 2} onRii={onRii} />}
              {formula}
            </div>
          </div>
        </> : <>
          <div className="course-reading-grid">
            <div className="course-main-text">
              <CourseHistoryContext lessonId={lesson.id} />
              <LessonStudyGuide key={lesson.id} lesson={lesson} onLesson={go} />
              {topologyLesson ? <>
                <div className="lecture-intro"><p><ReadingText>{lesson.body}</ReadingText></p>{lesson.experiment ? <button ref={launch} className="primary" onClick={enter}>{lesson.action}<ArrowRight size={15} /></button> : <a className="primary" href={studyExperimentHref(lesson.id)}>打开本课建模与计算<ArrowRight size={15} /></a>}</div>
                <CourseLecture lesson={lesson} onNode={onNode} visual={lesson.experiment && <SurgeryExperimentView key={lesson.id} config={experimentConfig!} onOpen={onExperiment} onChange={rememberExperiment} />} />
                {formula}
              </> : <div className="course-intro"><div className="course-drawings">{art}</div>
                <div className="course-prose"><p><ReadingText>{lesson.body}</ReadingText></p>
                  <button ref={launch} type="button" className="primary" onClick={enter}>{lesson.action} <ArrowRight size={15} /></button>
                  {formula}
                </div>
              </div>}
              {!topologyLesson && lesson.sections?.length ? <CourseLecture lesson={lesson} onNode={onNode} /> : null}
              <CourseReading key={'worked-' + lesson.id} lesson={lesson} onExample={onExample} onNode={onNode} />
            </div>
            <CourseMarginNotes key={lesson.id} lesson={lesson} answerOpen={Boolean(disclosures[answerKey])} onAnswer={() => toggle(answerKey)} />
          </div>
          {bibliography}
          <nav className="course-paging" aria-label="小节翻页">
            <button disabled={!position} onClick={() => go(lessons[position - 1].id)}><ArrowLeft size={14} /> 上一节</button>
            {onWorkbench && <button onClick={onWorkbench}>返回刚才的推导</button>}
            <button disabled={position === lessons.length - 1} onClick={() => go(lessons[position + 1].id)}>下一节 <ArrowRight size={14} /></button>
          </nav>
        </>}
      {practicing && bibliography}
      </article>
    </div>
  </section></CitationDocument>;
}
