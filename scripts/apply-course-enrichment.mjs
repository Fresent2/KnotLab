/** Rebuild the course JSON from the immutable Iteration09 snapshot and this round's explicit additions. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(resolve(root, 'data/knowledge/iteration-10/course-enrichment.json'), 'utf8'));
assert.equal(data.version, 1);
assert.equal(data.iteration, 10);
assert.equal(data.baseline.path, 'evidence/iteration-10/curriculum/baseline-curriculum.json');
const baselineBytes = readFileSync(resolve(root, data.baseline.path));
assert.equal(createHash('sha256').update(baselineBytes).digest('hex'), data.baseline.sha256, 'The immutable input curriculum snapshot differs.');
const baseline = JSON.parse(baselineBytes.toString('utf8'));
const expected = structuredClone(baseline);
const byId = new Map(expected.flatMap(chapter => chapter.lessons).map(lesson => [lesson.id, lesson]));
const seenLessons = new Set();
const seenSections = new Set(expected.flatMap(chapter => chapter.lessons).flatMap(lesson => lesson.sections ?? []).map(section => section.id));
let sections = 0, exercises = 0;
const jones = JSON.parse(readFileSync(resolve(root, 'data/knowledge/jones-course.json'), 'utf8'));
for (const [additions, prefix] of [[data.lessons, 'iteration10-'], [jones.lessons, 'jones-reading-']]) {
  const inOverlay = new Set();
  for (const addition of additions) {
    assert.ok(byId.has(addition.lessonId), 'Course enrichment must use an existing lesson ID.');
    assert.ok(!inOverlay.has(addition.lessonId), 'Repeated enrichment lesson.');
    inOverlay.add(addition.lessonId);
    seenLessons.add(addition.lessonId);
    const lesson = byId.get(addition.lessonId);
    assert.ok(typeof addition.motivation === 'string' && addition.motivation.trim());
    assert.ok(Array.isArray(addition.historyMilestones) && addition.historyMilestones.length > 0);
    for (const section of addition.sections) {
      assert.ok(section.id.startsWith(prefix) && /^[a-z][a-z0-9-]+$/.test(section.id));
      assert.ok(!seenSections.has(section.id), 'Existing or duplicated section ID.');
      seenSections.add(section.id);
      lesson.sections.push(structuredClone(section));
      sections++;
    }
    const originalQuestions = new Set(lesson.exercises.map(exercise => exercise.question));
    for (const exercise of addition.exercises) {
      assert.ok(!originalQuestions.has(exercise.question), 'A new activity repeats an existing question.');
      for (const field of ['question', 'hint', 'answer']) assert.ok(typeof exercise[field] === 'string' && exercise[field].trim());
      originalQuestions.add(exercise.question);
      lesson.exercises.push(structuredClone(exercise));
      exercises++;
    }
  }
}

const destination = resolve(root, 'data/knowledge/curriculum.json');
const current = JSON.parse(readFileSync(destination, 'utf8'));
// Refuse to silently discard another editor's changes to inherited course data.
assert.deepEqual(current.map(chapter => ({ ...chapter, lessons: chapter.lessons.map(lesson => {
  const old = baseline.flatMap(ch => ch.lessons).find(item => item.id === lesson.id);
  assert.ok(old, 'An uncoordinated lesson was added.');
  return { ...lesson, sections: lesson.sections.slice(0, old.sections.length), exercises: lesson.exercises.slice(0, old.exercises.length) };
}) })), baseline, 'Inherited lesson data changed; resolve before regenerating.');
const expectedLessonMap = new Map(expected.flatMap(chapter => chapter.lessons).map(lesson => [lesson.id, lesson]));
for (const lesson of current.flatMap(chapter => chapter.lessons)) {
  const complete = expectedLessonMap.get(lesson.id);
  assert.ok(lesson.sections.length <= complete.sections.length && lesson.exercises.length <= complete.exercises.length, 'Unexpected appended course content would be lost.');
  assert.deepEqual(lesson.sections, complete.sections.slice(0, lesson.sections.length), 'Unexpected appended section.');
  assert.deepEqual(lesson.exercises, complete.exercises.slice(0, lesson.exercises.length), 'Unexpected appended exercise.');
}
const serialized = JSON.stringify(expected, null, 2) + '\n';
if (process.argv.includes('--check')) {
  assert.equal(readFileSync(destination, 'utf8'), serialized, 'Course enrichment output is stale; run apply-course-enrichment.mjs.');
} else {
  writeFileSync(destination, serialized);
}
console.log(JSON.stringify({ mode: process.argv.includes('--check') ? 'check' : 'apply', baselineSha256: data.baseline.sha256,
  lessonsEnriched: seenLessons.size, addedSections: sections, addedExercises: exercises,
  preservedLessons: byId.size, totalSections: expected.flatMap(c => c.lessons).reduce((n, l) => n + l.sections.length, 0),
  totalExercises: expected.flatMap(c => c.lessons).reduce((n, l) => n + l.exercises.length, 0) }));
