import enrichment from '../../../../data/knowledge/iteration-10/course-enrichment.json';
import jonesCourse from '../../../../data/knowledge/jones-course.json';
import { historyFor, historyHref, historyMilestones } from '../../../../packages/knowledge-engine/knot-history';
import { ReadingText } from './ReadingText';
import './knot-history.css';

/** A course's motivation and its original-source history, without changing legacy lesson IDs. */
export function CourseHistoryContext({ lessonId }: { lessonId: string }) {
  const entries = enrichment as unknown as { lessons: { lessonId: string; motivation: string; historyMilestones: string[] }[] };
  const original = entries.lessons.find(item => item.lessonId === lessonId);
  const extension = jonesCourse.lessons.find(item => item.lessonId === lessonId);
  const motivations = [...new Set([original?.motivation, extension?.motivation].filter((text): text is string => Boolean(text)))];
  const ids = [...new Set([...(original?.historyMilestones ?? []), ...(extension?.historyMilestones ?? [])])];
  if (!motivations.length) return <p className="course-history-link"><a href="#history">结理论历史 · 从当时的问题理解今天的工具</a></p>;
  return <section className="course-history-context" aria-label="本课在历史中的位置">
    <h3>为什么在这里引入这个对象</h3>{motivations.map(text => <p key={text}><ReadingText>{text}</ReadingText></p>)}
    <nav aria-label="本课历史节点">{ids.map(id => { const item = historyFor(id); return item && <a href={historyHref(id)} key={id}><span>{item.yearLabel}</span>{item.title}</a>; })}</nav>
    <small>历史节点提供原文、问题和边界；本课证明的当前范围以正文及统一定理页为准。</small>
  </section>;
}

export function NodeHistoryContext({ nodeId }: { nodeId: string }) {
  const entries = historyMilestones.filter(item => item.nodeIds.includes(nodeId));
  if (!entries.length) return null;
  return <section className="course-history-context" aria-label="本知识节点的历史背景"><h3>这个对象从什么问题中出现</h3><nav aria-label="相关历史节点">{entries.map(item => <a key={item.id} href={historyHref(item.id)}><span>{item.yearLabel}</span>{item.title}</a>)}</nav><small>人工整理的历史与教学关联；具体证明依赖另见正式审计。</small></section>;
}
