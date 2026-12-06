import fs from 'node:fs/promises';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { createServer } from 'vite';
const server = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom' });
try {
  const api = await server.ssrLoadModule('/packages/geometry-engine/spatial-witness.ts');
  const model = await server.ssrLoadModule('/packages/geometry-engine/spatial.ts');
  const fixture = await server.ssrLoadModule('/packages/geometry-engine/spatial-witness-fixtures.ts');
  const warm = fixture.makeVertexMotionFixture('safe'); api.certifyVertexMotion(warm.before, warm.request);
  const make = (components, pointsEach) => {
    const before = model.emptySpatialKnot(); before.name = 'bounded motion measurement';
    before.components = Array.from({ length: components }, (_, c) => ({ id: `c${c}`, closed: true, orientation: 1, color: '#2563eb', visible: true,
      points: Array.from({ length: pointsEach }, (_, i) => ({ id: `p${c}_${i}`, x: 6 * c + 2 * Math.cos(2 * Math.PI * i / pointsEach),
        y: 2 * Math.sin(2 * Math.PI * i / pointsEach), z: c / 4 })) }));
    return { before, request: { componentId: 'c0', pointId: 'p0_0', to: [2, 0, .25] } };
  };
  const cases = [];
  const median = values => [...values].sort((a, b) => a - b)[1];
  for (const [components, pointsEach] of [[1, 160], [4, 40]]) {
    const input = make(components, pointsEach), runs = []; let result;
    for (let sample = 0; sample < 3; sample++) {
      const t0 = performance.now(); result = api.certifyVertexMotion(input.before, input.request); const t1 = performance.now();
      const serialized = JSON.stringify(result); const t2 = performance.now();
      const recheck = api.recheckVertexMotionWitness(JSON.parse(serialized)); const t3 = performance.now();
      if (result.status !== 'certified' || !recheck.accepted) throw new Error('Budget measurement failed to certify and recheck fixed input.');
      runs.push({ sample: sample + 1, certifyMs: t1 - t0, compactSerializeMs: t2 - t1, recheckMs: t3 - t2, totalMs: t3 - t0,
        compactBytes: Buffer.byteLength(serialized), prettyBytes: Buffer.byteLength(JSON.stringify(result, null, 2)), status: result.status, accepted: recheck.accepted });
    }
    cases.push({ components, pointsEach, points: components * pointsEach, input,
      geometrySha256: createHash('sha256').update(api.spatialGeometryKey(input.before)).digest('hex'),
      summary: result.summary, runs,
      median: { certifyMs: median(runs.map(r => r.certifyMs)), compactSerializeMs: median(runs.map(r => r.compactSerializeMs)),
        recheckMs: median(runs.map(r => r.recheckMs)), totalMs: median(runs.map(r => r.totalMs)) } });
  }
  const boundaries = [[1, 161], [5, 16]].map(([components, pointsEach]) => {
    const input = make(components, pointsEach), result = api.certifyVertexMotion(input.before, input.request);
    if (result.status !== 'uncertain') throw new Error('Certification budget was not enforced.');
    return { components, pointsEach, points: components * pointsEach, status: result.status, reasons: result.reasons };
  });
  const report = { format: 'knotlab-spatial-witness-budget-measurement', version: 1, sourceRoot: process.cwd(),
    environment: { node: process.version, v8: process.versions.v8, platform: os.platform(), release: os.release(), arch: os.arch(),
      cpu: os.cpus()[0]?.model, logicalProcessors: os.cpus().length, availableParallelism: os.availableParallelism(), memoryBytes: os.totalmem() },
    method: 'One 5-point warmup; exactly three retained samples per fixed model, medians reported. Node single-threaded kernel plus canonical JSON recheck. No browser renderer, no low-end-device frame-rate claim.',
    modelDefinition: 'c-th polygon: x=6*c+2*cos(2*pi*i/n), y=2*sin(2*pi*i/n), z=c/4; move c0 p0_0 from [2,0,0] to [2,0,1/4]. Stored exact binary64 values are included.',
    fileBudgetBytes: 2_000_000, exportPolicy: 'Compact JSON. Pretty-print whitespace may exceed the byte cap at the same point budget.',
    cases, boundaries, humanParticipants: 0 };
  await fs.writeFile('evidence/iteration-07/spatial-witness-budget.json', JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ cases: cases.map(c => ({ components: c.components, points: c.points, median: c.median,
    compactBytes: c.runs[0].compactBytes, prettyBytes: c.runs[0].prettyBytes })), boundaries }));
} finally { await server.close(); }
