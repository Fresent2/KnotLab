import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import Ajv from 'ajv';
import { root, sourceHash } from './formal-sources.mjs';
const read=p=>JSON.parse(readFileSync(join(root,p),'utf8'));
const review=read('data/knowledge/iteration-09/proof-traces.json');
const schema=read('data/schemas/proof-traces.schema.json');
const validate=new Ajv({allErrors:true,strict:true}).compile(schema);
assert.ok(validate(review),JSON.stringify(validate.errors));
const registry=read('data/knowledge/theorems.json');
const audit=read('data/knowledge/lean-audit.json');
assert.equal(audit.sourceHash,sourceHash());
const byId=new Map(registry.records.map(t=>[t.id,t]));
const declarations=new Map(audit.declarations.map(t=>[t.name,t]));
const nodes=new Set(read('data/knowledge/nodes.json').map(t=>t.id));
const exists=id=>byId.has(id)||nodes.has(id)||declarations.has(id);
assert.equal(new Set(review.records.map(t=>t.theoremId)).size,review.records.length);
assert.ok(review.records.length>=3&&review.records.length<=6);
assert.ok(review.records.some(t=>t.theoremId==='fox-certificate-soundness'));
const exportRecords=[];
for(const trace of review.records){
  const t=byId.get(trace.theoremId);assert.ok(t,trace.theoremId);
  const steps=new Set(t.proofSteps.map(s=>s.id));
  assert.deepEqual(t.traceability,trace,'Stale proof trace in registry '+t.id);
  for(const d of [...trace.definitions,...Object.values(trace.stepDependencies).flat(),...trace.gaps])assert.ok(exists(d.id),'Missing trace target '+d.id);
  for(const id of Object.keys(trace.stepDependencies))assert.ok(steps.has(id),'Missing step '+id);
  for(const step of steps)assert.ok(trace.stepDependencies[step]?.length,'No step-specific lemma/definition '+step);
  for(const name of t.leanNames)assert.ok(trace.contracts.some(c=>c.name===name),'Missing contract '+name);
  for(const c of trace.contracts){
    const actual=declarations.get(c.name);assert.ok(actual,'Unaudited contract '+c.name);
    assert.ok(t.leanNames.includes(c.name),'Contract not in theorem '+c.name);
    for(const id of c.stepIds)assert.ok(steps.has(id),'Contract links missing step '+id);
    const source=t.lean.find(d=>d.name===c.name);
    assert.equal(source.type,actual.type);assert.deepEqual(source.axioms,actual.axioms);
    exportRecords.push({theoremId:t.id,statement:t.statement,summary:trace.summary,contract:c,
      actualType:actual.type,source:{file:source.file,line:source.line,endLine:source.endLine},
      axioms:actual.axioms,sourceHash:audit.sourceHash,
      typeDependencies:actual.typeDependencies,valueDependencies:actual.valueDependencies});
  }
}
const report={version:1,sourceHash:audit.sourceHash,reviewer:review.reviewer,method:review.method,
  warning:'结构、引用、实际类型和直接依赖的一致性检查；不是自动判断中文/Lean语义等价。',
  corePropositions:review.records.length,contracts:exportRecords.length,records:exportRecords};
if(process.argv.includes('--write'))writeFileSync(join(root,'evidence/iteration-10/proof-contracts.json'),JSON.stringify(report,null,2)+'\n');
else assert.deepEqual(read('evidence/iteration-10/proof-contracts.json'),report,'Run data:export to refresh proof contract export.');
console.log(JSON.stringify({corePropositions:review.records.length,contracts:exportRecords.length,automaticDependencySource:'Lean type.getUsedConstants and value.getUsedConstants',sourceHash:audit.sourceHash}));
