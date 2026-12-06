"""Capture and verify the retained Iteration07 cohort without rewriting it.

Author/release evidence only.  Regeneration needs the untouched sibling
KnotLab-Iteration-07.  Packaged unit tests consume the captured hashes/IDs and
do not require that sibling directory.
"""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
BASE = ROOT.parent/'KnotLab-Iteration-07'


def load(root, path):
    return json.loads((root/path).read_text())


def hash_object(value):
    # JSON.stringify-compatible for these string/array/object teaching fields.
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, separators=(',', ':')).encode()).hexdigest()


before = load(BASE, 'data/knowledge/curriculum.json')
after = load(ROOT, 'data/knowledge/curriculum.json')
old = {l['id']: l for c in before for l in c['lessons']}
current = {l['id']: l for c in after for l in c['lessons']}
old_study = load(BASE, 'data/knowledge/course-study.json')['lessons']
study = load(ROOT, 'data/knowledge/course-study.json')['lessons']
assert list(old) == list(current)
assert [c['id'] for c in before] == [c['id'] for c in after]
baseline_rows, additions = [], []

for id, prior in old.items():
    lesson = current[id]
    prior_ids = [s['id'] for s in prior['sections']]
    old_ids = set(prior_ids)
    assert [s['id'] for s in lesson['sections'] if s['id'] in old_ids] == prior_ids, id
    assert lesson['exercises'][:len(prior['exercises'])] == prior['exercises'], id
    retained = {s['id']:s for s in lesson['sections'] if s['id'] in old_ids}
    assert {s['id']:s.get('proofStatus') for s in prior['sections']} == {sid:s.get('proofStatus') for sid,s in retained.items()}, id
    for key in ['id','node','target','objectives','prerequisites','workedExample','question','answer']:
        assert lesson.get(key) == prior.get(key), (id,key)
    for key in ['stageId','stageNumber','question','prerequisiteLessons','nextLesson','depths']:
        assert study[id].get(key) == old_study[id].get(key), (id,key)
    new_sections = [s for s in lesson['sections'] if s['id'] not in old_ids]
    new_exercises = lesson['exercises'][len(prior['exercises']):]
    assert all(s['id'].startswith('iteration08-') for s in new_sections), id
    assert all(e['question'].startswith('（第八轮）') for e in new_exercises), id
    baseline_rows.append({'id':id,'sectionIds':prior_ids,
       'exerciseQuestions':[e['question'] for e in prior['exercises']],
       'exerciseObjectsSha256':hash_object(prior['exercises']),
       'workedExampleSha256':hash_object(prior['workedExample']),
       'sectionProofStatuses':{s['id']:s.get('proofStatus') for s in prior['sections']}})
    if new_sections or new_exercises:
        additions.append({'id':id,'newSectionIds':[s['id'] for s in new_sections],
           'newExerciseQuestions':[e['question'] for e in new_exercises],
           'sectionCount':len(lesson['sections']),'exerciseCount':len(lesson['exercises']),
           'lectureCharacters':sum(len(s['body']) for s in lesson['sections'])})
        assert study[id]['experimentHref'] == '#invariants'
        assert study[id]['completion']['sectionCount'] == len(lesson['sections'])
        assert study[id]['completion']['lectureCharacters'] == additions[-1]['lectureCharacters']

assert [row['id'] for row in additions] == ['invariant-test','regular-isotopy','jones-variable','fox-alexander-matrix']
sources = load(ROOT, 'data/knowledge/sources.json')
old_sources = load(BASE, 'data/knowledge/sources.json')
assert [s['id'] for s in sources] == [s['id'] for s in old_sources]
paths = load(ROOT,'data/knowledge/learning-paths.json')
assert paths == load(BASE,'data/knowledge/learning-paths.json')

report = {'version':1,'iteration':8,'baselineIteration':7,
  'chapterIds':[c['id'] for c in after], 'lessonIds':list(current),
  'stageCount':len(paths['stages']),'goalCount':len(paths['goals']),
  'baselineSectionCount':sum(len(l['sections']) for l in old.values()),
  'sectionCount':sum(len(l['sections']) for l in current.values()),
  'newSectionCount':sum(len(row['newSectionIds']) for row in additions),
  'baselineExercises':sum(len(l['exercises']) for l in old.values()),
  'exercises':sum(len(l['exercises']) for l in current.values()),
  'newExercises':sum(len(row['newExerciseQuestions']) for row in additions),
  'workedExamples':sum('workedExample' in l for l in current.values()),
  'sourceCount':len(sources),'sourceIds':[s['id'] for s in sources],
  'coreLessons':[row['id'] for row in additions],'lessons':additions,
  'baselineLessons':baseline_rows,
  'preservation':{'oldLessonIdsAndOrder':True,'oldSectionIdsAndOrder':True,
    'oldFullExerciseObjectsAndOrder':True,'oldWorkedExamples':True,
    'oldProofStatuses':True,'studyPrerequisitesTargetsAndNextStep':True,
    'learningPathsByteIndependentValueEquality':True,'sourceIdsNoDuplicatesOrAdditions':True},
  'scope':'Data preservation and finite authoring review; no claim of human teaching effectiveness, general theorem completion or full release gates.',
  'humanParticipants':0}
out = Path(__file__).with_name('curriculum-audit.json')
out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({key:report[key] for key in ['sectionCount','newSectionCount','exercises','newExercises','workedExamples','sourceCount']},ensure_ascii=False))
