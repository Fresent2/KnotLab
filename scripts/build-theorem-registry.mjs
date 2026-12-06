import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { root, sourceHash } from './formal-sources.mjs';
import { declarationLocations } from './lean-declaration-index.mjs';
import { theoremInputPaths } from './theorem-inputs.mjs';
const read=(path)=>JSON.parse(readFileSync(join(root,path),'utf8'));
const nodes=read('data/knowledge/nodes.json');
const teaching=read('data/knowledge/teaching.json');
const chapters=read('data/knowledge/curriculum.json');
const lessons=chapters.flatMap(c=>c.lessons);
const sources=read('data/knowledge/sources.json');
const sourceRecords=Array.isArray(sources)?sources:sources.sources;
const sourceIds=new Set(sourceRecords.map(s=>s.id));
const nodeById=new Map(nodes.map(n=>[n.id,n]));
const lessonIds=new Set(lessons.map(l=>l.id));
const audit=read('data/knowledge/lean-audit.json');
assert.equal(audit.sourceHash,sourceHash(),'Run formal:verify before building proof registry.');
const audited=new Map(audit.declarations.map(d=>[d.name,d]));
const locations=declarationLocations(root,audit.declarations);
const inheritedReview=read('data/knowledge/iteration-08/theorem-review.json');
const currentReview=read('data/knowledge/iteration-09/theorem-review.json');
const review={...inheritedReview,
 reviews:Object.fromEntries([...new Set([...Object.keys(inheritedReview.reviews),...Object.keys(currentReview.reviews)])]
  .map(id=>[id,{...inheritedReview.reviews[id],...currentReview.reviews[id]}])),
 supplemental:[...inheritedReview.supplemental,...(currentReview.supplemental??[])]};
const traceReview=read('data/knowledge/iteration-09/proof-traces.json');
const tracesById=new Map(traceReview.records.map(r=>[r.theoremId,r]));
const previousRegistry=read('evidence/iteration-10/curriculum/baseline-theorems.json');
const previousById=new Map(previousRegistry.records.map(r=>[r.id,r]));
const baseline=read('evidence/iteration-04/lean/baseline-inventory.json');
const baselineNodes=new Set(baseline.teachingTheoremNodeIds);
const baselineLessons=new Set(baseline.lessonIds);
const sourceCache=new Map();
function moduleSource(module){
 if(!sourceCache.has(module))sourceCache.set(module,readFileSync(join(root,'formalization',module.replaceAll('.','/')+'.lean'),'utf8'));
 return sourceCache.get(module);
}
function leanRecord(name){
 assert.ok(audited.has(name),'Unverified Lean reference '+name);
 const a=audited.get(name),l=locations[name],source=moduleSource(l.module);
 const excerpt=source.split(/\r?\n/).slice(l.line-1,l.end).join('\n');
 return {name,kind:a.theorem?'theorem':'definition',module:l.module,file:'formalization/'+l.module.replaceAll('.','/')+'.lean',line:l.line,endLine:l.end,
  type:a.type??excerpt,imports:source.split(/\r?\n/).filter(x=>x.startsWith('import ')).map(x=>x.slice(7)),
  axioms:a.axioms,compiled:true,sourceHash:audit.sourceHash};
}
const unique=(xs)=>[...new Set(xs)];
const refs=(xs)=>[...new Map(xs.filter(x=>sourceIds.has(x.sourceId)).map(x=>[x.sourceId+'|'+x.locator,x])).values()];
const defaultGaps=['需要逐步补全本条的自然语言证明并明确形式化对象、前提和完整结论；当前不得计入双重证明。'];
const byId=new Map();
function finish(r){
 // Additional lessons may cite an old theorem earlier in traversal order.
 // Such a citation must never replace its already published mathematical contract.
 const original=previousById.get(r.id);
 if(original)for(const key of ['statement','formula','hypotheses','entryKind'])r[key]=structuredClone(original[key]);
 const context=review.reviews[r.id]??{};
 r.entryKind??='theorem';r.nodeIds??=[];r.lessonIds=unique((r.lessonIds??[]).filter(x=>lessonIds.has(x)));
 r.proofSteps=(r.proofSteps??[]).map((s,i)=>({...s,id:s.id??`${r.id}-step-${i+1}`}));
 r.dependencies=unique(r.dependencies??[]);r.learningPrerequisites=unique(r.learningPrerequisites??[]);
 r.leanNames=unique(r.leanNames??[]);r.lean=r.leanNames.map(leanRecord);
 r.references=refs([...(context.references??[]),...(r.references??[])]);r.hypotheses=r.hypotheses?.length?r.hypotheses:['本条的对象与条件以所列完整数学陈述为准；未完成项保留在下方证明义务。'];
 r.legacySources=unique(r.legacySources??[]);
 r.obligations??=[];r.example??='';r.formula??=null;
 r.naturalComplete=Boolean(r.naturalComplete);r.leanCoverage??='none';
 r.status=r.entryKind==='instance'?'E':!r.naturalComplete?'D':r.leanCoverage==='complete'?'A':r.leanCoverage==='partial'?'B':'C';
 if(r.status==='A')r.obligations=r.obligations.filter(g=>!g.includes('当前不得计入双重证明'));
 if(r.status==='C')r.obligations=unique(['完整自然语言证明已给出；尚需在正式 Lean 对象上陈述并证明本条全部结论。',...r.obligations.filter(g=>!g.includes('当前不得计入双重证明')&&g!=='仍需在正式 Lean 对象上陈述并证明本条完整结论；现有计算或邻近代数引理不能替代它。')]);
 if(r.status==='A'){assert.ok(r.lean.length,'A requires formal proof '+r.id);assert.ok(r.proofSteps.length,'A requires written proof '+r.id);}
 r.occurrences??=[];r.goal=r.statement;
 r.strategy=r.strategy??review.reviews[r.id]?.strategy??(r.proofSteps.length?r.proofSteps.map(s=>s.title).join(' → '):'证明尚未完成；下方列出待构造的数学对象与明确缺口。');
 r.motivation=context.motivation??r.motivation??teaching[r.id]?.uses?.summary??'';
 r.pitfalls=context.pitfalls??r.pitfalls??[];
 r.figureIds=context.figureIds??r.figureIds??[];
 r.leanDependencies=unique(r.leanNames.flatMap(name=>audited.get(name).valueDependencies.map(d=>d.name)));
 r.traceability=tracesById.get(r.id)??null;
 r.reviewMethod='项目代理逐项核对数学陈述和证明范围；非真人审稿。编译、公理、源码位置来自实际 Lean 导出。';
 byId.set(r.id,r);
}
for(const node of nodes.filter(n=>['theorem','proposition','lemma'].includes(n.kind))){
 const t=teaching[node.id]??{},rev=review.reviews[node.id]??{};
 const steps=t.steps??[];
 let names=rev.leanNames??(node.lean?[node.lean]:[]);
 // New noncommutative theory keeps its full statement; only its abelianized
 // specialization is completed by this iteration's formal module.
 if(['fox-product-rule','fox-fundamental-identity'].includes(node.id)){
  rev.naturalComplete=true;rev.leanCoverage='partial';names=[node.id==='fox-product-rule'?'KnotLab.FoxDerivative.groupDerivative_mul':'KnotLab.FoxDerivative.group_fundamental_identity'];
  rev.obligations=['现有 Lean 覆盖共同经线交换化后 R 值的定理；非交换群环 ℤF 值导数的完整构造尚未形式化。'];
 }
 if(node.id==='fox-wirtinger-row'&&!review.reviews[node.id]){
  rev.naturalComplete=true;rev.leanCoverage='complete';names=['KnotLab.FoxDerivative.wirtinger_positive','KnotLab.FoxDerivative.wirtinger_negative'];
  rev.obligations=[];
  rev.proofSteps=[{id:'fox-wirtinger-positive-proof',title:'正交叉的四个前缀贡献',text:'将 r₊=o a o⁻¹ b⁻¹ 展为四个字母。四个字母之前的经线指数为0、1、2、1，因此贡献依次为 eₒ、t eₐ、−t eₒ、−eᵦ，合并为(1−t)eₒ+t eₐ−eᵦ。',lean:['KnotLab.FoxDerivative.wirtinger_positive']},{id:'fox-wirtinger-negative-proof',title:'负交叉使用相反的共轭指数',text:'将 r₋=o⁻¹ a o b⁻¹ 展开；四个前缀值为1、t⁻¹、1、t。对应贡献为−t⁻¹eₒ、t⁻¹eₐ、eₒ、−eᵦ，所以得到(1−t⁻¹)eₒ+t⁻¹eₐ−eᵦ。',lean:['KnotLab.FoxDerivative.wirtinger_negative']},{id:'fox-wirtinger-repeated-label-proof',title:'同名弧的贡献相加',text:'以上每个eᵢ是实际生成元所在列的指示向量。即使o=a、a=b或三个都相同，四项仍属于同一环中的有限和，只需在同一列合并；两条Lean定理均未假设标签互异。'}];
  rev.hypotheses=['R为交换环，t,u互逆；o,a,b为任意生成元标签，可以相同。','关系字严格为 o^ε a o^(−ε)b⁻¹；所有选定生成元的正字母映到t；当前Diagram的几何正经线映到t⁻¹。'];
 }
 const occurrences=lessons.filter(l=>l.node===node.id).map(l=>({kind:'lesson',lessonId:l.id,location:'node'}));
 finish({id:node.id,name:node.name,english:node.english,domain:node.topic,statement:node.statement,formula:node.formula,
  hypotheses:rev.hypotheses,strategy:rev.strategy,proofSteps:rev.proofSteps??steps.map((s,i)=>({id:`${node.id}-step-${i+1}`,title:s.title,text:s.text,formula:s.formula,
   ...(s.lean?{lean:s.lean}:audited.has(s.basis)?{lean:[s.basis]}:{}),basis:s.basis})),
  dependencies:rev.dependencies??steps.flatMap(s=>nodeById.has(s.basis)&&s.basis!==node.id?[s.basis]:[]),learningPrerequisites:node.prerequisites,
  leanNames:names,leanCoverage:rev.leanCoverage??'none',naturalComplete:rev.naturalComplete??false,
  obligations:rev.obligations??defaultGaps,example:t.uses?.example??'',references:[...(t.references??[]),...steps.flatMap(s=>s.references??[])],legacySources:node.sources??[],
  nodeIds:[node.id],lessonIds:occurrences.map(o=>o.lessonId),occurrences,origin:baselineNodes.has(node.id)?'inherited-node':'iteration-04-node'});
}
for(const r0 of review.supplemental){
 const r=structuredClone(r0);
 const rv=review.reviews[r.id];
 if(rv){
  for(const key of ['name','english','statement','formula','hypotheses','dependencies','naturalComplete','leanCoverage','leanNames','obligations'])if(rv[key]!==undefined)r[key]=rv[key];
  if(rv.courseProof){
   const sections=lessons.flatMap(l=>(l.sections??[]).filter(s=>s.kind==='proof'&&s.theoremId===r.id));
   assert.ok(sections.length,'Missing reviewed course proof '+r.id);
   r.proofSteps=sections.map(s=>({id:s.id,title:s.title,text:s.body,formula:s.formula,lean:s.lean}));
   r.references.push(...sections.flatMap(s=>s.references??[]));
  }else if(rv.proofSteps)r.proofSteps=rv.proofSteps;
 }
 r.references.push(...lessons.filter(l=>r.lessonIds.includes(l.id)).flatMap(l=>l.references??[]));
 if(r.id.startsWith('fox-')||r.id.startsWith('abelianized-fox-')){
  r.references.push({sourceId:'uzh-fox-calculus-2018',locator:'课程讲义 9. Fox calculus（扉页 2018-04-16）',supports:'自由群字的 Fox 微分与交换化；本页证明由项目原创组织。'});
 }
 r.origin=r.origin?.startsWith('iteration-09')||r.origin?.startsWith('iteration-08')||r.origin?.startsWith('iteration-07')||r.origin?.startsWith('iteration-06')||r.origin?.startsWith('iteration-05')?r.origin:previousById.get(r.id)?.origin??(r.leanNames?.some(n=>n.startsWith('KnotLab.FoxAlexanderExamples.'))?'iteration-04-fixed-instance':r.leanNames?.some(n=>n.startsWith('KnotLab.FoxDerivative.'))?'iteration-04-formal':r.lessonIds.length&&r.lessonIds.every(id=>!baselineLessons.has(id))?'iteration-04-course-claim':'inherited-claim-new-registry');
 r.occurrences=r.lessonIds.filter(id=>lessonIds.has(id)).map(lessonId=>({kind:'lesson',lessonId,location:'body-or-example'}));
 if(byId.has(r.id)){
  const existing=byId.get(r.id);
  finish({...existing,...r,nodeIds:existing.nodeIds,lessonIds:unique([...existing.lessonIds,...r.lessonIds]),occurrences:[...existing.occurrences,...r.occurrences]});
 } else finish(r);
}
// Explicit course claims and their duplicates are indexed separately from graph nodes.
const canonicalAliases={'jones-mirror':'mirror','fox-inverse-rule':'fox-product-rule'};
const aliases={
'van-kampen-statement':'van-kampen','hurewicz-one':'abelianization-h-one','exponent-matrix':'integer-presentation-abelianization',
'iteration03-burau-braid':'burau-braid-relation','exterior-h-one':'meridian-longitude','wirtinger-theorem':'wirtinger-presentation',
'primitive-theorem':'primitive-torus-embedding','surgery-group-theorem':'surgery-group','homology-theorem':'dehn-surgery-homology',
'linking-matrix-theorem':'linking-matrix','smith-theorem':'smith-cokernel-decomposition','trace-intersection':'surgery-trace',
};
const courseClaims=[];
for(const lesson of lessons)for(const section of lesson.sections??[]){
 if(!['theorem','proposition','lemma'].includes(section.kind)&&!section.theoremId)continue;
 const requestedId=section.theoremId??aliases[section.id]??`course-${lesson.id}-${section.id}`;
 const id=canonicalAliases[requestedId]??requestedId;
 const occurrence={kind:'course-section',lessonId:lesson.id,sectionId:section.id,location:'sections/'+section.id};
 courseClaims.push({id,lessonId:lesson.id,sectionId:section.id,title:section.title});
 if(byId.has(id)){
  const r=byId.get(id);r.occurrences.push(occurrence);r.lessonIds=unique([...r.lessonIds,lesson.id]);r.references=refs([...r.references,...(section.references??[])]);
 }else{
  const proof=lesson.sections.filter(s=>s.kind==='proof'&&(canonicalAliases[s.theoremId]??s.theoremId)===id);
  const rv=review.reviews[id]??{};
  finish({id,name:rv.name??section.title,english:rv.english??section.english??'Course proposition',domain:'课程内命题',statement:rv.statement??section.body,formula:rv.formula??section.formula,
   hypotheses:rv.hypotheses??[],proofSteps:rv.proofSteps??proof.map((s,i)=>({id:s.id,title:s.title,text:s.body,formula:s.formula,lean:s.lean?.length?s.lean:rv.leanCoverage==='complete'&&i===proof.length-1?rv.leanNames:undefined})),
   naturalComplete:rv.naturalComplete??(proof.length>0&&section.proofStatus==='complete'),leanCoverage:rv.leanCoverage??'none',leanNames:rv.leanNames??section.lean??[],
   dependencies:rv.dependencies??[],learningPrerequisites:lesson.prerequisites??[],references:section.references??[],nodeIds:[],lessonIds:[lesson.id],occurrences:[occurrence],
   obligations:rv.obligations??defaultGaps,origin:baselineLessons.has(lesson.id)?'inherited-course-claim':'iteration-04-course-claim'});
 }
}
const previousOrder=new Map(previousRegistry.records.map((record,index)=>[record.id,index]));
const records=[...byId.values()].sort((a,b)=>(previousOrder.get(a.id)??Number.MAX_SAFE_INTEGER)-(previousOrder.get(b.id)??Number.MAX_SAFE_INTEGER));
const ids=new Set(records.map(r=>r.id));
for(const r of records){
 for(const id of r.dependencies)assert.ok(ids.has(id)||nodeById.has(id),'Missing mathematical prerequisite '+id+' in '+r.id);
 r.definitionDependencies=r.dependencies.filter(id=>!ids.has(id)&&nodeById.has(id));
 r.dependencies=r.dependencies.filter(id=>ids.has(id));
 for(const name of r.proofSteps.flatMap(s=>s.lean??[]))assert.ok(audited.has(name),'Step points to unaudited declaration '+name);
}
// Local completeness of a proof is distinct from whether every registered
// classical dependency also has a complete proof inside this project.
function unprovedDependencies(id, seen=new Set()){
 if(seen.has(id))return [];
 const next=new Set(seen).add(id);
 return unique((byId.get(id)?.dependencies??[]).flatMap(dep=>[
  ...(!byId.get(dep).naturalComplete?[dep]:[]),...unprovedDependencies(dep,next)]));
}
for(const r of records)r.unprovedDependencies=unprovedDependencies(r.id);
function count(rs){
 const ts=rs.filter(r=>r.entryKind!=='instance');
 return {registryRecords:rs.length,independentTeachingTheorems:ts.length,instanceRecords:rs.length-ts.length,
  naturalComplete:ts.filter(r=>r.naturalComplete).length,leanComplete:ts.filter(r=>r.leanCoverage==='complete').length,
  dualComplete:ts.filter(r=>r.status==='A').length,partialFormalization:ts.filter(r=>r.status==='B').length,
  awaitingFormalization:ts.filter(r=>r.status==='C').length,proofIncomplete:ts.filter(r=>r.status==='D').length,
  byStatus:Object.fromEntries(['A','B','C','D','E'].map(s=>[s,rs.filter(r=>r.status===s).length])),
  dualCoveragePercent:Number((ts.filter(r=>r.status==='A').length/ts.length*100).toFixed(2)),
  naturalProofsWithOpenDependencies:ts.filter(r=>r.naturalComplete&&r.unprovedDependencies.length).length};
}
const oldNodeRecords=records.filter(r=>baselineNodes.has(r.id));
const inheritedRecords=records.filter(r=>r.origin.startsWith('inherited')||baselineNodes.has(r.id));
const summary=count(records);
const inputPaths=theoremInputPaths;
const inputHash=createHash('sha256').update(inputPaths.map(p=>p+'\0'+readFileSync(join(root,p),'utf8')).join('\0')).digest('hex');
const output={version:1,inputHash,aliases:canonicalAliases,reviewedAt:'2026-12-05',scope:'所有正式 theorem/proposition/lemma 节点、显式课程命题、人工核读识别的正文命题和固定算例；以唯一ID去重。技术定义和每个Lean辅助引理不作为新增教学定理。',
 statusLabels:{A:'完整双重证明',B:'部分形式化',C:'尚待形式化',D:'证明尚未完成',E:'实例检查'},
 methodology:['A要求完整自然语言证明与同范围Lean陈述；高级拓扑证明提纲不会因相邻代数代码存在而升级。','实例E单列，不加入独立教学定理分母；一个教学定理可引用多个Lean引理。','旧49节点用相同审查标准回溯；旧正文中未建独立节点的实际命题单独补登记，不当成本轮新证明。','learningPrerequisites、proofDependencies与Lean实际声明依赖分别记录，人工依赖不伪装成编译提取。','自然证明完成指本条在明确列出的定义与经典定理下推导完整；unprovedDependencies另列尚未在项目内完成的注册证明，不把局部论证完整误称整个拓扑依赖链闭合。'],
 audit:{leanVersion:'4.24.0',mathlibVersion:'4.24.0',sourceHash:audit.sourceHash,declarations:audit.declarations.length,theorems:audit.declarations.filter(d=>d.theorem).length,allowedAxioms:['propext','Classical.choice','Quot.sound'],currentSourceVerified:true,evidencePath:'evidence/iteration-10/lean/formal-verify.log'},
 baseline:{...previousRegistry.baseline,reviewScope:'Iteration10以核对指纹的不可变Iteration09注册表为直接基线；课程和历史扩写不改变教学命题分母或证明状态。',iteration09:previousRegistry.summary,iteration09Audit:previousRegistry.audit,originalTeachingNodeCount:baselineNodes.size,originalExplicitCourseClaims:baseline.explicitCourseTheorems.length,originalLeanDeclarations:baseline.auditedDeclarations,originalLeanTheorems:baseline.auditedTheorems,oldNodeReview:count(oldNodeRecords),expandedInheritedReview:count(inheritedRecords)},
 summary,increment:{newRegistrations:records.filter(r=>!previousById.has(r.id)).length,newFormalCoreTheorems:records.filter(r=>r.status==='A'&&previousById.get(r.id)?.status!=='A'&&previousById.get(r.id)?.leanCoverage!=='complete').length,newNaturalProofs:summary.naturalComplete-previousRegistry.summary.naturalComplete,newDualProofs:summary.dualComplete-previousRegistry.summary.dualComplete,naturalCompletionsWithExistingLean:records.filter(r=>r.status==='A'&&previousById.get(r.id)?.status==='D'&&previousById.get(r.id)?.leanCoverage==='complete').map(r=>r.id),newTeachingTheorems:summary.independentTeachingTheorems-previousRegistry.summary.independentTeachingTheorems,newLeanDeclarations:audit.declarations.length-previousRegistry.audit.declarations,newLeanTheorems:audit.declarations.filter(d=>d.theorem).length-previousRegistry.audit.theorems},
 courseClaims,records};
writeFileSync(join(root,'data/knowledge/theorems.json'),JSON.stringify(output,null,2)+'\n');
writeFileSync(join(root,'evidence/iteration-10/theorem-coverage.json'),JSON.stringify({summary:output.summary,baseline:output.baseline,increment:output.increment,courseClaimCount:courseClaims.length,sourceHash:audit.sourceHash},null,2)+'\n');
console.log(JSON.stringify({summary,increment:output.increment,courseClaims:courseClaims.length},null,2));
await import('./write-theorem-report.mjs');
