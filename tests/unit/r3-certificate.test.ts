import { describe, expect, test } from 'vitest';
import Ajv from 'ajv';
import { readFileSync } from 'node:fs';
import { checkR3InputIdentity, makeR3Window, r3InputKey, r3Windows, R3_HEIGHT_TYPES, type R3Certificate } from '../../packages/certificate-engine/r3';
import { diagramFromBraid } from '../../packages/diagram-engine/diagram';
import { bracketAndJones } from '../../packages/polynomial-engine/bracket';
import { Laurent } from '../../packages/math-core/laurent';
import braidSchema from '../../data/schemas/braid.schema.json';
import stateSchema from '../../data/schemas/smoothing-state.schema.json';
import schema from '../../data/schemas/r3-certificate.schema.json';

const fixtures = JSON.parse(readFileSync(new URL('../fixtures/r3-cases.json', import.meta.url), 'utf8')) as {
  name: string; accepted: boolean; certificate: R3Certificate;
}[];

describe('restricted current three-strand RIII protocol', () => {
  test('each of the six tables follows actual incoming strand heights through both crossing orders', () => {
    for (const type of R3_HEIGHT_TYPES) {
      const endIds = [];
      for (const word of [type.left, type.right]) {
        const ids = [0, 1, 2];
        const met = new Set<string>();
        for (const generator of word) {
          const i = Math.abs(generator) - 1;
          const a = ids[i], b = ids[i + 1];
          expect(Math.sign(generator)).toBe(type.heights[a] > type.heights[b] ? 1 : -1);
          met.add([a, b].sort().join(','));
          [ids[i], ids[i + 1]] = [ids[i + 1], ids[i]];
        }
        expect(met.size).toBe(3);
        endIds.push(ids);
      }
      expect(endIds[0]).toEqual(endIds[1]);
    }
  });

  test('cyclic height patterns and non-three-strand inputs provide no legal window', () => {
    expect(r3Windows({ strands: 3, word: [1, -2, 1, -2] })).toEqual([]);
    expect(r3Windows({ strands: 4, word: [1, 2, 1] })).toEqual([]);
    expect(() => makeR3Window({ strands: 3, word: [1, 2] }, 0, 0)).toThrow();
    expect(() => makeR3Window({ strands: 3, word: [1, -2, 1] }, 0, 0)).toThrow();
  });

  test('nonempty context preserves complete outside and transports original strand identities', () => {
    const window = makeR3Window({ strands: 3, word: [1, 1, 2, 1, -2] }, 1, 0);
    expect(window.after.word).toEqual([1, 2, 1, 2, -2]);
    expect(window.move.strandIds).toEqual([1, 0, 2]);
    expect(window.move.heights).toEqual([2, 1, 0]);
  });

  test('the fixture words give equal independently computed full state sums, without using equality as legality', () => {
    for (const row of fixtures.filter(row => row.accepted)) {
      const before = bracketAndJones(diagramFromBraid(row.certificate.before));
      const after = bracketAndJones(diagramFromBraid(row.certificate.after));
      expect(Laurent.fromJSON(before.bracket).equals(Laurent.fromJSON(after.bracket)), row.name).toBe(true);
      expect(Laurent.fromJSON(before.jones).equals(Laurent.fromJSON(after.jones)), row.name).toBe(true);
    }
  });

  test('transport schema admits mathematical counterexamples for actual Lean to reject', () => {
    const validate = new Ajv({ strict: true }).addSchema(braidSchema).addSchema(stateSchema).compile(schema);
    for (const row of fixtures.filter(row => row.name !== 'unknown-version')) {
      expect(validate(row.certificate), `${row.name}: ${JSON.stringify(validate.errors)}`).toBe(true);
      expect(checkR3InputIdentity(row.certificate).accepted).toBe(true);
    }
    const version = fixtures.find(row => row.name === 'unknown-version')!;
    expect(validate(version.certificate)).toBe(false);
  });

  test('full request identity catches coefficient changes and distinguishes identical geometry with new intent', () => {
    const certificate = structuredClone(fixtures[0].certificate);
    const key = certificate.inputKey;
    certificate.beforeState.contribution = [[0, '123']];
    expect(checkR3InputIdentity(certificate).accepted).toBe(false);
    certificate.inputKey = r3InputKey(certificate);
    expect(checkR3InputIdentity(certificate).accepted).toBe(true);
    expect(certificate.inputKey).not.toBe(key);
    const otherIntent = { ...fixtures[0].certificate, intent: 'new-user-intent' };
    expect(r3InputKey(otherIntent)).not.toBe(key);
  });
});
