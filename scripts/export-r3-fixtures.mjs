import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const server = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom' });
try {
  const { makeR3Window, makeR3Certificate, r3InputKey, R3_HEIGHT_TYPES } = await server.ssrLoadModule('/packages/certificate-engine/r3.ts');
  const { diagramFromBraid } = await server.ssrLoadModule('/packages/diagram-engine/diagram.ts');
  const { bracketAndJones } = await server.ssrLoadModule('/packages/polynomial-engine/bracket.ts');
  function state(braid) {
    const diagram = diagramFromBraid(braid);
    const term = bracketAndJones(diagram).states[0];
    return { kind: 'bracket.state', version: 1, braid, diagram, choices: term.choices, circles: term.circles, contribution: term.contribution };
  }
  function make(before, kind, reverse, offset, name) {
    const window = makeR3Window(before, offset, kind, reverse);
    return makeR3Certificate(window, state(window.before), state(window.after), `fixture:${name}`);
  }
  const fixtures = [];
  R3_HEIGHT_TYPES.forEach((type, kind) => {
    for (const reverse of [false, true]) {
      const name = `height-${kind}-${reverse ? 'reverse' : 'forward'}-nonempty-context`;
      const word = [1, ...(reverse ? type.right : type.left), -2];
      fixtures.push({ name, accepted: true, certificate: make({ strands: 3, word }, kind, reverse, 1, name) });
    }
  });
  const limitName = 'twelve-crossing-existing-budget';
  fixtures.push({ name: limitName, accepted: true,
    certificate: make({ strands: 3, word: [1, -2, 2, 1, -1, 1, 2, 1, -2, -1, 2, 2] }, 0, false, 5, limitName) });
  function change(name, mutate) {
    const certificate = structuredClone(fixtures[0].certificate);
    certificate.intent = `fixture:${name}`;
    mutate(certificate);
    certificate.inputKey = r3InputKey(certificate);
    fixtures.push({ name, accepted: false, certificate });
  }
  change('equal-height-strands', c => { c.move.heights = [2, 2, 0]; });
  change('wrong-strand-identities', c => { c.move.strandIds = [0, 1, 2]; });
  change('wrong-window-offset', c => { c.move.offset = 0; });
  change('different-exterior-with-valid-state', c => {
    c.after.word[0] = -1;
    c.afterState = state(c.after);
  });
  change('cyclic-height-window-with-valid-states', c => {
    c.before.word.splice(1, 3, 1, -2, 1);
    c.beforeState = state(c.before);
  });
  change('wrong-before-circle-count', c => { c.beforeState.circles++; });
  change('wrong-after-coefficient', c => { c.afterState.contribution[0][1] = (-BigInt(c.afterState.contribution[0][1])).toString(); });
  change('incomplete-before-state', c => { c.beforeState.choices.pop(); });
  change('state-ledger-for-another-input', c => { c.beforeState.braid = { strands: 3, word: [1, 2, 1] }; });
  change('wrong-orientation', c => { c.move.orientation = 'backward'; });
  change('invalid-height-type', c => { c.move.heightType = 6; });
  change('unknown-version', c => { c.version = 2; });
  const text = JSON.stringify(fixtures, null, 2) + '\n';
  const file = 'tests/fixtures/r3-cases.json';
  if (process.argv.includes('--check')) assert.equal(readFileSync(file, 'utf8'), text, 'RIII fixture export is stale');
  else writeFileSync(file, text);
  const lengths = fixtures.map(row => Buffer.byteLength(JSON.stringify(row.certificate)));
  assert.ok(lengths.every(length => length <= 16384));
  console.log(`RIII fixtures: ${fixtures.filter(f => f.accepted).length} accepted candidates, ${fixtures.filter(f => !f.accepted).length} deliberate rejections; maximum ${Math.max(...lengths)} bytes.`);
} finally { await server.close(); }
