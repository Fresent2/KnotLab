/** Recompute the spatial casebook from xyz polygons. --check performs a deterministic freshness check. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const checkOnly = process.argv.includes('--check');
const server = await createServer({ root, configFile: false, server: { middlewareMode: true }, appType: 'custom' });
try {
  const [{ SPATIAL_EXAMPLES, makeSpatialExample }, { analyzeSpatialKnot, spatialFile, spatialInputKey },
    { drawingInputKey }, { calculateDrawing }, { pdCode, countCircles, diagramFromBraid, writhe },
    { seifertOfDiagram }, { crossingSign }, { bracketAndJones }, { alexanderOfBraid }, { Laurent }] = await Promise.all([
    server.ssrLoadModule('/packages/geometry-engine/spatial-examples.ts'),
    server.ssrLoadModule('/packages/geometry-engine/spatial.ts'),
    server.ssrLoadModule('/packages/geometry-engine/drawing.ts'),
    server.ssrLoadModule('/packages/polynomial-engine/drawing-calculation.ts'),
    server.ssrLoadModule('/packages/diagram-engine/diagram.ts'),
    server.ssrLoadModule('/packages/diagram-engine/seifert.ts'),
    server.ssrLoadModule('/packages/knot-model/diagram.ts'),
    server.ssrLoadModule('/packages/polynomial-engine/bracket.ts'),
    server.ssrLoadModule('/packages/polynomial-engine/alexander.ts'),
    server.ssrLoadModule('/packages/math-core/laurent.ts'),
  ]);
  const references = JSON.parse(readFileSync(new URL('../data/knots/references.json', import.meta.url), 'utf8'));
  const referenceBraids = {
    unknot: { strands: 1, word: [] }, trefoil: { strands: 2, word: [1, 1, 1] },
    'mirror-trefoil': { strands: 2, word: [-1, -1, -1] }, 'figure-eight': { strands: 3, word: [1, -2, 1, -2] },
    cinquefoil: { strands: 2, word: [1, 1, 1, 1, 1] }, hopf: { strands: 2, word: [1, 1] },
    unlink: { strands: 2, word: [] }, 'trefoil-and-circle': { strands: 3, word: [1, 1, 1] },
  };
  function extract(model) {
    const analysis = analyzeSpatialKnot(model);
    assert.ok(analysis.geometry.valid, analysis.geometry.issues.join(' '));
    assert.ok(analysis.projection, analysis.projectionIssues.join(' '));
    assert.ok(analysis.drawing, analysis.calculationIssues.join(' '));
    const projection = analysis.projection;
    const result = calculateDrawing(analysis.drawing, drawingInputKey(analysis.drawing, projection.diagram));
    return { projection: model.projection, basis: analysis.basis, inputKey: spatialInputKey(model),
      pointCount: analysis.geometry.pointCount, componentCount: countCircles(projection.diagram),
      crossings: projection.crossings.map((c, i) => ({ ...c, sign: crossingSign(projection.diagram.crossings[i]), depthDifference: c.over.depth - c.under.depth })),
      diagram: projection.diagram, pd: pdCode(projection.diagram), linkingNumbers: analysis.linkingNumbers,
      componentDistances: analysis.geometry.componentDistances,
      result, seifert: seifertOfDiagram(projection.diagram) };
  }
  const cases = SPATIAL_EXAMPLES.map(example => {
    const model = makeSpatialExample(example.id), computed = extract(model);
    const referenceId = example.id === 'mirror-trefoil' ? 'trefoil-mirror' : example.id;
    const reference = references[referenceId];
    if (reference) {
      assert.deepEqual(computed.result.bracket.jones, reference.jonesA, `${example.id}: stored Jones reference`);
      if (computed.result.alexander) assert.deepEqual(computed.result.alexander.normalized, reference.alexanderT, `${example.id}: stored Alexander reference`);
    }
    const braid = referenceBraids[example.id], braidDiagram = diagramFromBraid(braid), braidResult = bracketAndJones(braidDiagram), burau = alexanderOfBraid(braid);
    assert.deepEqual(computed.result.bracket.jones, braidResult.jones, `${example.id}: independent braid Diagram Jones`);
    if (computed.result.alexander) assert.deepEqual(computed.result.alexander.normalized, burau.normalized, `${example.id}: independent Burau Alexander`);
    return { ...example, modelFile: `${example.id}.json`, model: spatialFile(model), ...computed,
      independentComparison: { scope: 'Only these identified, unchanged spatial presets; equality of finite invariants does not prove general ambient isotopy.',
        braid, jones: braidResult.jones, burauNormalized: burau.normalized, jonesAgrees: true,
        alexanderAgrees: computed.result.alexander ? true : null }, reference: reference ?? null };
  });
  const trefoil = makeSpatialExample('trefoil'), fixedCoordinates = JSON.stringify(trefoil.components);
  const anglePairs = [[0, 90], [17, 75], [31, 58], [48, 27], [71, 11], [99, 36], [137, 19], [190, -43], [233, 61], [310, -28]];
  const multipleProjections = anglePairs.map(([azimuth, elevation]) => {
    trefoil.projection = { azimuth, elevation, locked: true };
    const computed = extract(trefoil);
    assert.equal(JSON.stringify(trefoil.components), fixedCoordinates, 'multiple projections preserve every xyz coordinate');
    assert.deepEqual(computed.result.bracket.jones, references.trefoil.jonesA, 'view-independent Jones');
    assert.deepEqual(computed.result.alexander.normalized, references.trefoil.alexanderT, 'view-independent Alexander');
    return computed;
  });
  assert.ok(new Set(multipleProjections.map(x => x.diagram.crossings.length)).size > 1, 'crossing counts really vary');
  assert.ok(new Set(multipleProjections.map(x => writhe(x.diagram))).size > 1, 'writhe really varies');
  const paths = ['scripts/export-spatial-casebook.mjs', 'data/knots/references.json'];
  for (const directory of ['geometry-engine', 'knot-model', 'diagram-engine', 'math-core', 'polynomial-engine', 'surgery-engine'])
    paths.push(...readdirSync(new URL(`../packages/${directory}/`, import.meta.url)).filter(name => name.endsWith('.ts')).map(name => `packages/${directory}/${name}`));
  const sourceFingerprints = Object.fromEntries(paths.sort().map(path => [path, createHash('sha256').update(readFileSync(new URL('../' + path, import.meta.url))).digest('hex')]));
  const output = { format: 'knotlab-spatial-casebook', version: 1,
    provenance: 'Deterministically generated by scripts/export-spatial-casebook.mjs from actual xyz polygons and unchanged exact kernels; no saved polynomial is trusted as a computation.',
    conventions: 'u cross v = n; observer at +n; larger depth over; det(over tangent,under tangent)>0 positive; A=t^(-1/4); normalized knot Alexander symmetric and Delta(1)=1.',
    sourceFingerprints, cases, multipleProjections: { exampleId: 'trefoil', fixedComponents: trefoil.components, results: multipleProjections },
    scope: { geometryProof: 'floating-point separated PL embedding checks', exactAlgebra: 'BigInt Laurent state sum and Fox determinant',
      ambientIsotopyProof: false, geometryLeanProof: false, generalLinkAlexander: false, generalSeifertMatrix: false } };
  const encode = value => JSON.stringify(value, null, 2) + '\n';
  const writeOrCheck = (relative, text) => {
    const path = new URL('../' + relative, import.meta.url);
    if (checkOnly) assert.equal(readFileSync(path, 'utf8'), text, `stale spatial export: ${relative}`);
    else { mkdirSync(new URL('.', path), { recursive: true }); writeFileSync(path, text); }
  };
  writeOrCheck('data/spatial/casebook.json', encode(output));
  for (const entry of cases) writeOrCheck(`data/spatial/${entry.modelFile}`, encode(entry.model));
  const tex = (terms, variable = 't', scale = 1, denominator = 1) => Laurent.fromJSON(terms).toLatex(variable, scale, denominator);
  const lines = [
    '# 从真实空间曲线出发的综合案例册 · Iteration 06', '',
    '本册和 `data/spatial/casebook.json` 由 `node scripts/export-spatial-casebook.mjs` 从实际 xyz 控制点重新提取投影，再调用现有精确算法生成。`--check` 模式重算并核对每个字节，拒绝陈旧案例。每份 JSON 都可从三维工作台的导入按钮打开。', '',
    '## 八份可编辑空间对象', '',
    '| 案例 | 空间点 | 分支 | 默认交叉 | Writhe | Jones | 单结 Alexander |', '|---|---:|---:|---:|---:|---|---|',
    ...cases.map(c => `| ${c.name} | ${c.pointCount} | ${c.componentCount} | ${c.diagram.crossings.length} | ${c.result.bracket.writhe} | $${tex(c.result.bracket.jones, 't', -1, 4)}$ | ${c.result.alexander ? '$' + tex(c.result.alexander.normalized) + '$' : '一般多分支不适用'} |`), '',
    '所有对象的控制点本身都可以编辑。八字与T(2,5)由已有闭辫空间嵌入生成后保存为普通空间点列；这两个样例没有禁用自由编辑。三叶使用单独的三维参数采样折线，Hopf使用位于两个平面的多边形环。', '',
    '## 1. 从空白空间圆到平凡结', '',
    '在工作平面上逐点绘制闭合多边形；添加或改变某个控制点的真实Z坐标。检查空间状态，再运行两个多项式。一个无交叉分支对应一个生成元、无关系，群为无限循环群；唯一空状态仍有一个圆，bracket和Jones均为1，Alexander的空余子式行列式为1。Seifert圈带只有一个圆盘，Euler特征为1、构造亏格为0。', '',
    '这个实验只验证当前有限对象。课程中的零手术和无穷斜率填充另依赖外部、经纬线与Dehn填充定义；三维曲线编辑器没有自动重建填充后三维流形。', '',
    '## 2. 正三叶结的同一条计算链', '',
    '入口 `#spatial?example=trefoil`。先选一个交叉，观察实际两条空间边与深度差；然后依次查看PD、全部八个平滑态、Wirtinger生成弧、Fox前缀微分、矩阵、余子式与规范值。JSON案例册保存全部中间项。', '',
  ];
  const trefoilCase = cases.find(c => c.id === 'trefoil');
  lines.push('| 状态 | 圈数 | $a-b$ | 贡献 |', '|---|---:|---:|---|',
    ...trefoilCase.result.bracket.states.map(s => `| ${s.choices.join('')} | ${s.circles} | ${s.aMinusB} | $${tex(s.contribution, 'A')}$ |`), '',
    '$$' + trefoilCase.result.alexander.presentation.presentationLatex + '$$', '',
    '$$J=' + '\\begin{pmatrix}' + trefoilCase.result.alexander.matrix.map(row => row.map(entry => tex(entry)).join('&')).join('\\\\') + '\\end{pmatrix}.$$', '',
    '这里的生成元标签来自当前投影实际下穿追踪，不假定与其他讲义的x、y、z命名相同。默认删最后关系行与最后生成元列，原始余子式是 $' + tex(trefoilCase.result.alexander.raw) + '$，规范值是 $' + tex(trefoilCase.result.alexander.normalized) + '$。', '',
    '## 3. 固定空间三叶结，比较十个投影', '',
    '以下十行使用逐字节相同的空间点列；只改变正交投影方向。', '',
    '| 方位 / 仰角 | 交叉数 | Writhe | Bracket | Jones | Alexander |', '|---|---:|---:|---|---|---|',
    ...multipleProjections.map(p => `| ${p.projection.azimuth}° / ${p.projection.elevation}° | ${p.diagram.crossings.length} | ${p.result.bracket.writhe} | $${tex(p.result.bracket.bracket, 'A')}$ | $${tex(p.result.bracket.jones, 't', -1, 4)}$ | $${tex(p.result.alexander.normalized)}$ |`), '',
    '交叉数、writhe和bracket实际改变，两个规范不变量一致。所有PD也保存在JSON中。从背面观察使用同一个右手正交基约定，因此没有自动取镜像。有限次实验一致不是一般定理的证明；一般结论必须连接Reidemeister定理及归一化不变性的证明。', '',
    '## 4. 镜像、八字及T(2,5)', '',
    '空间镜像对三叶的全部Z坐标取负。它改变真实嵌入；当前Jones按变量反演，与只旋转相机不同。八字默认有四个交叉与16个状态，T(2,5)有五个交叉与32个状态；实际Fox结果还与独立Burau实现核对。通用Seifert矩阵仍未实现，已有固定矩阵的手算案例须按自身来源及基约定阅读。', '',
    '## 5. Hopf与分裂双环', '',
    'Hopf的默认正则投影有两个正混合交叉，链接数为+1；无链接双环的链接数为0。逐对空间最小距离在案例数据中保存，来自有限空间线段距离计算。反转一个分支的方向会反转链接数；有向链环Jones的writhe归一化也随方向约定变化。', '',
    '多分支空间对象仍能计算Jones、bracket、PD、Seifert圈带和逐对链接数。这里没有把单结Fox余子式算法套用于一般链环，也没有将零链接数解释成分裂性判定。Hopf带标架(2,2)的手术同调例继续使用原手术实验的明确整数链接矩阵。', '',
    '## 6. 从纽结继续学习流形', '',
    '以平凡结、三叶和Hopf对应课程进入管状邻域、边界环面、经纬线、填充斜率、基本群及第一同调。空间对象、外部、填充流形是不同对象，当前实验分别展示已支持的步骤，不把一个管道渲染冒充流形重建。', '',
    '## 验证范围', '',
    '参考Jones与Alexander值继承 `data/knots/references.json` 的实际核读记录；JSON中同时保留参考闭辫及独立Burau计算。几何检查是浮点数值检查，精确代数使用BigInt Laurent整数系数。这些数据不是新的Lean几何证书。当前Fox证书只核验从当前投影产生的有界计算主张。', '',
    '模型/算法源码指纹与所有结果同存于案例册；导入模型时忽略历史结果，并重新检查当前空间几何和投影。真人教学参与人数仍为0。', '',
  );
  writeOrCheck('docs/iteration-06/SPATIAL-CASEBOOK.md', lines.join('\n'));
  console.log(JSON.stringify({ mode: checkOnly ? 'checked' : 'exported', spatialCases: cases.length, trefoilProjections: multipleProjections.length,
    defaultCrossings: cases.map(c => [c.id, c.diagram.crossings.length]), variedCrossings: [...new Set(multipleProjections.map(p => p.diagram.crossings.length))],
    variedWrithe: [...new Set(multipleProjections.map(p => p.result.bracket.writhe))], exactReferencesAndBurau: 'passed' }));
} finally { await server.close(); }
