import { BookOpen, Check, Bookmark } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { lessons, type CourseLesson } from '../../../../packages/knowledge-engine/curriculum';
import { knowledgeLabel, type KnowledgeSection } from '../../../../packages/knowledge-engine/knowledge';
import { LeanSource } from './LeanSource';
import { MathText } from './MathText';
import { ReadingText } from './ReadingText';
import { Cites } from './Bibliography';
import { JonesSkeinLesson } from './JonesSkeinLesson';
import { ReadingDetails } from './ReadingDetails';
import { TextbookFigure } from './TextbookFigure';
import { illustrationFor, ReadingSketch } from './ReadingSketch';
import type { DegreeExamples } from '../jones-degree.worker';
import './academy.css';

const STORAGE_KEY = 'knotlab-learning-v1';
type Record = { read: string[]; bookmarks: string[]; last?: string };
const lessonIds = new Set(lessons.map(lesson => lesson.id));
export function readLearningRecord(): Record {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    const valid = (ids: unknown) => Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string' && lessonIds.has(id)) : [];
    return { read: valid(value.read), bookmarks: valid(value.bookmarks), last: typeof value.last === 'string' && lessonIds.has(value.last) ? value.last : undefined };
  } catch { return { read: [], bookmarks: [] }; }
}
export function LessonRecord({ lesson, onLesson }: { lesson: CourseLesson; onLesson: (id: string) => void }) {
  const [record, setRecord] = useState(readLearningRecord);
  const [saved, setSaved] = useState(true);
  useEffect(() => {
    const updated = { ...readLearningRecord(), last: lesson.id };
    setRecord(updated);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)); setSaved(true); } catch { setSaved(false); }
  }, [lesson.id]);
  function toggle(key: 'read' | 'bookmarks') {
    const next = { ...record, [key]: record[key].includes(lesson.id) ? record[key].filter(id => id !== lesson.id) : [...record[key], lesson.id] };
    setRecord(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); setSaved(true); } catch { setSaved(false); }
  }
  return <div className="lesson-record">
    <div className="lesson-record-tools"><button aria-pressed={record.read.includes(lesson.id)} onClick={() => toggle('read')}><Check size={14} />{record.read.includes(lesson.id) ? '本节已读' : '标记已读'}</button><button aria-pressed={record.bookmarks.includes(lesson.id)} onClick={() => toggle('bookmarks')}><Bookmark size={14} />{record.bookmarks.includes(lesson.id) ? '已收藏' : '收藏本节'}</button><span>已读 {record.read.length} / {lessons.length} 节</span></div>
    {record.bookmarks.length > 0 && <details className="learning-bookmarks"><summary>我的课程书签（{record.bookmarks.length}）</summary><nav aria-label="课程书签">{record.bookmarks.map(id => <button className="text-button" key={id} onClick={() => onLesson(id)}>{lessons.find(item => item.id === id)?.title}</button>)}</nav></details>}
    {!saved && <p role="status">浏览器未允许保存；本次会话内仍可使用阅读标记。</p>}
    <p className="learning-note">阅读标记只记录你的选择，不代表已掌握证明。记录保存在当前浏览器。</p>
  </div>;
}
export function CourseLecture({ lesson, onNode, visual }: {
  lesson: CourseLesson; onNode: (id: string, section?: KnowledgeSection) => void; visual?: ReactNode;
}) {
  const [degrees, setDegrees] = useState<DegreeExamples>();
  useEffect(() => {
    if (lesson.id !== 'jones-variable') return;
    const worker = new Worker(new URL('../jones-degree.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (event: MessageEvent<DegreeExamples>) => setDegrees(event.data);
    worker.postMessage(null);
    return () => worker.terminate();
  }, [lesson.id]);
  return <div className="course-lecture">
    {lesson.objectives?.length ? <section className="lecture-objectives"><h3 data-reader-heading>完成这一节，你能做什么</h3><ul>{lesson.objectives.map(objective => <li key={objective}><ReadingText>{objective}</ReadingText></li>)}</ul></section> : null}
    {lesson.prerequisites?.length ? <nav className="lecture-prerequisites" aria-label="本节前置知识"><BookOpen size={15} /><span>先修</span>{lesson.prerequisites.map(id => <button key={id} onClick={() => onNode(id)}>{knowledgeLabel(id)}</button>)}</nav> : null}
    {lesson.sections?.map((section, index) => {
      const textFigure = Boolean(section.figures?.length);
      const sketch = illustrationFor(section.id, section.title, section.theoremId ?? lesson.id);
      const showSketch = sketch && (section.kind !== 'explanation' || section.id.startsWith('jones-reading-'));
      return <div key={section.id}><div className={textFigure || showSketch ? 'illustrated-row' : undefined}>
      <section className={`lecture-section lecture-${section.kind}`} aria-label={section.title} data-lecture-section={section.id}>
        <div className="lecture-section-heading"><span>{({ explanation: '理解', definition: '定义', theorem: '命题', proof: '证明', example: '例子' })[section.kind]} §{index + 1}</span><h3 data-reader-heading>{section.title}</h3></div>
        {section.proofStatus && <p className="lecture-proof-scope">{({ complete: '本段完整给出所述结论的论证；形式化范围另见定理页。', conditional: '以下推导依赖列明的经典拓扑输入；这些输入尚未全部形式化。', outline: '本课此段为证明提纲；完整论证及当前审阅状态见统一定理页。' })[section.proofStatus]}{section.theoremId && <a href={`#theorem/${section.theoremId}`}>统一定理与 Lean 范围 →</a>}</p>}
        {section.body.split(/\n\n+/).map((paragraph, i, paragraphs) => <p key={i}><ReadingText>{paragraph}</ReadingText>{i === paragraphs.length - 1 && <> <Cites references={section.references} /></>}</p>)}
        {section.formula && <MathText block>{section.formula}</MathText>}
        {section.kind === 'proof' && !section.lean?.length && <p className="lecture-proof-status">{section.theoremId
          ? '本段未内嵌 Lean 代码；准确的形式化结论与范围见统一定理页。'
          : '中文论证；本段尚无覆盖其结论的 Lean 代码。'}</p>}
        {section.lean?.length ? <ReadingDetails disclosureKey={`lecture:${lesson.id}:${section.id}`} className="lecture-lean"><summary>展开对应的 Lean 代码 · {section.lean.length} 条已审计声明</summary><p>以下代码只证明各声明类型写出的结论。课程的几何解释与适用条件见正文。</p>{section.lean.map(name => <div className="lecture-declaration" key={name}><code>{name}</code><LeanSource name={name} /><button className="text-button" onClick={() => onNode(name, 'source')}>查看声明与依赖</button></div>)}</ReadingDetails> : null}
        {section.id === 'jones-reading-skein' && <JonesSkeinLesson />}
      </section>
      {textFigure ? <aside className="illustration-margin" aria-label={section.title + '配图'}>
        {section.figures?.map(id => <TextbookFigure key={id} id={id}/>)}
      </aside> : showSketch && <ReadingSketch {...sketch}>
        {degrees && section.id === 'iteration04-variable-mod-four' && <table className="sketch-values">
          <caption>正三叶结 · 固定 j = 0</caption><thead><tr><th>平滑态</th><th>圈数</th><th>指数 E</th></tr></thead>
          <tbody>{degrees.states.map(row => <tr key={row.name}><th scope="row">{row.name}</th><td>{row.circles}</td><td>{row.highest}</td></tr>)}</tbody></table>}
        {degrees && section.id === 'iteration04-variable-oriented-state' && <table className="sketch-values">
          <caption>有向平滑的指数余类</caption><thead><tr><th>对象</th><th>分支</th><th>E mod 4</th></tr></thead>
          <tbody>{degrees.oriented.map(row => <tr key={row.name}><th scope="row">{row.name}</th><td>{row.components}</td><td>{row.residue}</td></tr>)}</tbody></table>}
      </ReadingSketch>}
      </div>
      {index === Math.min(1, (lesson.sections?.length ?? 1) - 1) && visual}
    </div>; })}
    {!lesson.sections?.length && visual}
  </div>;
}
