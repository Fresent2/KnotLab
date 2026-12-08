import { CornerDownRight } from 'lucide-react';
import type { CourseLesson } from '../../../../packages/knowledge-engine/curriculum';
import { knowledgeLabel, type KnowledgeSection } from '../../../../packages/knowledge-engine/knowledge';
import { evidenceLabel } from '../../../../packages/knowledge-engine/sources';
import { KnowledgeFigure } from './KnowledgeFigures';
import { MathText } from './MathText';
import { ReadingText } from './ReadingText';
import { Cites } from './Bibliography';
import { illustrationFor, ReadingSketch } from './ReadingSketch';
import { ReadingDetails } from './ReadingDetails';

/** Fixed hand-worked examples and current live calculations are deliberately labelled. */
export function CourseReading({ lesson, onExample, onNode }: {
  lesson: CourseLesson; onExample?: (id: string) => void; onNode: (id: string, section?: KnowledgeSection) => void;
}) {
  const example = lesson.workedExample;
  const sketch = illustrationFor(lesson.id, example?.title);
  return <div className="course-reading-more">
    {lesson.evidence && <div className="lesson-scope" aria-label="本节证据范围">
      <span className="evidence-tag">{evidenceLabel(lesson.evidence)}</span><p><ReadingText>{lesson.evidence.scope}</ReadingText></p>
    </div>}
    {example && <div className="illustrated-row"><section className="worked-example" aria-label="完整手算例">
      <div className="reading-section-title"><span>算一遍</span><h3>{example.title}</h3></div>
      {example.input && <p className="example-input"><strong>固定例题输入</strong> <ReadingText>{example.input}</ReadingText></p>}
      {example.presetId && onExample && <button className="example-load" onClick={() => onExample(example.presetId!)}>
        <CornerDownRight size={15} /> 在工作台载入本例</button>}
      {example.figure && <KnowledgeFigure node={lesson.node} figure={example.figure} />}
      <ol className="worked-steps">{example.steps.map((step, index) => <li key={index}>
        <h4>{step.title}</h4><p><ReadingText>{step.text}</ReadingText> <Cites references={step.references} /></p>
        {step.formula && <MathText block>{step.formula}</MathText>}
        {step.basis && <button className="text-button" onClick={() => onNode(step.basis!, 'proof')}>依据 · {knowledgeLabel(step.basis)}</button>}
      </li>)}</ol>
      <p className="example-conclusion"><strong>算到这里，你应能解释：</strong><ReadingText>{example.conclusion}</ReadingText></p>
    </section>{sketch && <ReadingSketch {...sketch}/>}</div>}
  </div>;
}

export function CourseExercises({ lesson, answerOpen, onAnswer }: {
  lesson: CourseLesson; answerOpen: boolean; onAnswer: () => void;
}) {
  const repeatedQuestion = lesson.exercises?.some(exercise =>
    exercise.question.trim() === lesson.question.trim() && exercise.answer.trim() === lesson.answer.trim());
  return <section className="course-end-exercises" aria-label="课末练习">
    <h3 data-reader-heading tabIndex={-1}>课末练习</h3>
    {!repeatedQuestion && <section className="course-question"><h4>想一想</h4>
      <p><ReadingText>{lesson.question}</ReadingText></p>
      <button className="text-button" aria-expanded={answerOpen} onClick={onAnswer}>{answerOpen ? '收起解答' : '查看解答'}</button>
      {answerOpen && <p className="course-answer"><ReadingText>{lesson.answer}</ReadingText></p>}
    </section>}
    {lesson.exercises?.length ? <section className="course-exercises" aria-label="本节练习与提示">
      {lesson.exercises.map((exercise, index) => <article key={index} className="course-exercise">
        <p><strong>练习 {index + 1}</strong> <ReadingText>{exercise.question}</ReadingText></p>
        <ReadingDetails disclosureKey={`exercise-hint:${lesson.id}:${index}`}><summary>先看提示</summary><p><ReadingText>{exercise.hint}</ReadingText></p></ReadingDetails>
        <ReadingDetails disclosureKey={`exercise-answer:${lesson.id}:${index}`}><summary>核对答案与理由</summary><p><ReadingText>{exercise.answer}</ReadingText></p></ReadingDetails>
      </article>)}
    </section> : null}
    {lesson.pitfall && <aside className="course-pitfall" aria-label="易错与边界"><h3>留意这个边界</h3><p><ReadingText>{lesson.pitfall}</ReadingText></p></aside>}
  </section>;
}
