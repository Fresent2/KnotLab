import { writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { expect, it } from 'vitest';
import { diagramFromBraid } from '../../packages/diagram-engine/diagram';
import { alexanderOfBraid } from '../../packages/polynomial-engine/alexander';
import { bracketAndJones } from '../../packages/polynomial-engine/bracket';
import { createCalculationEngine } from '../../packages/polynomial-engine/calculation';
import { legacyBracketAndJones } from './legacy-bracket';

const braid = { strands: 6, word: [1, -2, 3, -4, 5, -1, 2, -3, 4, -5, 3, -2] };
const diagram = diagramFromBraid(braid);
const measured = (run: () => unknown) => {
  const start = performance.now();
  run();
  return performance.now() - start;
};
const summarize = (samples: number[]) => {
  const ordered = [...samples].sort((a, b) => a - b);
  return {
    medianMs: Number(ordered[Math.floor(ordered.length / 2)].toFixed(3)),
    minMs: Number(ordered[0].toFixed(3)),
    maxMs: Number(ordered.at(-1)!.toFixed(3)),
    samples: samples.map(sample => Number(sample.toFixed(3))),
  };
};

it('compares the frozen input implementation and current worker path on identical exact input', () => {
  expect(bracketAndJones(diagram)).toEqual(legacyBracketAndJones(diagram));
  for (let warmup = 0; warmup < 5; warmup++) {
    legacyBracketAndJones(diagram);
    bracketAndJones(diagram);
  }
  const legacy: number[] = [];
  const current: number[] = [];
  for (let round = 0; round < 21; round++) {
    const before = () => legacy.push(measured(() => legacyBracketAndJones(diagram)));
    const after = () => current.push(measured(() => bracketAndJones(diagram)));
    if (round % 2) { after(); before(); } else { before(); after(); }
  }
  let oldAlexanderComputations = 0;
  const engine = createCalculationEngine();
  const inputs = Array.from({ length: 5 }, () => ({ braid: structuredClone(braid), diagram: structuredClone(diagram), compareMatching: false }));
  for (const input of inputs) {
    // The frozen worker called alexanderOfBraid unconditionally on each message.
    const oldAlexander = alexanderOfBraid(input.braid);
    oldAlexanderComputations++;
    const reply = engine.calculate(input);
    expect('result' in reply).toBe(true);
    if ('result' in reply) expect(reply.result.alexander).toEqual(oldAlexander);
  }
  const report = {
    measuredAt: new Date().toISOString(), node: process.version, platform: process.platform,
    cpu: cpus()[0]?.model ?? 'unknown', braid, stateCount: 4096, warmupRounds: 5, measuredRounds: 21,
    method: 'Alternating execution order; one full state sum per timing; exact output equality checked. Wall times include GC and are not release thresholds.',
    legacyStateSum: summarize(legacy), currentStateSum: summarize(current),
    fixedArcUnionCallsPerStateSum: { legacy: 2 * 12 * 4096, current: 0 },
    repeatedSameBraidRequests: { requests: inputs.length, legacyAlexanderComputations: oldAlexanderComputations, ...engine.statistics() },
  };
  expect(report.repeatedSameBraidRequests.alexanderComputations).toBe(1);
  console.log(JSON.stringify(report, null, 2));
  if (process.env.KNOTLAB_BENCHMARK_WRITE === '1') {
    writeFileSync('docs/iteration-01/kernel-benchmark.json', JSON.stringify(report, null, 2) + '\n');
  }
}, 30_000);
