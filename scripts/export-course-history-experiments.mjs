/** Course fixtures recomputed by the production kernels from one explicit drawing and its full mirror. */
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const destination = 'data/knowledge/iteration-10/course-experiments.json';
const check = process.argv.includes('--check');
const server = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom' });
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
try {
  const { canonicalInvariantTrefoil } = await server.ssrLoadModule('/apps/web/src/components/invariant-route-model.ts');
  const { analyzeDrawing, drawingInputKey, mirrorDrawing } = await server.ssrLoadModule('/packages/geometry-engine/drawing.ts');
  const { diagramSignature } = await server.ssrLoadModule('/packages/diagram-engine/diagram.ts');
  const { calculateDrawing } = await server.ssrLoadModule('/packages/polynomial-engine/drawing-calculation.ts');
  const reference = canonicalInvariantTrefoil();
  const cases = [
    { id: 'reference-trefoil', label: '固定十二点正三叶', drawing: reference.drawing,
      transformation: 'makeDrawingExample("trefoil") 的原输入，沿原点序定向。' },
    { id: 'full-mirror-trefoil', label: '全部上下穿互换后的镜像', drawing: mirrorDrawing(reference.drawing),
      transformation: 'mirrorDrawing 在同一折线、同一分支取向上互换每一个交叉的上穿边；不是反转分支方向。' },
  ].map(({ drawing, ...metadata }) => {
    const analysis = analyzeDrawing(drawing);
    assert.ok(analysis.projection, 'Every course case must be an actually valid drawing.');
    const diagram = analysis.projection.diagram;
    const inputKey = drawingInputKey(drawing, diagram);
    const diagramKey = diagramSignature(diagram);
    const result = calculateDrawing(drawing, inputKey);
    assert.ok(result.alexander, 'These fixed one-component cases must support Fox–Alexander.');
    assert.equal(result.alexander.presentation.diagramKey, diagramKey);
    const jonesT = result.bracket.jones.map(([e, c]) => {
      assert.ok(e % 4 === 0, 'This finite chart uses only integral t exponents.');
      return [-e / 4, c];
    }).sort((a, b) => a[0] - b[0]);
    return { ...metadata, drawing, drawingSha256: digest(drawing), diagram, diagramKey, inputKey,
      sameDiagramForBothRoutes: true, crossings: analysis.crossings.map(hit => ({ key: hit.key,
        firstEdge: hit.first.edgeKey, secondEdge: hit.second.edgeKey, overEdge: drawing.choices[hit.key] })),
      result, jonesT };
  });
  assert.deepEqual(cases[0].drawing.components, cases[1].drawing.components);
  for (const hit of cases[0].crossings) assert.notEqual(hit.overEdge, cases[1].drawing.choices[hit.key]);

  // This is a free two-generator graph's cyclic cover, before attaching any 2-cells.
  const word = [{ generator: 'x', exponent: 1 }, { generator: 'y', exponent: 1 },
    { generator: 'x', exponent: -1 }, { generator: 'y', exponent: -1 }];
  let layer = 0;
  const chain = { x: new Map(), y: new Map() };
  const steps = word.map((letter, index) => {
    const fromLayer = layer;
    layer += letter.exponent;
    const baseLayer = Math.min(fromLayer, layer);
    chain[letter.generator].set(baseLayer, (chain[letter.generator].get(baseLayer) ?? 0) + letter.exponent);
    return { index, ...letter, fromLayer, toLayer: layer, baseLayer,
      coefficient: [[baseLayer, String(letter.exponent)]] };
  });
  const coverWalk = { object: 'Infinite cyclic cover of the wedge of two oriented circles, x and y both sent to 1.',
    attachedTwoCells: [], word, steps, initialLayer: 0, finalLayer: layer,
    chain: Object.fromEntries(Object.entries(chain).map(([g, entries]) => [g,
      [...entries].filter(([, c]) => c).sort((a, b) => a[0] - b[0]).map(([e, c]) => [e, String(c)])])),
    displayLayers: [0, 1, 2], omittedLayers: 'All other integer layers extend indefinitely on both sides.',
    boundaryConvention: 'For each lifted positive edge t^k e_g, boundary = t^(k+1)v - t^k v.',
    scope: 'An exact closed 1-chain in a graph covering. No knot complement, Seifert pairing, or quotient by 2-cell boundaries is asserted.' };
  const output = { format: 'KnotLab-course-experiments', version: 1, iteration: 10,
    generator: 'scripts/export-course-history-experiments.mjs',
    inputSource: 'The unchanged fixed 12-point oriented drawing and the production mirrorDrawing transformation.',
    cases, coverWalk, scope: 'Two finite production calculations and an explicit covering-graph walk. Neither is a general classification or topological-invariance proof.' };
  const contents = JSON.stringify(output, null, 2) + '\n';
  if (check) assert.equal(readFileSync(destination, 'utf8'), contents, 'Course experiment output is stale.');
  else { mkdirSync('data/knowledge/iteration-10', { recursive: true }); writeFileSync(destination, contents); }
  console.log(JSON.stringify({ mode: check ? 'check' : 'export', destination,
    cases: cases.map(c => ({ id: c.id, points: c.drawing.components[0].points.length,
      crossings: c.diagram.crossings.length, states: c.result.bracket.states.length,
      writhe: c.result.bracket.writhe, jonesT: c.jonesT, alexander: c.result.alexander.normalized })),
    coverFinalLayer: layer, coverChain: coverWalk.chain }));
} finally { await server.close(); }
