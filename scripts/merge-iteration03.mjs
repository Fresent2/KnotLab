import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const file = name => resolve(root, 'data/knowledge', name + '.json');
const part = name => resolve(root, 'data/knowledge/iteration-03', name + '.json');
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const write = (path, data) => writeFileSync(path, JSON.stringify(data, null, 2) + '\n');
function upsert(old, additions) {
  const values = new Map(old.map(value => [value.id, value]));
  for (const value of additions) values.set(value.id, value);
  return [...values.values()];
}
const chapterOrder = ['topology-bridge', 'basics', 'bracket', 'jones', 'alexander', 'knot-exteriors', 'dehn-surgery', 'framed-surgery'];
const chapters = upsert(read(file('curriculum')), read(part('chapters'))).sort((a, b) => chapterOrder.indexOf(a.id) - chapterOrder.indexOf(b.id));
write(file('curriculum'), chapters);
write(file('nodes'), upsert(read(file('nodes')), read(part('nodes'))));
const teaching = { ...read(file('teaching')), ...read(part('teaching')) };
write(file('teaching'), teaching);
const edgeKey = value => `${value.from}/${value.type}/${value.to}`;
const edges = new Map(read(file('relations')).map(value => [edgeKey(value), value]));
if (existsSync(part('relation-removals'))) for (const value of read(part('relation-removals'))) edges.delete(edgeKey(value));
for (const value of read(part('relations'))) edges.set(edgeKey(value), value);
write(file('relations'), [...edges.values()]);
const sources = upsert(read(file('sources')), read(part('sources')));
for (const [id, update] of Object.entries(read(part('source-updates')))) {
  const source = sources.find(item => item.id === id);
  if (!source) throw new Error('Missing original source: ' + id);
  for (const key of ['locators', 'supports', 'lessonIds', 'nodeIds']) source[key] = [...new Set([...(source[key] ?? []), ...(update[key] ?? [])])];
  if (update.readNoteAppend && !source.readNote.includes(update.readNoteAppend)) source.readNote += ' ' + update.readNoteAppend;
}
write(file('sources'), sources);
const labs = resolve(root, 'data/experiments/labs.json');
write(labs, upsert(read(labs), read(part('labs'))));
if (existsSync(part('original-course-patches'))) {
  const patches = read(part('original-course-patches'));
  for (const [id, patch] of Object.entries(patches.lessons)) {
    const lesson = chapters.flatMap(chapter => chapter.lessons).find(lesson => lesson.id === id);
    if (!lesson) throw new Error('Missing preserved lesson: ' + id);
    Object.assign(lesson, patch);
    lesson.lean = [...new Set([...lesson.lean, ...lesson.sections.flatMap(section => section.lean ?? [])])];
  }
  for (const replacement of [...patches.teachingTextReplacements].sort((a,b) => b.from.length-a.from.length)) {
    teaching[replacement.nodeId] = JSON.parse(JSON.stringify(teaching[replacement.nodeId]).replaceAll(replacement.from, replacement.to));
  }
  for (const [id, patch] of Object.entries(patches.sourceUpdates)) {
    const source = sources.find(source => source.id === id);
    if (!source) throw new Error('Unknown patch source: ' + id);
    for (const key of ['locators','supports','lessonIds','nodeIds']) if (patch[key]) source[key] = [...new Set([...source[key], ...patch[key]])];
    if (patch.readNoteAppend && !source.readNote.includes(patch.readNoteAppend)) source.readNote += ' ' + patch.readNoteAppend;
  }
  write(file('curriculum'), chapters); write(file('teaching'), teaching); write(file('sources'), sources);
}
// Backlinks are derived from the citations actually rendered in course prose,
// worked examples and knowledge proof steps. Stale union-only links are removed.
const backlinks = new Map(sources.map(source => [source.id, { lessons: new Set(), nodes: new Set() }]));
function cite(references, id, kind) {
  for (const reference of references ?? []) {
    const target = backlinks.get(reference.sourceId);
    if (!target) throw new Error('Unknown cited source: ' + reference.sourceId);
    target[kind].add(id);
  }
}
for (const lesson of chapters.flatMap(chapter => chapter.lessons)) {
  cite(lesson.references, lesson.id, 'lessons');
  for (const section of lesson.sections ?? []) cite(section.references, lesson.id, 'lessons');
  for (const step of lesson.workedExample?.steps ?? []) cite(step.references, lesson.id, 'lessons');
}
for (const [id, entry] of Object.entries(teaching)) {
  cite(entry.references, id, 'nodes');
  for (const step of entry.steps ?? []) cite(step.references, id, 'nodes');
}
for (const source of sources) {
  source.lessonIds = [...backlinks.get(source.id).lessons];
  source.nodeIds = [...backlinks.get(source.id).nodes];
}
write(file('sources'), sources);
console.log(JSON.stringify({ chapters: chapters.length, lessons: chapters.flatMap(chapter => chapter.lessons).length, nodes: read(file('nodes')).length, sources: sources.length, experiments: read(labs).length }));
