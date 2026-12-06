import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { root, formalSources } from './formal-sources.mjs';
const read=p=>JSON.parse(readFileSync(join(root,p),'utf8'));
const registry=read('data/knowledge/theorems.json');
const baseline=read('evidence/iteration-07/curriculum/baseline-theorems.json');
const audit=read('data/knowledge/lean-audit.json');
const previousAudit=read('evidence/iteration-07/lean/baseline-audit.json');
const notes=read('data/knowledge/iteration-07/proof-audit-notes.json');
const review=read('data/knowledge/iteration-07/theorem-review.json');
const teaching=registry.records.filter(t=>t.entryKind!=='instance');
const before=new Map(baseline.records.map(t=>[t.id,t]));
const oldNames=new Set(previousAudit.declarations.map(d=>d.name));
const additions=audit.declarations.filter(d=>!oldNames.has(d.name));
const completed=teaching.filter(t=>t.naturalComplete&&!before.get(t.id).naturalComplete);
const open=teaching.filter(t=>t.naturalComplete&&t.unprovedDependencies.length);
const incomplete=teaching.filter(t=>t.status==='D');
const esc=x=>String(x).replaceAll('|','\\|').replaceAll('\n',' ');
const rows=(rs,f)=>rs.map(r=>'| '+f(r).map(esc).join(' | ')+' |').join('\n');
assert.equal(Object.keys(notes.notes).length,teaching.length);
for(const t of teaching)assert.ok(notes.notes[t.id],'Missing authored audit: '+t.id);
for(const t of registry.records){
 assert.equal(t.statement,before.get(t.id).statement,'Original statement changed: '+t.id);
 if(t.id!=='fox-wirtinger-row')assert.deepEqual(t.hypotheses,before.get(t.id).hypotheses,'Unexpected hypothesis change: '+t.id);
}
const manifest={reviewedAt:notes.reviewedAt,reviewer:notes.reviewer,humanTrials:notes.humanTrials,
 criteria:notes.criteria,warning:'生成器只校验结构、字符串和哈希并重算统计；不自动判断自然语言/Lean数学语义等价，不构成新的数学审查。',
 baselinePath:'evidence/iteration-07/curriculum/baseline-theorems.json',proofSource:'data/knowledge/iteration-07/author-proof-reviews.py',
 summary:registry.summary,signErratum:{id:'fox-wirtinger-row',before:before.get('fox-wirtinger-row').hypotheses,after:registry.records.find(t=>t.id==='fox-wirtinger-row').hypotheses},
 records:teaching.map(t=>({id:t.id,status:t.status,previousStatus:before.get(t.id).status,naturalComplete:t.naturalComplete,
 leanCoverage:t.leanCoverage,proofSteps:t.proofSteps.length,dependencies:t.dependencies,unprovedDependencies:t.unprovedDependencies,
 statementPreserved:t.statement===before.get(t.id).statement,contentHash:createHash('sha256').update(JSON.stringify({statement:t.statement,hypotheses:t.hypotheses,proofSteps:t.proofSteps,dependencies:t.dependencies})).digest('hex'),
 reviewScope:completed.some(c=>c.id===t.id)?'new full proof review':t.id==='bracket-r3-invariance'?'new concrete Lean bridge and scope review':'inherited mathematical assessment plus current statement/scope checks',assessment:notes.notes[t.id]}))};
writeFileSync(join(root,'evidence/iteration-07/natural-proof-audit.json'),JSON.stringify(manifest,null,2)+'\n');
const natural=`# Iteration07 · 自然证明审查

## 范围、方法与真实统计

本轮保留输入的100条独立教学定理和6个单列实例，所有106个数学陈述逐字不变。完整自然证明从${baseline.summary.naturalComplete}增至 **${registry.summary.naturalComplete}/100**；A/B/C/D/E 为 **${['A','B','C','D','E'].map(s=>registry.summary.byStatus[s]).join('/')}**。完整匹配Lean及完整双重证明均为${registry.summary.dualComplete}/100。技术Lean声明为${audit.declarations.length}，其中${audit.declarations.filter(d=>d.theorem).length} theorem；这些数量不充作教学覆盖率。

${notes.reviewer} 教师${notes.humanTrials.teachers}人、学生${notes.humanTrials.students}人。本轮对四项新增完整证明及受影响符号/依赖作新的数学审查；其余条目保留前轮数学判断，并核对当前陈述、假设、数据和形式范围。没有把生成器遍历100项冒称重新独立证明100项。

${notes.criteria.map(c=>'- '+c).join('\n')}

作者源为 \`data/knowledge/iteration-07/author-proof-reviews.py\`；当前审查JSON和100项备注在同目录。每条内容哈希及审查范围写入 \`evidence/iteration-07/natural-proof-audit.json\`。自动运行能发现结构/哈希/字符串不一致；中文与Lean的语义匹配仍由明确的数学审阅承担。

## 新补全的${completed.length}项

| ID | 输入→当前 | 完成的关键论证 |
| --- | --- | --- |
${rows(completed,t=>['`'+t.id+'`',before.get(t.id).status+' → '+t.status,notes.notes[t.id]])}

### Wirtinger没有省去的两道关口

上方最大下穿间弧和下方杯弧来自实际正则图的桥圆盘分解，两个补空间均以切盘/一柄证明自由经线基。穿孔切平面对下方的映射满射，核恰由围住每个杯两端的圈正规生成；再用van Kampen推挤泛性质得到全部关系，既证明生成又证明无遗漏。单条局部共轭式成立没有被误当作完整呈示。

冗余证明在上方**自由群**中构造所有关系的共轭乘积身份，而非在施加全部关系后的群里循环验证。穿孔盘切开给每个关系恰出现一次，外圈沿投影外圆柱上推并在高处收缩，故能解出任意指定的一条。用于Fox删行时固定原生成元、指数、定向字和二胞腔对应。

### 覆盖链没有把邻近代数当作拓扑桥

覆盖分类给实际路径类点集、拓扑基、互不相交片层、道路连通性、一般路径/同伦提升、与任意已有覆盖的同构及共轭分类。覆盖链模型以相容核识别基本群，经自然Hurewicz识别H1，明确验证Deck作用使其为左Λ模同构。逐个正负字母的实际起层给Fox项；关系作行而链元作列，故边界为Jᵀ。提升图的整数直线生成树另证明所需低维核除像公式，明确区分绝对与相对H1。

## 几何经线/程序正字母的明确勘误

在当前Diagram固定的 ε=det(over,under)、上方基点和路径先左后右约定下，局部yz截面给几何正经线关系 μ_v=μ_o^(−ε) μ_u μ_o^ε。因此原算法字 v=o^ε u o^(−ε) 的正确解释是 **x=μ⁻¹**。程序x映到t，几何正μ映到t⁻¹；若几何正经线变量记t_geom，则t_geom=t⁻¹。两个指数核相同，甲板生成元相反，矩阵和左右两端的模作用必须整体代换。

此澄清只限定当前Diagram的生成元，不偷换手术预设里按自己外围数据定义的抽象x。原 \`wirtinger-abelianization\` 数学陈述“正经线送到1”保留，以几何链接数同态解释；程序共同指数为其负号，证明中写明两者。

唯一假设术语修改如下：

- 原句：${before.get('fox-wirtinger-row').hypotheses[1]}
- 新句：${registry.records.find(t=>t.id==='fox-wirtinger-row').hypotheses[1]}

相关Fox行、三叶群、覆盖链证明和知识节点正文已同步解释；核心关系字、算法、Lean类型及原定理陈述未变。

## 尚未闭合的项目内依赖

| 完整自然证明 | 仍为D的直接或传递输入 |
| --- | --- |
${rows(open,t=>['`'+t.id+'`',t.unprovedDependencies.join('、')])}

当前共${open.length}项。三叶群的Wirtinger输入已自然补全；一般Reidemeister、Seifert公式和Alexander几何互反性的缺口没有因此抹去。

## 仍为D的${incomplete.length}项

| ID | 保留的真实缺口 |
| --- | --- |
${rows(incomplete,t=>['`'+t.id+'`',t.obligations.join(' ')])}

## 全100条审查记录

| ID | 状态 | 审查结论 |
| --- | --- | --- |
${rows(teaching,t=>['`'+t.id+'`',t.status,notes.notes[t.id]])}

## 本轮实际核读的一手来源

- [Hatcher, Chapter1](https://pi.math.cornell.edu/~hatcher/AT/ATch1.pdf)，印刷pp.64–68：路径片层、Proposition1.36与Theorem1.38；另沿用前轮已读路径提升/甲板群段落。
- [Hatcher, Chapter2](https://pi.math.cornell.edu/~hatcher/AT/ATch2.pdf)，印刷pp.137–141：胞腔同调与Cellular Boundary Formula；本项目另给本覆盖图的低维树基推导。
- [Roberts, Knots Knotes 2015](https://mathweb.ucsd.edu/~justin/Papers/knotes.pdf)，Theorem8.4.4印刷pp.125–126；重新核对作者的mirror提示，不照搬其图的符号。
- [Jae Choon Cha, POSTECH Math422 Chapter10, 2026](https://gt.postech.ac.kr/~jccha/math422-chapter-10-2026-spring/)，Theorem10.1与Addendum的Wirtinger及一般冗余证明。直接open失败，官方页面索引实际返回所列完整段落；未声称直接下载成功或通读课程。2018相关旧版不重复计为第二作品。

新来源只加Cha这一份作品；Hatcher和Roberts为补读范围扩展。所有证明中文、图与代码为项目原创组织，不附第三方全文或原图。来源核读不替代逐步逻辑审查；真人教学效果尚未验证。
`;
writeFileSync(join(root,'docs/iteration-07/NATURAL-PROOF-AUDIT.md'),natural);
const gaps=`# Iteration07 · Lean范围与剩余缺口

## 教学覆盖与技术增量

100条教学命题中，完整匹配Lean${registry.summary.leanComplete}条；B${registry.summary.partialFormalization}条；C${registry.summary.awaitingFormalization}条；D${registry.summary.proofIncomplete}条；固定实例6条另列。与06相比，技术声明${previousAudit.declarations.length}→${audit.declarations.length}，theorem ${previousAudit.declarations.filter(d=>d.theorem).length}→${audit.declarations.filter(d=>d.theorem).length}。**新完整匹配教学Lean为${registry.increment.newFormalCoreTheorems}条**；不能以技术引理增长宣称完整拓扑覆盖增长。

## 真实六端口对象

\`SixPort.lean\` 使用现有BoundaryMatching6、MatchingAlgebra δ 3和Gluing实际接缝；上方点左到右，下方点右到左。E=[1,0,3,2,5,4]，F=[5,2,1,4,3,0]。12顶点的partner/seam边列表与既有stackSetoid相等；有限分量算法的零圈检查经countOutside_eq转换为内部商分支数。E²、F²的一圈来自原真实回接平方定理，EF、FE及再接E/F的零圈和外配对共同给EFE=E、FEF=F。它们已不再是使用RIII时的外加假设。

系数R为任意交换环，a,b∈R且ab=1，δ=−(a²+b²)。具体MatchingAlgebra由现有真实拼接给出非交换环及中央R代数结构。LocalSkein的代数结论在这些具体E/F上应用；不是把目标RIII等式当作前提。\`SixPortLayers.lean\` 从原PortDiagram.localState的实际A/B配对出发。四个slot/sign层等于E/F上的相应交叉；localSmoothing_exponent与stateTerm把Laurent系数、内部圈实际连起来。heightRank使用三条输入股的有限高度秩，证明六个严格排列完备，并核对两侧逐对高低比较的符号。四个混合型通过已证明的交叉互逆与正RIII在具体代数的单位群中推导；公共定理没有夹心/RIII目标假设。

| 高度最高→最低 | 左侧signed word（槽1,2,1） | 右侧signed word（槽2,1,2） |
| --- | --- | --- |
| a,b,c | [1,2,1] | [2,1,2] |
| c,b,a | [-1,-2,-1] | [-2,-1,-2] |
| a,c,b | [1,2,-1] | [-2,1,2] |
| b,a,c | [-1,2,1] | [2,1,-2] |
| c,a,b | [1,-2,-1] | [-2,-1,2] |
| b,c,a | [-1,-2,1] | [2,-1,-2] |

循环上下穿型+-+/-+-不在此类型中。portExpansion_eq_stateSum把乘积连到全部实际平滑态；stateTerm_stack已证明权和圈数保乘，wiredBracket_context_r3进一步给出保留全部接缝顶点的闭合分支态和相等，允许任意固定三股signed-word前后文。close_portExpansion_r3给任意固定代数前后文与有限真实六端口外部配对展开的闭合。这里的单圈归一化bracket不等于已经证明全空间Jones不变性。

每条实际类型可在定理页展开核对；详细接口见SIX-PORT-RIII。

| 新实际审计声明 | 类别 |
| --- | --- |
${rows(additions,d=>['`'+d.name+'`',d.theorem?'theorem':'definition'])}

这些结果不自动给任意空间嵌入到六端口对象的全局表示，也没有新增当前输入RIII的CLI检查器。一般几何RIII、Jones整体拓扑不变性保持B；经典Reidemeister定理保持D。

## B：完整教学结论的剩余边界

| 教学ID | 尚缺部分 |
| --- | --- |
${rows(teaching.filter(t=>t.status==='B'),t=>['`'+t.id+'`',t.obligations.join(' ')])}

## C：自然证明完整，仍待同范围Lean

| 教学ID | 已完成自然对象 |
| --- | --- |
${rows(teaching.filter(t=>t.status==='C'),t=>['`'+t.id+'`',notes.notes[t.id]])}

## D：数学论证仍待完成

| 教学ID | 未完成工作 |
| --- | --- |
${rows(incomplete,t=>['`'+t.id+'`',t.obligations.join(' ')])}

## 下一轮可复核的接口

1. 将支持的真实交叉层/六端口RIII关系接到当前Diagram的合法局部盘和证书解析，分别证明接受可靠性、输入绑定和所有保留结构。
2. 覆盖分类、Wirtinger真实补空间及覆盖H1链模型已有完整中文；形式化需明确空间、路径、覆盖、群同构和自然同调对象，不能用名称相似的代数定理替代。
3. 非交换群环Fox导数仍只在自然证明层完整；现有Lean覆盖共同指数交换化版本。几何Alexander余子式和Seifert矩阵识别的D边界独立保留。

每项以实际类型、证明项及完整对象链判断。自动检查只核验注册结构、类型字符串、哈希、公理和依赖，不能机器判断中文/Lean语义等价。
`;
writeFileSync(join(root,'docs/iteration-07/LEAN-PROOF-GAPS.md'),gaps);
const buildPath='evidence/iteration-07/lean/formal-verify-development.log';
const log=readFileSync(join(root,buildPath),'utf8');
assert.ok(log.includes('Exported 444 declarations, including 271 theorems.')||log.includes(`Exported ${audit.declarations.length} declarations, including ${audit.declarations.filter(d=>d.theorem).length} theorems.`));
const validation=`# Iteration07 · Lean验证

## 固定工具链与实际开发构建

Lean与Mathlib均固定4.24.0。工具链来自官方Lean4.24.0 Linux发行包；依赖按lake-manifest固定版本恢复。下载哈希/恢复日志在本轮evidence。项目源码由实际Lake核验，依赖缓存不算新项目证明。

首次07正式开发命令 \`LEAN_NUM_THREADS=2 npm run formal:verify\` 已退出0，日志 \`${buildPath}\`。SixPort在此构建中实际编译，随后导出声明、类型、直接依赖、公理并执行CLI回归。3024个Lake任务包含已恢复依赖及C对象，不能写成3024个新Lean项目模块。项目正式源码文件数为${formalSources().filter(p=>p.endsWith('.lean')).length}（含顶层/Main/Audit）；实际重新编译范围以日志逐项为准。

| 验证 | 首次开发结果 |
| --- | --- |
| Lean固定版本 | 4.24.0 |
| Mathlib固定版本 | v4.24.0 |
| 项目审计 | 444声明，271 theorem；比06新增28声明、20 theorem |
| RII CLI | 8个正反案例通过 |
| 单平滑态 CLI | 9接受、12拒绝 |
| Fox CLI | 9接受、33拒绝 |
| checker SHA-256 | b76fb57df436910d27a3c65cd2bbd418f2ec645ad69b5887953439e923f29b2f |
| 初次开发sourceHash | e4ab87d681bd83875c6bdc19e5fe3bfcfab121094d920e2bfc6e3bf20208c044 |

当前导出审计：${audit.declarations.length}声明/${audit.declarations.filter(d=>d.theorem).length} theorem，源码SHA-256 \`${audit.sourceHash}\`。实际接口增强后的第二次完整命令也已退出0，日志为 \`evidence/iteration-07/lean/formal-verify-layers-development.log\`：470声明/287 theorem，SixPortLayers及顶层实际编译，3027个Lake任务完成；全部公理及原三类CLI回归再次通过。源码哈希为91e10a0a958b825aa3d8986e899080f1ff7667850b51f3a3f6eca35ff043536d，checker字节保持不变。第一轮444/271快照另存development-six-port-audit.json，未用后来的数量改写首轮记录。

公理白名单仅propext、Classical.choice、Quot.sound。Audit遍历全部项目声明拒绝自定义axiom/opaque及含sorry的类型/证明项；正式目录另扫描sorry/admit及自定义axiom/opaque声明；noncomputable定义本身不是禁项，也不被当作逃避证明。有限计算使用Lean内核decide及已证明的连通商桥接，没有调用外部布尔答案代替证明。

## 注册表与自然证明验证边界

新自然补全${completed.length}项、教学分母100不变；完整匹配Lean仍${registry.summary.leanComplete}。结构校验保护所有原数学陈述、除明确Fox术语勘误外的假设、实际类型/位置/哈希以及依赖无环。本轮严格KaTeX、注册表、保留06历史契约和新07边界专项实际20/20通过，日志为 \`evidence/iteration-07/proof-unit-development.log\`。测试可以捕获字符串和结构不一致，不能替代数学语义审查。

## 最终发布与独立解压

本生成器不以日志存在推断成功。最终正式源码/二进制、真实生产浏览器与独立解压重建以 \`docs/iteration-07/VALIDATION.md\` 和所列原始日志为准；开发构建不冒充尚未执行的发布门禁。新RIII模块未改变现有CLI支持范围，静态模块审计与当前输入实际接受回执分别标记。

真人教师/学生试用均为0。
`;
writeFileSync(join(root,'docs/iteration-07/LEAN-VALIDATION.md'),validation);
console.log(`Recorded ${teaching.length} assessments, ${completed.length} natural completions, ${additions.length} technical Lean declarations.`);
