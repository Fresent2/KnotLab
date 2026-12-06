import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';
import { createServer } from 'vite';
const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf8'));
const validate = new Ajv({ strict: true, allErrors: true }).compile(read('data/schemas/knot-drawing.schema.json'));
const book = read('data/drawings/calculation-casebook.json');
const server = await createServer({ root, configFile: false, server: { middlewareMode: true }, appType: 'custom' });
try {
  const [{ parseDrawing, drawingFile, analyzeDrawing, drawingInputKey }, { calculateDrawing }, { DRAWING_EXAMPLES }] = await Promise.all([
    server.ssrLoadModule('/packages/geometry-engine/drawing.ts'),
    server.ssrLoadModule('/packages/polynomial-engine/drawing-calculation.ts'),
    server.ssrLoadModule('/packages/geometry-engine/drawing-examples.ts'),
  ]);
  assert.equal(book.cases.length, DRAWING_EXAMPLES.length);
  for (const example of DRAWING_EXAMPLES) {
    const saved = read(`data/drawings/${example.id}.json`);
    assert.ok(validate(saved), example.id + ': ' + JSON.stringify(validate.errors));
    const drawing = parseDrawing(saved), analysis = analyzeDrawing(drawing);
    assert.ok(analysis.projection, example.id + ' must be confirmed and valid');
    assert.deepEqual(drawingFile(drawing), saved, example.id + ' round trip');
    const record = book.cases.find(item => item.id === example.id);
    assert.ok(record, 'Missing drawing case ' + example.id);
    assert.deepEqual(record.drawing, saved, 'Stale case geometry ' + example.id);
    const result = calculateDrawing(drawing, drawingInputKey(drawing, analysis.projection.diagram), example.id);
    // Compare the serialized public contract: JSON canonically writes -0 as 0
    // and omits optional undefined fields; neither carries mathematical data.
    assert.deepEqual(record.result, JSON.parse(JSON.stringify(result)), 'Stale exact calculation ledger ' + example.id);
  }
  console.log(`Validated ${book.cases.length} geometric drawing files, schema, full round trips and exact casebook ledgers.`);
} finally { await server.close(); }
