import { BookOpen, CornerDownRight } from 'lucide-react';
import type { CourseLesson } from '../../../../packages/knowledge-engine/curriculum';
import { knowledgeLabel, type KnowledgeSection } from '../../../../packages/knowledge-engine/knowledge';
import { evidenceLabel } from '../../../../packages/knowledge-engine/sources';
import { KnowledgeFigure } from './KnowledgeFigures';
import { MathText } from './MathText';
import { ReadingText } from './ReadingText';
import { SourceReferences } from './SourceReferences';
import { ReadingDetails } from './ReadingDetails';

/** Fixed hand-worked examples and current live calculations are deliberately labelled. */
export function CourseReading({ lesson, onExample, onNode }: {
  lesson: CourseLesson; onExample?: (id: string) => void; onNode: (id: string, section?: KnowledgeSection) => void;
}) {
  const example = lesson.workedExample;
  return <div className="course-reading-more">
    {lesson.evidence && <div className="lesson-scope" aria-label="本节证据范围">
      <span className="evidence-tag">{evidenceLabel(lesson.evidence)}</span><p><ReadingText>{lesson.evidence.scope}</ReadingText></p>
    </div>}
    {example && <section className="worked-example" aria-label="完整手算例">
      <div className="reading-section-title"><span>算一遍</span><h3>{example.title}</h3></div>
      {example.input && <p className="example-input"><strong>固定例题输入</strong> <ReadingText>{example.input}</ReadingText></p>}
      {example.presetId && onExample && <button className="example-load" onClick={() => onExample(example.presetId!)}>
        <CornerDownRight size={15} /> 在工作台载入本例</button>}
      {example.figure && <KnowledgeFigure node={lesson.node} figure={example.figure} />}
      <ol className="worked-steps">{example.steps.map((step, index) => <li key={index}>
        <h4>{step.title}</h4><p><ReadingText>{step.text}</ReadingText></p>
        {step.formula && <MathText block>{step.formula}</MathText>}
        {step.basis && <button className="text-button" onClick={() => onNode(step.basis!, 'proof')}>依据 · {knowledgeLabel(step.basis)}</button>}
        <SourceReferences references={step.references} compact />
      </li>)}</ol>
      <p className="example-conclusion"><strong>算到这里，你应能解释：</strong><ReadingText>{example.conclusion}</ReadingText></p>
    </section>}
    {lesson.pitfall && <aside className="course-pitfall" aria-label="易错与边界"><h3>留意这个边界</h3><p><ReadingText>{lesson.pitfall}</ReadingText></p></aside>}
    {lesson.exercises?.length ? <section className="course-exercises" aria-label="本节练习与提示">
      <div className="reading-section-title"><span>自己试</span><h3>把这一步算明白</h3></div>
      {lesson.exercises.map((exercise, index) => <article key={index} className="course-exercise">
        <p><strong>练习 {index + 1}</strong> <ReadingText>{exercise.question}</ReadingText></p>
        <ReadingDetails disclosureKey={`exercise-hint:${lesson.id}:${index}`}><summary>先看提示</summary><p><ReadingText>{exercise.hint}</ReadingText></p></ReadingDetails>
        <ReadingDetails disclosureKey={`exercise-answer:${lesson.id}:${index}`}><summary>核对答案与理由</summary><p><ReadingText>{exercise.answer}</ReadingText></p></ReadingDetails>
      </article>)}
    </section> : null}
    {lesson.references?.length ? <section className="course-literature" aria-label="本节原文出处">
      <h3><BookOpen size={17} /> 这一节读过哪些原文</h3><SourceReferences references={lesson.references} />
    </section> : null}
  </div>;
}
