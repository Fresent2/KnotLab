import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import registry from '../../data/knowledge/theorems.json';
import release08 from '../../evidence/iteration-09/curriculum/baseline-theorems.json';
import baseline from '../../evidence/iteration-08/curriculum/baseline-theorems.json';
import oldAudit from '../../evidence/iteration-08/lean/baseline-audit.json';
import audit from '../../data/knowledge/lean-audit.json';
import { proofTraces, traceHref } from '../../packages/knowledge-engine/proof-traces';
import { readKnowledgeHref } from '../../packages/knowledge-engine/knowledge';
import { theoremFor, readTheoremHref } from '../../packages/knowledge-engine/theorems';
import katex from 'katex';
import history from '../../data/knowledge/iteration-08/history-research.json';

describe('Iteration08 proof scope and actual evidence preservation',()=>{
  it('preserves every original claim and formal declaration while counting the new conditional theorem separately',()=>{
    for(const old of baseline.records){
      const current=theoremFor(old.id)!;
      expect(current?.statement,old.id).toBe(old.statement);
      expect(current.hypotheses,old.id).toEqual(old.hypotheses);
      // An independently completed later proof may improve today's status.
      // The actual08 cohort remains immutable and is still checked in full.
      expect(release08.records.find(t=>t.id===old.id)!.status,old.id).toBe(old.status);
    }
    for(const old of oldAudit.declarations)expect(audit.declarations.find(d=>d.name===old.name),old.name).toEqual(old);
    expect(registry.records.filter(t=>!baseline.records.some(b=>b.id===t.id)).map(t=>t.id)).toEqual(['kauffman-ri-normalization']);
    expect(registry.summary.independentTeachingTheorems).toBe(101);
    expect(baseline.records.filter(t=>t.status==='A')).toHaveLength(48);
    expect(registry.summary.dualComplete).toBe(49);
    expect(release08.increment.newLeanDeclarations).toBe(9);
    expect(release08.increment.newLeanTheorems).toBe(6);
  });
  it('all five dossiers resolve their definitions, numbered steps and actual proof source bodies',()=>{
    expect(proofTraces).toHaveLength(5);
    for(const trace of proofTraces){
      const theorem=theoremFor(trace.theoremId)!;
      const references=[...trace.definitions,...Object.values(trace.stepDependencies).flat(),...trace.gaps];
      for(const ref of references){
        const href=traceHref(ref.id);
        expect(readTheoremHref(href)??readKnowledgeHref(href)?.id,ref.id).toBeTruthy();
      }
      for(const step of theorem.proofSteps)expect(trace.stepDependencies[step.id]?.length,step.id).toBeGreaterThan(0);
      for(const contract of trace.contracts){
        const formal=theorem.lean.find(d=>d.name===contract.name)!;
        const actual=audit.declarations.find(d=>d.name===contract.name)!;
        expect(formal.type).toBe(actual.type);
        const body=readFileSync(formal.file,'utf8').split(/\r?\n/).slice(formal.line-1,formal.endLine).join('\n');
        expect(body,contract.name).toMatch(/:=\s*\S/);
        expect(actual.axioms.every(a=>['propext','Classical.choice','Quot.sound'].includes(a))).toBe(true);
        expect(contract.stepIds.every(id=>theorem.proofSteps.some(s=>s.id===id))).toBe(true);
      }
    }
  });
  it('does not turn checker acceptance or local curl laws into an unconditional topology claim',()=>{
    const fox=audit.declarations.find(d=>d.name==='KnotLab.FoxCheck.check_sound')!;
    expect(fox.type).toContain('KnotLab.FoxCheck.check c = true →');
    expect(fox.type).toContain('FreeGroup.mk r.word');
    expect(fox.type).toContain('semanticMinor c).det');
    const k=theoremFor('kauffman-ri-normalization')!;
    for(const theorem of k.lean){
      expect(theorem.type).toContain('[inst : CommRing R]');
      expect(theorem.type).toContain('(a : Rˣ)');
      expect(theorem.type).toMatch(/curled = .+ base →/);
      expect(theorem.type).not.toContain('SumSkein');
    }
    expect(theoremFor('curl-normalization')!.status).toBe('B');
    expect(release08.records.find(t=>t.id==='alexander-cofactor-theorem')!.status).toBe('D');
    expect(theoremFor('alexander-cofactor-theorem')!.leanCoverage).toBe('none');
    expect(theoremFor('reidemeister-theorem')!.status).toBe('D');
  });
  it('all displayed historical formulas use valid TeX and all claimed specializations state conventions and sources',()=>{
    const formulas=history.history.flatMap(h=>'formula' in h&&h.formula?[h.formula]:[])
      .concat(history.relations.map(r=>r.formula).filter(Boolean))
      .concat(history.substitutions.map(s=>s.formula))
      .concat(history.workedExamples.flatMap(e=>e.steps));
    for(const tex of formulas)expect(()=>katex.renderToString(tex,{throwOnError:true,strict:'error'}),tex).not.toThrow();
    const special=history.relations.find(r=>r.kind==='classical-specialization')!;
    expect(special.conditions.join(' ')).toContain('Q(A)');
    expect(special.formula).toContain('-t^{-3/4}');
    expect(special.sourceId).toBe('kauffman-regular-isotopy-1990');
  });
});
