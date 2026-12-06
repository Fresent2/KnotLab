import { describe, expect, test } from 'vitest';
import { sourceCatalogWithUsage, sourceMappingsForCurriculum } from '../../scripts/source-usage.mjs';

const cite = (sourceId, locator) => ({ sourceId, locator, supports: '本段的明确命题' });

describe('source usage rebuilt from current published citations', () => {
  test('removes obsolete reverse links after a proof replacement and keeps bibliography metadata', () => {
    const sources = [{ id: 'work', title: 'Read work', readStatus: 'read', readNote: 'Actually read pages 1–3.', lessonIds: ['removed-lesson'], nodeIds: ['rewritten-proof'] }];
    const teaching = { 'rewritten-proof': { references: [], steps: [{ title: 'New proof', references: [] }] } };
    const lessons = [{ id: 'retained-lesson', references: [], sections: [{ references: [cite('work', 'p. 2')] }] }];
    const rebuilt = sourceCatalogWithUsage(sources, lessons, teaching);
    expect(rebuilt[0]).toEqual({ ...sources[0], lessonIds: ['retained-lesson'], nodeIds: [] });
    expect(sources[0].nodeIds).toEqual(['rewritten-proof']);
    teaching['rewritten-proof'].steps[0].references.push(cite('work', 'p. 3'));
    expect(sourceCatalogWithUsage(rebuilt, lessons, teaching)[0].nodeIds).toEqual(['rewritten-proof']);
  });

  test('maps only directly cited sections and refreshes changed lesson locators and experiment links', () => {
    const lesson = {
      id: 'lesson', node: 'node', references: [cite('general', 'overview')],
      sections: [
        { id: 'definition', kind: 'definition', references: [cite('specific', 'p. 4')], lean: ['Definition'] },
        { id: 'proof', kind: 'proof', theoremId: 'theorem', references: [cite('specific', 'p. 5')], lean: ['ActualProof'] },
      ],
      workedExample: { steps: [{ title: 'Worked step', references: [cite('specific', 'p. 6')] }] },
      exercises: [{ question: 'Original exercise' }],
    };
    const curriculum = [{ id: 'alexander', lessons: [lesson] }];
    const study = { lessons: { lesson: { stageId: 'seifert-surfaces', experimentHref: '#draw?example=trefoil' } } };
    const first = sourceMappingsForCurriculum(curriculum, study);
    expect(first.find(row => row.sourceId === 'general')).toMatchObject({ definitionSections: [], proofSections: [], theoremIds: [], formalDeclarations: [] });
    expect(first.find(row => row.sourceId === 'specific')).toMatchObject({ locators: ['p. 4', 'p. 5', 'p. 6'], definitionSections: ['definition'], proofSections: ['proof'], theoremIds: ['theorem'], formalDeclarations: ['ActualProof', 'Definition'], workedExampleSteps: ['Worked step'], experiment: 'alexander' });
    lesson.sections[1].references = [cite('replacement', 'new proof p. 8')];
    study.lessons.lesson.experimentHref = '#draw?example=figure-eight';
    const next = sourceMappingsForCurriculum(curriculum, study);
    expect(next.find(row => row.sourceId === 'specific')).toMatchObject({ locators: ['p. 4', 'p. 6'], proofSections: [], theoremIds: [], formalDeclarations: ['Definition'] });
    expect(next.find(row => row.sourceId === 'replacement')).toMatchObject({ locators: ['new proof p. 8'], proofSections: ['proof'], theoremIds: ['theorem'], formalDeclarations: ['ActualProof'], experimentHref: '#draw?example=figure-eight' });
  });
});
