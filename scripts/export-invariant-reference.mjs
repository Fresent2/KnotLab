/** Actual shared-diagram teaching ledger. No polynomial is read from an expected answer. */
import { createServer } from 'vite';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const destination = 'evidence/iteration-10/invariant-reference.json';
const check = process.argv.includes('--check');
const server = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom' });
try {
  const model = await server.ssrLoadModule('/apps/web/src/components/invariant-route-model.ts');
  const { calculateDrawing } = await server.ssrLoadModule('/packages/polynomial-engine/drawing-calculation.ts');
  const reference = model.canonicalInvariantTrefoil();
  const result = calculateDrawing(reference.drawing, reference.inputKey, 'trefoil');
  if (result.alexander?.presentation.diagramKey !== reference.diagramKey) throw Error('The two paths are not bound to the same Diagram.');
  const output = { format: 'KnotLab-invariant-reference', version: 1,
    inputSource: 'makeDrawingExample("trefoil")', drawing: reference.drawing,
    diagram: reference.diagram, diagramKey: reference.diagramKey, inputKey: reference.inputKey, result,
    conventionClarification: model.INVARIANT_CONVENTION_CLARIFICATION,
    kauffmanLocalClosure: { ports: model.KAUFFMAN_PORTS, outside: model.KAUFFMAN_OUTSIDE,
      inside: model.KAUFFMAN_LOCAL_PAIRINGS, counts: Object.fromEntries(Object.entries(model.KAUFFMAN_LOCAL_PAIRINGS).map(([key, pairs]) => [key, model.kauffmanClosedComponentCount(pairs)])),
      examples: [0, 1, -1].map(model.kauffmanCurlExample), extraCircle: model.kauffmanExtraCircleFactor() },
    scope: 'Actual original kernels recomputed from the same 12-point oriented trefoil. The separate Kauffman examples use only the cited circle/curl laws. No current Lean acceptance is asserted.' };
  const contents = JSON.stringify(output, null, 2) + '\n';
  if (check) {
    if (readFileSync(destination, 'utf8') !== contents) throw Error('The shared-diagram reference ledger is stale.');
  } else { mkdirSync('evidence/iteration-10', { recursive: true }); writeFileSync(destination, contents); }
  console.log(JSON.stringify({ mode: check ? 'check' : 'export', destination,
    pointCount: reference.drawing.components[0].points.length, crossings: reference.diagram.crossings.length,
    states: result.bracket.states.length, writhe: result.bracket.writhe,
    sameDiagram: true, bracket: result.bracket.bracket, jonesA: result.bracket.jones, alexander: result.alexander.normalized,
    closureCounts: output.kauffmanLocalClosure.counts }));
} finally { await server.close(); }
