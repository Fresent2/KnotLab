import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const folder = join(root, 'data/knowledge');
const read = name => JSON.parse(readFileSync(join(folder, name + '.json'), 'utf8'));
const write = (name, value) => writeFileSync(join(folder, name + '.json'), JSON.stringify(value, null, 2) + '\n');
const batches = ['12', '34'].map(part => read('iteration-01/chapters' + part));
const sourceBatches = ['12', '34'].flatMap(part => read('iteration-01/sources' + part));
const curriculum = read('curriculum');
const originalIds = curriculum.flatMap(chapter => chapter.lessons.map(lesson => lesson.id));
const updates = new Map(batches.flatMap(batch => batch.lessonUpdates).map(lesson => [lesson.id, lesson]));
assert.deepEqual([...updates.keys()].sort(), [...originalIds].sort(), 'Keep all 24 stable lesson IDs');
for (const chapter of curriculum) chapter.lessons = chapter.lessons.map(lesson => updates.get(lesson.id));
const nodes = read('nodes');
for (const next of batches.flatMap(batch => batch.nodes)) {
  const index = nodes.findIndex(node => node.id === next.id);
  if (index >= 0) nodes[index] = next; else nodes.push(next);
}
// Make the new teaching extensions discoverable from their existing prerequisite pages.
// These are curated reading links, never inferred Lean theorem dependencies.
const extensionIds = new Set(batches.flatMap(batch => batch.nodes.map(node => node.id)));
for (const node of batches.flatMap(batch => batch.nodes)) for (const id of node.prerequisites) {
  const prior = nodes.find(candidate => candidate.id === id);
  if (prior && !extensionIds.has(id) && !prior.related.includes(node.id)) prior.related.push(node.id);
}
const teaching = Object.assign(read('teaching'), ...batches.map(batch => batch.teaching));
const sources = new Map();
for (const source of sourceBatches) {
  const prior = sources.get(source.id);
  if (!prior) { sources.set(source.id, source); continue; }
  assert.equal(prior.title, source.title, 'A source ID may not identify two works');
  for (const key of ['locators', 'supports', 'lessonIds', 'nodeIds']) prior[key] = [...new Set([...prior[key], ...source[key]])];
  if (prior.readNote !== source.readNote) prior.readNote += '；' + source.readNote;
}

// The catalog's page links are derived from citations which are actually rendered.
for (const source of sources.values()) { source.lessonIds = []; source.nodeIds = []; }
const connect = (references, target, key) => {
  for (const reference of references ?? []) {
    const source = sources.get(reference.sourceId);
    assert.ok(source, 'Unknown source in ' + target + ': ' + reference.sourceId);
    if (!source[key].includes(target)) source[key].push(target);
  }
};
for (const chapter of curriculum) for (const lesson of chapter.lessons) {
  connect(lesson.references, lesson.id, 'lessonIds');
  for (const step of lesson.workedExample?.steps ?? []) connect(step.references, lesson.id, 'lessonIds');
}
for (const [id, entry] of Object.entries(teaching)) {
  connect(entry.references, id, 'nodeIds');
  for (const step of entry.steps) connect(step.references, id, 'nodeIds');
}
write('curriculum', curriculum);
write('nodes', nodes);
write('teaching', teaching);
write('sources', [...sources.values()]);
console.log(`Merged ${originalIds.length} lessons, ${nodes.length} entries and ${sources.size} distinct source records.`);
