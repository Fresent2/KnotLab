import { describe, expect, it } from 'vitest';
import baseline from '../../evidence/iteration-06/curriculum/baseline-theorems.json';
import previousAudit from '../../evidence/iteration-06/lean/baseline-audit.json';
import audit from '../../evidence/iteration-07/lean/baseline-audit.json';
import theoremRegistry from '../../evidence/iteration-07/curriculum/baseline-theorems.json';
// This is the retained release-06 contract. Iteration07 has its own current-data test.
const registeredTheorems = theoremRegistry.records;
const theoremFor = (id: string) => registeredTheorems.find(t => t.id === id);

const completedIds = [
  'seam-component-count', 'seam-boundary-partner', 'seam-planarity', 'seam-associativity',
  'r2-universal-expansion', 'annular-state-sum', 'port-circle-count', 'port-annular-count',
  'smoothing-state-check', 'van-kampen', 'abelianization-h-one', 'regular-cover-deck-group',
  'mayer-vietoris-sequence', 'bracket-r3-invariance', 'jones-topological-invariance',
];

describe('Iteration 06 proof audit against the supplied source package', () => {
  it('preserves every registered mathematical claim and every instance without inflating the denominator', () => {
    expect(registeredTheorems.map(t => t.id)).toEqual(baseline.records.map(t => t.id));
    for (const previous of baseline.records) {
      const current = theoremFor(previous.id)!;
      expect(current.statement, previous.id).toBe(previous.statement);
      expect(current.entryKind, previous.id).toBe(previous.entryKind);
      // The only terminology correction reflects the actual Lean type P → V;
      // it removes the misleading suggestion that this map must be injective.
      if (previous.id !== 'port-circle-count') expect(current.hypotheses, previous.id).toEqual(previous.hypotheses);
    }
    expect(theoremRegistry.summary.independentTeachingTheorems).toBe(100);
    expect(theoremRegistry.summary.instanceRecords).toBe(6);
    expect(theoremRegistry.increment.newRegistrations).toBe(0);
  });

  it('counts written completions separately from newly compiled teaching theorems', () => {
    const before = new Map(baseline.records.map(t => [t.id, t]));
    const newlyWritten = registeredTheorems.filter(t => t.entryKind !== 'instance'
      && t.naturalComplete && !before.get(t.id)!.naturalComplete);
    expect(newlyWritten.map(t => t.id).sort()).toEqual([...completedIds].sort());
    expect(newlyWritten.filter(t => t.leanCoverage === 'complete')).toHaveLength(9);
    for (const theorem of newlyWritten.filter(t => t.leanCoverage === 'complete')) {
      expect(before.get(theorem.id)!.leanCoverage).toBe('complete');
    }
    expect(theoremRegistry.increment.newFormalCoreTheorems).toBe(0);
    expect(theoremRegistry.summary.byStatus).toEqual({ A: 48, B: 13, C: 29, D: 10, E: 6 });
    expect(theoremRegistry.summary.naturalComplete).toBe(90);
  });

  it('keeps the exact algebraic RIII increment partial at the geometric teaching boundary', () => {
    const oldNames = new Set(previousAudit.declarations.map(d => d.name));
    const additions = audit.declarations.filter(d => !oldNames.has(d.name));
    expect(additions.filter(d => d.theorem).map(d => d.name).sort()).toEqual([
      'KnotLab.LocalSkein.inverse_crossing', 'KnotLab.LocalSkein.triple_expansion',
      'KnotLab.LocalSkein.braid_relation', 'KnotLab.LocalSkein.mirror_braid_relation',
      'KnotLab.LocalSkein.closure_braid_relation',
    ].sort());
    expect(additions).toHaveLength(6);
    for (const id of ['bracket-r3-invariance', 'jones-topological-invariance']) {
      const theorem = theoremFor(id)!;
      expect(theorem.status).toBe('B');
      expect(theorem.leanCoverage).toBe('partial');
      expect(theorem.lean.some(item => item.name === 'KnotLab.LocalSkein.braid_relation')).toBe(true);
      expect(theorem.obligations.join(' ')).toContain('尚');
    }
    expect(theoremFor('reidemeister-theorem')!.status).toBe('D');
    expect(theoremFor('seifert-determinant-reciprocity')!.status).toBe('A');
    expect(theoremFor('alexander-knot-symmetry')!.status).toBe('D');
  });

  it('surfaces unresolved classical inputs and does not turn learning order into a proof premise', () => {
    expect(theoremFor('jones-topological-invariance')!.unprovedDependencies).toContain('reidemeister-theorem');
    expect(theoremFor('jones-chirality-test')!.unprovedDependencies).toContain('reidemeister-theorem');
    expect(theoremFor('trefoil-group')!.unprovedDependencies).toContain('wirtinger-presentation');
    expect(theoremFor('alexander-unit-normalization')!.unprovedDependencies).toContain('alexander-knot-symmetry');
    expect(theoremRegistry.summary.naturalProofsWithOpenDependencies).toBe(4);
    expect(theoremFor('regular-cover-deck-group')!.dependencies).not.toContain('covering-space-classification');
    expect(theoremFor('smoothing-circle-change')!.dependencies).not.toContain('smoothing-state-check');
    expect(theoremFor('fox-relator-consequence')!.dependencies).not.toContain('wirtinger-redundant-relation');
    const applicationStep = theoremFor('fox-relator-consequence')!.proofSteps.at(-1)!;
    expect('basisRole' in applicationStep && applicationStep.basisRole).toBe('application');
  });
});
