import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import Ajv from 'ajv';
import { auditPath, root, sourceHash } from './formal-sources.mjs';
import { declarationLocations } from './lean-declaration-index.mjs';
import { sourceCatalogWithUsage, sourceMappingsForCurriculum } from './source-usage.mjs';

const read = (...relative) => JSON.parse(readFileSync(join(root, ...relative), 'utf8'));
const ajv = new Ajv({ allErrors: true, strict: true });
for (const name of ['braid', 'certificate', 'smoothing-state', 'fox-certificate', 'r3-certificate', 'cofactor-experiments', 'lean-audit', 'figure-panel', 'sources', 'knowledge-graph', 'curriculum']) {
  ajv.addSchema(read('data', 'schemas', `${name}.schema.json`));
}

function validate(schema, value) {
  if (!ajv.validate(`https://knotlab.local/schema/${schema}/v1`, value)) {
    throw new Error(`${schema}: ${ajv.errorsText()}`);
  }
}

const audit = JSON.parse(readFileSync(auditPath, 'utf8'));
validate('cofactor-experiments', read('data/knowledge/iteration-09/cofactor-cases.json'));
for (const fixture of read('tests/fixtures/r3-cases.json')) {
  // The unknown-version fixture is deliberately outside the transport schema.
  // All other invalid mathematics must reach the genuine native Lean checker.
  if (fixture.name !== 'unknown-version') validate('r3-certificate', fixture.certificate);
}
validate('lean-audit', audit);
assert.equal(audit.sourceHash, sourceHash(), 'Lean audit is stale. Run npm run formal:verify.');
const declarations = new Map(audit.declarations.map(row => [row.name, row]));
const teaching = read('data', 'knowledge', 'teaching.json');
const nodes = read('data', 'knowledge', 'nodes.json').map(node => {
  assert.ok(teaching[node.id], 'Missing teaching content for ' + node.id);
  const proof = declarations.get(node.lean);
  assert.ok(!node.lean || proof, `Missing Lean declaration for ${node.id}`);
  return { ...node, formalization: proof ? { source: `formalization/${proof.module.replaceAll('.', '/')}.lean`,
    kind: proof.theorem ? 'theorem' : 'declaration', status: 'audited', axioms: proof.axioms } : null, teaching: teaching[node.id] };
});

const ids = new Set(nodes.map(node => node.id));
assert.equal(Object.keys(teaching).length, ids.size, 'Teaching content must match the published nodes');
for (const node of nodes) {
  assert.ok(ids.has(node.teaching.uses.entry) && node.teaching.uses.entry !== node.id, 'Unknown application entry for ' + node.id);
  for (const step of node.teaching.steps) {
    assert.ok(!step.basis || ids.has(step.basis) || declarations.has(step.basis), 'Unknown proof basis for ' + node.id + ': ' + step.basis);
  }
}
const curriculum = read('data', 'knowledge', 'curriculum.json');
validate('curriculum', curriculum);
assert.equal(new Set(curriculum.map(chapter => chapter.id)).size, curriculum.length, 'Duplicate chapter id');
const lessons = curriculum.flatMap(chapter => chapter.lessons);
assert.equal(new Set(lessons.map(lesson => lesson.id)).size, lessons.length, 'Duplicate lesson id');
const sourceMetadata = read('data', 'knowledge', 'sources.json');
validate('sources', sourceMetadata);
const sources = sourceCatalogWithUsage(sourceMetadata, lessons, teaching);
validate('sources', sources);
const sourceIds = new Set(sources.map(source => source.id));
const lessonIds = new Set(lessons.map(lesson => lesson.id));
assert.equal(sourceIds.size, sources.length, 'Duplicate source id');
const workTitles = new Set();
const workDois = new Set();
for (const source of sources) {
  const titleKey = source.title.toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const doiKey = source.doi?.toLocaleLowerCase().replace(/^https?:\/\/(dx\.)?doi\.org\//, '');
  assert.ok(!workTitles.has(titleKey), 'Duplicate bibliographic title: ' + source.title);
  assert.ok(!doiKey || !workDois.has(doiKey), 'Duplicate bibliographic DOI: ' + source.doi);
  workTitles.add(titleKey);
  if (doiKey) workDois.add(doiKey);
  for (const id of source.lessonIds) assert.ok(lessonIds.has(id), 'Unknown source lesson: ' + id);
  for (const id of source.nodeIds) assert.ok(ids.has(id), 'Unknown source node: ' + id);
}
const cited = new Set();
function checkReferences(references, context) {
  for (const reference of references ?? []) {
    assert.ok(sourceIds.has(reference.sourceId), `Unknown source for ${context}: ${reference.sourceId}`);
    const source = sources.find(item => item.id === reference.sourceId);
    assert.equal(source.readStatus, 'read', 'In-text evidence must be from a read source: ' + reference.sourceId);
    cited.add(reference.sourceId);
  }
}
for (const node of nodes) {
  checkReferences(node.teaching.references, node.id);
  for (const step of node.teaching.steps) checkReferences(step.references, node.id);
}
for (const lesson of lessons) {
  assert.ok(ids.has(lesson.node), `Unknown knowledge node for ${lesson.id}`);
  for (const prerequisite of lesson.prerequisites ?? []) {
    assert.ok(ids.has(prerequisite), `Unknown lesson prerequisite ${lesson.id}: ${prerequisite}`);
  }
  const sectionIds = new Set();
  for (const section of lesson.sections ?? []) {
    assert.ok(!sectionIds.has(section.id), `Duplicate lecture section ${lesson.id}: ${section.id}`);
    sectionIds.add(section.id);
    checkReferences(section.references, `${lesson.id}/${section.id}`);
    for (const name of section.lean ?? []) {
      assert.ok(declarations.has(name), `Unaudited lecture proof ${lesson.id}/${section.id}: ${name}`);
      assert.ok(lesson.lean.includes(name), `Lecture proof missing from lesson coverage: ${name}`);
    }
  }
  checkReferences(lesson.references, lesson.id);
  for (const step of lesson.workedExample?.steps ?? []) {
    checkReferences(step.references, lesson.id);
    assert.ok(!step.basis || ids.has(step.basis) || declarations.has(step.basis), 'Unknown example step basis for ' + lesson.id + ': ' + step.basis);
  }
  if (lesson.evidence?.kind === 'formal' || lesson.evidence?.kind === 'mixed') {
    assert.ok(lesson.lean.length, 'A formal scope needs an actual Lean declaration: ' + lesson.id);
  }
  assert.ok(!(lesson.prerequisites ?? []).includes(lesson.node), `A course cannot require its own main concept: ${lesson.id}/${lesson.node}`);
  for (const name of lesson.lean) {
    const declaration = declarations.get(name);
    assert.ok(declaration, `Missing audited source for ${lesson.id}: ${name}`);
    assert.ok(existsSync(join(root, 'formalization', declaration.module.replaceAll('.', '/') + '.lean')), name);
  }
}
const labs = read('data', 'experiments', 'labs.json');
const experimentIds = new Set(labs.map(lab => lab.id));
const sourceMappings = sourceMappingsForCurriculum(curriculum, read('data', 'knowledge', 'course-study.json'));
for (const mapping of sourceMappings) {
  assert.equal(mapping.type, 'supported-by-source');
  assert.ok(sourceIds.has(mapping.sourceId) && lessonIds.has(mapping.lessonId) && ids.has(mapping.nodeId), 'Broken course/source mapping');
  assert.ok(experimentIds.has(mapping.experiment), 'Unknown mapped experiment');
  assert.ok(mapping.locators.length > 0 && mapping.supportScope, 'Missing source mapping scope');
  const lesson = lessons.find(item => item.id === mapping.lessonId);
  const sectionIds = new Set((lesson.sections ?? []).map(section => section.id));
  for (const id of [...mapping.definitionSections, ...mapping.theoremSections, ...mapping.proofSections]) {
    assert.ok(sectionIds.has(id), `Unrendered source-mapped section ${mapping.lessonId}/${id}`);
  }
  for (const name of mapping.formalDeclarations) assert.ok(declarations.has(name), `Unaudited mapped proof: ${name}`);
  for (const question of mapping.exerciseQuestions) assert.ok(lesson.exercises?.some(exercise => exercise.question === question), 'Missing mapped exercise');
}
const mapped = new Map(nodes.filter(node => node.lean).map(node => [node.lean, node.id]));
assert.equal(ids.size, nodes.length, 'Duplicate node id');
assert.equal(experimentIds.size, labs.length, 'Duplicate experiment id');
assert.equal(mapped.size, nodes.filter(node => node.lean).length, 'Duplicate declaration mapping');
for (const lab of labs) assert.ok(ids.has(lab.node) && lab.goal && lab.steps.length > 0 && lab.question, lab.id);

const edges = read('data', 'knowledge', 'relations.json').map(edge => {
  assert.ok(ids.has(edge.from) && ids.has(edge.to) && edge.from !== edge.to, JSON.stringify(edge));
  assert.ok(!['theorem-dependency', 'formal-dependency'].includes(edge.type), 'Formal dependencies must come from the Lean audit');
  checkReferences(edge.references, `${edge.from}/${edge.type}/${edge.to}`);
  return { ...edge, source: 'curated' };
});
for (const node of nodes) {
  assert.ok(!node.experiment || experimentIds.has(node.experiment), node.id);
  if (node.formalization) assert.ok(existsSync(join(root, node.formalization.source)), node.lean);
  for (const prerequisite of node.prerequisites) {
    assert.ok(ids.has(prerequisite) && prerequisite !== node.id, prerequisite);
    edges.push({ from: node.id, to: prerequisite, type: 'concept-prerequisite', source: 'curated' });
  }
  for (const related of node.related) {
    assert.ok(ids.has(related) && related !== node.id, related);
  }
  const declaration = declarations.get(node.lean);
  if (!declaration?.theorem) continue;
  const direct = new Set([...declaration.typeDependencies, ...declaration.valueDependencies].map(dependency => dependency.name));
  for (const dependency of direct) {
    const to = mapped.get(dependency);
    if (to && to !== node.id) edges.push({ from: node.id, to, type: 'theorem-dependency', source: 'lean-elaborated' });
  }
}

const graph = { version: 1, auditSourceHash: audit.sourceHash, nodes, edges, curriculum, sources };
validate('knowledge-graph', graph);
const search = Object.fromEntries(nodes.map(({ id, teaching }) => [id, { aliases: teaching.aliases, use: teaching.uses.summary,
  example: teaching.uses.example }]));
const locations = declarationLocations(root, audit.declarations);
function checkExport(name, value) {
  const filename = join(root, 'data', 'knowledge', name + '.json');
  if (process.argv.includes('--write')) writeFileSync(filename, JSON.stringify(value, null, 2) + '\n');
  else assert.deepEqual(JSON.parse(readFileSync(filename, 'utf8')), value, name + ' is stale. Run npm run data:export.');
}
checkExport('sources', sources);
checkExport('source-map', sourceMappings);
checkExport('graph', graph);
checkExport('entry-search', search);
checkExport('declaration-index', locations);

const library = read('data', 'knots', 'library.json');
const presetIds = new Set(library.map(preset => preset.id));
for (const lesson of lessons) assert.ok(!lesson.workedExample?.presetId || presetIds.has(lesson.workedExample.presetId),
  'Unknown worked example preset for ' + lesson.id + ': ' + lesson.workedExample?.presetId);
const references = read('data', 'knots', 'references.json');
for (const preset of library) {
  validate('braid', preset.braid);
  assert.ok(preset.braid.word.every(generator => Math.abs(generator) < preset.braid.strands), preset.id);
  assert.ok(preset.minimalCrossings <= preset.braid.word.length && preset.source.startsWith('https://'), preset.id);
  assert.ok(references[preset.id]?.source.startsWith('https://'), `Missing polynomial source for ${preset.id}`);
}
for (const fixture of read('tests', 'fixtures', 'r2-cases.json').filter(row => row.accepted)) validate('certificate', fixture.certificate);
for (const fixture of read('tests', 'fixtures', 'smoothing-cases.json')) validate('smoothing-state', fixture.claim);
console.log(`Validated ${nodes.length} knowledge nodes, ${edges.length} edges, ${audit.declarations.length} Lean declarations, ${labs.length} experiments and ${library.length} braid presets.`);
console.log(`Validated ${curriculum.length} course chapters and ${lessons.length} lessons with computation targets and explicit evidence scopes.`);
console.log(`Sources: ${sources.filter(source => source.readStatus === 'read').length} read works; ${cited.size} cited in lesson/entry text; ${sources.filter(source => source.readStatus === 'metadata-only').length} metadata-only.`);
