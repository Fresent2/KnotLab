#!/usr/bin/env python3
"""Independent retention, source/target and concrete arithmetic checks for the Iteration10 course additions.

This checks finite data and the listed hand calculations, not Chinese semantic equivalence or a general topological theorem.
"""
from pathlib import Path
from datetime import datetime, timezone
import argparse, hashlib, json, re
from fractions import Fraction

ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--overlay-only',action='store_true',help='Check draft additions before central source/figure merging or course application.')
parser.add_argument('--output',type=Path,default=ROOT/'evidence/iteration-10/curriculum/check.json')
args=parser.parse_args()
read=lambda p:json.loads((ROOT/p).read_text(encoding='utf8'))
data=read('data/knowledge/iteration-10/course-enrichment.json')
baseline_path=ROOT/data['baseline']['path']
assert hashlib.sha256(baseline_path.read_bytes()).hexdigest()==data['baseline']['sha256']
baseline=json.loads(baseline_path.read_text(encoding='utf8')); original={l['id']:l for c in baseline for l in c['lessons']}
current=read('data/knowledge/curriculum.json');actual={l['id']:l for c in current for l in c['lessons']}
sources={s['id'] for s in read('data/knowledge/sources.json')}
figures={f['id'] for f in read('data/knowledge/textbook-figures.json')['figures']}
theorems={x['id'] for x in read('data/knowledge/theorems.json')['records']}
history_path=ROOT/'data/knowledge/iteration-10/knot-history.json'
history=json.loads(history_path.read_text(encoding='utf8')) if history_path.exists() else None
history_ids={m['id'] for m in history.get('milestones',[])} if history else set()
checks=[]
def check(label,condition,detail=None):
 assert condition, f'{label}: {detail}'
 checks.append({'check':label,'passed':True,**({'detail':detail} if detail is not None else {})})
check('all 8 chapters and 38 lesson IDs/order remain',[ (c['id'],[l['id'] for l in c['lessons']]) for c in current]==[(c['id'],[l['id'] for l in c['lessons']]) for c in baseline])
check('immutable snapshot counts',(len(baseline),len(original),sum(len(l['sections']) for l in original.values()),sum(len(l['exercises']) for l in original.values()))==(8,38,410,191))
overlay={x['lessonId']:x for x in data['lessons']}
check('exactly eight distinct existing lessons',len(overlay)==len(data['lessons'])==8 and set(overlay)<=set(original))
jones={x['lessonId']:x for x in read('data/knowledge/jones-course.json')['lessons']}
new_sections=[];new_questions=[]
for id,old in original.items():
 cur=actual[id]
 check('inherited lesson fields '+id,{k:v for k,v in cur.items() if k not in {'sections','exercises'}}=={k:v for k,v in old.items() if k not in {'sections','exercises'}})
 check('full inherited sections and order '+id,cur['sections'][:len(old['sections'])]==old['sections'])
 check('full inherited exercise objects and order '+id,cur['exercises'][:len(old['exercises'])]==old['exercises'])
 if not args.overlay_only:
  added=overlay.get(id,{'sections':[],'exercises':[]})
  extra=jones.get(id,{'sections':[],'exercises':[]})
  check('exact declared additions '+id,cur['sections']==old['sections']+added['sections']+extra['sections'] and cur['exercises']==old['exercises']+added['exercises']+extra['exercises'])
for id,add in overlay.items():
 check('three substantive sections and two answered tasks '+id,len(add['sections'])==3 and len(add['exercises'])==2)
 check('motivation and historical links '+id,len(add['motivation'])>=30 and bool(add['historyMilestones']))
 for s in add['sections']:
  new_sections.append(s['id'])
  check('section length and new ID '+s['id'],s['id'].startswith('iteration10-') and len(s['body'])>=160 and '\\n' not in s['body'])
  if not args.overlay_only:
   check('existing section references '+s['id'],all(r['sourceId'] in sources for r in s.get('references',[])))
   check('existing figure references '+s['id'],set(s.get('figures',[]))<=figures)
   check('existing theorem reference '+s['id'],s.get('theoremId') is None or s['theoremId'] in theorems)
 for e in add['exercises']:
  new_questions.append(e['question'])
  check('distinct answered task '+id,all(isinstance(e.get(k),str) and len(e[k])>=15 for k in ['question','hint','answer']))
 if not args.overlay_only: check('existing history targets '+id,set(add['historyMilestones'])<=history_ids,add['historyMilestones'])
check('unique new section IDs and question text',len(new_sections)==len(set(new_sections))==24 and len(new_questions)==len(set(new_questions))==16)

# Independent finite calculations used in the new teaching tasks.
def compose(a,b):return tuple(a[b[i]-1] for i in range(3))
u=(2,1,3);v=(1,3,2)
check('S3 relation and noncommutativity',compose(compose(u,v),u)==compose(compose(v,u),v)==(3,2,1) and compose(u,v)!=compose(v,u))
positive={1:1,3:1,4:-1};mirror={-1:1,-3:1,-4:-1}
value=lambda p,t:sum(Fraction(c)*Fraction(t)**e for e,c in p.items())
check('Jones evaluations retain fractions',[(value(positive,t),value(mirror,t)) for t in [1,-1,2]]==[(1,1),(-3,-3),(-6,Fraction(9,16))])
counter=[[1,-1],[-2,2]]
check('row-zero counterexample has nonunit-related minors',all(sum(row)==0 for row in counter) and [counter[1-r][1-c] for r,c in [(0,0),(0,1),(1,0),(1,1)]]==[2,-2,-1,1])
check('complete state pagination',2**12==4096 and (2**12)//32==128)
new_strings=[]
def strings(obj):
 if isinstance(obj,str):new_strings.append(obj)
 elif isinstance(obj,list):
  for x in obj:strings(x)
 elif isinstance(obj,dict):
  for x in obj.values():strings(x)
for additions in (data['lessons'], list(jones.values())):
 strings(additions)
for id,add in jones.items():
 check('Jones section IDs and linked milestones '+id, id in original and all(s['id'].startswith('jones-reading-') for s in add['sections']) and set(add['historyMilestones']) <= history_ids)
 if not args.overlay_only:
  check('Jones sections cite registered works '+id, all(s.get('references') and all(r['sourceId'] in sources for r in s['references']) for s in add['sections']))
check('no accidental control characters',all(not any(ord(c)<32 and c not in '\n\t' for c in s) for s in new_strings))
check('balanced inline math delimiters',all(s.count('$')%2==0 for s in new_strings))
result={'recordedUtc':datetime.now(timezone.utc).isoformat(),'mode':'overlay-only' if args.overlay_only else 'applied-course',
 'baselineSha256':data['baseline']['sha256'],'overlaySha256':hashlib.sha256((ROOT/'data/knowledge/iteration-10/course-enrichment.json').read_bytes()).hexdigest(),
 'jonesOverlaySha256':hashlib.sha256((ROOT/'data/knowledge/jones-course.json').read_bytes()).hexdigest(),
 'counts':{'chapters':8,'lessons':38,'inheritedSections':410,'inheritedExercises':191,'inheritedWorkedExamples':38,'enrichedLessons':len(set(overlay) | set(jones)),'addedSections':sum(len(add['sections']) for add in [*overlay.values(),*jones.values()]),'addedExercises':sum(len(add['exercises']) for add in [*overlay.values(),*jones.values()]),'expectedSections':sum(len(l['sections']) for l in actual.values()),'expectedExercises':sum(len(l['exercises']) for l in actual.values())},
 'checks':checks,'passed':True,'scope':'Exact inherited-object preservation, actual references/targets after merge, and specific finite hand calculations. Not a proof of all Chinese claims or human learning effectiveness.','humanParticipants':0}
args.output.parent.mkdir(parents=True,exist_ok=True);args.output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'passed':True,'mode':result['mode'],'checks':len(checks),'counts':result['counts'],'output':str(args.output)},ensure_ascii=False))
