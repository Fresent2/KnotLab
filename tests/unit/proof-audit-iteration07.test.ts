import { describe, expect, it } from 'vitest';
import baseline from '../../evidence/iteration-07/curriculum/baseline-theorems.json';
import previousAudit from '../../evidence/iteration-07/lean/baseline-audit.json';
import audit from '../../evidence/iteration-08/lean/baseline-audit.json';
import theoremRegistry from '../../evidence/iteration-08/curriculum/baseline-theorems.json';
// Historical release-07 gates stay fixed; current preservation is checked in proof-traces-iteration08.test.ts.
const registeredTheorems = theoremRegistry.records;
const theoremFor = (id:string) => registeredTheorems.find(t=>t.id===id);
const completed = ['covering-space-classification', 'wirtinger-presentation',
  'wirtinger-redundant-relation', 'alexander-cover-chain-model'];
const before = new Map(baseline.records.map(t => [t.id, t]));

describe('Iteration07 actual proof increment and preserved mathematical scope', () => {
  it('preserves the 106 statements and only records the explicit Fox terminology erratum', () => {
    expect(registeredTheorems.map(t => t.id)).toEqual(baseline.records.map(t => t.id));
    for (const t of registeredTheorems) {
      expect(t.statement, t.id).toBe(before.get(t.id)!.statement);
      expect(t.entryKind, t.id).toBe(before.get(t.id)!.entryKind);
      if (t.id !== 'fox-wirtinger-row') expect(t.hypotheses, t.id).toEqual(before.get(t.id)!.hypotheses);
    }
    const fox = theoremFor('fox-wirtinger-row')!;
    expect(fox.hypotheses[1]).toContain('选定生成元的正字母');
    expect(fox.hypotheses[1]).toContain('几何正经线映到$t^{-1}$');
    expect(fox.status).toBe('A');
    expect(theoremRegistry.summary.independentTeachingTheorems).toBe(100);
    expect(theoremRegistry.summary.instanceRecords).toBe(6);
  });

  it('counts the four complete topology proofs without inflating Lean teaching coverage', () => {
    const newlyWritten = registeredTheorems.filter(t => t.naturalComplete && !before.get(t.id)!.naturalComplete);
    expect(newlyWritten.map(t => t.id).sort()).toEqual([...completed].sort());
    for (const id of completed) {
      const t = theoremFor(id)!;
      expect(t.status).toBe('C');
      expect(t.unprovedDependencies).toEqual([]);
      expect(t.leanCoverage).toBe('none');
    }
    expect(theoremRegistry.summary.byStatus).toEqual({ A: 48, B: 13, C: 33, D: 6, E: 6 });
    expect(theoremRegistry.increment.newNaturalProofs).toBe(4);
    expect(theoremRegistry.increment.newDualProofs).toBe(0);
    expect(theoremRegistry.increment.newFormalCoreTheorems).toBe(0);
    expect(theoremRegistry.increment.newRegistrations).toBe(0);
  });

  it('exports actual six-port gluing and RIII types rather than assuming the sandwich target', () => {
    const oldNames = new Set(previousAudit.declarations.map(d => d.name));
    const additions = audit.declarations.filter(d => !oldNames.has(d.name));
    expect(additions.length).toBe(theoremRegistry.increment.newLeanDeclarations);
    expect(additions.filter(d => d.theorem).length).toBe(theoremRegistry.increment.newLeanTheorems);
    for (const name of ['stackEdges_setoid', 'internalCircleCount_eq', 'left_square', 'right_square',
      'left_sandwich', 'right_sandwich', 'positive_braid', 'mirror_braid', 'close_positive', 'close_mirror']) {
      expect(additions.some(d => d.name === `KnotLab.SixPort.${name}` && d.theorem)).toBe(true);
    }
    const sandwich = additions.find(d => d.name === 'KnotLab.SixPort.left_sandwich')!;
    expect(sandwich.type).not.toContain('→');
    const braid = additions.find(d => d.name === 'KnotLab.SixPort.positive_braid')!;
    expect(braid.type).toContain('a * b = 1 →');
    expect(braid.type).toContain('KnotLab.SixPort.leftElement');
    expect(braid.type).not.toContain('e * f * e = e →');
    const closure = additions.find(d => d.name === 'KnotLab.SixPort.close_positive')!;
    expect(closure.type).toContain('outside : KnotLab.Tangle.Expansion R 6');
    expect(closure.type).toContain('KnotLab.Tangle.closeAgainst');
    expect(theoremFor('bracket-r3-invariance')!.status).toBe('B');
    expect(theoremFor('bracket-r3-invariance')!.leanNames).toContain('KnotLab.SixPort.positive_braid');
    expect(theoremFor('jones-topological-invariance')!.status).toBe('B');
  });

  it('closes the proved natural dependencies while retaining the actual large-theorem gaps', () => {
    expect(theoremFor('trefoil-group')!.unprovedDependencies).toEqual([]);
    expect(theoremFor('alexander-cover-chain-model')!.unprovedDependencies).toEqual([]);
    expect(theoremRegistry.summary.naturalProofsWithOpenDependencies).toBe(3);
    expect(theoremFor('jones-topological-invariance')!.unprovedDependencies).toContain('reidemeister-theorem');
    expect(theoremFor('alexander-unit-normalization')!.unprovedDependencies).toContain('seifert-alexander-formula');
    for (const id of ['reidemeister-theorem', 'alexander-cofactor-theorem', 'alexander-knot-symmetry'])
      expect(theoremFor(id)!.status).toBe('D');
    expect(theoremFor('fox-relator-consequence')!.dependencies).not.toContain('wirtinger-redundant-relation');
  });
});
