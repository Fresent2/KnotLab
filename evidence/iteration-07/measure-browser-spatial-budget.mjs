import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { createServer } from 'vite';
import { chromium } from '@playwright/test';
const root = process.cwd(), executable = '/workspace/scratch/5b2ca3ecb71a/browser-runtime/chrome-headless-shell-linux64/chrome-headless-shell';
let browser;
const server = await createServer({ root: path.join(root, 'apps/web'), configFile: path.join(root, 'apps/web/vite.config.ts'),
  server: { host: '127.0.0.1', port: 0 } });
server.middlewares.use('/__spatial-benchmark', (_request, response) => { response.setHeader('Content-Type', 'text/html'); response.end('<!doctype html><title>Spatial kernel measurement</title>'); });
try {
  await server.listen(); const address = server.httpServer.address(), origin = 'http://127.0.0.1:' + address.port;
  browser = await chromium.launch({ executablePath: executable, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage(); await page.goto(origin + '/__spatial-benchmark');
  const data = await page.evaluate(async ({ root }) => {
    const spatial = await import('/@fs' + root + '/packages/geometry-engine/spatial.ts');
    const witness = await import('/@fs' + root + '/packages/geometry-engine/spatial-witness.ts');
    const fixture = await import('/@fs' + root + '/packages/geometry-engine/spatial-witness-fixtures.ts');
    const make = count => { const k = spatial.emptySpatialKnot(); k.name = 'browser fixed circle ' + count; k.components[0].closed = true;
      k.components[0].points = Array.from({ length: count }, (_, i) => ({ id: 'p' + i, x: 2 * Math.cos(2 * Math.PI * i / count), y: 2 * Math.sin(2 * Math.PI * i / count), z: 0 })); return k; };
    const model1200 = make(1200), model160 = make(160), request = { componentId: 'c0', pointId: 'p0', to: [2, 0, .25] };
    spatial.validateSpatialKnot(make(16)); spatial.analyzeSpatialKnot(make(16));
    const oldValidation = [], oldAnalysis = [];
    for (let sample = 1; sample <= 3; sample++) {
      const start = performance.now(), result = spatial.validateSpatialKnot(model1200), end = performance.now();
      if (!result.valid) throw Error('1200-point numerical validation failed');
      oldValidation.push({ sample, milliseconds: end - start, status: result.status, points: result.pointCount, edges: result.edgeCount });
    }
    for (let sample = 1; sample <= 3; sample++) {
      const start = performance.now(), result = spatial.analyzeSpatialKnot(model1200), end = performance.now();
      if (!result.geometry.valid || !result.projection) throw Error('1200-point numerical analysis failed');
      oldAnalysis.push({ sample, milliseconds: end - start, status: result.geometry.status, crossings: result.projection.crossings.length });
    }
    const worker = new Worker('/src/spatial-evidence.worker.ts', { type: 'module' }); let sequence = 0;
    const run = (model, request) => new Promise((resolve, reject) => {
      const id = ++sequence, bindingKey = witness.spatialGeometryKey(model), start = performance.now();
      const timer = setTimeout(() => reject(Error('Actual evidence Worker timed out')), 30_000);
      worker.onerror = event => { clearTimeout(timer); reject(Error(event.message)); };
      worker.onmessage = ({ data }) => { if (data.requestId !== id || data.bindingKey !== bindingKey) return;
        clearTimeout(timer); if (data.error) reject(Error(data.error)); else resolve({ milliseconds: performance.now() - start, output: data.output }); };
      worker.postMessage({ requestId: id, bindingKey, job: { kind: 'motion', model, request } });
    });
    const freshWorkerWarmup = fixture.makeVertexMotionFixture('safe'), warmup = await run(freshWorkerWarmup.before, freshWorkerWarmup.request);
    const exactWorker = [];
    try {
      for (let sample = 1; sample <= 3; sample++) {
        const result = await run(model160, request), value = result.output.value;
        if (value.status !== 'certified' || !result.output.rechecked) throw Error('Actual Worker did not certify and recheck');
        exactWorker.push({ sample, milliseconds: result.milliseconds, status: value.status, rechecked: result.output.rechecked,
          summary: value.summary, compactBytes: new TextEncoder().encode(JSON.stringify(value)).byteLength });
      }
    } finally { worker.terminate(); }
    const median = values => [...values].sort((a, b) => a - b)[1];
    return { browser: { userAgent: navigator.userAgent, hardwareConcurrency: navigator.hardwareConcurrency, deviceMemory: navigator.deviceMemory ?? null },
      input: { model1200, model160, request },
      oldValidation, oldAnalysis, exactWorker, firstSmallWorkerWarmupMs: warmup.milliseconds,
      medianMs: { oldMainThreadValidation1200: median(oldValidation.map(r => r.milliseconds)), oldMainThreadAnalysis1200: median(oldAnalysis.map(r => r.milliseconds)),
        actualWarmWorker160CertifyRecheckAndClone: median(exactWorker.map(r => r.milliseconds)) } };
  }, { root });
  const report = { format: 'knotlab-browser-spatial-budget-measurement', version: 1, sourceRoot: root, browserVersion: browser.version(), executable,
    host: { node: process.version, platform: os.platform(), release: os.release(), arch: os.arch(), cpu: os.cpus()[0]?.model, memoryBytes: os.totalmem() },
    method: 'Actual Chromium main-thread imports of unchanged numerical kernel, and actual src/spatial-evidence.worker.ts. One 16-point numerical warmup; one 5-point Worker startup/warmup; three retained large samples each. Worker timed interval includes certify, full recheck, structured-clone delivery. Warm Worker reused only for this core measurement; UI creates a fresh Worker per request.',
    scope: 'Fixed separated zero-crossing circles, development source module loading. Not a production UI latency bound, worst-case crossing benchmark, browser frame rate, or low-end-device result.',
    oldKernelSha256: createHash('sha256').update(await fs.readFile('packages/geometry-engine/spatial-validation.ts')).digest('hex'),
    actualWorkerSha256: createHash('sha256').update(await fs.readFile('apps/web/src/spatial-evidence.worker.ts')).digest('hex'),
    data, humanParticipants: 0 };
  await fs.writeFile('evidence/iteration-07/browser-spatial-budget.json', JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ browserVersion: report.browserVersion, medianMs: data.medianMs, oldValidation: data.oldValidation, oldAnalysis: data.oldAnalysis,
    exactWorker: data.exactWorker, firstSmallWorkerWarmupMs: data.firstSmallWorkerWarmupMs }));
} finally { await browser?.close(); await server.close(); }
