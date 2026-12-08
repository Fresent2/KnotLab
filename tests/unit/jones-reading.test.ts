import { describe, expect, test } from 'vitest';
import { jonesSkeinAt } from '../../packages/knowledge-engine/jones-skein';
import { buildBibliography } from '../../packages/knowledge-engine/sources';
import { Laurent } from '../../packages/math-core/laurent';

describe('oriented skein triples for closed braids', () => {
  test('recomputes the trefoil, unknot and positive Hopf link in the same A convention', () => {
    const triple = jonesSkeinAt({ strands: 2, word: [1, 1, 1] }, 1);
    expect(triple.plus.jones).toEqual([[-16, '-1'], [-12, '1'], [-4, '1']]);
    expect(triple.minus.jones).toEqual([[0, '1']]);
    expect(triple.smooth.jones).toEqual([[-10, '-1'], [-2, '-1']]);
    expect([triple.plus.components, triple.minus.components, triple.smooth.components]).toEqual([1, 1, 2]);
    expect(triple.left).toEqual(triple.right);
    expect(triple.equal).toBe(true);
  });
  test('retains every exterior generator, including for a negative slot and mirrors', () => {
    const word = [1, -2, 1, -2];
    for (const sign of [1, -1]) {
      const input = { strands: 3, word: word.map(g => sign * g) };
      for (let slot = 0; slot < word.length; slot++) {
        const { plus, minus, smooth, equal } = jonesSkeinAt(input, slot);
        expect(plus.braid.word).toEqual(input.word.map((g, i) => i === slot ? Math.abs(g) : g));
        expect(minus.braid.word).toEqual(input.word.map((g, i) => i === slot ? -Math.abs(g) : g));
        expect(smooth.braid.word).toEqual(input.word.filter((_, i) => i !== slot));
        expect(equal).toBe(true);
      }
    }
  });
  test('keeps the unlink half-powers and rejects nonexistent slots and invalid generators', () => {
    const curl = jonesSkeinAt({ strands: 2, word: [-1] }, 0);
    expect(curl.plus.jones).toEqual(curl.minus.jones);
    expect(Laurent.fromJSON(curl.smooth.jones).toLatex('A')).toBe('-A^{2}-A^{-2}');
    for (const slot of [-1, 1, 0.5, NaN]) expect(() => jonesSkeinAt({ strands: 2, word: [1] }, slot)).toThrow();
    expect(() => jonesSkeinAt({ strands: 2, word: [] }, 0)).toThrow();
    expect(() => jonesSkeinAt({ strands: 2, word: [2] }, 0)).toThrow();
  });
});

test('numbers works once while retaining each distinct reason and passage', () => {
  const a = { sourceId: 'jones-original-1985', locator: 'p. 103', supports: '闭辫' };
  const b = { sourceId: 'khovanov-categorification-2000', locator: '§7.2', supports: '交错和' };
  const entries = [...buildBibliography([a, b, a, { ...a, supports: '收稿日期' }, { ...a, locator: 'p. 105' }]).values()];
  expect(entries.map(e => [e.number, e.source.id, e.uses.length])).toEqual([[1, a.sourceId, 3], [2, b.sourceId, 1]]);
  expect(() => buildBibliography([{ ...a, sourceId: 'unregistered' }])).toThrow();
});
