import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './formal-sources.mjs';
const read=p=>JSON.parse(readFileSync(join(root,p),'utf8'));
const r=read('data/knowledge/theorems.json');
const old=read('evidence/iteration-10/curriculum/baseline-theorems.json');
const trace=read('data/knowledge/iteration-09/proof-traces.json');
const byId=new Map(old.records.map(t=>[t.id,t]));
const esc=x=>String(x).replaceAll('|','\\|').replaceAll('\n',' ');
const rows=(items,fn)=>items.map(x=>'| '+fn(x).map(esc).join(' | ')+' |').join('\n');
const changed=r.records.filter(t=>byId.has(t.id)&&t.status!==byId.get(t.id).status);
const additions=r.records.filter(t=>!byId.has(t.id));
for(const t of r.records.filter(t=>byId.has(t.id)))for(const key of ['statement','formula','hypotheses','entryKind'])
 if(JSON.stringify(t[key])!==JSON.stringify(byId.get(t.id)[key]))throw new Error('Original claim changed: '+t.id+'/'+key);
const doc=`# Iteration10 · 教学定理覆盖与证明追溯

## 实际口径与不可变基线

输入为核对完整载荷的 Iteration09；完整注册表快照在 evidence/iteration-10/curriculum/baseline-theorems.json。旧 ${old.records.length} 个定理/实例 ID、陈述、公式、假设与条目种类逐项检查保留。技术 Lean 辅助声明与独立教学命题分别计数。

| 口径 | 输入09 | 当前10 |
| --- | ---: | ---: |
${rows([['教学命题','independentTeachingTheorems'],['完整中文证明','naturalComplete'],['完整匹配Lean','leanComplete'],['固定实例（另列）','instanceRecords'],['A','dualComplete'],['B','partialFormalization'],['C','awaitingFormalization'],['D','proofIncomplete']],([name,key])=>[name,old.summary[key],r.summary[key]])}
| 技术声明 / theorem | ${old.audit.declarations} / ${old.audit.theorems} | ${r.audit.declarations} / ${r.audit.theorems} |

当前完整匹配教学 Lean 为 ${r.summary.dualComplete}/${r.summary.independentTeachingTheorems}；技术增量为 ${r.increment.newLeanDeclarations} 个声明、${r.increment.newLeanTheorems} 个 theorem。受限输入协议成功不能自动升级一般图或一般同痕的命题。

## 本轮实际变化

${changed.length?'| ID | 状态变化 | Lean范围 |\n| --- | --- | --- |\n'+rows(changed,t=>[t.id,byId.get(t.id).status+' → '+t.status,t.leanCoverage]):'没有教学命题状态变化。'}

${additions.length?additions.map(t=>'- '+t.id+'：'+t.statement+' 状态 '+t.status+'。').join('\n'):'本轮没有增加独立教学命题分母。'}

一般 Alexander 余子式的详细论证与独立代理审查见 docs/iteration-09/ALEXANDER-COFACTOR-PROOF.md 及 docs/iteration-09/MATHEMATICAL-REVIEW.md；本轮课程扩写的审查见 CURRICULUM-REVIEW.md。自然证明的完成、程序提取与该几何对象的形式对应、完整 Lean 证明是不同义务。二元 Kauffman 仍只有明确卷曲律前提下的代数归一化；一般存在唯一性和几何接口未因此形式化。

## 五条命题与十三份中文—Lean 契约

当前代理语义审查在 data/knowledge/iteration-09/proof-traces.json；08 原审查保留。页面实际类型、源码正文位置、公理和直接依赖来自本次真实 Lean 导出。类型/证明项的直接常量引用不声称是最小依赖集合。结构检查不自动判断中文与 Lean 等价。

| 教学 ID | 对象、前提、结论 | 实际声明 |
| --- | --- | --- |
${rows(trace.records,t=>[t.theoremId,t.summary,t.contracts.map(c=>c.name).join('; ')])}

完整机器对照：evidence/iteration-10/proof-contracts.json。Fox 接受回执的前提仍是当前证书被检查器接受；自然余子式证明不替代当前数值几何的形式提取接口。

## 仍未完成的证明

| ID | 状态 | 具体义务 |
| --- | --- | --- |
${rows(r.records.filter(t=>t.status==='D'||t.status==='B'),t=>[t.id,t.status,t.obligations.join(' ')])}

自然完整但仍依赖项目内未闭合命题的路径：${r.records.filter(t=>t.naturalComplete&&t.unprovedDependencies.length).map(t=>t.id+' → '+t.unprovedDependencies.join(', ')).join('; ')}。

## 全量索引

| ID | 状态 | 自然完整 | Lean范围 | 输入09状态 |
| --- | --- | --- | --- | --- |
${rows(r.records,t=>[t.id,t.status,t.naturalComplete?'是':'否',t.leanCoverage,byId.get(t.id)?.status??'新增'])}

当前 Lean 源码集合 SHA-256：${r.audit.sourceHash}。Lean/Mathlib 固定 4.24.0。真人教师、学生、数学审稿人与试用场次均为 0。
`;
mkdirSync(join(root,'docs/iteration-10'),{recursive:true});
writeFileSync(join(root,'docs/iteration-10/THEOREM-COVERAGE.md'),doc);
console.log(`Iteration10: ${r.summary.dualComplete}/${r.summary.independentTeachingTheorems} complete teaching Lean; ${trace.records.length} trace dossiers; ${changed.length} status changes.`);
