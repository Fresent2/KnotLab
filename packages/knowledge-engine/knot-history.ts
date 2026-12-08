import { sourceFor } from './sources';
import stories from '../../data/knowledge/history-story-index.json';
import data from '../../data/knowledge/iteration-10/knot-history.json';

export type HistoryRelationKind = 'historical-motivation' | 'representation' | 'computation' | 'normalization' | 'theorem-application' | 'limitation';
export interface HistoryCitation { sourceId: string; locator: string; url: string; readScope: string; supports?: string }
export interface HistoryActivity { question: string; hint: string; answer: string; experimentEntry: string; experimentLabel: string }
export interface HistoryMilestone {
  id: string; year: number; yearLabel: string; eraId: string; title: string;
  question: string; contribution: string; explanation: string[]; boundary: string;
  citations: HistoryCitation[]; lessonIds: string[]; nodeIds: string[]; theoremIds: string[];
  activity: HistoryActivity; figureIds: string[];
}
export interface HistoryRelation {
  id: string; from: string; to: string; kind: HistoryRelationKind; label: string;
  meaning: string; boundary: string; sourceIds: string[];
}
export interface KnotHistory {
  version: number; iteration: string; title: string; introduction: string; readingGuide: string[];
  eras: { id: string; title: string; question: string }[];
  milestones: HistoryMilestone[]; relations: HistoryRelation[];
  kindLabels: Record<HistoryRelationKind, string>;
  comparisonQuestions: { id: string; question: string; hint: string; answer: string }[];
}

/** Human-authored historical relations are separate from elaborated Lean dependencies. */
export const knotHistory = data as KnotHistory;
export const storyChapters = stories.chapters;
export const storyEras = stories.eras;
export const historyMilestones = knotHistory.milestones;
export const historyFor = (id?: string) => historyMilestones.find(item => item.id === id);
export const historyHref = (id?: string) => id ? '#history/' + encodeURIComponent(id) : '#history';

/** Preserve invalid historical deep links so the page can report them explicitly. */
export function readHistoryHref(hash: string): { id?: string; invalid?: string } | undefined {
  if (hash === '#history') return {};
  if (!hash.startsWith('#history/')) return;
  const encoded = hash.slice('#history/'.length);
  if (!encoded || encoded.length > 256 || encoded.includes('/')) return { invalid: encoded.slice(0, 80) };
  try {
    const id = decodeURIComponent(encoded);
    return storyChapters.some(chapter => chapter.id === id) ? { id } : { invalid: id.slice(0, 80) };
  } catch { return { invalid: encoded.slice(0, 80) }; }
}

/** Search the questions and contributions as well as names and dates. */
export function findHistory(query: string, eraId = ''): HistoryMilestone[] {
  const words = query.trim().toLocaleLowerCase().split(/\s+/u).filter(Boolean);
  return historyMilestones.filter(item => (!eraId || item.eraId === eraId) && words.every(word =>
    [item.id, item.year, item.yearLabel, item.title, item.question, item.contribution, ...item.explanation,
      ...item.citations.map(c => { const work = sourceFor(c.sourceId); return work && [work.title, ...work.authors].join(' '); })]
      .join(' ').toLocaleLowerCase().includes(word)));
}
