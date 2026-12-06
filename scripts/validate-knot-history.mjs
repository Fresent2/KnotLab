/** Structural and identity checks; not an automatic proof of Chinese semantics. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const history = read('data/knowledge/iteration-10/knot-history.json');
const valid = new Ajv({ allErrors: true, strict: true }).compile(read('data/schemas/knot-history.schema.json'));
assert(valid(history), JSON.stringify(valid.errors, null, 2));
const additions = read('data/knowledge/iteration-10/history-source-additions.json');
const sourceSchema = new Ajv({ allErrors: true, strict: true }).compile(read('data/schemas/sources.schema.json'));
assert(sourceSchema(additions), JSON.stringify(sourceSchema.errors, null, 2));
const sources = new Map(read('data/knowledge/sources.json').map(s => [s.id, s]));
const nodes = new Set(read('data/knowledge/nodes.json').map(n => n.id));
const lessons = new Set(read('data/knowledge/curriculum.json').flatMap(ch => ch.lessons.map(l => l.id)));
const theorems = new Map(read('data/knowledge/theorems.json').records.map(t => [t.id, t]));
const catalogue = read('data/knowledge/textbook-figures.json').figures;
const figures = new Map(catalogue.map(f => [f.id, f]));
const milestoneIds = new Set(history.milestones.map(m => m.id));
const eraIds = new Set(history.eras.map(e => e.id));
assert.equal(milestoneIds.size, history.milestones.length, 'Duplicate milestone IDs');
assert.equal(eraIds.size, history.eras.length, 'Duplicate era IDs');
const allIds = [...history.milestones, ...history.relations, ...history.comparisonQuestions].map(x => x.id);
assert.equal(new Set(allIds).size, allIds.length, 'History IDs must be unique across kinds');
const oldIds = read('data/knowledge/iteration-09/history-research.json').history.map(m => m.id);
assert.deepEqual(history.milestones.map(m => m.id).filter(id => oldIds.includes(id)), oldIds, 'The four retained history IDs/order changed');
for (const addition of additions) {
  assert(sources.has(addition.id), `Merge the actual new source into the source registry: ${addition.id}`);
  assert.equal(sources.get(addition.id).readStatus, addition.readStatus);
}
function route(entry) {
  if (entry === '#invariants' || entry === '#history' || entry === '#academy' || entry === '#knowledge') return;
  const match = /^#(course|theorem|history)\/([a-z][-a-z0-9]*)$/.exec(entry);
  assert(match, `Unsupported teaching activity route: ${entry}`);
  assert(({ course: lessons, theorem: theorems, history: milestoneIds })[match[1]].has(match[2]), `Unresolved activity route: ${entry}`);
}
for (const milestone of history.milestones) {
  assert(eraIds.has(milestone.eraId));
  for (const id of milestone.lessonIds) assert(lessons.has(id), `Unknown lesson ${id}`);
  for (const id of milestone.nodeIds) assert(nodes.has(id), `Unknown node ${id}`);
  for (const id of milestone.theoremIds) assert(theorems.has(id), `Unknown theorem ${id}`);
  for (const id of milestone.figureIds) {
    assert(figures.has(id), `Missing central figure ${id}`);
    assert(existsSync(resolve(root, 'apps/web/public', figures.get(id).path)), `Missing SVG for ${id}`);
  }
  for (const citation of milestone.citations) {
    assert(sources.has(citation.sourceId), `Unknown primary source ${citation.sourceId}`);
    assert.equal(sources.get(citation.sourceId).readStatus, 'read', `A precise historical claim needs an actual reading scope: ${citation.sourceId}`);
    assert(citation.locator.trim() && citation.readScope.trim());
  }
  route(milestone.activity.experimentEntry);
}
for (const relation of history.relations) {
  assert(milestoneIds.has(relation.from) && milestoneIds.has(relation.to), `Unknown historical relation endpoint ${relation.id}`);
  for (const id of relation.sourceIds) assert(sources.has(id), `Unknown relation source ${id}`);
  assert(relation.meaning.trim() && relation.boundary.trim(), 'Every relation needs a meaning and a boundary');
}
// Concrete compatibility risks in this extension, separate from semantic review.
assert.equal(theorems.get('alexander-cofactor-theorem')?.status, 'C', 'Reconcile the history with the actual retained cofactor status');
const thomson = history.milestones.find(m => m.id === 'history-vortex-1867');
assert(thomson.citations.some(c => c.readScope.includes('未取得全文')), 'Do not promote the Thomson excerpt to a full-paper review');
const limitations = history.milestones.find(m => m.id === 'history-invariant-limits-2003');
assert(limitations.explanation.some(s => s.includes('k≥2')) && limitations.boundary.includes('限单结'), 'Keep the link/knot quantifiers and software scope separate');
console.log(JSON.stringify({ passed: true, milestones: history.milestones.length, relations: history.relations.length,
  retainedHistoryIds: oldIds, newSourceWorks: additions.length, originalHistoryFigures: history.milestones.flatMap(m => m.figureIds).length,
  scope: 'Schema, references, preserved IDs, real routes, explicit citation scope. Chinese mathematical/historical correspondence still needs independent review.' }));
