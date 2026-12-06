import { readFileSync } from 'node:fs';
import Ajv from 'ajv';
import katex from 'katex';
import { describe, expect, test } from 'vitest';
import { curriculum, courseHref, lessons, readCourseHref } from '../../packages/knowledge-engine/curriculum';
import { knowledge, knowledgeHref, readKnowledgeHref } from '../../packages/knowledge-engine/knowledge';
import { sources } from '../../packages/knowledge-engine/sources';

const read = (path: string) => JSON.parse(readFileSync(new URL('../../' + path, import.meta.url), 'utf8'));
const sourceSchema = read('data/schemas/sources.schema.json');
const courseSchema = read('data/schemas/curriculum.schema.json');
const figurePanelSchema = read('data/schemas/figure-panel.schema.json');
const teaching = read('data/knowledge/teaching.json');
const ajv = new Ajv({ strict: true, allErrors: true });
ajv.addSchema(figurePanelSchema);
ajv.addSchema(sourceSchema);
ajv.addSchema(courseSchema);
const validateCourse = ajv.getSchema(courseSchema.$id)!;

describe('published course and evidence contracts', () => {
  test('accepts real literature-only lessons and rejects invented formal status or missing citations', () => {
    expect(validateCourse(curriculum), ajv.errorsText(validateCourse.errors)).toBe(true);
    const lesson = structuredClone(lessons.find(item => item.id === 'follow-components')!);
    expect(lesson.lean).toEqual([]);
    expect(lesson.evidence?.kind).toBe('literature');
    const chapter = [{ id: 'test', title: '验证', lessons: [lesson] }];
    lesson.evidence!.kind = 'formal';
    expect(validateCourse(chapter)).toBe(false);
    lesson.evidence!.kind = 'literature';
    lesson.references = [];
    expect(validateCourse(chapter)).toBe(false);
    delete lesson.evidence;
    expect(validateCourse(chapter)).toBe(false);
  });

  test('keeps the original 24 lesson links stable and safely rejects malformed links', () => {
    const originalIds = [
      'read-diagram', 'follow-components', 'crossing-arrows', 'local-moves', 'braid-ports', 'invariant-test',
      'four-ports', 'ab-smoothing', 'whole-state', 'loop-weight', 'state-sum', 'regular-isotopy',
      'oriented-sign', 'writhe-sum', 'curl-correction', 'jones-normalize', 'jones-variable', 'mirror-jones',
      'cut-braid', 'generator-block', 'row-column', 'burau-product', 'alex-minor', 'alex-unit',
    ];
    expect(curriculum.filter(chapter => ['basics','bracket','jones','alexander'].includes(chapter.id)).flatMap(chapter => chapter.lessons.map(lesson => lesson.id)).filter(id => originalIds.includes(id))).toEqual(originalIds);
    for (const lesson of lessons) expect(readCourseHref(courseHref(lesson.id))).toBe(lesson.id);
    for (const hash of ['#course/missing', '#course/%', '#course/read-diagram/extra', '#course/']) {
      expect(readCourseHref(hash)).toBeUndefined();
    }
    for (const node of knowledge) expect(readKnowledgeHref(knowledgeHref(node.id, 'proof')))
      .toEqual({ id: node.id, section: 'proof' });
  });

  test('every cited work is actually read and catalog page links match rendered citations', () => {
    const expected = new Map(sources.map(source => [source.id, { lessons: new Set<string>(), nodes: new Set<string>() }]));
    function cite(references: { sourceId: string; locator: string; supports: string }[] | undefined, id: string, kind: 'lessons' | 'nodes') {
      for (const reference of references ?? []) {
        const source = sources.find(item => item.id === reference.sourceId);
        expect(source?.readStatus, `${id}: ${reference.sourceId}`).toBe('read');
        expect(reference.locator.trim()).not.toBe('');
        expect(reference.supports.trim()).not.toBe('');
        expected.get(reference.sourceId)![kind].add(id);
      }
    }
    for (const lesson of lessons) {
      cite(lesson.references, lesson.id, 'lessons');
      for (const section of lesson.sections ?? []) cite(section.references, lesson.id, 'lessons');
      for (const step of lesson.workedExample?.steps ?? []) cite(step.references, lesson.id, 'lessons');
    }
    for (const node of knowledge) {
      cite(teaching[node.id].references, node.id, 'nodes');
      for (const step of teaching[node.id].steps) cite(step.references, node.id, 'nodes');
    }
    for (const source of sources) {
      expect([...expected.get(source.id)!.lessons].sort(), source.id).toEqual([...source.lessonIds].sort());
      expect([...expected.get(source.id)!.nodes].sort(), source.id).toEqual([...source.nodeIds].sort());
    }
  });

  test('each chapter has a complete worked example, exercises, a boundary, and directly used primary works', () => {
    for (const chapter of curriculum) {
      const original = ['basics','bracket','jones','alexander'].includes(chapter.id);
      expect(chapter.lessons.some(lesson => lesson.workedExample && lesson.workedExample.steps.length >= 3 &&
        (lesson.workedExample.figure || !original && lesson.experiment)), chapter.id).toBe(true);
      expect(chapter.lessons.every(lesson => lesson.exercises?.length && lesson.pitfall && lesson.evidence?.scope)).toBe(true);
      const cited = new Set(chapter.lessons.flatMap(lesson => [...(lesson.references ?? []),
        ...(lesson.workedExample?.steps.flatMap(step => step.references ?? []) ?? [])].map(reference => reference.sourceId)));
      expect(cited.size).toBeGreaterThanOrEqual(['basics','bracket','jones','alexander'].includes(chapter.id) ? 4 : 2);
    }
  });

  test('every rendered formula and math panel parses, including inline formulas in the new prose', () => {
    const formulas: { path: string; tex: string }[] = [];
    function walk(value: unknown, path: string) {
      if (typeof value === 'string') {
        for (const match of value.matchAll(/\$([^$]+)\$/g)) formulas.push({ path, tex: match[1] });
        return;
      }
      if (Array.isArray(value)) {
        if (value.length === 3 && value[1] === 'math') formulas.push({ path, tex: value[2] });
        value.forEach((item, index) => walk(item, `${path}[${index}]`));
        return;
      }
      if (value && typeof value === 'object') for (const [key, item] of Object.entries(value)) {
        if (key === 'formula' && typeof item === 'string') formulas.push({ path: path + '.formula', tex: item });
        walk(item, path + '.' + key);
      }
    }
    walk({ curriculum, knowledge, teaching }, 'published');
    expect(formulas.length).toBeGreaterThan(200);
    const failures = formulas.flatMap(({ path, tex }) => {
      try { katex.renderToString(tex, { throwOnError: true, strict: 'error' }); return []; }
      catch (error) { return [{ path, tex, error: String(error) }]; }
    });
    expect(failures).toEqual([]);
  });

  test('worked-example art uses the same supported vocabulary as knowledge figures', () => {
    const art = figurePanelSchema.items[1].enum as string[];
    for (const lesson of lessons) for (const panel of lesson.workedExample?.figure?.panels ?? []) {
      expect(art, lesson.id + ': ' + panel[1]).toContain(panel[1]);
    }
    const invalid = structuredClone(curriculum);
    invalid.flatMap(chapter => chapter.lessons).find(lesson => lesson.id === 'read-diagram')!.workedExample!.figure!.panels[0][1] = 'nonexistent-art';
    expect(validateCourse(invalid)).toBe(false);
  });
});
