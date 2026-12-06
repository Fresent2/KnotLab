import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { root, sourceHash } from './formal-sources.mjs';
import { theoremInputPaths } from './theorem-inputs.mjs';
const read=p=>JSON.parse(readFileSync(join(root,p),'utf8'));
const r=read('data/knowledge/theorems.json');
const audit=read('data/knowledge/lean-audit.json');
const nodes=read('data/knowledge/nodes.json');
const chapters=read('data/knowledge/curriculum.json');
const lessonIds=new Set(chapters.flatMap(c=>c.lessons.map(l=>l.id)));
const sources=read('data/knowledge/sources.json');
const sourceIds=new Set((Array.isArray(sources)?sources:sources.sources).map(s=>s.id));
const inputPaths=theoremInputPaths;
const hash=createHash('sha256').update(inputPaths.map(p=>p+'\0'+readFileSync(join(root,p),'utf8')).join('\0')).digest('hex');
assert.equal(r.inputHash,hash,'Theorem registry is stale: run node scripts/build-theorem-registry.mjs.');
assert.equal(r.audit.sourceHash,sourceHash(),'Theorem audit is stale.');
const ids=new Set(r.records.map(t=>t.id));assert.equal(ids.size,r.records.length,'Duplicate theorem ID.');
const byId=new Map(r.records.map(t=>[t.id,t]));
const nodeIds=new Set(nodes.map(n=>n.id));
const audited=new Map(audit.declarations.map(d=>[d.name,d]));
for(const [alias,target] of Object.entries(r.aliases)){
 assert.ok(!ids.has(alias),'Alias also has an independent record '+alias);
 assert.ok(ids.has(target),'Alias target is missing '+alias+' -> '+target);
}
for(const node of nodes.filter(n=>['theorem','proposition','lemma'].includes(n.kind)))assert.ok(ids.has(node.id),'Unregistered teaching node '+node.id);
for(const ch of chapters)for(const l of ch.lessons)for(const s of l.sections??[]){
 if(s.theoremId)assert.ok(ids.has(r.aliases[s.theoremId]??s.theoremId),'Unregistered course claim '+s.theoremId);
 if(['theorem','proposition','lemma'].includes(s.kind))assert.ok(r.courseClaims.some(c=>c.lessonId===l.id&&c.sectionId===s.id),'Missing explicit course theorem '+l.id+'/'+s.id);
}
for(const t of r.records){
 assert.ok(t.statement&&t.hypotheses.length,'Missing statement/hypotheses '+t.id);
 assert.ok(['A','B','C','D','E'].includes(t.status));
 if(t.status==='A')assert.ok(t.naturalComplete&&t.leanCoverage==='complete'&&t.lean.length&&t.proofSteps.length,'False A status '+t.id);
 if(t.status==='B')assert.ok(t.naturalComplete&&t.leanCoverage==='partial');
 if(t.status==='C')assert.ok(t.naturalComplete&&t.leanCoverage==='none');
 if(t.status==='D')assert.ok(!t.naturalComplete);
 if(t.status==='E')assert.equal(t.entryKind,'instance');
 for(const id of t.dependencies)assert.ok(ids.has(id),'Dangling mathematical dependency '+id);
 for(const id of t.definitionDependencies??[])assert.ok(nodeIds.has(id)&&!ids.has(id),'Invalid definition dependency '+id);
 for(const id of t.lessonIds)assert.ok(lessonIds.has(id),'Dangling lesson '+id);
 for(const ref of t.references)assert.ok(sourceIds.has(ref.sourceId),'Dangling source '+ref.sourceId);
 for(const url of t.legacySources??[])assert.ok(/^https?:\/\//.test(url),'Invalid original source URL '+t.id);
 for(const formal of t.lean){
  const actual=audited.get(formal.name);assert.ok(actual,'Unaudited Lean proof '+formal.name);
  assert.equal(formal.type,actual.type,'Formal type differs from the elaborated audit '+formal.name);
  assert.equal(formal.kind,actual.theorem?'theorem':'definition');
  assert.deepEqual(formal.axioms,actual.axioms);assert.ok(formal.axioms.every(a=>r.audit.allowedAxioms.includes(a)));
  assert.equal(formal.sourceHash,audit.sourceHash);assert.ok(formal.line<=formal.endLine);
  const source=readFileSync(join(root,formal.file),'utf8');assert.ok(source.split(/\r?\n/)[formal.line-1].includes(formal.name.split('.').at(-1)),'Incorrect source position '+formal.name);
 }
}
// Only mathematical dependency edges participate here; curriculum order and actual
// Lean constants are distinct directed graphs and must not be conflated.
const visited=new Set(),active=new Set();
function visit(id){assert.ok(!active.has(id),'Mathematical proof dependency cycle at '+id);if(visited.has(id))return;active.add(id);for(const next of byId.get(id).dependencies)visit(next);active.delete(id);visited.add(id);}
for(const id of ids)visit(id);
const teaching=r.records.filter(t=>t.entryKind!=='instance');
assert.equal(r.summary.independentTeachingTheorems,teaching.length);
assert.equal(r.summary.dualComplete,teaching.filter(t=>t.status==='A').length);
assert.equal(r.summary.naturalComplete,teaching.filter(t=>t.naturalComplete).length);
assert.equal(r.summary.leanComplete,teaching.filter(t=>t.leanCoverage==='complete').length);
assert.equal(r.summary.instanceRecords,r.records.filter(t=>t.status==='E').length);
for(const s of ['A','B','C','D','E'])assert.equal(r.summary.byStatus[s],r.records.filter(t=>t.status===s).length);
console.log(`Validated theorem registry: ${teaching.length} teaching theorems, ${r.summary.dualComplete} complete dual proofs, ${r.summary.instanceRecords} separately counted instances.`);
