import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const binary = resolve(root, 'formalization/.lake/build/bin', process.platform === 'win32' ? 'knotcheck.exe' : 'knotcheck');
assert.ok(existsSync(binary), 'Real knotcheck is missing. Run the pinned Lean build; this test cannot be replaced by a mock.');
const fixtures = JSON.parse(readFileSync(resolve(root, 'tests/fixtures/fox-cases.json'), 'utf8'));
const receipts = [];
for (const { name, accepted, certificate } of fixtures) {
  const result = spawnSync(binary, [], { input: JSON.stringify(certificate), encoding: 'utf8', timeout: 20_000, maxBuffer: 1024 * 1024 });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, name);
  const decision = JSON.parse(result.stdout);
  receipts.push({ name, expectedAccepted: accepted, decision });
  assert.equal(decision.accepted, accepted, `${name}: ${JSON.stringify(decision)}`);
  if (accepted) {
    assert.equal(decision.theorem, 'KnotLab.FoxCheck.check_sound', name);
    assert.equal(decision.inputKey, certificate.inputKey, `${name}: current full input key`);
  } else {
    assert.equal(decision.theorem, undefined, name);
    assert.equal(decision.inputKey, undefined, name);
    assert.equal(typeof decision.reason, 'string', name);
  }
}
const directory = resolve(process.env.KNOTLAB_FOX_EVIDENCE_DIR ?? resolve(root, 'evidence/iteration-10/fox'));
mkdirSync(directory, { recursive: true });
const report = { verifiedAt: new Date().toISOString(), backend: 'actual compiled knotcheck stdin/stdout', mocked: false,
  executableSha256: createHash('sha256').update(readFileSync(binary)).digest('hex'),
  accepted: fixtures.filter(row => row.accepted).length, rejected: fixtures.filter(row => !row.accepted).length, receipts };
writeFileSync(resolve(directory, 'cli-receipts.json'), JSON.stringify(report, null, 2) + '\n');
console.log(`Actual Lean Fox CLI: ${report.accepted} accepted, ${report.rejected} rejected; executable SHA-256 ${report.executableSha256}.`);
