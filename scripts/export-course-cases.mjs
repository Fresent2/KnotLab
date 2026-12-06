import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', configFile: false });
try {
  const [{ diagramFromBraid, pdCode }, { bracketAndJones }, { foxAlexanderOfDiagram }, { alexanderOfBraid }, { Laurent }] = await Promise.all([
    server.ssrLoadModule('/packages/diagram-engine/diagram.ts'),server.ssrLoadModule('/packages/polynomial-engine/bracket.ts'),
    server.ssrLoadModule('/packages/polynomial-engine/fox-alexander.ts'),server.ssrLoadModule('/packages/polynomial-engine/alexander.ts'),server.ssrLoadModule('/packages/math-core/laurent.ts')]);
  const library = JSON.parse(readFileSync('data/knots/library.json', 'utf8'));
  const references = JSON.parse(readFileSync('data/knots/references.json', 'utf8'));
  const definitions=[
    {id:'unknot',preset:'unknot',title:'平凡结：从空白到第一个完整计算',drawExample:'unknot',lesson:'read-diagram',question:'没有交叉，为什么并不是没有数学数据？',prediction:'画一个不自交的闭合多边形，预测分支数1、Jones=1、Alexander=1。',conclusion:'唯一空状态仍有一个圈；一生成元无关系的群是ℤ；空矩阵行列式是1。0手术与∞填充继续展示同一个对象的用途。'},
    {id:'trefoil',preset:'trefoil',title:'正三叶结：八态与三条经线关系',drawExample:'trefoil',lesson:'fox-alexander-matrix',question:'能否从同一张图解释两个不同多项式的每个系数？',prediction:'先独立求8个平滑态，再逐字Fox微分；预期V=t+t³−t⁴，Δ=t⁻¹−1+t。',conclusion:'一般追踪器的x₁,x₂,x₃与旧预设x,y,z通过x=x₁、y=x₃、z=x₂对应。矩阵由真实关系生成，标签变化不改变规范值。'},
    {id:'mirror-trefoil',preset:'trefoil-mirror',title:'镜像三叶结：一个能分辨、一个不能',drawExample:'mirror-trefoil',lesson:'mirror-jones',question:'翻转所有上下穿，哪些中间数据会改变？',prediction:'预测writhe变号、A/B配对互换、Jones变量取逆；对称Alexander保持相同。',conclusion:'Jones不同给出本例的手性反证；Alexander相同只说明这个不变量在此处不能区分，不能推出结等价。'},
    {id:'figure-eight',preset:'figure-eight',title:'八字结：十六态与三条计算路线',drawExample:'figure-eight',lesson:'alex-minor',question:'Fox、Burau的原始余子式不同，为什么不矛盾？',prediction:'预测V=t²−t+1−t⁻¹+t⁻²，Δ=3−t−t⁻¹。分别核对当前图的4个交叉、16态和Fox矩阵。',conclusion:'Fox与Burau规范结果一致。另给固定Seifert矩阵的纸笔行列式；从任意图构造Seifert曲面的通用算法仍未实现。'},
    {id:'cinquefoil',preset:'cinquefoil',title:'T(2,5)：把方法带到五个交叉',drawExample:'cinquefoil',lesson:'state-sum',question:'五个交叉为什么要列32态，而不是按五种情况猜值？',prediction:'先按已验证的正二股闭辫σ₁⁵复算；这是固定闭辫案例，不声称通用连通和构造已经实现。',conclusion:'本例有32态，Alexander规范值为t⁻²−t⁻¹+1−t+t²；更多交叉增加的是状态数，数学约定保持不变。'}];
  const cases=definitions.map(definition=>{
    const preset=library.find(p=>p.id===definition.preset);const diagram=diagramFromBraid(preset.braid);const bracket=bracketAndJones(diagram);const fox=foxAlexanderOfDiagram(diagram);const burau=alexanderOfBraid(preset.braid);
    const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    if(!same(bracket.jones,references[preset.id].jonesA)||!same(fox.normalized,references[preset.id].alexanderT)||!same(fox.normalized,burau.normalized))throw Error('Independent stored-reference mismatch: '+preset.id);
    const tex=(p,v='t',n=1,d=1)=>Laurent.fromJSON(p).toLatex(v,n,d);
    return {...definition,braid:preset.braid,reference:references[preset.id],diagram,pd:pdCode(diagram),states:bracket.states.map(s=>({...s,contributionLatex:tex(s.contribution,'A')})),bracketLatex:tex(bracket.bracket,'A'),writhe:bracket.writhe,normalizationLatex:tex(bracket.normalization,'A'),jonesLatex:tex(bracket.jones,'t',-1,4),fox:{presentationLatex:fox.presentation.presentationLatex,relations:fox.presentation.relations,derivatives:fox.derivatives,matrix:fox.matrix,matrixLatex:'\\begin{pmatrix}'+fox.matrix.map(row=>row.map(x=>tex(x)).join('&')).join('\\\\')+'\\end{pmatrix}',deletedRow:fox.deletedRow,deletedColumn:fox.deletedColumn,minor:fox.minor,minorLatex:fox.minor.length?'\\begin{pmatrix}'+fox.minor.map(row=>row.map(x=>tex(x)).join('&')).join('\\\\')+'\\end{pmatrix}':'\\varnothing',raw:fox.raw,rawLatex:tex(fox.raw),normalized:fox.normalized,normalizedLatex:tex(fox.normalized),shift:fox.shift,sign:fox.sign,determinant:fox.determinant},burau:{rawLatex:tex(burau.raw),normalizedLatex:tex(burau.normalized),minor:burau.minor},verification:'实际通用图态和与Fox计算；Fox/Burau独立实现交叉一致；另与既有文献固定参考数据比较。不是新的实时Lean证书。'};
  });
  writeFileSync('data/knowledge/case-studies.json',JSON.stringify({version:1,cases},null,2)+'\n');
  console.log(JSON.stringify(cases.map(c=>({id:c.id,states:c.states.length,jones:c.jonesLatex,foxRaw:c.fox.rawLatex,alexander:c.fox.normalizedLatex}))));
} finally { await server.close(); }
