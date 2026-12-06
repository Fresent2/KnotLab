/** Two original finite teaching figures. Recompute from the actual twelve-point
 * drawing; do not use saved expected polynomials or mutate the mathematical cores.
 * The separate Python reviewer reconstructs the crossings and every state.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
assert(process.argv.slice(2).every(a => a === '--check'), 'Only --check is supported.');
const generator = 'scripts/export-knot-history-figures.mjs';
const sha = text => createHash('sha256').update(text).digest('hex');
const xml = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const f = n => Number(n.toFixed(4));
const superscript = s => String(s).split('').map(c => ({ '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' })[c]).join('');
function polynomial(terms, variable = 'A', scale = 1) {
  return [...terms].map(([p, v]) => [p * scale, BigInt(v)]).sort((a, b) => a[0] - b[0])
    .map(([power, value], i) => {
      assert(Number.isInteger(power));
      const absolute = value < 0n ? -value : value;
      const body = power === 0 ? String(absolute) : `${absolute === 1n ? '' : absolute}${variable}${power === 1 ? '' : superscript(power)}`;
      return `${value < 0n ? (i ? ' − ' : '−') : (i ? ' + ' : '')}${body}`;
    }).join('') || '0';
}
const text = (x, y, value, cls = '', extra = '') => `<text x="${x}" y="${y}" class="${cls}" ${extra}>${xml(value)}</text>`;
function svgStart(id, title, description, height) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="${height}" viewBox="0 0 1000 ${height}" role="img" aria-labelledby="${id}-title ${id}-description"><title id="${id}-title">${xml(title)}</title><desc id="${id}-description">${xml(description)}</desc>
<style>text{font:17px system-ui,'Noto Sans CJK SC',sans-serif;fill:#172b3d}.title{font-size:25px;font-weight:700}.sub{font-size:15px;fill:#43576a}.label{font-weight:650}.formula{font:21px 'Noto Sans',system-ui,sans-serif}.small{font-size:14px}.row{font:17px ui-monospace,monospace}.positive{fill:#12647f}.negative{fill:#9c461a}.zero{fill:#74818d}.bg{fill:#fff}.box{fill:#f6f9fb;stroke:#c2cfda}.route{fill:none;stroke:#205f79;stroke-width:5;stroke-linejoin:round;stroke-linecap:round}</style>
<defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 Z" fill="#205f79"/></marker><marker id="span-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M9,1 L1,5 L9,9" fill="none" stroke="#12647f" stroke-width="1.8"/></marker></defs><rect class="bg" width="1000" height="${height}"/>`;
}

const server = await createServer({ root, configFile: false, appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, logLevel: 'error' });
let fixtures, figures;
try {
  const { makeDrawingExample } = await server.ssrLoadModule('/packages/geometry-engine/drawing-examples.ts');
  const { analyzeDrawing, drawingInputKey } = await server.ssrLoadModule('/packages/geometry-engine/drawing.ts');
  const { bracketAndJones } = await server.ssrLoadModule('/packages/polynomial-engine/bracket.ts');
  const base = makeDrawingExample('trefoil');
  const original = analyzeDrawing(base);
  assert(original.projection && original.crossings.length === 3);
  const selected = original.crossings[0];
  const switched = structuredClone(base);
  switched.name = '同一十二点影子：仅切换C1';
  switched.choices[selected.key] = base.choices[selected.key] === selected.first.edgeKey ? selected.second.edgeKey : selected.first.edgeKey;
  const records = [base, switched].map((drawing, index) => {
    const analysis = analyzeDrawing(drawing);
    assert(analysis.projection && analysis.pending.length === 0 && analysis.issues.length === 0);
    const diagram = analysis.projection.diagram;
    return { id: index === 0 ? 'original-trefoil' : 'switch-crossing-c1', drawing, diagram,
      inputKey: drawingInputKey(drawing, diagram), crossings: analysis.crossings,
      bracket: bracketAndJones(diagram) };
  });
  assert.deepEqual(records[0].drawing.components, records[1].drawing.components);
  assert.equal(Object.keys(base.choices).filter(k => base.choices[k] !== switched.choices[k]).length, 1);
  assert.notDeepEqual(records[0].bracket.jones, records[1].bracket.jones);
  const drawPanel = (record, x, label, note) => {
    const points = record.drawing.components[0].points;
    const cx = x + 210, cy = 273, scale = 58;
    const xy = p => [f(cx + scale * p.x), f(cy - scale * p.y)];
    let out = `<g data-input="${record.id}"><rect class="box" x="${x}" y="92" width="430" height="420" rx="14"/>`;
    out += text(x + 20, 124, label, 'label');
    out += text(x + 20, 150, note, 'sub');
    out += `<path class="route" d="M${points.map(p => xy(p).join(',')).join(' L')} Z"/>`;
    for (let i = 0; i < points.length; i++) {
      const [px, py] = xy(points[i]);
      out += `<circle cx="${px}" cy="${py}" r="3.1" fill="#fff" stroke="#205f79" stroke-width="1.4"/>`;
    }
    // These arrows follow the actual stored directed edge. No reversal occurs.
    for (const i of [3, 7, 11]) {
      const a = points[i], b = points[(i + 1) % points.length];
      const p = xy({ x: a.x * .58 + b.x * .42, y: a.y * .58 + b.y * .42 });
      const q = xy({ x: a.x * .43 + b.x * .57, y: a.y * .43 + b.y * .57 });
      out += `<path d="M${p} L${q}" stroke="#205f79" stroke-width="2" marker-end="url(#arrow)" data-directed-edge="${i}"/>`;
    }
    record.crossings.forEach((hit, i) => {
      const over = record.drawing.choices[hit.key] === hit.first.edgeKey ? hit.first : hit.second;
      const norm = Math.hypot(...over.direction), dx = over.direction[0] / norm * 13, dy = -over.direction[1] / norm * 13;
      const px = f(cx + scale * hit.point[0]), py = f(cy - scale * hit.point[1]);
      const path = `M${f(px - dx)},${f(py - dy)} L${f(px + dx)},${f(py + dy)}`;
      out += `<g data-crossing="C${i + 1}" data-over-edge="${xml(over.edgeKey)}"><path d="${path}" stroke="#fff" stroke-width="14" stroke-linecap="round"/><path class="route" d="${path}"/>`;
      if (i === 0) out += `<circle cx="${px}" cy="${py}" r="22" fill="none" stroke="#9c461a" stroke-dasharray="4 3" stroke-width="2"/>`;
      out += text(px + (i === 0 ? 24 : 16), py - 13, `C${i + 1}`, 'small') + '</g>';
    });
    out += text(x + 20, 424, `c(D) = ${record.diagram.crossings.length}；w(D) = ${record.bracket.writhe}`, 'label');
    out += text(x + 20, 457, `V(t) = ${polynomial(record.bracket.jones, 't', -.25)}`, 'formula');
    out += text(x + 20, 489, `〈D〉 = ${polynomial(record.bracket.bracket)}`, 'small');
    return out + '</g>';
  };
  const description1 = '两幅图使用逐字节相同的十二点有向PL影子，只有C1上下穿选择不同；交叉和箭头来自当前输入。Jones不同排除同痕，需要经典不变性；右图Jones等于1并不单独构成一般平凡结判定。切换交叉不是无碰撞变形。';
  const svg1 = svgStart('history-shadow-switch', '图50 · 同一影子为什么还不够？', description1, 605)
    + text(35, 40, '同一影子：只改一个上下穿，结果就会不同', 'title')
    + text(35, 68, '12个坐标点、方向与三处交叉位置相同；虚线圆标出唯一切换的 C1。', 'sub')
    + drawPanel(records[0], 35, '原十二点正三叶', '保留全部原始上下穿选择')
    + drawPanel(records[1], 535, '只切换 C1 的图', '不是镜像：C2、C3 的选择保持原样')
    + text(35, 546, '结论：交叉数相同、影子相同，都不足以推出同一结型。', 'label')
    + text(35, 573, '这里展示两份有限输入的计算；交叉切换不是已认证同痕，V=1也不单独证明一般输入为平凡结。', 'small')
    + '</svg>\n';

  const b = records[0].bracket;
  const degrees = [...new Set(b.states.flatMap(state => state.contribution.map(([degree]) => degree)))].sort((a, b) => a - b);
  const total = new Map(b.bracket), span = Math.max(...total.keys()) - Math.min(...total.keys());
  const description2 = '同一十二点三叶的八个状态，每行显示A/B选择、真实闭合圈数和四个次数上的整数系数。合并后A的1次项相消，支撑为负7、负3、5，跨度12。经典一般跨度上界给交叉数至少3；不是新增Lean证明。';
  let svg2 = svgStart('history-bracket-span', '图51 · 从状态系数读出交叉数下界', description2, 670)
    + text(35, 40, '从八态账本到跨度：新不变量怎样回答旧问题', 'title')
    + text(35, 70, '同一十二点三叶；δ = −A² − A⁻²；每态贡献 = A^(a−b) δ^(圈数−1)。', 'sub')
    + `<rect class="box" x="35" y="92" width="930" height="414" rx="14"/>`
    + text(58, 122, '状态', 'label') + text(175, 122, '圈数', 'label') + text(267, 122, 'a−b', 'label');
  const columnX = degrees.map((_, i) => 425 + i * 145);
  degrees.forEach((degree, i) => { svg2 += text(columnX[i], 122, `A${superscript(degree)}`, 'label', 'text-anchor="middle"'); });
  b.states.forEach((state, row) => {
    const y = 161 + row * 35, values = new Map(state.contribution), choices = state.choices.join('');
    svg2 += `<g data-state="${choices}" data-circles="${state.circles}">` + text(60, y, choices, 'row') + text(196, y, state.circles, 'row', 'text-anchor="middle"') + text(287, y, state.aMinusB, 'row', 'text-anchor="middle"');
    degrees.forEach((degree, i) => {
      const value = BigInt(values.get(degree) ?? '0');
      svg2 += text(columnX[i], y, value > 0n ? `+${value}` : String(value), `row ${value > 0n ? 'positive' : value < 0n ? 'negative' : 'zero'}`, `text-anchor="middle" data-exponent="${degree}" data-coefficient="${value}"`);
    });
    svg2 += '</g>';
  });
  svg2 += '<path d="M52,433 H948" stroke="#a9b9c6"/>' + text(60, 468, '总和', 'label');
  degrees.forEach((degree, i) => {
    const value = BigInt(total.get(degree) ?? '0');
    svg2 += text(columnX[i], 468, value > 0n ? `+${value}` : String(value), `label ${value > 0n ? 'positive' : value < 0n ? 'negative' : 'zero'}`, `text-anchor="middle" data-total-exponent="${degree}" data-total-coefficient="${value}"`);
  });
  svg2 += text(35, 538, `〈D〉 = ${polynomial(b.bracket)}；span_A = 5 − (−7) = ${span}`, 'formula');
  svg2 += text(35, 570, 'writhe校正只平移次数，因此跨度不变。任何连通图 E 都满足 span_A ≤ 4c(E)。', 'sub');
  svg2 += text(35, 603, '所以表示这个结的图有 c(E) ≥ 12/4 = 3；眼前已有3交叉图，得到匹配的上、下界。', 'label');
  svg2 += text(35, 637, '一般上界及约化交替等式引自 Kauffman 1987，pp.400–403；有限账本不替代一般定理。', 'small') + '</svg>\n';
  fixtures = { format: 'KnotLab-history-figure-fixtures', version: 1, iteration: '10', generator,
    source: 'makeDrawingExample("trefoil"), recomputed with the unchanged drawing and bracket engines',
    selectedCrossing: { index: 0, label: 'C1', key: selected.key },
    records, spanLedger: { degrees, stateCount: b.states.length, bracketSpan: span, minimumCrossingLowerBound: span / 4,
      classicalInputs: ['Jones/topological invariance after writhe normalization', 'span_A(bracket) <= 4c for connected diagrams'],
      scope: 'Exact integer state arithmetic on two finite extracted diagrams. Does not prove general diagram extraction or Reidemeister completeness; the independent reviewer reconstructs this finite geometry.' } };
  const source = { kind: 'original', author: 'KnotLab Iteration10', license: 'MIT', referenceIds: ['kauffman-state-models-1987'],
    note: '项目原创程序化SVG；全部坐标与状态账本来自同一十二点输入，未描摹或复制原论文图。独立Python检查器重算有限交点、端口、闭合圈和系数。' };
  figures = [
    { id: 'history-shadow-switch', number: 50, title: '同一影子与一次交叉切换', caption: description1,
      lessonIds: ['read-diagram', 'invariant-test'], theoremIds: ['invariant-separation'],
      path: 'figures/iteration-10/history-shadow-switch.svg', kind: 'computed-diagram', computed: true,
      convention: '数学x右y上，SVG只在显示时翻转y；箭头沿点序。两幅图坐标完全相同，仅C1的上穿边互换。不是全镜像，也不是认证空间变形。', source, width: 1000, height: 605, sha256: sha(svg1), svg: svg1 },
    { id: 'history-bracket-span', number: 51, title: '八态系数、抵消与交叉数下界', caption: description2,
      lessonIds: ['state-sum', 'read-diagram'], theoremIds: ['trefoil-bracket-instance', 'jones-topological-invariance'],
      path: 'figures/iteration-10/history-bracket-span.svg', kind: 'computed-diagram', computed: true,
      convention: '使用当前固定十二点三叶的A/B和单圈1约定；圈数沿全图闭合。表格列出整数系数，不把非零项个数当跨度。跨度推论另调用明确的经典条件。', source, width: 1000, height: 670, sha256: sha(svg2), svg: svg2 },
  ];
} finally { await server.close(); }

const outputs = figures.map(({ path, svg }) => ({ path: `apps/web/public/${path}`, content: svg }));
const catalogue = { version: 1, iteration: 10, generator, fixture: 'data/knowledge/iteration-10/history-figure-fixtures.json',
  independentChecker: 'scripts/check-knot-history-figures.py', figures: figures.map(({ svg, ...record }) => record) };
outputs.push({ path: 'data/knowledge/iteration-10/history-figure-fixtures.json', content: JSON.stringify(fixtures, null, 2) + '\n' },
  { path: 'data/knowledge/iteration-10/history-figure-catalogue.json', content: JSON.stringify(catalogue, null, 2) + '\n' });
for (const { path, content } of outputs) {
  const target = resolve(root, path);
  if (check) assert(existsSync(target) && readFileSync(target).equals(Buffer.from(content)), `Stale or missing history figure: ${path}`);
  else { mkdirSync(dirname(target), { recursive: true }); writeFileSync(target, content); }
}
console.log(JSON.stringify({ mode: check ? 'check' : 'export', figures: 2, inputs: 2, changedCrossings: 1,
  statesPerInput: fixtures.records.map(r => r.bracket.states.length), span: fixtures.spanLedger.bracketSpan,
  catalogue: 'data/knowledge/iteration-10/history-figure-catalogue.json' }));
