import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import registry from '../../data/knowledge/theorems.json';
import nodes from '../../data/knowledge/nodes.json';
import audit from '../../data/knowledge/lean-audit.json';
import { readTheoremHref, theoremFor } from '../../packages/knowledge-engine/theorems';

describe('pedagogical theorem registry', () => {
  it('covers every actual teaching theorem node without using declaration count as denominator', () => {
    const ids = new Set(registry.records.map(r => r.id));
    expect(ids.size).toBe(registry.records.length);
    for (const node of nodes.filter(n => ['theorem','proposition','lemma'].includes(n.kind))) expect(ids.has(node.id)).toBe(true);
    const teaching = registry.records.filter(r => r.entryKind !== 'instance');
    expect(registry.summary.independentTeachingTheorems).toBe(teaching.length);
    expect(registry.summary.dualComplete).toBe(teaching.filter(r => r.status === 'A').length);
    expect(registry.summary.independentTeachingTheorems).not.toBe(audit.declarations.length);
    expect(registry.summary.instanceRecords).toBe(registry.records.filter(r => r.status === 'E').length);
  });
  it('requires exact current formal evidence and an actual written proof for every A', () => {
    for (const theorem of registry.records.filter(r => r.status === 'A')) {
      expect(theorem.naturalComplete).toBe(true);
      expect(theorem.leanCoverage).toBe('complete');
      expect(theorem.proofSteps.length).toBeGreaterThan(0);
      expect(theorem.lean.length).toBeGreaterThan(0);
      expect(theorem.obligations.some(g => g.includes('当前不得计入双重证明'))).toBe(false);
      for (const lean of theorem.lean) {
        expect(lean.sourceHash).toBe(audit.sourceHash);
        const evidence = audit.declarations.find(d => d.name === lean.name)!;
        expect(evidence).toBeDefined();
        expect(lean.axioms).toEqual(evidence.axioms);
        expect(lean.type).toBe(evidence.type);
        const line = readFileSync(lean.file,'utf8').split(/\r?\n/)[lean.line-1];
        expect(line).toContain(lean.name.split('.').at(-1));
      }
    }
  });
  it('keeps general noncommutative Fox theory separate from the completed abelianized theorem', () => {
    expect(theoremFor('fox-product-rule')!.status).toBe('B');
    expect(theoremFor('fox-fundamental-identity')!.status).toBe('B');
    expect(theoremFor('abelianized-fox-product-rule')!.status).toBe('A');
    expect(theoremFor('abelianized-fox-fundamental-identity')!.status).toBe('A');
    expect(theoremFor('fox-free-cancellation')!.status).toBe('B');
    expect(theoremFor('abelianized-fox-free-cancellation')!.status).toBe('A');
    expect(theoremFor('trefoil-group')!.status).toBe('B');
    expect(theoremFor('trefoil-group')!.obligations.join(' ')).toContain('PresentedGroup');
  });
  it('includes positive and negative natural proofs for the epsilon quantified Wirtinger formula', () => {
    const row = theoremFor('fox-wirtinger-row')!;
    expect(row.status).toBe('A');
    expect(row.proofSteps.some(s => s.lean?.includes('KnotLab.FoxDerivative.wirtinger_positive'))).toBe(true);
    expect(row.proofSteps.some(s => s.lean?.includes('KnotLab.FoxDerivative.wirtinger_negative'))).toBe(true);
    expect(row.statement).toMatch(/重复|重合/);
  });
  it('does not truncate formal theorem types at a local let assignment', () => {
    const theorem = theoremFor('r2-annular')!;
    expect(theorem.lean[0].type).toContain('bracket');
    expect(theorem.lean[0].type).toContain('jones');
    expect(theorem.lean[0].type).toContain('∧');
    expect(theoremFor('trefoil-bracket-instance')!.lean[0].type).toContain('weight');
  });
  it('resolves repeated names to a unique record and rejects invalid routes', () => {
    expect(readTheoremHref('#theorem/jones-mirror')).toBe('mirror');
    expect(readTheoremHref('#theorem/fox-inverse-rule')).toBe('fox-product-rule');
    expect(theoremFor('jones-mirror')!.id).toBe('mirror');
    expect(readTheoremHref('#theorem/missing-theorem')).toBeUndefined();
    expect(readTheoremHref('#theorem/%E0%A4%A')).toBeUndefined();
  });
});
