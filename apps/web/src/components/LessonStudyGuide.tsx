import { useState } from 'react';
import studies from '../../../../data/knowledge/course-study.json';
import { lessons, type CourseLesson } from '../../../../packages/knowledge-engine/curriculum';
import { theoremFor } from '../../../../packages/knowledge-engine/theorems';
import { ReadingText } from './ReadingText';
import './learning-roadmap.css';

const lessonFor = (id: string) => lessons.find(lesson => lesson.id === id)!;
const studyFor = (id: string) => studies.lessons[id as keyof typeof studies.lessons];

export function LessonStudyGuide({ lesson, onLesson }: { lesson: CourseLesson; onLesson: (id: string) => void }) {
  const [depth, setDepth] = useState('intuition');
  const study = studyFor(lesson.id);
  if (!study) return null;
  const selected = study.depths.find(item => item.id === depth) ?? study.depths[0];
  return <section className="lesson-study-guide" aria-label="本课学习路径与三种深度">
    <nav className="lesson-path-links"><a href="#academy">七单元学习路线</a><span>阶段 {study.stageNumber}</span><a href="#proofs">全库证明</a></nav>
    {study.question !== lesson.question && <p><ReadingText>{study.question}</ReadingText></p>}
    <div className="lesson-depth-tabs" role="group" aria-label="选择学习深度">{study.depths.map(item => <button key={item.id} aria-pressed={depth === item.id} onClick={() => setDepth(item.id)}>{item.title}</button>)}</div>
    <p className="lesson-depth-goal"><ReadingText>{selected.goal}</ReadingText></p>
    <div className="lesson-study-actions"><button className="text-button" onClick={event => {
      const article = event.currentTarget.closest('.course-article');
      const target = selected.targetSection === 'worked-example' ? article?.querySelector('.worked-example') : selected.targetSection ? article?.querySelector(`[data-lecture-section="${selected.targetSection}"]`) : article?.querySelector('.course-intro, .lecture-intro');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }}>定位到这一阅读层次</button><a href={study.experimentHref}>进入本课的可修改实验 →</a></div>
    {study.prerequisiteLessons.length > 0 && <nav className="lesson-required" aria-label="本课先修课程"><span>建议先读</span>{study.prerequisiteLessons.map(id => <button key={id} className="text-button" onClick={() => onLesson(id)}>{lessonFor(id).title}</button>)}</nav>}
    {study.theoremIds.length > 0 && <details className="lesson-theorem-links"><summary>本课的统一定理与证明范围（{study.theoremIds.length}）</summary>{study.theoremIds.map(id => <a key={id} href={`#theorem/${id}`}>{theoremFor(id)?.name ?? id}</a>)}</details>}
    <details className="lesson-completion"><summary>本节内容结构与仍待完成的证明</summary><p>连续讲义 {study.completion.sectionCount} 段；学习内容的 {study.completion.structuralChecksTotal} 类入口已逐项记录。</p><p><ReadingText>{study.remainingGap}</ReadingText></p><p><ReadingText>{study.completion.assessment}</ReadingText></p></details>
    {study.nextLesson && <p className="lesson-recommended-next">按学习路线继续：<button className="text-button" onClick={() => onLesson(study.nextLesson!)}>{lessonFor(study.nextLesson).title} →</button></p>}
  </section>;
}
export const studyExperimentHref = (lessonId: string) => studyFor(lessonId)?.experimentHref;
