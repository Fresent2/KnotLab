import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import katex from 'katex';
import { curriculum, lessons } from '../../packages/knowledge-engine/curriculum';
import { theoremFor } from '../../packages/knowledge-engine/theorems';
import { assertPlanarDiagram, diagramFromBraid, pdCode } from '../../packages/diagram-engine/diagram';
import type { Diagram } from '../../packages/knot-model/diagram';
import { Laurent, type LaurentJSON } from '../../packages/math-core/laurent';
import { bracketAndJones } from '../../packages/polynomial-engine/bracket';
import { foxAlexanderOfDiagram } from '../../packages/polynomial-engine/fox-alexander';
import { alexanderOfBraid } from '../../packages/polynomial-engine/alexander';
import paths from '../../data/knowledge/learning-paths.json';
import study from '../../data/knowledge/course-study.json';
import completion from '../../data/knowledge/iteration-04/course-completion.json';
import baseline from '../../data/knowledge/iteration-04/baseline-course-audit.json';
import baselineNodes from '../../data/knowledge/iteration-04/baseline-node-ids.json';
import cases from '../../data/knowledge/case-studies.json';
import mappings from '../../data/knowledge/source-map.json';
import sources from '../../data/knowledge/sources.json';
import nodes from '../../data/knowledge/nodes.json';

const lessonIds = new Set(lessons.map(l => l.id));
const route = paths.stages.flatMap(stage => stage.lessons);
const byLesson = new Map(lessons.map(l => [l.id, l]));
const fromJSON = (p: unknown) => Laurent.fromJSON(p as LaurentJSON);

describe('seven-unit course contracts and actual case ledgers', () => {
  test('preserves all 32 inherited lessons and eight chapter IDs while adding six accessible lessons', () => {
    expect(baseline).toHaveLength(32);
    expect(baselineNodes.nodeIds).toHaveLength(75);
    expect(baselineNodes.sha256).toBe('00825e1620d4ef545a922514bba36b515f6d81ed4e1b4676d5e5f14e38dc2be9');
    for (const id of baselineNodes.nodeIds) expect(nodes.some(node => node.id === id), id).toBe(true);
    for (const lesson of baseline) expect(lessonIds.has(lesson.id), lesson.id).toBe(true);
    expect(curriculum.map(chapter => chapter.id)).toEqual(paths.traditionalChapterIds);
    expect(new Set(paths.traditionalChapterIds).size).toBe(8);
    expect(completion.newLessonIds).toHaveLength(6);
    expect(new Set(route)).toEqual(lessonIds);
    expect(route).toHaveLength(lessonIds.size);
  });

  test('has a real ordered prerequisite DAG rather than dangling or cyclic route labels', () => {
    expect(paths.relationSource).toBe('curated-learning-prerequisite');
    expect(paths.stages).toHaveLength(7);
    for (const [id, dependencies] of Object.entries(paths.lessonPrerequisites)) {
      expect(lessonIds.has(id), id).toBe(true);
      for (const prerequisite of dependencies) {
        expect(lessonIds.has(prerequisite), `${id} needs ${prerequisite}`).toBe(true);
        expect(route.indexOf(prerequisite), `${id} needs earlier ${prerequisite}`).toBeLessThan(route.indexOf(id));
      }
    }
    for (const [index, id] of route.entries()) {
      const course = study.lessons[id as keyof typeof study.lessons];
      expect(course.nextLesson).toBe(route[index + 1] ?? null);
      expect(course.depths.map(depth => depth.id)).toEqual(['intuition', 'theory', 'calculation']);
      for (const depth of course.depths) if (depth.targetSection && depth.targetSection !== 'worked-example') {
        expect(byLesson.get(id)?.sections?.some(section => section.id === depth.targetSection), `${id}/${depth.targetSection}`).toBe(true);
      }
    }
  });

  test('keeps conceptual prerequisites distinct from the route and rejects conceptual cycles', () => {
    const nodeById = new Map(nodes.map(node => [node.id, node]));
    const visited = new Set<string>(), visiting = new Set<string>();
    const visit = (id: string) => {
      expect(nodeById.has(id), `missing conceptual node ${id}`).toBe(true);
      expect(visiting.has(id), `concept prerequisite cycle through ${id}`).toBe(false);
      if (visited.has(id)) return;
      visiting.add(id);
      for (const predecessor of nodeById.get(id)!.prerequisites) visit(predecessor);
      visiting.delete(id); visited.add(id);
    };
    for (const node of nodes) visit(node.id);
  });

  test('provides the 14 content entry types and keeps incomplete topology proofs explicitly marked', () => {
    expect(completion.lessons).toHaveLength(lessons.length);
    expect(completion.continuousLectureCount).toBe(38);
    expect(completion.shortPracticeCount).toBe(0);
    for (const item of completion.lessons) {
      const lesson = byLesson.get(item.lessonId)!;
      expect(item.structuralChecksSatisfied, item.lessonId).toBe(14);
      expect(lesson.sections!.length, item.lessonId).toBeGreaterThanOrEqual(5);
      expect(lesson.workedExample!.steps.length, item.lessonId).toBeGreaterThanOrEqual(3);
      expect(lesson.objectives!.length, item.lessonId).toBeGreaterThanOrEqual(2);
      expect(lesson.prerequisites ?? [], item.lessonId).not.toContain(lesson.node);
      expect(item.assessment).toContain('不认证所有数学证明完整');
      for (const id of item.markedOutlineSections) expect(lesson.sections!.find(s => s.id === id)?.proofStatus).toBe('outline');
      for (const id of item.markedConditionalSections) {
        const completedIn09 = ['matrix-cofactor-theorem', 'matrix-delete-column-proof', 'iteration07-matrix-comparison-experiment'].includes(id);
        expect(lesson.sections!.find(s => s.id === id)?.proofStatus).toBe(completedIn09 ? 'complete' : 'conditional');
      }
    }
    expect(byLesson.get('loops-and-gluing')!.sections!.find(s => s.id === 'van-kampen-proof')?.proofStatus).toBe('outline');
    expect(byLesson.get('alex-minor')!.sections!.find(s => s.id === 'iteration04-burau-closure-theorem')?.proofStatus).toBe('outline');
    expect(byLesson.get('framed-link-homology')!.sections!.find(s => s.id === 'intersection-proof')?.proofStatus).toBe('outline');
    const types = new Set(lessons.flatMap(l => l.exercises!.map(e => e.question.split('：')[0])));
    for (const type of ['基础题', '计算题', '证明题', '综合题']) expect(types.has(type)).toBe(true);
  });

  test('uses canonical theorem records and actually read source-to-section mappings', () => {
    for (const lesson of lessons) for (const section of lesson.sections ?? []) {
      if (section.theoremId) expect(theoremFor(section.theoremId), `${lesson.id}/${section.id}`).toBeDefined();
    }
    for (const map of mappings) {
      expect(sources.find(source => source.id === map.sourceId)?.readStatus, map.sourceId).toBe('read');
      const lesson = byLesson.get(map.lessonId)!;
      for (const id of [...map.definitionSections, ...map.theoremSections, ...map.proofSections]) {
        const section = lesson.sections!.find(s => s.id === id)!;
        expect(section.references?.some(r => r.sourceId === map.sourceId), `${map.lessonId}/${id}`).toBe(true);
      }
      for (const title of map.workedExampleSteps) expect(lesson.workedExample!.steps.some(step => step.title === title && step.references?.some(r => r.sourceId === map.sourceId))).toBe(true);
      for (const question of map.exerciseQuestions) expect(lesson.exercises!.some(exercise => exercise.question === question)).toBe(true);
      expect(map.supportScope).toContain('文献支持不等于形式化依赖');
    }
  });

  test('all five displayed fixed cases reproduce their PD, full state sum, Fox trace and independent Burau result', () => {
    expect(cases.cases.map(entry => entry.states.length)).toEqual([1, 8, 8, 16, 32]);
    for (const entry of cases.cases) {
      const diagram = entry.diagram as Diagram;
      assertPlanarDiagram(diagram);
      expect(diagram).toEqual(diagramFromBraid(entry.braid));
      expect(pdCode(diagram)).toEqual(entry.pd);
      const bracket = bracketAndJones(diagram), fox = foxAlexanderOfDiagram(diagram), burau = alexanderOfBraid(entry.braid);
      expect(entry.states.map(({ contributionLatex: _latex, ...state }) => state)).toEqual(bracket.states);
      expect(new Set(entry.states.map(state => state.choices.join(''))).size).toBe(2 ** diagram.crossings.length);
      expect(bracket.jones).toEqual(entry.reference.jonesA);
      expect(fox.normalized).toEqual(entry.reference.alexanderT);
      expect(fox.matrix).toEqual(entry.fox.matrix);
      expect(fox.derivatives).toEqual(entry.fox.derivatives);
      expect(fox.raw).toEqual(entry.fox.raw);
      expect(fox.normalized).toEqual(entry.fox.normalized);
      expect(fox.normalized).toEqual(burau.normalized);
      expect(entry.burau.rawLatex).toEqual(fromJSON(burau.raw).toLatex('t'));
      expect(entry.verification).toContain('不是新的实时Lean证书');
    }
  });

  test('the trefoil text, current algorithm and formal fixed example use the same actual minor', () => {
    const trefoil = cases.cases.find(entry => entry.id === 'trefoil')!;
    expect(trefoil.fox.matrix.map(row => row.map(value => fromJSON(value).toLatex('t')))).toEqual([
      ['-1', 't', '1-t'], ['1-t', '-1', 't'], ['t', '1-t', '-1'],
    ]);
    expect(trefoil.fox.raw).toEqual([[0, '1'], [1, '-1'], [2, '1']]);
    const section = byLesson.get('fox-alexander-matrix')!.sections!.find(section => section.id === 'matrix-trefoil-determinant')!;
    expect(section.body).toContain(String.raw`Q=\begin{pmatrix}-1&t\\1-t&-1\end{pmatrix}`);
    expect(section.theoremId).toBe('trefoil-fox-cofactor');
    const source = readFileSync(new URL('../../formalization/KnotLab/FoxAlexanderExamples.lean', import.meta.url), 'utf8');
    expect(source).toContain('trefoil');
  });

  test('renders every displayed fixed-case expression as strict KaTeX', () => {
    const failures: string[] = [];
    function visit(value: unknown, key = '') {
      if (Array.isArray(value)) { value.forEach(entry => visit(entry)); return; }
      if (value && typeof value === 'object') { Object.entries(value).forEach(([name, entry]) => visit(entry, name)); return; }
      if (typeof value === 'string' && key.endsWith('Latex')) {
        try { katex.renderToString(value, { throwOnError: true, strict: 'error' }); }
        catch (error) { failures.push(`${key}: ${value}: ${String(error)}`); }
      }
    }
    visit(cases); expect(failures).toEqual([]);
  });
});
