/** Compact textbook ledgers, derived only from the actual spatial casebook.
 * The spatial casebook generator checks the geometry and exact algorithms first.
 * Run that generator before this one after changing a spatial example or kernel.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const source = 'data/spatial/casebook.json';
const sourceText = readFileSync(source, 'utf8');
const book = JSON.parse(sourceText);
function summary(entry) {
  return { id: entry.id, name: entry.name, projection: entry.projection,
    pointCount: entry.pointCount, componentCount: entry.componentCount,
    crossingCount: entry.crossings.length, writhe: entry.result.bracket.writhe,
    bracket: entry.result.bracket.bracket, jones: entry.result.bracket.jones,
    alexander: entry.result.alexander?.normalized ?? null,
    states: entry.result.bracket.states.length, linkingNumbers: entry.linkingNumbers,
    pd: entry.pd, seifert: { circles: entry.seifert.circles.length,
      bands: entry.seifert.bands.length, genus: entry.seifert.genus, euler: entry.seifert.euler } };
}
const ledgers = Object.fromEntries(['trefoil', 'figure-eight'].map(id => {
  const entry = book.cases.find(item => item.id === id);
  return [id, { bracket: entry.result.bracket, alexander: entry.result.alexander,
    comparison: entry.independentComparison }];
}));
const result = { version: 1, source, sourceSha256: createHash('sha256').update(sourceText).digest('hex'),
  cases: book.cases.map(summary),
  multipleProjections: { exampleId: book.multipleProjections.exampleId,
    geometrySha256: createHash('sha256').update(JSON.stringify(book.multipleProjections.fixedComponents)).digest('hex'),
    results: book.multipleProjections.results.map(summary) }, ledgers };
const output = 'data/knowledge/spatial-learning-cases.json';
const expected = JSON.stringify(result, null, 2) + '\n';
if (process.argv.includes('--check')) {
  if (readFileSync(output, 'utf8') !== expected) throw new Error(`${output} is stale; regenerate the spatial casebook and learning cases.`);
} else writeFileSync(output, expected);
console.log(JSON.stringify({ mode: process.argv.includes('--check') ? 'check' : 'export',
  cases: result.cases.length, projections: result.multipleProjections.results.length,
  completeLedgers: Object.keys(ledgers), sourceSha256: result.sourceSha256 }));
