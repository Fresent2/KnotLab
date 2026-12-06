import { createHash } from 'node:crypto';
import { describe, expect, test } from 'vitest';
import { lessons } from '../../packages/knowledge-engine/curriculum';
import study from '../../data/knowledge/course-study.json';
import sources from '../../data/knowledge/sources.json';
import teaching from '../../data/knowledge/teaching.json';
import history from '../../data/knowledge/iteration-08/history-research.json';
import audit from '../../evidence/iteration-08/research/curriculum-audit.json';

const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
// The original cofactor claim has a complete, independently reviewed natural proof in09.
const reviewedCofactorStatuses = new Set(['matrix-cofactor-theorem', 'matrix-delete-column-proof', 'iteration07-matrix-comparison-experiment']);
const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

describe('Iteration08 original-source and same-Diagram textbook increment', () => {
  test('retains the full 07 section order, exercise objects, worked examples and proof statuses', () => {
    expect(lessons.map(lesson => lesson.id)).toEqual(audit.lessonIds);
    expect(lessons).toHaveLength(38);
    for (const prior of audit.baselineLessons) {
      const lesson = byId.get(prior.id)!;
      const retained = new Set(prior.sectionIds);
      expect(lesson.sections!.filter(section => retained.has(section.id)).map(section => section.id), prior.id).toEqual(prior.sectionIds);
      const exercises = lesson.exercises!.slice(0, prior.exerciseQuestions.length);
      expect(exercises.map(exercise => exercise.question), prior.id).toEqual(prior.exerciseQuestions);
      expect(hash(exercises), prior.id + '/old exercises').toBe(prior.exerciseObjectsSha256);
      expect(hash(lesson.workedExample), prior.id + '/worked example').toBe(prior.workedExampleSha256);
      const status = Object.fromEntries(lesson.sections!.filter(section => retained.has(section.id)).map(section => [section.id, section.proofStatus ?? null]));
      const expectedStatus: Record<string, string | null | undefined> = { ...prior.sectionProofStatuses };
      for (const id of reviewedCofactorStatuses) if (id in expectedStatus) {
        expect(expectedStatus[id], id + '/immutable08 status').toBe('conditional');
        expectedStatus[id] = 'complete';
      }
      expect(status, prior.id + '/proof status').toEqual(expectedStatus);
    }
  });

  test('accounts for every actual new section and distinct hinted exercise and keeps study counts current', () => {
    expect(audit.coreLessons).toEqual(['invariant-test', 'regular-isotopy', 'jones-variable', 'fox-alexander-matrix']);
    const actualNewIds: string[] = [], actualNewQuestions: string[] = [], answers: string[] = [];
    for (const prior of audit.baselineLessons) {
      const lesson = byId.get(prior.id)!, oldIds = new Set(prior.sectionIds);
      const record = audit.lessons.find(item => item.id === prior.id);
      const sections = lesson.sections!.filter(section => !oldIds.has(section.id) && section.id.startsWith('iteration08-'));
      const exercises = lesson.exercises!.slice(prior.exerciseQuestions.length,
        prior.exerciseQuestions.length + (record?.newExerciseQuestions.length ?? 0));
      expect(sections.map(section => section.id)).toEqual(record?.newSectionIds ?? []);
      expect(exercises.map(exercise => exercise.question)).toEqual(record?.newExerciseQuestions ?? []);
      if (!record) continue;
      expect(sections.every(section => section.id.startsWith('iteration08-') && section.body.length > 120 && !!section.references?.length)).toBe(true);
      expect(exercises).toHaveLength(2);
      expect(exercises.every(exercise => exercise.hint.length > 15 && exercise.answer.length > 65)).toBe(true);
      const currentStudy = study.lessons[prior.id as keyof typeof study.lessons];
      expect(currentStudy.experimentHref).toBe('#invariants');
      expect(currentStudy.completion.sectionCount).toBe(lesson.sections!.length);
      expect(currentStudy.completion.lectureCharacters).toBe(lesson.sections!.reduce((sum, section) => sum + [...section.body].length, 0));
      actualNewIds.push(...sections.map(section => section.id));
      actualNewQuestions.push(...exercises.map(exercise => exercise.question));
      answers.push(...exercises.map(exercise => exercise.answer));
    }
    expect(actualNewIds).toHaveLength(audit.newSectionCount);
    expect(actualNewIds).toHaveLength(12);
    expect(new Set(actualNewQuestions).size).toBe(8);
    expect(new Set(answers).size).toBe(8);
    const cohortSections = new Set([...audit.baselineLessons.flatMap(x=>x.sectionIds), ...audit.lessons.flatMap(x=>x.newSectionIds)]);
    const cohortQuestions = new Set([...audit.baselineLessons.flatMap(x=>x.exerciseQuestions), ...audit.lessons.flatMap(x=>x.newExerciseQuestions)]);
    expect(lessons.reduce((sum, lesson) => sum + lesson.sections!.filter(x=>cohortSections.has(x.id)).length, 0)).toBe(audit.baselineSectionCount + audit.newSectionCount);
    expect(lessons.reduce((sum, lesson) => sum + lesson.exercises!.filter(x=>cohortQuestions.has(x.question)).length, 0)).toBe(audit.baselineExercises + audit.newExercises);
  });

  test('connects the explicit curl hypotheses to the new formal names without upgrading earlier proof claims', () => {
    const lesson = byId.get('regular-isotopy')!;
    const proof = lesson.sections!.find(section => section.id === 'iteration08-sum-ri-algebra')!;
    expect(proof.theoremId).toBe('kauffman-ri-normalization');
    expect(proof.lean).toEqual(['KnotLab.Kauffman.positive_curl_normalization', 'KnotLab.Kauffman.negative_curl_normalization']);
    for (const name of proof.lean!) expect(lesson.lean).toContain(name);
    expect(proof.body).toContain(String.raw`\lambda_+=a\lambda`);
    expect(proof.body).toContain(String.raw`\lambda_-=a^{-1}\lambda`);
    expect(proof.body).toContain('不需要假设$z$可逆');
    expect(teaching['kauffman-two'].proofScope).toContain('没有通用二元求值器');
    expect(teaching['kauffman-two'].uses.entry).toBe('jones');
    const specialization = history.substitutions.find(item => item.id === 'original-sum-to-bracket')!;
    expect(specialization.assignment).toEqual({ a: '-A^3', z: 'A+A^-1' });
    expect(specialization.targetRing).toContain('Q(A)');
    expect(history.relations.find(item => item.to === 'alexander' && item.from === 'kauffman-two')?.kind).toBe('not-asserted');
  });

  test('reuses the five primary-source works with distinct publication dates and precise proof locators', () => {
    const inheritedSources = sources.filter(source => audit.sourceIds.includes(source.id));
    expect(inheritedSources.map(source => source.id)).toEqual(audit.sourceIds);
    expect(inheritedSources).toHaveLength(audit.sourceCount);
    expect(history.history.map(item => item.year)).toEqual([1928, 1985, 1987, 1988]);
    for (const item of history.history) {
      expect(sources.find(source => source.id === item.sourceId)?.readStatus).toBe('read');
      expect(item.locator.length).toBeGreaterThan(15);
    }
    const regular = sources.find(source => source.id === 'kauffman-regular-isotopy-1990')!;
    expect(regular.year).toBe(1990);
    expect(regular.locators.some(locator => locator.includes('Theorem 2.3') && locator.includes('421'))).toBe(true);
    expect(regular.locators.some(locator => locator.includes('452–465'))).toBe(true);
    expect(regular.readNote).toContain('1988是收稿年');
    const bracket = sources.find(source => source.id === 'kauffman-state-models-1987')!;
    expect(bracket.locators.some(locator => /Propositions?\s*2\.4/.test(locator))).toBe(false);
  });
});
