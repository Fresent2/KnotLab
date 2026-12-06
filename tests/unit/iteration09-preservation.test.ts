import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import registry from '../../data/knowledge/theorems.json';
import audit from '../../data/knowledge/lean-audit.json';
import { lessons } from '../../packages/knowledge-engine/curriculum';
const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const previous = read('evidence/iteration-09/curriculum/baseline-theorems.json');
const delivered09 = read('evidence/iteration-10/curriculum/baseline-theorems.json');
const previousAudit = read('evidence/iteration-09/lean/baseline-audit.json');
const priorLessons = read('evidence/iteration-09/curriculum/baseline-curriculum.json').flatMap((c: {lessons: unknown[]}) => c.lessons);

describe('Iteration09 immutable08 preservation and honest scope', () => {
  test('keeps all original lesson IDs, section order, complete exercise objects and worked examples', () => {
    expect(lessons.map(l=>l.id)).toEqual(priorLessons.map((l: {id:string})=>l.id));
    for (const prior of priorLessons) {
      const current = lessons.find(l=>l.id===prior.id)!;
      const ids = new Set(prior.sections.map((s: {id:string})=>s.id));
      expect(current.sections!.filter(s=>ids.has(s.id)).map(s=>s.id),prior.id).toEqual(prior.sections.map((s:{id:string})=>s.id));
      expect(current.exercises!.slice(0, prior.exercises.length),prior.id).toEqual(prior.exercises);
      expect(current.workedExample,prior.id).toEqual(prior.workedExample);
    }
  });
  test('only improves the original cofactor claim, with no new teaching denominator or complete Lean claim', () => {
    expect(registry.records.map(t=>t.id)).toEqual(previous.records.map((t:{id:string})=>t.id));
    for (const old of previous.records) {
      const current = registry.records.find(t=>t.id===old.id)!;
      for (const key of ['statement','formula','hypotheses','entryKind'] as const) expect(current[key],old.id+'/'+key).toEqual(old[key]);
      expect(current.status,old.id).toBe(old.id==='alexander-cofactor-theorem'?'C':old.status);
    }
    const cofactor = registry.records.find(t=>t.id==='alexander-cofactor-theorem')!;
    expect(cofactor.naturalComplete).toBe(true);
    expect(cofactor.leanCoverage).toBe('none');
    expect(cofactor.unprovedDependencies).toEqual([]);
    expect(registry.summary.independentTeachingTheorems).toBe(101);
    expect(registry.summary.dualComplete).toBe(49);
    expect(registry.summary.byStatus).toEqual({A:49,B:13,C:34,D:5,E:6});
    // The09 increment belongs to the immutable09 release, not a later iteration.
    expect(delivered09.increment.newNaturalProofs).toBe(1);
    expect(registry.increment.newDualProofs).toBe(0);
    expect(registry.increment.newRegistrations).toBe(0);
  });
  test('retains all actual08 Lean declarations and separates the new bounded interface from general RIII', () => {
    for (const old of previousAudit.declarations) expect(audit.declarations.find(d=>d.name===old.name),old.name).toEqual(old);
    const actual = audit.declarations.find(d=>d.name==='KnotLab.R3Check.bracket_of_check');
    expect(actual?.theorem).toBe(true);
    expect(actual!.type).toContain('KnotLab.R3Check.check c = true');
    expect(actual!.type).toContain('KnotLab.AnnularBraid.bracket');
    expect(actual!.axioms.every(a=>['propext','Classical.choice','Quot.sound'].includes(a))).toBe(true);
    expect(registry.records.find(t=>t.id==='bracket-r3-invariance')!.status).toBe('B');
    expect(registry.records.find(t=>t.id==='reidemeister-theorem')!.status).toBe('D');
  });
});
