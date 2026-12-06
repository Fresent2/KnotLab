/**
 * Standalone exports of the actual React KauffmanLocalFigure SVG generator.
 * No second path generator, screenshot tracing, HTTP listener, or browser is used.
 * Geometry and React useId markers are rendered by the same component as the UI.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import react from '@vitejs/plugin-react';
import { createServer } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const unexpectedArgs = process.argv.slice(2).filter(arg => arg !== '--check');
assert.equal(unexpectedArgs.length, 0, 'Only --check is supported.');
const generator = 'scripts/export-invariant-figures.mjs';
const component = 'apps/web/src/components/InvariantRoutes.tsx';
const modelFile = 'apps/web/src/components/invariant-route-model.ts';
const routeStyleFile = 'apps/web/src/components/invariant-routes.css';
const themeStyleFile = 'apps/web/src/style.css';
const destination = 'apps/web/public/figures/iteration-08';
const catalogPath = 'data/knowledge/iteration-08/figure-catalog.json';
const read = path => readFileSync(resolve(root, path), 'utf8');
const sha = value => createHash('sha256').update(value).digest('hex');
const xml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Reuse the current drawing rules; replace inherited light-theme variables by
// fixed values so the exported SVG has no dependency on the application CSS.
const routeStyle = read(routeStyleFile), themeStyle = read(themeStyleFile);
const lightRoot = themeStyle.match(/:root\s*\{([^}]*)\}/)?.[1];
const routeRoot = routeStyle.match(/\.invariant-routes\s*\{([^}]*)\}/)?.[1];
assert.ok(lightRoot && routeRoot, 'The current light theme and route variables must be available.');
const variables = Object.fromEntries([...`${lightRoot};${routeRoot}`.matchAll(/(--[a-z-]+)\s*:\s*([^;]+);/g)]
  .map(([, name, value]) => [name, value.trim()]));
function fixedCss(value, active = new Set()) {
  return value.replace(/var\((--[a-z-]+)\)/g, (_, name) => {
    assert.ok(Object.hasOwn(variables, name) && !active.has(name), `Unresolved or cyclic CSS variable ${name}`);
    return fixedCss(variables[name], new Set([...active, name]));
  });
}
const drawingSelectors = ['.ir-kauffman-svg .ir-local-disk', '.ir-kauffman-svg .ir-outside',
  '.ir-kauffman-svg .ir-local-strands', '.ir-kauffman-svg .ir-curl-arrows',
  '.ir-kauffman-svg text', '.ir-kauffman-svg .ir-port'];
const drawingRules = drawingSelectors.map(selector => {
  const body = routeStyle.match(new RegExp(`${escapeRegex(selector)}\\s*\\{([^}]*)\\}`))?.[1];
  assert.ok(body, `Missing actual SVG style: ${selector}`);
  return `${selector}{${fixedCss(body)}}`;
});
const standaloneStyle = [
  `.ir-kauffman-svg{color:${fixedCss('var(--ink)')};background:${fixedCss('var(--panel)')};}`,
  ...drawingRules,
].join('\n');
assert.ok(!standaloneStyle.includes('var('), 'Standalone style must not depend on CSS variables.');

const specs = [
  { id: 'kauffman-local-over02', kind: 'over02', oriented: false, title: '二元 Kauffman：对径股 (0,2) 上穿',
    mathematicalMeaning: '原始无向和式中的一种交叉；(0,2) 上穿、(1,3) 下穿。沿指定共同方向取向时符号为正；此无向图本身不附加取向。' },
  { id: 'kauffman-local-over13', kind: 'over13', oriented: false, title: '二元 Kauffman：对径股 (1,3) 上穿',
    mathematicalMeaning: '原始无向和式中的另一种交叉；(1,3) 上穿、(0,2) 下穿。沿指定共同方向取向时符号为负；此无向图本身不附加取向。' },
  { id: 'kauffman-local-zero', kind: 'zero', oriented: false, title: '二元 Kauffman：0 平滑',
    mathematicalMeaning: '盘内配对为 (0,1)、(2,3)，与相同盘外配对闭合后得到一个圆。平滑图不强加原交叉的入出箭头。' },
  { id: 'kauffman-local-infinity', kind: 'infinity', oriented: false, title: '二元 Kauffman：∞ 平滑',
    mathematicalMeaning: '盘内配对为 (0,3)、(1,2)，与相同盘外配对闭合后得到两个圆。平滑图不强加原交叉的入出箭头。' },
  { id: 'kauffman-curl-positive', kind: 'over02', oriented: true, title: '二元 Kauffman：有向正卷曲',
    mathematicalMeaning: '内部沿 2→0、3→1，外部沿 0→3、1→2 形成同一个有向圆；(0,2) 上穿，数学坐标 det(上穿,下穿)>0。所引卷曲律给定 Λ=a，w=1，条件归一化为 a⁻¹a=1。' },
  { id: 'kauffman-curl-negative', kind: 'over13', oriented: true, title: '二元 Kauffman：有向负卷曲',
    mathematicalMeaning: '内部沿 2→0、3→1，外部沿 0→3、1→2 形成同一个有向圆；(1,3) 上穿，数学坐标 det(上穿,下穿)<0。所引卷曲律给定 Λ=a⁻¹，w=−1，条件归一化为 aa⁻¹=1。' },
];

const sources = [generator, component, modelFile, routeStyleFile, themeStyleFile]
  .map(path => ({ path, sha256: sha(read(path)) }));
const outputs = [];
const server = await createServer({ root, configFile: false, plugins: [react()], appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null }, logLevel: 'error' });
try {
  const { KauffmanLocalFigure } = await server.ssrLoadModule(`/${component}`);
  const model = await server.ssrLoadModule(`/${modelFile}`);
  assert.equal(typeof KauffmanLocalFigure, 'function');
  assert.deepEqual(model.KAUFFMAN_PORTS, [[136, 44], [44, 44], [44, 136], [136, 136]]);
  assert.deepEqual(model.KAUFFMAN_OUTSIDE, [[0, 3], [1, 2]]);
  const sharedOutside = [];
  const records = specs.map(spec => {
    const props = { kind: spec.kind, oriented: spec.oriented };
    const markup = renderToStaticMarkup(createElement(KauffmanLocalFigure, props), { identifierPrefix: `${spec.id}-` });
    assert.ok(markup.startsWith('<svg ') && markup.endsWith('</svg>'), 'The exported component must return one SVG.');
    assert.ok(!markup.includes('<script') && !markup.includes('<image'), 'Only the original vector SVG is expected.');
    assert.equal(markup.includes('class="ir-curl-arrows"'), spec.oriented, 'Arrows must match the input props.');
    const outsideMarkup = markup.match(/<g[^>]*data-testid="kauffman-outside"[^>]*>.*?<\/g>/)?.[0];
    assert.ok(outsideMarkup, 'The actual common outside wiring is required.');
    sharedOutside.push(outsideMarkup);
    const localPairingKey = spec.kind.startsWith('over') ? 'crossing' : spec.kind;
    const localPairs = model.KAUFFMAN_LOCAL_PAIRINGS[localPairingKey];
    const closedComponents = model.kauffmanClosedComponentCount(localPairs);
    assert.equal(closedComponents, spec.kind === 'infinity' ? 2 : 1);
    const description = `${spec.title}。${spec.mathematicalMeaning} 此图直接导出自页面的 KauffmanLocalFigure；不代表一般二元多项式计算或几何 Lean 证书。`;
    // Only XML/standalone presentation is added. All paths, markers, port
    // positions, arrows, titles and local crossing gaps remain React output.
    const svg = '<?xml version="1.0" encoding="UTF-8"?>\n'
      + markup.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="720" ')
        .replace(/(<svg[^>]*>)/, `$1<desc>${xml(description)}</desc><style>${standaloneStyle}</style>`) + '\n';
    const path = `${destination}/${spec.id}.svg`;
    outputs.push({ path, content: svg });
    return {
      id: spec.id, title: spec.title, input: props,
      path: `figures/iteration-08/${spec.id}.svg`, width: 720, height: 720, viewBox: [0, 0, 180, 180],
      portCoordinates: model.KAUFFMAN_PORTS, outsidePairs: model.KAUFFMAN_OUTSIDE,
      insidePairs: localPairs, closedComponents,
      crossingOverPair: spec.kind === 'over02' ? [0, 2] : spec.kind === 'over13' ? [1, 3] : null,
      orientation: spec.oriented ? { inside: [[2, 0], [3, 1]], outside: [[0, 3], [1, 2]],
        sign: spec.kind === 'over02' ? 1 : -1 } : null,
      mathematicalMeaning: spec.mathematicalMeaning,
      generator: { script: generator, component, export: 'KauffmanLocalFigure', renderer: 'react-dom/server.renderToStaticMarkup' },
      source: { kind: 'original', author: 'KnotLab Iteration08', license: 'MIT', referenceIds: ['kauffman-regular-isotopy-1990'],
        note: 'The original project component creates every path; no source figure or screenshot is traced.' },
      scope: '固定四端口教学闭合例。配对和箭头来自同一页面生成器；不构造任意图的二元 Kauffman 多项式，也不提供当前输入的二元 Lean 证书。',
      reactSvgSha256: sha(markup), sha256: sha(svg),
    };
  });
  assert.ok(sharedOutside.every(markup => markup === sharedOutside[0]), 'Every exported panel must have byte-identical outside wiring.');
  const catalog = {
    format: 'KnotLab-invariant-figure-catalog', version: 1,
    generator, rendering: 'Vite SSR loads the actual React component; rendering adds only standalone XML, dimensions, description and fixed light-theme drawing CSS.',
    sourceFiles: sources,
    convention: { ports: '0 NE, 1 NW, 2 SW, 3 SE; counterclockwise in the mathematical plane, with SVG y reversed.',
      outsidePairs: model.KAUFFMAN_OUTSIDE,
      crossingDirectionsWhenOriented: [[2, 0], [3, 1]],
      crossingSign: 'det(v_over,v_under) in the mathematical plane; signs apply only after the stated directions are supplied.',
      relation: 'Λ₊+Λ₋=z(Λ₀+Λ∞); this is the original sum convention, not the Dubrovnik difference convention.',
      normalization: 'F=a^(−w)Λ, with explicit positive/negative curl laws for the coefficient examples.' },
    structuralReview: { count: records.length, unoriented: records.filter(r => !r.input.oriented).length,
      oriented: records.filter(r => r.input.oriented).length, identicalOutsideMarkup: true,
      arrowsOnlyWhenOriented: true, closureCounts: { crossing: 1, zero: 1, infinity: 2 },
      independentMathReview: 'evidence/iteration-08/lean/route-math-finite-checks.json',
      limits: 'These structural and finite-example checks do not prove a general geometric invariant or automatic natural-language/Lean semantic equivalence.' },
    figures: records,
  };
  outputs.push({ path: catalogPath, content: JSON.stringify(catalog, null, 2) + '\n' });
} finally {
  await server.close();
}

const mismatches = [];
for (const { path, content } of outputs) {
  const target = resolve(root, path);
  if (check) {
    if (!existsSync(target) || !readFileSync(target).equals(Buffer.from(content))) mismatches.push(path);
  } else {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
}
assert.equal(mismatches.length, 0, `Stale or missing exported figure bytes: ${mismatches.join(', ')}`);
console.log(JSON.stringify({ mode: check ? 'check' : 'export', figures: specs.length, unoriented: 4, oriented: 2,
  catalog: catalogPath, identicalOutsideWiring: true, exactByteComparison: check }));
