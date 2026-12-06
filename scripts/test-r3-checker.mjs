import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const binary = resolve(root, 'formalization/.lake/build/bin', process.platform === 'win32' ? 'knotcheck.exe' : 'knotcheck');
assert.ok(existsSync(binary), 'The real pinned Lean knotcheck executable is required.');
const fixtureFile = resolve(root, 'tests/fixtures/r3-cases.json');
const fixtures = JSON.parse(readFileSync(fixtureFile, 'utf8'));
const receipts = [];
for (const { name, accepted, certificate } of fixtures) {
  const input = JSON.stringify(certificate);
  const started = performance.now();
  const result = spawnSync(binary, [], { input, encoding: 'utf8', timeout: 10_000, maxBuffer: 1024 * 1024 });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, name);
  const decision = JSON.parse(result.stdout);
  const row = { name, expectedAccepted: accepted, inputBytes: Buffer.byteLength(input), elapsedMs: performance.now() - started,
    processExitCode: result.status, stdout: result.stdout, stderr: result.stderr, decision };
  receipts.push(row);
  assert.equal(decision.accepted, accepted, `${name}: ${JSON.stringify(decision)}`);
  if (accepted) {
    assert.equal(decision.theorem, 'KnotLab.R3Check.check_sound', name);
    assert.equal(decision.inputKey, certificate.inputKey, name);
    assert.equal(decision.strands, 3, name);
    assert.equal(decision.heightType, certificate.move.heightType, name);
  } else {
    assert.equal(decision.theorem, undefined, name);
    assert.equal(decision.inputKey, undefined, name);
    assert.equal(typeof decision.reason, 'string', name);
  }
}
const directory = resolve(process.env.KNOTLAB_R3_EVIDENCE_DIR ?? resolve(root, 'evidence/iteration-10/r3'));
mkdirSync(directory, { recursive: true });
const report = { verifiedAt: new Date().toISOString(), backend: 'actual compiled knotcheck stdin/stdout', mocked: false,
  executableSha256: createHash('sha256').update(readFileSync(binary)).digest('hex'),
  fixtureSha256: createHash('sha256').update(readFileSync(fixtureFile)).digest('hex'),
  accepted: fixtures.filter(row => row.accepted).length, rejected: fixtures.filter(row => !row.accepted).length, receipts };
writeFileSync(resolve(directory, 'cli-receipts.json'), JSON.stringify(report, null, 2) + '\n');
console.log(`Actual Lean RIII CLI: ${report.accepted} accepted, ${report.rejected} rejected; max ${(Math.max(...receipts.map(row => row.elapsedMs))).toFixed(1)} ms; executable SHA-256 ${report.executableSha256}.`);
