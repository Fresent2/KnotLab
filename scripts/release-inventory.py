#!/usr/bin/env python3
"""Record the release inventory and verify stable IDs against a supplied earlier ZIP."""
from pathlib import Path
import argparse
import copy
import hashlib
import json
import zipfile

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--baseline', type=Path, required=True)
parser.add_argument('--output', type=Path, default=Path('evidence/iteration-10/release-inventory.json'))
args = parser.parse_args()
root = Path(__file__).resolve().parent.parent

def current(path):
    return json.loads((root / path).read_text())

with zipfile.ZipFile(args.baseline) as archive:
    prefix = next(name for name in archive.namelist() if name.endswith('/package.json') and name.count('/') == 1).split('/')[0] + '/'
    baseline_manifest_bytes = archive.read(prefix + 'archive-manifest.json')
    baseline_manifest = json.loads(baseline_manifest_bytes)
    baseline_payload = {row['path']: row for row in baseline_manifest['files']}
    def earlier(path):
        return json.loads(archive.read(prefix + path))
    chapters = current('data/knowledge/curriculum.json')
    lessons = [lesson for chapter in chapters for lesson in chapter['lessons']]
    old_lessons = [lesson for chapter in earlier('data/knowledge/curriculum.json') for lesson in chapter['lessons']]
    nodes = current('data/knowledge/nodes.json')
    sources = current('data/knowledge/sources.json')
    old_sources = earlier('data/knowledge/sources.json')
    audit = current('data/knowledge/lean-audit.json')
    graph = current('data/knowledge/graph.json')
    theorems = current('data/knowledge/theorems.json')
    figures = current('data/knowledge/textbook-figures.json')['figures']
    learning = current('data/knowledge/learning-paths.json')
    checks = []
    def keep(label, before, after):
        missing = sorted(set(before) - set(after))
        checks.append({'kind': label, 'originalCount': len(before), 'currentCount': len(after), 'missing': missing, 'passed': not missing})
    keep('lesson IDs', [x['id'] for x in old_lessons], [x['id'] for x in lessons])
    keep('chapter IDs', [x['id'] for x in earlier('data/knowledge/curriculum.json')], [x['id'] for x in chapters])
    for category in ['sections']:
        keep('original lesson ' + category + ' IDs',
             [lesson['id'] + '/' + item['id'] for lesson in old_lessons for item in lesson.get(category, []) if 'id' in item],
             [lesson['id'] + '/' + item['id'] for lesson in lessons for item in lesson.get(category, []) if 'id' in item])
    # Historical exercises have no IDs. Verify the actual original question text
    # in its lesson and position; do not report a vacuous zero-ID preservation.
    lessons_by_id = {lesson['id']: lesson for lesson in lessons}
    changed_questions = []
    for lesson in old_lessons:
        revised = lessons_by_id.get(lesson['id'], {}).get('exercises', [])
        for index, exercise in enumerate(lesson.get('exercises', [])):
            if index >= len(revised) or revised[index].get('question') != exercise.get('question'):
                changed_questions.append({'lesson': lesson['id'], 'position': index + 1})
    checks.append({'kind': 'original exercise question texts at original lesson positions',
                   'originalCount': sum(len(lesson.get('exercises', [])) for lesson in old_lessons),
                   'changed': changed_questions, 'passed': not changed_questions,
                   'scope': 'Question text and original lesson position; hints and answers may contain documented mathematical corrections.'})
    changed_exercises = []
    changed_section_order = []
    changed_examples = []
    for lesson in old_lessons:
        revised = lessons_by_id.get(lesson['id'], {})
        old_exercises = lesson.get('exercises', [])
        if revised.get('exercises', [])[:len(old_exercises)] != old_exercises:
            changed_exercises.append(lesson['id'])
        old_ids = [x['id'] for x in lesson.get('sections', [])]
        retained = [x['id'] for x in revised.get('sections', []) if x['id'] in old_ids]
        if retained != old_ids: changed_section_order.append(lesson['id'])
        if revised.get('workedExample') != lesson.get('workedExample'):
            changed_examples.append(lesson['id'])
    checks.extend([
        {'kind': 'full original exercise objects and order', 'originalCount': sum(len(x.get('exercises', [])) for x in old_lessons), 'changed': changed_exercises, 'passed': not changed_exercises},
        {'kind': 'original section ID order within every lesson', 'changed': changed_section_order, 'passed': not changed_section_order},
        {'kind': 'original structured worked examples', 'originalCount': sum(bool(x.get('workedExample')) for x in old_lessons), 'changed': changed_examples, 'passed': not changed_examples},
    ])
    old_study = earlier('data/knowledge/course-study.json')
    study = current('data/knowledge/course-study.json')
    original_study = copy.deepcopy(old_study)
    retained_study = copy.deepcopy(study)
    metadata_failures = []
    for lesson_id, original in old_study['lessons'].items():
        actual = study['lessons'].get(lesson_id)
        lesson = lessons_by_id.get(lesson_id)
        if actual is None or lesson is None:
            metadata_failures.append({'lesson':lesson_id, 'reason':'missing original course-study record'})
            continue
        expected = {'sectionCount':len(lesson.get('sections', [])),
                    'lectureCharacters':sum(len(section['body']) for section in lesson.get('sections', []))}
        if any(actual['completion'].get(key) != value for key, value in expected.items()):
            metadata_failures.append({'lesson':lesson_id, 'reason':'derived completion counts differ', 'expected':expected})
        for key in expected:
            original_study['lessons'][lesson_id]['completion'].pop(key, None)
            retained_study['lessons'][lesson_id]['completion'].pop(key, None)
    checks.append({'kind':'course-study routes and metadata with freshly derived completion counts',
                   'originalCount':len(old_study['lessons']),
                   'preservedFieldsExcept':['completion.sectionCount','completion.lectureCharacters'],
                   'allOtherFieldsPreserved':original_study == retained_study,
                   'metadataFailures':metadata_failures,
                   'passed':not metadata_failures and original_study == retained_study})
    inherited_textbook_figures = earlier('data/knowledge/textbook-figures.json')['figures']
    inherited_local_figures = earlier('data/knowledge/iteration-08/figure-catalog.json')['figures']
    figure_paths = [x['path'] for x in inherited_textbook_figures + inherited_local_figures]
    altered_figures = [path for path in figure_paths if not (root/'apps/web/public'/path).is_file()
                      or archive.read(prefix+'apps/web/public/'+path) != (root/'apps/web/public'/path).read_bytes()]
    checks.append({'kind':'all inherited textbook and local Kauffman SVG bytes',
                   'inheritedTextbookCount':len(inherited_textbook_figures),
                   'inheritedLocalKauffmanCount':len(inherited_local_figures),
                   'originalCount':len(figure_paths), 'changed':altered_figures, 'passed':not altered_figures})
    for category in ['stages', 'goals']:
        keep('learning route ' + category + ' IDs', [x['id'] for x in earlier('data/knowledge/learning-paths.json')[category]], [x['id'] for x in learning[category]])
    keep('original textbook figure IDs', [x['id'] for x in earlier('data/knowledge/textbook-figures.json')['figures']], [x['id'] for x in figures])
    keep('original local Kauffman figure IDs', [x['id'] for x in inherited_local_figures],
         [x['id'] for x in current('data/knowledge/iteration-08/figure-catalog.json')['figures']])
    keep('knowledge IDs', [x['id'] for x in earlier('data/knowledge/nodes.json')], [x['id'] for x in nodes])
    keep('source IDs', [x['id'] for x in old_sources], [x['id'] for x in sources])
    keep('theorem IDs', [x['id'] for x in earlier('data/knowledge/theorems.json')['records']], [x['id'] for x in theorems['records']])
    keep('audited declaration names', [x['name'] for x in earlier('data/knowledge/lean-audit.json')['declarations']], [x['name'] for x in audit['declarations']])
    def edge_keys(value):
        return [json.dumps([x['from'],x['type'],x['to']]) for x in value['edges']]
    keep('original graph edges', edge_keys(earlier('data/knowledge/graph.json')), edge_keys(graph))
    targets = {x['id']: x['target'] for x in lessons}
    changed_targets = [x['id'] for x in old_lessons if targets[x['id']] != x['target']]
    checks.append({'kind': 'original computation targets', 'changed': changed_targets, 'passed': not changed_targets})
    # These verified mathematical kernels are reused without modifications.
    protected = ('packages/math-core/', 'packages/polynomial-engine/', 'packages/knot-model/',
                 'packages/diagram-engine/', 'packages/surgery-engine/', 'packages/certificate-engine/',
                 'packages/geometry-engine/')
    originals = [name[len(prefix):] for name in archive.namelist()
                 if name.startswith(prefix) and not name.endswith('/')
                 and name[len(prefix):].startswith(protected)]
    changes = [path for path in originals if not (root / path).is_file()
               or archive.read(prefix + path) != (root / path).read_bytes()]
    checks.append({'kind': 'original verified mathematical kernel bytes', 'originalFiles': len(originals),
                   'changedOrMissing': changes, 'passed': not changes})
    original_lean = [name[len(prefix):] for name in archive.namelist()
                     if name.startswith(prefix + 'formalization/KnotLab/') and name.endswith('.lean')]
    lean_changes = [path for path in original_lean if not (root / path).is_file()
                    or archive.read(prefix + path) != (root / path).read_bytes()]
    checks.append({'kind': 'original verified Lean module bytes', 'originalFiles': len(original_lean),
                   'changedOrMissing': lean_changes, 'passed': not lean_changes})
    pins = ('package-lock.json', 'formalization/lean-toolchain', 'formalization/lake-manifest.json')
    changed_pins = [path for path in pins if archive.read(prefix + path) != (root / path).read_bytes()]
    checks.append({'kind': 'fixed dependency and formal toolchain bytes', 'files': list(pins),
                   'changed': changed_pins, 'passed': not changed_pins})
    old_records = {row['id']: row for row in earlier('data/knowledge/theorems.json')['records']}
    changed_statements = [row['id'] for row in theorems['records'] if row['id'] in old_records
                          and any(row.get(field) != old_records[row['id']].get(field)
                                  for field in ('statement', 'formula', 'hypotheses', 'entryKind'))]
    checks.append({'kind': 'original theorem statements and hypotheses', 'changed': changed_statements,
                   'scope': 'All original statement, formula, hypotheses and entryKind values must equal the supplied immutable baseline archive: ' + args.baseline.name,
                   'passed': not changed_statements})
    old_order = [row['id'] for row in earlier('data/knowledge/theorems.json')['records']]
    retained_order = [row['id'] for row in theorems['records'] if row['id'] in old_records]
    checks.append({'kind':'original theorem ID order', 'originalCount':len(old_order),
                   'passed':retained_order == old_order})
    historical = []
    historical_changed = []
    old_iterations = {Path(path).parts[1] for path in baseline_payload
                      if len(Path(path).parts) > 1 and Path(path).parts[0] in {'docs','evidence'}
                      and Path(path).parts[1].startswith('iteration-')}
    for name in archive.namelist():
        if not name.startswith(prefix) or name.endswith('/'): continue
        relative = name[len(prefix):]
        parts = Path(relative).parts
        if len(parts) > 1 and parts[0] in {'docs','evidence'} and parts[1] in old_iterations:
            historical.append(relative)
            if not (root/relative).is_file() or (root/relative).read_bytes() != archive.read(name):
                historical_changed.append(relative)
    checks.append({'kind':'all inherited iteration documentation and raw evidence bytes',
                   'inheritedIterations': sorted(old_iterations),
                   'originalFiles':len(historical), 'changedOrMissing':historical_changed,
                   'passed':not historical_changed})

old_figure_ids = {row['id'] for row in inherited_textbook_figures}
new_figures = [row for row in figures if row['id'] not in old_figure_ids]
old_source_ids = {row['id'] for row in old_sources}
old_lessons_by_id = {lesson['id']: lesson for lesson in old_lessons}
new_sections = [{'lessonId': lesson['id'], 'sectionId': section['id'], 'title': section.get('title')}
                for lesson in lessons
                for section in lesson.get('sections', [])
                if section['id'] not in {x['id'] for x in old_lessons_by_id.get(lesson['id'], {}).get('sections', [])}]
new_exercises = [{'lessonId': lesson['id'], 'position': index + 1, 'question': exercise.get('question')}
                 for lesson in lessons
                 for index, exercise in enumerate(lesson.get('exercises', []))
                 if index >= len(old_lessons_by_id.get(lesson['id'], {}).get('exercises', []))]

report = {
    'baseline': args.baseline.name,
    'baselineBytes': args.baseline.stat().st_size,
    'baselineSha256': hashlib.sha256(args.baseline.read_bytes()).hexdigest(),
    'baselinePayloadFiles': len(baseline_payload),
    'baselineManifestSha256': hashlib.sha256(baseline_manifest_bytes).hexdigest(),
    'inventory': {
        'chapters': len(chapters), 'lessons': len(lessons), 'knowledgeNodes': len(nodes), 'graphEdges': len(graph['edges']),
        'workedExamples': sum(bool(x.get('workedExample')) for x in lessons),
        'exercises': sum(len(x.get('exercises', [])) for x in lessons),
        'lectureSections': sum(len(x.get('sections', [])) for x in lessons),
        'sources': len(sources), 'readSources': sum(x['readStatus'] == 'read' for x in sources),
        'auditedDeclarations': len(audit['declarations']), 'auditedTheorems': sum(x['theorem'] for x in audit['declarations']),
        'learningUnits': len(learning['stages']), 'questionRoutes': len(learning['goals']),
        'textbookFigures': len(figures), 'inheritedTextbookFigures': len(inherited_textbook_figures), 'computedTextbookFigures': sum(x['computed'] for x in figures),
        'inherited08LocalFigures': len(inherited_local_figures), 'newTextbookFigures': len(new_figures), 'totalCataloguedSvgFigures': len(figures) + len(inherited_local_figures),
        'figureScope': 'Counts and additions are derived from the immutable supplied ZIP. Global textbook figures and the separate local Kauffman catalog retain separate counts.',
        'teachingTheorems': theorems['summary']['independentTeachingTheorems'],
        'naturalProofs': theorems['summary']['naturalComplete'], 'dualProofs': theorems['summary']['dualComplete'],
    },
    'newObjects': {
        'textbookFigureIds': [row['id'] for row in new_figures],
        'sourceIds': [row['id'] for row in sources if row['id'] not in old_source_ids],
        'lectureSections': new_sections,
        'exercises': new_exercises,
    },
    'preservationChecks': checks,
    'passed': all(x['passed'] for x in checks),
}
output = args.output if args.output.is_absolute() else root / args.output
output.parent.mkdir(parents=True, exist_ok=True)
output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps(report, ensure_ascii=False, indent=2))
raise SystemExit(0 if report['passed'] else 1)
