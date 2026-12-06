import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { lessons } from '../../packages/knowledge-engine/curriculum';
import { parseSpatialKnot, validateSpatialKnot } from '../../packages/geometry-engine/spatial';
import { applyVertexMotion, certifyVertexMotion } from '../../packages/geometry-engine/spatial-witness';
import { makeVertexMotionFixture } from '../../packages/geometry-engine/spatial-witness-fixtures';
import { Laurent, type LaurentJSON } from '../../packages/math-core/laurent';
import baseline from '../../data/knowledge/iteration-07/baseline-textbook.json';
import audit from '../../data/knowledge/iteration-07/textbook-audit.json';
import catalogue from '../../data/knowledge/textbook-figures.json';
import current from '../../data/knowledge/iteration-07/figure-catalogue.json';
import fixtures from '../../data/knowledge/iteration-07/figure-fixtures.json';
import casebook from '../../data/spatial/casebook.json';
import paths from '../../data/knowledge/learning-paths.json';

const sha = (value: string) => createHash('sha256').update(value).digest('hex');
const poly = (value: unknown) => Laurent.fromJSON(value as LaurentJSON);
const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
const interpolate = (a: number[], b: number[], t: number) => a.map((value, i) => (1 - t) * value + t * b[i]);
const det = (a: number[], b: number[]) => a[0] * b[1] - a[1] * b[0];
const subtract = (a: number[], b: number[]) => a.map((value, i) => value - b[i]);

describe('Iteration07 continuous-motion and covering-chain textbook', () => {
  test('retains every historical course, section and exercise question, with eight substantive four-kind additions', () => {
    expect(lessons.map(item => item.id)).toEqual(baseline.lessons.map(item => item.id));
    expect(paths.stages).toHaveLength(7);
    expect(paths.goals).toHaveLength(7);
    expect(audit.coreLessons).toHaveLength(8);
    for (const prior of baseline.lessons) {
      const lesson = byId.get(prior.id)!;
      const retainedSections = new Set(prior.sectionIds), retainedQuestions = new Set(prior.exerciseQuestions);
      expect(lesson.sections!.filter(item => retainedSections.has(item.id)).map(item => item.id)).toEqual(prior.sectionIds);
      expect(lesson.exercises!.filter(item => retainedQuestions.has(item.question)).map(item => item.question)).toEqual(prior.exerciseQuestions);
    }
    expect(audit.sectionCount).toBe(386);
    expect(audit.exercises).toBe(175);
    // Count the captured 06+07 cohort in today's content. Later authored
    // sections/questions are checked by their own increment audit.
    const cohortSections = new Set([...baseline.lessons.flatMap(item => item.sectionIds), ...audit.lessons.flatMap(item => item.newSectionIds)]);
    const cohortQuestions = new Set([...baseline.lessons.flatMap(item => item.exerciseQuestions), ...audit.lessons.flatMap(item => item.newExerciseQuestions)]);
    expect(lessons.reduce((n, lesson) => n + lesson.sections!.filter(item => cohortSections.has(item.id)).length, 0)).toBe(audit.sectionCount);
    expect(lessons.reduce((n, lesson) => n + lesson.exercises!.filter(item => cohortQuestions.has(item.question)).length, 0)).toBe(audit.exercises);
    const answers: string[] = [];
    for (const record of audit.lessons) {
      const lesson = byId.get(record.id)!;
      expect(lesson.sections!.filter(item => item.id.startsWith('iteration07-')).map(item => item.id)).toEqual(record.newSectionIds);
      const exercises = lesson.exercises!.filter(item => item.question.includes('（第七轮）'));
      expect(exercises.map(item => item.question.split('（')[0])).toEqual(['概念题', '手算题', '证明题', '实验题']);
      expect(exercises.every(item => item.hint.length > 0 && item.answer.length > 0)).toBe(true);
      answers.push(...exercises.map(item => item.answer));
    }
    expect(new Set(answers).size).toBe(32);
  });

  test('new figure inputs are explicit and every old drawing is preserved apart from the documented accessible description', () => {
    expect(current.figures).toHaveLength(10);
    expect(current.figures.filter(item => item.computed)).toHaveLength(8);
    expect(Object.keys(fixtures).sort()).toEqual(current.figures.filter(item => item.computed).map(item => item.id).sort());
    const originalFigureIds = new Set([...baseline.figures.map(x=>x.id), ...current.figures.map(x=>x.id)]);
    expect(catalogue.figures.filter(x=>originalFigureIds.has(x.id))).toHaveLength(45);
    const used = new Set(lessons.flatMap(lesson => lesson.sections!.flatMap(section => section.figures ?? [])));
    for (const figure of current.figures) {
      expect(used.has(figure.id), figure.id).toBe(true);
      for (const lessonId of figure.lessonIds) expect(byId.get(lessonId)!.sections!.some(section => section.figures?.includes(figure.id)), figure.id + '/' + lessonId).toBe(true);
      expect(catalogue.figures.find(item => item.id === figure.id)).toEqual(figure);
      const file = readFileSync('apps/web/public/' + figure.path, 'utf8');
      expect(sha(file), figure.id).toBe(figure.sha256);
      expect(file).toContain('<title id="' + figure.id + '-title">');
    }
    for (const prior of baseline.figures) {
      const figure = catalogue.figures.find(item => item.id === prior.id)!;
      const file = readFileSync('apps/web/public/' + figure.path, 'utf8');
      const drawing = file.replace(/<desc\b[^>]*>[\s\S]*?<\/desc>/g, '');
      expect(sha(drawing), prior.id).toBe(baseline.figureDrawingHashes[prior.id as keyof typeof baseline.figureDrawingHashes]);
      if (prior.id !== 'cyclic-cover') expect(sha(file), prior.id).toBe(prior.sha256);
      if (!['cyclic-cover', 'wirtinger-conjugation'].includes(prior.id)) expect(figure).toEqual(prior);
    }
  });

  test('motion panels use the actual complete fixtures and reproduce a collision between two valid endpoints', () => {
    const mapping = { safe: 'motion-swept-safe', blocked: 'motion-intermediate-collision', uncertain: 'motion-boundary-uncertain' } as const;
    for (const id of ['safe', 'blocked', 'uncertain'] as const) {
      const source = makeVertexMotionFixture(id), figure = fixtures[mapping[id]];
      expect(figure.input.before).toEqual(source.before);
      expect(figure.input.request).toEqual(source.request);
      expect(figure.result).toEqual(certifyVertexMotion(source.before, source.request));
      expect(figure.after).toEqual(applyVertexMotion(source.before, source.request));
    }
    const blocked = fixtures['motion-intermediate-collision'];
    expect(validateSpatialKnot(parseSpatialKnot(blocked.input.before)).valid).toBe(true);
    expect(validateSpatialKnot(parseSpatialKnot(blocked.after)).valid).toBe(true);
    expect(blocked.result.collision!.timeExact).toBe('1/2');
    // Independent substitution in the stated affine path and the actual obstacle.
    const vertexAtHalf = interpolate([0, 0, -1], blocked.input.request.to, 1 / 2);
    const obstacleAtHalf = interpolate([0, -1, 0], [0, 1, 0], 1 / 2);
    expect(vertexAtHalf).toEqual([0, 0, 0]);
    expect(obstacleAtHalf).toEqual(vertexAtHalf);
    expect(blocked.result.collision!.point).toEqual(vertexAtHalf);
    expect(fixtures['motion-boundary-uncertain'].result).not.toHaveProperty('collision');
  });

  test('the projection example independently solves both crossing parameters and transports its chosen CCW port order', () => {
    const figure = fixtures['projection-evidence-ports'], [a, b] = figure.edges;
    const av = subtract(a.to, a.from), bv = subtract(b.to, b.from), w = subtract(b.from, a.from);
    const determinant = det(av, bv), s = det(w, bv) / determinant, r = det(w, av) / determinant;
    expect([s, r]).toEqual([1 / 2, 1 / 2]);
    const p = interpolate(a.from, a.to, s), q = interpolate(b.from, b.to, r);
    expect(p.slice(0, 2)).toEqual(q.slice(0, 2));
    expect(p[2] - q[2]).toBe(figure.depthDifference);
    expect(determinant).toBe(figure.determinant);
    for (let i = 0; i < 4; i++) {
      expect(det(figure.ports[i].direction, figure.ports[(i + 1) % 4].direction)).toBeGreaterThan(0);
      expect(figure.ports[i].incoming).not.toBe(figure.ports[(i + 2) % 4].incoming);
    }
    const start = figure.ports.find(port => port.incoming && !port.over)!.port;
    expect(Array.from({ length: 4 }, (_, i) => (start + i) % 4)).toEqual(figure.pdPortOrder);
  });

  test('the completeness example has two actual crossings, so a locally valid one-record list is insufficient', () => {
    const input = fixtures['projection-pair-completeness'];
    const found: { pair: string[]; parameters: number[] }[] = [];
    for (let i = 0; i < input.edges.length; i++) for (let j = i + 1; j < input.edges.length; j++) {
      const a = input.edges[i], b = input.edges[j], u = subtract(a.to, a.from), v = subtract(b.to, b.from);
      const d = det(u, v), w = subtract(b.from, a.from);
      if (!d) { expect(det(w, u)).not.toBe(0); continue; }
      const s = det(w, v) / d, r = det(w, u) / d;
      if (s > 0 && s < 1 && r > 0 && r < 1) found.push({ pair: [a.id, b.id], parameters: [s, r] });
    }
    expect(found).toEqual([{ pair: ['a', 'b'], parameters: [0.25, 0.5] }, { pair: ['a', 'c'], parameters: [0.75, 0.5] }]);
    expect(input.pairEnumeration).toHaveLength(3);
    expect(input.pairEnumeration.filter(item => item.kind === 'crossing').map(item => item.pair)).toEqual(found.map(item => item.pair));
  });

  test('lifted cells and negative-prefix figures retain the actual spatial labels and chain boundary', () => {
    const positive = fixtures['lifted-cell-boundary'], negative = fixtures['fox-prefix-lift'];
    for (const figure of [positive, negative]) {
      const source = casebook.cases.find(item => item.id === figure.sourceCase)!;
      expect(figure.sourceGeometrySha256).toBe(sha(JSON.stringify(source.model.components)));
      expect(figure.relation).toEqual(source.result.alexander!.presentation.relations[0]);
      expect(figure.row).toEqual(source.result.alexander!.matrix[0]);
      const sum = figure.row.map(poly).reduce((a, b) => a.add(b), new Laurent());
      expect(sum.entries()).toEqual([]);
    }
    expect(positive.steps.map(step => step.before).concat(positive.steps.at(-1)!.after)).toEqual([0, 1, 2, 1, 0]);
    expect(negative.steps.map(step => step.before).concat(negative.steps.at(-1)!.after)).toEqual([0, -1, 0, 1, 0]);
    expect(negative.steps.map(step => [step.generator, step.coefficient, step.power])).toEqual([[2, -1, -1], [1, 1, -1], [2, 1, 0], [0, -1, 0]]);
    expect(negative.row.map(value => poly(value).toLatex('t'))).toEqual(['-1', 't^{-1}', '-t^{-1}+1']);
    positive.translatedSteps.forEach((step, i) => {
      expect(step.power).toBe(positive.steps[i].power + 1);
      expect(step.coefficient).toBe(positive.steps[i].coefficient);
    });
  });

  test('kernel coordinates reconstruct the omitted entry and the figure does not claim that this alone removes a relation', () => {
    const figure = fixtures['alexander-kernel-basis'];
    const coordinates = figure.coordinates.map(poly);
    const restored = coordinates.concat(coordinates[0].add(coordinates[1]).shift(0, -1n));
    expect(restored.map(value => value.toJSON())).toEqual(figure.row);
    const [[a, b], [c, d]] = figure.minor.map(row => row.map(poly));
    expect(a.multiply(d).subtract(b.multiply(c)).toJSON()).toEqual(figure.raw);
    expect(current.figures.find(item => item.id === 'alexander-kernel-basis')!.caption).toContain('没有证明任意一条关系行都可删除');
    expect(current.figures.find(item => item.id === 'seifert-normal-push-off')!.computed).toBe(false);
    expect(fixtures).not.toHaveProperty('seifert-normal-push-off');
  });

  test('direction errata distinguishes geometric positive meridians from program letters without rewriting peripheral surgery', () => {
    const fox = byId.get('fox-calculus')!, module = byId.get('alexander-module')!, wirtinger = byId.get('diagram-wirtinger')!;
    expect(fox.sections!.find(section => section.id === 'fox-geometric')!.body).toContain('x_i=\\mu_i^{-1}');
    expect(module.sections!.find(section => section.id === 'module-definition')!.body).toContain('映到 $-1$');
    expect(wirtinger.sections!.find(section => section.id === 'wirtinger-local')!.body).toContain('\\mu_v=\\mu_o^{-\\varepsilon}\\mu_u\\mu_o^\\varepsilon');
    expect(fox.workedExample!.input).toContain('(x_1,x_3,x_2)');
    expect(byId.get('exterior-peripheral')!.sections!.some(section => section.body.includes('\\operatorname{lk}(\\mu ,K)=+1'))).toBe(true);
    const illustration = readFileSync('apps/web/public/figures/iteration-07/meridian-handle-change.svg', 'utf8');
    expect(illustration).toContain('程序 x = g⁻¹');
    expect(illustration).toContain('A65 65 0 1 0');
    expect(illustration).toContain('A50 50 0 1 1');
  });
});
