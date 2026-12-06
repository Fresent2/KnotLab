import assert from 'node:assert/strict';

const unique = values => [...new Set(values)];
const sectionReferences = lesson => (lesson.sections ?? []).flatMap(section => section.references ?? []);
const exampleReferences = lesson => (lesson.workedExample?.steps ?? []).flatMap(step => step.references ?? []);
const lessonReferences = lesson => [...(lesson.references ?? []), ...sectionReferences(lesson), ...exampleReferences(lesson)];

/** Reverse links describe citations actually rendered on lesson and knowledge pages. */
export function sourceCatalogWithUsage(sources, lessons, teaching) {
  const usage = new Map(sources.map(source => [source.id, { lessons: new Set(), nodes: new Set() }]));
  function record(references, id, kind) {
    for (const reference of references ?? []) {
      assert.ok(usage.has(reference.sourceId), `Unknown source for ${id}: ${reference.sourceId}`);
      usage.get(reference.sourceId)[kind].add(id);
    }
  }
  for (const lesson of lessons) record(lessonReferences(lesson), lesson.id, 'lessons');
  for (const [id, entry] of Object.entries(teaching)) {
    record(entry.references, id, 'nodes');
    for (const step of entry.steps ?? []) record(step.references, id, 'nodes');
  }
  return sources.map(source => ({
    ...source,
    lessonIds: [...usage.get(source.id).lessons].sort(),
    nodeIds: [...usage.get(source.id).nodes].sort(),
  }));
}

/** A lesson-level citation does not imply that every section uses that source. */
export function sourceMappingsForCurriculum(curriculum, courseStudy) {
  return curriculum.flatMap(chapter => chapter.lessons.flatMap(lesson => {
    const references = lessonReferences(lesson);
    const study = courseStudy.lessons[lesson.id];
    assert.ok(study?.experimentHref, `Missing study experiment for ${lesson.id}`);
    return unique(references.map(reference => reference.sourceId)).map(sourceId => {
      const sections = (lesson.sections ?? []).filter(section => section.references?.some(reference => reference.sourceId === sourceId));
      return {
        type: 'supported-by-source',
        sourceId,
        lessonId: lesson.id,
        nodeId: lesson.node,
        locators: unique(references.filter(reference => reference.sourceId === sourceId).map(reference => reference.locator)),
        workedExampleSteps: (lesson.workedExample?.steps ?? []).filter(step => step.references?.some(reference => reference.sourceId === sourceId)).map(step => step.title),
        theoremIds: unique(sections.flatMap(section => section.theoremId ? [section.theoremId] : [])).sort(),
        definitionSections: sections.filter(section => section.kind === 'definition').map(section => section.id),
        theoremSections: sections.filter(section => section.kind === 'theorem').map(section => section.id),
        proofSections: sections.filter(section => section.kind === 'proof').map(section => section.id),
        // The traditional chapter determines the established default lab, even if
        // the newer reading route places this lesson in a different stage.
        experiment: lesson.experiment?.kind ?? (chapter.id === 'alexander' ? 'alexander' : 'states'),
        experimentHref: study.experimentHref,
        exerciseQuestions: (lesson.exercises ?? []).map(exercise => exercise.question),
        formalDeclarations: unique(sections.flatMap(section => section.lean ?? [])).sort(),
        supportScope: '只记录逐段实际引用。学习实验与练习为原创组织，Lean列表只覆盖各声明类型；文献支持不等于形式化依赖。',
      };
    });
  }));
}
