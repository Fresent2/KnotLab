import chapters from '../../data/knowledge/curriculum.json';
import type { CourseExercise, EvidenceScope, SourceReference, WorkedExample } from './sources';

export interface SurgeryExperiment {
  kind: 'peripheral' | 'wirtinger' | 'dehn' | 'surgery-matrix';
  p?: number; q?: number;
  preset?: 'unknot' | 'trefoil' | 'hopf' | 'unlink';
  framings?: number[];
}
export interface LessonSection {
  id: string; title: string;
  kind: 'explanation' | 'definition' | 'theorem' | 'proof' | 'example';
  body: string; formula?: string; lean?: string[]; references?: SourceReference[];
  theoremId?: string; proofStatus?: 'complete' | 'conditional' | 'outline';
  /** Original, source-recorded figures in data/knowledge/textbook-figures.json. */
  figures?: string[];
}
export interface CourseLesson {
  id: string; title: string; node: string; target: string; body: string;
  question: string; answer: string; formula: string; basis: string;
  lean: string[]; action: string;
  references?: SourceReference[];
  evidence?: EvidenceScope;
  workedExample?: WorkedExample;
  exercises?: CourseExercise[];
  pitfall?: string;
  objectives?: string[];
  prerequisites?: string[];
  sections?: LessonSection[];
  experiment?: SurgeryExperiment;
}
export interface CourseChapter { id: string; title: string; lessons: CourseLesson[] }
// JSON string literals widen in TypeScript; the build validates these records against the strict schema.
export const curriculum = chapters as CourseChapter[];
export const lessons = curriculum.flatMap(chapter => chapter.lessons);
export const courseHref = (id: string) => '#course/' + encodeURIComponent(id);
export function readCourseHref(hash: string): string | undefined {
  const match = /^#course\/([^/]+)$/.exec(hash);
  if (!match) return;
  try {
    const id = decodeURIComponent(match[1]);
    return lessons.some(lesson => lesson.id === id) ? id : undefined;
  } catch { return; }
}

/** The five existing bracket/Jones views in their workbench order. */
export const derivationTargets = ['smooth', 'sum', 'writhe', 'normalize', 'jones'];
export const derivationLessons = ['ab-smoothing', 'state-sum', 'writhe-sum', 'jones-normalize', 'jones-variable'];

const matrixTargets = ['origin', 'layer', 'cell', 'product', 'minor', 'unit'] as const;
export type MatrixTarget = typeof matrixTargets[number];
export function isAlexanderTarget(target: string): target is MatrixTarget {
  return matrixTargets.some(candidate => candidate === target);
}
