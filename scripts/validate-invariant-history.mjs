import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import assert from 'node:assert/strict';
import Ajv from 'ajv';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const history = read('data/knowledge/iteration-09/history-research.json');
const historical08 = read('data/knowledge/iteration-08/history-research.json');
const validate = new Ajv({ allErrors: true, strict: true }).compile(read('data/schemas/invariant-history.schema.json'));
assert(validate(history), JSON.stringify(validate.errors, null, 2));
assert(validate(historical08), JSON.stringify(validate.errors, null, 2));
assert.equal(history.iteration, '09', 'The production history must describe the current iteration');
for (const key of ['history', 'relations', 'substitutions', 'workedExamples']) {
  assert.deepEqual(history[key].map(row => row.id), historical08[key].map(row => row.id), 'Original history IDs/order changed: ' + key);
}
const sources = new Map(read('data/knowledge/sources.json').map(row => [row.id, row]));
const nodes = new Set(read('data/knowledge/nodes.json').map(row => row.id));
const lessons = new Set(read('data/knowledge/curriculum.json').flatMap(chapter => chapter.lessons.map(row => row.id)));
const theoremRecords = read('data/knowledge/theorems.json').records;
const theorems = new Set(theoremRecords.map(row => row.id));
const cofactor = theoremRecords.find(row => row.id === 'alexander-cofactor-theorem');
const cofactorRelation = history.relations.find(row => row.id === 'relation-diagram-alexander');
assert(cofactor?.naturalComplete && cofactor.status === 'C' && cofactor.leanCoverage === 'none',
  'Reconcile the current history with the actual cofactor natural/formal proof scope');
assert(cofactorRelation.conditions.some(text => text.includes('alexander-cofactor-theorem') && text.includes('状态' + cofactor.status)),
  'Current Alexander relation must identify the existing theorem and current natural status');
assert(cofactorRelation.implementation.includes('完整Lean仍缺'), 'Natural completeness cannot imply complete Lean');
assert(!/余子式[^。；\n]*(?:仍D|保持D|仍为D)/.test(JSON.stringify([...history.relations, ...history.workedExamples])),
  'Current history still describes the cofactor theorem as D');
assert.equal(history.comparison.currentFixture, 'evidence/iteration-09/invariant-reference.json', 'Current reference export is stale');
const lean = new Set(read('data/knowledge/lean-audit.json').declarations.map(row => row.name));
for (const id of history.existingIds.sourceIds) assert(sources.has(id), 'Unknown original source: ' + id);
for (const id of history.existingIds.nodeIds) assert(nodes.has(id), 'Unknown original knowledge ID: ' + id);
for (const id of history.existingIds.lessonIds) assert(lessons.has(id), 'Unknown original lesson ID: ' + id);
const entries = [...history.history, ...history.relations, ...history.substitutions, ...history.workedExamples];
assert.equal(new Set(entries.map(row => row.id)).size, entries.length, 'Duplicate history/example/relation ID');
for (const row of [...entries, history.conventions, history.existenceUniqueness]) {
  if (row.sourceId) {
    assert(sources.has(row.sourceId), 'Unresolved source ' + row.sourceId);
    assert.equal(sources.get(row.sourceId).readStatus, 'read', 'Precise locator must refer to a read source: ' + row.sourceId);
    assert(row.locator || (row.statementLocator && row.proofLocator), 'Missing precise primary-source locator');
  }
  if (row.theoremId) assert(theorems.has(row.theoremId), 'Unresolved example proposition ' + row.theoremId);
  for (const name of row.lean ?? []) assert(lean.has(name), 'Unaudited example declaration: ' + name);
}
for (const edge of history.relations) {
  assert(nodes.has(edge.from) || edge.from === 'diagram', 'Unknown relation source');
  assert(nodes.has(edge.to), 'Unknown relation target');
  assert(edge.conditions.length > 0 && (edge.kind === 'not-asserted' || edge.formula) && edge.implementation,
    'An asserted mathematical edge needs conditions, meaning and implementation scope');
}
for (const substitution of history.substitutions) {
  if (substitution.assignment) assert(substitution.targetRing && substitution.normalization && substitution.proofSteps?.length,
    'A variable specialization needs its coefficient ring, normalization and justification');
}
for (const [name, path] of Object.entries(history.evidence)) {
  if (typeof path === 'string') assert(existsSync(resolve(root, path)), 'Missing review evidence: ' + name);
}
assert(existsSync(resolve(root, history.comparison.currentFixture)), 'Missing actual Diagram ledger');
console.log('Invariant history schema, primary-source locators, retained IDs and audited declaration references passed.');
