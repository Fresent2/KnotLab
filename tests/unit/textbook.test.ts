import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import katex from 'katex';
import { lessons } from '../../packages/knowledge-engine/curriculum';
import { prerequisiteRoute } from '../../packages/knowledge-engine/learning-routes';
import { experimentsForNode, experimentNavigation } from '../../packages/knowledge-engine/experiment-navigation';
import { knowledge } from '../../packages/knowledge-engine/knowledge';
import { theoremFor } from '../../packages/knowledge-engine/theorems';
import { readingTokens } from '../../packages/knowledge-engine/reading-math';
import { assertPlanarDiagram, pdCode, traceSmoothingCircles } from '../../packages/diagram-engine/diagram';
import { seifertOfDiagram } from '../../packages/diagram-engine/seifert';
import { bracketAndJones } from '../../packages/polynomial-engine/bracket';
import { wirtingerOfDiagram } from '../../packages/surgery-engine/diagram-wirtinger';
import { foxAlexanderOfDiagram } from '../../packages/polynomial-engine/fox-alexander';
import { Laurent, type LaurentJSON } from '../../packages/math-core/laurent';
import type { Diagram } from '../../packages/knot-model/diagram';
import paths from '../../data/knowledge/learning-paths.json';
import sources from '../../data/knowledge/sources.json';
import catalogue from '../../data/knowledge/textbook-figures.json';
import fixtures from '../../data/knowledge/iteration-06/figure-fixtures.json';
import audit from '../../data/knowledge/iteration-06/textbook-audit.json';
import currentAudit from '../../data/knowledge/iteration-07/textbook-audit.json';
import retainedAudit from '../../evidence/iteration-08/research/curriculum-audit.json';
import study from '../../data/knowledge/spatial-learning-cases.json';
import spatial from '../../data/spatial/casebook.json';

const sha = (text: string) => createHash('sha256').update(text).digest('hex');
const polynomial = (value: unknown) => Laurent.fromJSON(value as LaurentJSON);
const byLesson = new Map(lessons.map(item => [item.id, item]));
const fixtureDiagram = (value: unknown): Diagram => { const diagram = value as Diagram; assertPlanarDiagram(diagram); return diagram; };

describe('textbook content, exact figures and navigable mathematical goals', () => {
  test('retains the 38 lesson IDs and gives every deepened core a continuous chapter and four detailed exercise kinds', () => {
    expect(new Set(audit.preservedLessons)).toEqual(new Set(lessons.map(item => item.id)));
    expect(lessons).toHaveLength(38);
    expect(audit.coreLessons).toHaveLength(12);
    expect(audit.sectionCount).toBe(currentAudit.baselineSectionCount);
    const retainedSections = new Set(retainedAudit.baselineLessons.flatMap(item => item.sectionIds));
    const retainedQuestions = new Set(retainedAudit.baselineLessons.flatMap(item => item.exerciseQuestions));
    expect(audit.sectionCount + currentAudit.newSectionCount).toBe(retainedAudit.baselineSectionCount);
    expect(retainedAudit.baselineSectionCount).toBe(lessons.reduce((n, item) => n + item.sections!.filter(section => retainedSections.has(section.id)).length, 0));
    expect(audit.exercises).toBe(currentAudit.baselineExercises);
    expect(audit.exercises + currentAudit.newExercises).toBe(retainedAudit.baselineExercises);
    expect(retainedAudit.baselineExercises).toBe(lessons.reduce((n, item) => n + item.exercises!.filter(exercise => retainedQuestions.has(exercise.question)).length, 0));
    for (const id of audit.coreLessons) {
      const lesson = byLesson.get(id)!;
      expect(lesson.body.length, id).toBeGreaterThan(90);
      expect(lesson.sections!.filter(section => section.id.startsWith('iteration06-')).length, id).toBeGreaterThanOrEqual(5);
      expect(lesson.sections!.some(section => section.kind === 'definition'), id).toBe(true);
      expect(lesson.sections!.some(section => section.kind === 'proof'), id).toBe(true);
      expect(lesson.workedExample!.steps.length, id).toBeGreaterThanOrEqual(3);
      expect(lesson.pitfall?.length, id).toBeGreaterThanOrEqual(1);
      for (const kind of ['基础题', '计算题', '证明题', '综合题']) {
        const deep = lesson.exercises!.filter(item => item.question.startsWith(kind + '：') && item.answer.length >= 95);
        expect(deep.length, `${id}/${kind}`).toBeGreaterThanOrEqual(1);
        expect(deep.every(item => item.hint.length > 10), `${id}/${kind}/hint`).toBe(true);
      }
    }
  });

  test('question routes are real prerequisite closures and do not add unrelated advanced branches', () => {
    const requirements = paths.lessonPrerequisites as Record<string, string[]>;
    for (const goal of paths.goals) {
      const route = prerequisiteRoute(goal.targets), set = new Set(route);
      for (const id of route) for (const needed of requirements[id]) {
        expect(set.has(needed), `${goal.id}: ${id} needs ${needed}`).toBe(true);
        expect(route.indexOf(needed)).toBeLessThan(route.indexOf(id));
      }
      for (const target of goal.targets) expect(set.has(target)).toBe(true);
      // Every included lesson must itself be a target or lie on an actual path to one.
      const used = (id: string, target: string): boolean => id === target || requirements[target].some(dep => used(id, dep));
      for (const id of route) expect(goal.targets.some(target => used(id, target)), `${goal.id}/${id}`).toBe(true);
    }
    const alexander = prerequisiteRoute(['fox-alexander-matrix']);
    for (const id of ['loops-and-gluing', 'exterior-peripheral', 'diagram-wirtinger', 'alexander-module', 'fox-calculus']) expect(alexander).toContain(id);
    for (const id of ['jones-variable', 'framed-link-homology']) expect(alexander).not.toContain(id);
    expect(prerequisiteRoute(['read-diagram', 'crossing-arrows'])).toEqual(['read-diagram', 'crossing-arrows']);
    expect(() => prerequisiteRoute(['missing-course'])).toThrow('未知课程');
  });

  test('all original SVGs have current hashes, actual captions, valid teaching references and a rendered course or history use', () => {
    const ids = new Set(catalogue.figures.map(figure => figure.id));
    expect(ids.size).toBe(catalogue.figures.length);
    const history = JSON.parse(readFileSync('data/knowledge/iteration-10/knot-history.json', 'utf8')) as { milestones: { figureIds: string[] }[] };
    const used = new Set([...lessons.flatMap(lesson => lesson.sections!.flatMap(section => section.figures ?? [])), ...history.milestones.flatMap(item => item.figureIds)]);
    for (const figure of catalogue.figures) {
      const text = readFileSync(`apps/web/public/${figure.path}`, 'utf8');
      expect(sha(text), figure.id).toBe(figure.sha256);
      expect(text).toContain(`viewBox="0 0 ${figure.width} ${figure.height}"`);
      expect(text).toContain(`<title id="${figure.id}-title">`);
      expect(figure.source.kind).toBe('original');
      expect(figure.caption.length, figure.id).toBeGreaterThan(30);
      expect(used.has(figure.id) || figure.id === 'link-comparison', `unused figure ${figure.id}`).toBe(true);
      for (const sourceId of figure.source.referenceIds) expect(sources.find(source => source.id === sourceId)?.readStatus, `${figure.id}/${sourceId}`).toBe('read');
      for (const id of figure.lessonIds) expect(byLesson.has(id), `${figure.id}/${id}`).toBe(true);
      for (const id of figure.theoremIds) expect(theoremFor(id), `${figure.id}/${id}`).toBeDefined();
    }
    for (const id of used) expect(ids.has(id), id).toBe(true);
    expect(catalogue.figures.filter(figure => figure.computed && figure.path.startsWith('figures/iteration-06/')).map(figure => figure.id).sort()).toEqual(Object.keys(fixtures).sort());
  });

  test('the eight drawn trefoil smoothings trace every real arc once and reproduce all displayed Laurent contributions', () => {
    const data = fixtures['smoothing-states-trefoil'], diagram = fixtureDiagram(data.diagram);
    const calculation = bracketAndJones(diagram);
    expect(data.states).toEqual(calculation.states);
    expect(data.states).toHaveLength(8);
    expect(data.states.map(state => state.circles)).toEqual([2, 1, 1, 2, 1, 2, 2, 3]);
    for (const state of calculation.states) {
      const trace = traceSmoothingCircles(diagram, state.choices);
      expect(trace.circles.length + trace.isolatedCircles).toBe(state.circles);
      expect(trace.circles.flat().map(step => step.arc).sort((a, b) => a - b)).toEqual(diagram.arcs.map((_, index) => index));
    }
    expect(polynomial(calculation.bracket).toLatex('A')).toBe('-A^{5}-A^{-3}+A^{-7}');
    expect(polynomial(calculation.jones).toLatex('t', -1, 4)).toBe('t+t^{3}-t^{4}');
  });

  test('figure captions and mathematical conventions use explicit valid LaTeX outside their SVG drawings', () => {
    const rawMath = /\b[A-Za-z](?:\^|_[A-Za-z])|[A-Za-zα-ωℤ][⁰¹²³⁴⁵⁶⁷⁸⁹⁻₀₁₂₃₄₅₆₇₈₉]/u;
    for (const figure of catalogue.figures) for (const value of [figure.caption, figure.convention]) {
      for (const token of readingTokens(value)) {
        if (token.kind === 'math') expect(() => katex.renderToString(token.value, { displayMode: token.block, throwOnError: true, strict: 'error', trust: false }), figure.id).not.toThrow();
        else if (token.kind === 'text') expect(rawMath.test(token.value), `${figure.id}: ${token.value}`).toBe(false);
      }
    }
  });

  test('geometric labels, Wirtinger relation and Fox row use the same actual trefoil indexing', () => {
    const data = fixtures['trefoil-generators'], diagram = fixtureDiagram(data.diagram);
    const presentation = wirtingerOfDiagram(diagram);
    expect(data.presentation).toEqual(presentation);
    expect(presentation.relations[0]).toMatchObject({ over: 2, underIn: 1, underOut: 0, exponent: 1 });
    expect(presentation.relations[0].wordLatex).toBe('x_{3}x_{2}x_{3}^{-1}x_{1}^{-1}');
    expect(foxAlexanderOfDiagram(diagram).matrix[0].map(cell => polynomial(cell).toLatex('t'))).toEqual(['-1', 't', '1-t']);
    expect(byLesson.get('diagram-wirtinger')!.workedExample!.steps[1].text).toContain('(z,y,x)');
    expect(byLesson.get('alexander-module')!.workedExample!.steps[2].formula).toBe('(-1,t,1-t)=-b_1+tb_2');
    expect(fixtures['pd-encoding'].pd).toEqual(pdCode(fixtureDiagram(fixtures['pd-encoding'].diagram)));
  });

  test('the actual Seifert chain basis closes with the stated edge directions, separately from crossing signs', () => {
    const data = fixtures['seifert-cycle-basis'];
    const computed = seifertOfDiagram(fixtureDiagram(data.diagram));
    expect(data.seifert).toEqual(computed);
    expect(computed.circles).toHaveLength(2);
    expect(computed.bands.map(band => band.circles)).toEqual([[1, 0], [1, 0], [0, 1]]);
    expect(computed.euler).toBe(-1);
    expect(computed.genus).toBe(1);
    for (const basis of computed.cycleBasis) {
      const boundary = computed.circles.map(() => 0);
      for (const step of basis.steps) {
        const [from, to] = computed.bands[step.band].circles;
        boundary[from] -= step.sign;
        boundary[to] += step.sign;
      }
      expect(boundary).toEqual([0, 0]);
    }
    expect(catalogue.figures.find(figure => figure.id === 'seifert-cycle-basis')!.caption).toContain('交叉正负号与链的计算方向分别记录');
  });

  test('spatial textbook ledgers and the ten-projection comparison are bound to their complete actual source', () => {
    expect(study.sourceSha256).toBe(sha(readFileSync(study.source, 'utf8')));
    expect(study.multipleProjections.geometrySha256).toBe(sha(JSON.stringify(spatial.multipleProjections.fixedComponents)));
    for (const item of study.cases) {
      const source = spatial.cases.find(entry => entry.id === item.id)!;
      expect(item.jones, item.id).toEqual(source.result.bracket.jones);
      expect(item.alexander, item.id).toEqual(source.result.alexander?.normalized ?? null);
      expect(item.pd, item.id).toEqual(source.pd);
      expect(item.states, item.id).toBe(2 ** source.crossings.length);
    }
    for (const id of ['trefoil', 'figure-eight'] as const) {
      const source = spatial.cases.find(entry => entry.id === id)!;
      expect(study.ledgers[id].bracket).toEqual(source.result.bracket);
      expect(study.ledgers[id].alexander).toEqual(source.result.alexander);
      expect(study.ledgers[id].comparison.alexanderAgrees).toBe(true);
    }
    const rows = study.multipleProjections.results;
    expect(rows).toHaveLength(10);
    expect(new Set(rows.map(row => row.crossingCount))).toEqual(new Set([3, 4, 5]));
    expect(new Set(rows.map(row => row.writhe))).toEqual(new Set([3, 4]));
    expect(new Set(rows.map(row => JSON.stringify(row.bracket))).size).toBe(2);
    expect(new Set(rows.map(row => JSON.stringify(row.jones))).size).toBe(1);
    expect(new Set(rows.map(row => JSON.stringify(row.alexander))).size).toBe(1);
  });

  test('experiment links target real existing nodes and supported hash routes without changing knowledge relations', () => {
    const nodeIds = new Set(knowledge.map(node => node.id));
    const spatialIds = new Set(spatial.cases.map(entry => entry.id));
    expect(nodeIds.size).toBe(85);
    expect(experimentNavigation.relationKind).toBe('experiment-navigation');
    const mapped = experimentNavigation.groups.flatMap(group => group.nodeIds);
    expect(new Set(mapped).size).toBe(mapped.length);
    for (const group of experimentNavigation.groups) {
      for (const id of group.nodeIds) {
        expect(nodeIds.has(id), id).toBe(true);
        expect(experimentsForNode(id)).toEqual(group.links);
      }
      for (const link of group.links) {
        const [pathname, query] = link.href.split('?'), parameters = new URLSearchParams(query);
        expect(['#spatial', '#draw', '#surgery/dehn', '#surgery/surgery-matrix']).toContain(pathname);
        if (pathname === '#spatial' && parameters.has('example')) expect(spatialIds.has(parameters.get('example')!)).toBe(true);
        if (pathname === '#draw') expect(['trefoil', 'figure-eight']).toContain(parameters.get('example'));
        if (pathname === '#surgery/dehn') {
          expect(parameters.get('preset')).toBe('unknot');
          expect(parameters.get('p')).toMatch(/^\d+$/);
          expect(parameters.get('q')).toMatch(/^\d+$/);
        }
        if (pathname === '#surgery/surgery-matrix') expect(parameters.get('preset')).toBe('hopf');
      }
    }
    expect(experimentsForNode('not-a-node')).toEqual([]);
  });
});
