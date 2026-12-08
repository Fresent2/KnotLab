import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { findHistory, historyHref, historyMilestones, readHistoryHref } from '../../packages/knowledge-engine/knot-history';
import { curriculum } from '../../packages/knowledge-engine/curriculum';
import enrichment from '../../data/knowledge/iteration-10/course-enrichment.json';
import jonesCourse from '../../data/knowledge/jones-course.json';
import registry from '../../data/knowledge/theorems.json';
import audit from '../../data/knowledge/lean-audit.json';

const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
describe('Iteration10 historical routes and immutable learning contracts', () => {
  test('distinguishes a history index, a real entry and invalid user deep links', () => {
    expect(readHistoryHref('#history')).toEqual({});
    for (const item of historyMilestones) expect(readHistoryHref(historyHref(item.id))).toEqual({ id: item.id });
    expect(readHistoryHref('#invariants')).toBeUndefined();
    expect(readHistoryHref('#history/missing')).toEqual({ invalid: 'missing' });
    expect(readHistoryHref('#history/%E0%A4%A')).toHaveProperty('invalid');
    expect(readHistoryHref('#history/')).toEqual({ invalid: '' });
    expect(readHistoryHref('#history/a/b')).toHaveProperty('invalid');
    expect(readHistoryHref('#history/' + 'x'.repeat(300))!.invalid!.length).toBeLessThanOrEqual(80);
  });
  test('finds questions with combined terms and applies the actual era, including empty results', () => {
    expect(findHistory('FOX 1954').map(item => item.id)).toEqual(['history-fox-1954']);
    expect(findHistory('   ')).toHaveLength(historyMilestones.length);
    expect(findHistory('Fox', 'origins')).toEqual([]);
    expect(findHistory('a deliberately absent historical phrase')).toEqual([]);
    expect(findHistory('', 'comparison-limits').every(item => item.eraId === 'comparison-limits')).toBe(true);
  });
  test('keeps every09 lesson, full old section, full old exercise and worked example in original order', () => {
    const old = read('evidence/iteration-10/curriculum/baseline-curriculum.json');
    expect(curriculum.map(chapter => chapter.id)).toEqual(old.map((chapter: {id: string}) => chapter.id));
    const current = curriculum.flatMap(chapter => chapter.lessons), previous = old.flatMap((chapter: {lessons: unknown[]}) => chapter.lessons);
    expect(current.map(lesson => lesson.id)).toEqual(previous.map((lesson: {id: string}) => lesson.id));
    for (const lesson of previous) {
      const now = current.find(item => item.id === lesson.id)!;
      expect(now.sections!.slice(0, lesson.sections.length), lesson.id + '/sections').toEqual(lesson.sections);
      expect(now.exercises!.slice(0, lesson.exercises.length), lesson.id + '/exercises').toEqual(lesson.exercises);
      expect(now.workedExample, lesson.id + '/workedExample').toEqual(lesson.workedExample);
    }
    expect(enrichment.lessons).toHaveLength(8);
    expect(current.reduce((sum, lesson) => sum + (lesson.sections?.length ?? 0), 0)).toBe(434 + jonesCourse.lessons.reduce((n, l) => n + l.sections.length, 0));
    expect(current.reduce((sum, lesson) => sum + (lesson.exercises?.length ?? 0), 0)).toBe(207 + jonesCourse.lessons.reduce((n, l) => n + l.exercises.length, 0));
  });
  test('does not turn historical exposition into additional formal proofs or changed teaching claims', () => {
    const previous = read('evidence/iteration-10/curriculum/baseline-theorems.json');
    expect(registry.records.map(item => item.id)).toEqual(previous.records.map((item: {id: string}) => item.id));
    for (const item of previous.records) {
      const now = registry.records.find(record => record.id === item.id)!;
      for (const key of ['statement', 'formula', 'hypotheses', 'entryKind', 'status', 'naturalComplete', 'leanCoverage'] as const) expect(now[key], item.id + '/' + key).toEqual(item[key]);
    }
    expect(audit).toEqual(read('evidence/iteration-10/lean/baseline-audit.json'));
    expect(registry.increment.newNaturalProofs).toBe(0);
    expect(registry.increment.newLeanTheorems).toBe(0);
    expect(registry.increment.newRegistrations).toBe(0);
  });
});
