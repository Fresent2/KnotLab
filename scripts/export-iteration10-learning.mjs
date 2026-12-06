import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './formal-sources.mjs';
import { sourceCatalogWithUsage } from './source-usage.mjs';

// Rebuild from the immutable received09 snapshots, never from an earlier10 export.
const read = path => JSON.parse(readFileSync(join(root, path), 'utf8'));
const check = process.argv.includes('--check');
function emit(path, value) {
  const contents = JSON.stringify(value, null, 2) + '\n';
  if (check) assert.ok(readFileSync(join(root, path), 'utf8') === contents, 'Stale learning export: ' + path);
  else writeFileSync(join(root, path), contents);
}
const baselineSources = read('evidence/iteration-10/curriculum/baseline-sources.json');
const additionFile = read('data/knowledge/iteration-10/history-source-additions.json');
const additions = Array.isArray(additionFile) ? additionFile : additionFile.sources;
const sources = [...baselineSources, ...additions];
assert.equal(new Set(sources.map(source => source.id)).size, sources.length, 'Duplicate or replaced source ID');
const lessons = read('data/knowledge/curriculum.json').flatMap(chapter => chapter.lessons);
emit('data/knowledge/sources.json', sourceCatalogWithUsage(sources, lessons, read('data/knowledge/teaching.json')));

const study = read('evidence/iteration-10/curriculum/baseline-course-study.json');
for (const lesson of lessons) {
  const record = study.lessons[lesson.id];
  assert.ok(record?.completion, 'Missing original course study record: ' + lesson.id);
  record.completion.sectionCount = (lesson.sections ?? []).length;
  record.completion.lectureCharacters = (lesson.sections ?? []).reduce((sum, section) => sum + [...section.body].length, 0);
}
emit('data/knowledge/course-study.json', study);

const baselineFigures = read('evidence/iteration-10/curriculum/baseline-textbook-figures.json');
const courseFigures = read('data/knowledge/iteration-10/course-figure-catalogue.json').figures;
const historyFigures = read('data/knowledge/iteration-10/history-figure-catalogue.json').figures;
const figures = [...baselineFigures.figures, ...courseFigures, ...historyFigures].sort((a, b) => a.number - b.number);
assert.equal(new Set(figures.map(figure => figure.id)).size, figures.length, 'Duplicate or replaced figure ID');
assert.equal(new Set(figures.map(figure => figure.number)).size, figures.length, 'Duplicate figure number');
for (const old of baselineFigures.figures) assert.deepEqual(figures.find(figure => figure.id === old.id), old, 'Modified old figure metadata');
emit('data/knowledge/textbook-figures.json', { ...baselineFigures, figures });
console.log(JSON.stringify({ mode: check ? 'check' : 'export', sources: sources.length, newSources: additions.length, figures: figures.length, newFigures: courseFigures.length + historyFigures.length }));
