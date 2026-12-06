#!/usr/bin/env python3
"""Independent exact finite checks for the two new course figures; does not import their generators or TS kernels."""
from pathlib import Path
from fractions import Fraction
from itertools import product, permutations
from datetime import datetime, timezone
import argparse, copy, hashlib, json, xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1];DATA=ROOT/'data/knowledge/iteration-10'
parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--output',type=Path,default=ROOT/'evidence/iteration-10/curriculum/figure-check.json');args=parser.parse_args()
ledger_bytes=(DATA/'course-experiments.json').read_bytes();ledger=json.loads(ledger_bytes)
catalog=json.loads((DATA/'course-figure-catalogue.json').read_text());fixtures=json.loads((DATA/'course-figure-fixtures.json').read_text())
sha=lambda b:hashlib.sha256(b).hexdigest();checks=[]
def check(name,condition,detail=None):
 assert condition,f'{name}: {detail}'
 checks.append({'check':name,'passed':True,**({'detail':detail} if detail is not None else {})})
def clean(p):return {e:c for e,c in p.items() if c}
def poly(xs):return clean({int(e):int(c) for e,c in xs})
def serial(p):return [[e,str(c)] for e,c in sorted(clean(p).items())]
def add(a,b):
 c=dict(a)
 for e,k in b.items():c[e]=c.get(e,0)+k
 return clean(c)
def mul(a,b):
 c={}
 for e,k in a.items():
  for f,l in b.items():c[e+f]=c.get(e+f,0)+k*l
 return clean(c)
def power(a,n):
 assert n>=0
 out={0:1}
 for _ in range(n):out=mul(out,a)
 return out
def determinant(matrix):
 n=len(matrix);out={}
 for sigma in permutations(range(n)):
  term={0:(-1)**sum(sigma[i]>sigma[j] for i in range(n) for j in range(i+1,n))}
  for i,j in enumerate(sigma):term=mul(term,matrix[i][j])
  out=add(out,term)
 return out
def exact_intersections(drawing):
 assert len(drawing['components'])==1
 component=drawing['components'][0];points=component['points'];n=len(points);hits={}
 point=lambda i:(Fraction(points[i]['x']),Fraction(points[i]['y']))
 def sub(a,b):return (a[0]-b[0],a[1]-b[1])
 cross=lambda a,b:a[0]*b[1]-a[1]*b[0]
 edge=lambda i:component['id']+':'+points[i]['id']+'>'+points[(i+1)%n]['id']
 for i in range(n):
  for j in range(i+1,n):
   if j==i+1 or (i==0 and j==n-1):continue
   a=point(i);b=point(j);u=sub(point((i+1)%n),a);v=sub(point((j+1)%n),b);den=cross(u,v)
   if not den:continue
   s=cross(sub(b,a),v)/den;r=cross(sub(b,a),u)/den
   if 0<s<1 and 0<r<1:
    key='|'.join(sorted([edge(i),edge(j)]));over=drawing['choices'][key]
    assert over in {edge(i),edge(j)}
    sign=(1 if den>0 else -1)*(1 if over==edge(i) else -1)
    hits[key]={'edges':{edge(i),edge(j)},'over':over,'sign':sign}
 assert set(hits)==set(drawing['choices']), 'A choice omitted or fabricated a proper crossing.'
 return hits
def validate_case(case):
 drawing=case['drawing'];diagram=case['diagram'];result=case['result'];n=len(diagram['crossings'])
 assert n==3 and len(drawing['components'][0]['points'])==12
 hits=exact_intersections(drawing);assert len(hits)==n
 for hit in case['crossings']:
  h=hits[hit['key']];assert h['edges']=={hit['firstEdge'],hit['secondEdge']} and h['over']==hit['overEdge']
 # A standalone union-find of all actual diagram arcs plus all local smoothing pairings.
 total={};states={};delta={2:-1,-2:-1}
 for choices in product('AB',repeat=n):
  parents=list(range(4*n))
  def find(p):
   while parents[p]!=p:p=parents[p]
   return p
  def join(a,b):parents[find(a)]=find(b)
  for arc in diagram['arcs']:join(arc['from'],arc['to'])
  for i,(crossing,choice) in enumerate(zip(diagram['crossings'],choices)):
   pairs=[(0,3),(1,2)] if ((choice=='A')==(crossing['over']==0)) else [(0,1),(2,3)]
   for a,b in pairs:join(4*i+a,4*i+b)
  circles=len({find(i) for i in range(4*n)})+diagram['isolatedCircles'];a_minus_b=choices.count('A')-choices.count('B')
  contribution=mul({a_minus_b:1},power(delta,circles-1));total=add(total,contribution)
  states[''.join(choices)]=(circles,a_minus_b,contribution)
 assert len(result['bracket']['states'])==2**n
 seen=set()
 for state in result['bracket']['states']:
  word=''.join(state['choices']);assert word not in seen;seen.add(word)
  circles,weight,contribution=states[word]
  assert (state['circles'],state['aMinusB'],poly(state['contribution']))==(circles,weight,contribution)
 assert seen==set(states)
 writhe=sum(h['sign'] for h in hits.values());normalization={-3*writhe:-1 if writhe%2 else 1}
 jones=mul(normalization,total)
 assert result['bracket']['writhe']==writhe and poly(result['bracket']['bracket'])==total
 assert poly(result['bracket']['normalization'])==normalization and poly(result['bracket']['jones'])==jones
 assert all(e%4==0 for e in jones);jt={-e//4:c for e,c in jones.items()};assert poly(case['jonesT'])==jt
 # Direct prefix-height Fox computation, independent Leibniz determinant (not the subset DP).
 fox=result['alexander'];g=len(fox['presentation']['generators']);matrix=[]
 for row,relation in enumerate(fox['presentation']['relations']):
  derivatives=[{} for _ in range(g)];height=0
  for i,letter in enumerate(relation['word']):
   sign=letter['exponent'];assert sign in {-1,1};after=height+sign
   contribution={height if sign==1 else after:sign}
   step=fox['derivatives'][row]['steps'][i]
   assert (step['prefixExponent'],step['nextPrefixExponent'],poly(step['contribution']))==(height,after,contribution)
   derivatives[letter['generator']]=add(derivatives[letter['generator']],contribution);height=after
  assert height==0;matrix.append(derivatives)
 assert matrix==[[poly(p) for p in row] for row in fox['matrix']]
 reduced=[[p for j,p in enumerate(row) if j!=fox['deletedColumn']] for i,row in enumerate(matrix) if i!=fox['deletedRow']]
 assert reduced==[[poly(p) for p in row] for row in fox['minor']]
 raw=determinant(reduced);assert raw==poly(fox['raw'])
 normalized=mul({fox['shift']:fox['sign']},raw);assert normalized==poly(fox['normalized'])
 assert sum(normalized.values())==int(fox['normalizedAtOne'])==1
 return {'jones':jt,'alexander':normalized,'writhe':writhe,'states':states,'hits':hits}
recomputed={}
for case in ledger['cases']:
 recomputed[case['id']]=validate_case(case);check('exact crossings, all states, Fox prefixes and determinant '+case['id'],True)
a,b=ledger['cases'];ra,rb=[recomputed[c['id']] for c in ledger['cases']]
check('same geometric points and component directions',a['drawing']['components']==b['drawing']['components'])
check('every and only crossing switched',set(ra['hits'])==set(rb['hits']) and all(ra['hits'][k]['over']!=rb['hits'][k]['over'] for k in ra['hits']))
check('observed mirror relation and information contrast',rb['jones']=={-e:c for e,c in ra['jones'].items()} and ra['jones']!=rb['jones'] and ra['alexander']==rb['alexander'])
check('course numerical claims match actual cases',ra['jones']=={1:1,3:1,4:-1} and ra['alexander']=={-1:1,0:-1,1:1})

def validate_walk(walk):
 assert walk['word']==[{'generator':'x','exponent':1},{'generator':'y','exponent':1},{'generator':'x','exponent':-1},{'generator':'y','exponent':-1}]
 height=0;chain={'x':{},'y':{}};boundary={}
 for i,letter in enumerate(walk['word']):
  after=height+letter['exponent'];base=height if letter['exponent']==1 else after
  coefficient={base:letter['exponent']};step=walk['steps'][i]
  assert (step['fromLayer'],step['toLayer'],step['baseLayer'],poly(step['coefficient']))==(height,after,base,coefficient)
  chain[letter['generator']]=add(chain[letter['generator']],coefficient)
  boundary=add(boundary,{after:1,height:-1});height=after
 assert height==walk['finalLayer']==walk['initialLayer']==0
 assert chain=={g:poly(p) for g,p in walk['chain'].items()} and chain=={'x':{0:1,1:-1},'y':{0:-1,1:1}}
 assert boundary=={} and mul({1:1,0:-1},add(chain['x'],chain['y']))=={}
 assert walk['attachedTwoCells']==[]
 return chain
validate_walk(ledger['coverWalk']);check('negative letters use descending edge layer and chain boundary vanishes',True)

# Four specific corruption cases: state completeness, an algebraic cell, and both prefix/lift displays.
mutant=copy.deepcopy(a);mutant['result']['bracket']['states'].pop()
for label,mutation in [
 ('altered Fox matrix coefficient',lambda c:c['result']['alexander']['matrix'][0][0][0].__setitem__(1,'9')),
 ('wrong negative-prefix contribution',lambda c:c['result']['alexander']['derivatives'][0]['steps'][2].__setitem__('contribution',[[2,'-1']]))]:
 c=copy.deepcopy(a);mutation(c)
 try:validate_case(c)
 except AssertionError:check('reject '+label,True)
 else:raise AssertionError('Corrupted case accepted: '+label)
try:validate_case(mutant)
except AssertionError:check('reject omitted complete state',True)
else:raise AssertionError('Missing state was accepted.')
bad_walk=copy.deepcopy(ledger['coverWalk']);bad_walk['steps'][2]['baseLayer']=2
try:validate_walk(bad_walk)
except AssertionError:check('reject negative-letter edge at wrong layer',True)
else:raise AssertionError('Wrong negative layer was accepted.')

sources={s['id'] for s in json.loads((ROOT/'data/knowledge/sources.json').read_text())}
theorems={t['id'] for t in json.loads((ROOT/'data/knowledge/theorems.json').read_text())['records']}
ns={'s':'http://www.w3.org/2000/svg'}
for f in catalog['figures']:
 path=ROOT/'apps/web/public'/f['path'];data=path.read_bytes();svg=ET.fromstring(data);fixture=fixtures[f['id']]
 check('SVG hash, namespace, dimensions and source '+f['id'],sha(data)==f['sha256'] and svg.tag=='{'+ns['s']+'}svg' and svg.attrib['viewBox']==f'0 0 1040 {f["height"]}' and fixture['sourceSha256']==sha(ledger_bytes))
 check('actual source and theorem IDs '+f['id'],set(f['source']['referenceIds'])<=sources and set(f['theoremIds'])<=theorems)
 metadata=json.loads(svg.find('s:metadata',ns).text);check('SVG records exact ledger identity '+f['id'],metadata['sourceSha256']==sha(ledger_bytes))
 if f['id']=='trefoil-mirror-information':
  panels=svg.findall('s:g',ns);expected=[('reference-trefoil','jones',ra['jones']),('full-mirror-trefoil','jones',rb['jones']),('both','alexander',ra['alexander'])]
  for panel,(case,route,terms) in zip(panels,expected):
   assert (panel.attrib['data-case'],panel.attrib['data-route'])==(case,route)
   stems=[e for e in panel if 'data-stem' in e.attrib]
   check('all and only computed coefficients plotted '+case,{int(e.attrib['data-exponent']):int(e.attrib['data-coefficient']) for e in stems}==terms and len(stems)==len(terms))
   for stem in stems:
    e=int(stem.attrib['data-exponent']);c=int(stem.attrib['data-coefficient'])
    assert float(stem.attrib['x1'])==float(stem.attrib['x2'])==615+75*e and float(stem.attrib['y1'])-float(stem.attrib['y2'])==36*c
  check('one common exponent and coefficient scale',True)
 else:
  edges=[e for e in svg if 'data-positive-generator' in e.attrib]
  check('exact positive edge orientations',sorted((e.attrib['data-positive-generator'],int(e.attrib['data-from-layer']),int(e.attrib['data-to-layer'])) for e in edges)==[('x',0,1),('x',1,2),('y',0,1),('y',1,2)])
  steps=[e for e in svg if 'data-walk-step' in e.attrib]
  check('all four displayed walk arrows',len(steps)==4)
  for e,step in zip(steps,ledger['coverWalk']['steps']):
   attrs=e.attrib
   assert [int(attrs['data-'+key]) for key in ['walk-step','from-layer','to-layer','letter-exponent','base-layer']]==[step['index'],step['fromLayer'],step['toLayer'],step['exponent'],step['baseLayer']]
   assert (float(attrs['x2'])>float(attrs['x1']))==(step['exponent']==1) and 'marker-end' in attrs
  check('negative traversals visibly point toward lower layer',True)
  check('cover figure explicitly excludes attached relations',fixture['attachedTwoCells']==[] and '未附加' in ''.join(svg.itertext()))

result={'recordedUtc':datetime.now(timezone.utc).isoformat(),'passed':True,'sourceSha256':sha(ledger_bytes),'checks':checks,
 'counts':{'figures':2,'actualDrawingCases':2,'independentlyEnumeratedStates':16,'actualFoxMatrices':2,'explicitCoverSteps':4,'rejectedCorruptions':4},
 'scope':'Exact rational crossings, standalone matching state sums, Fox prefixes, Leibniz determinants, mirror transformation, covering-edge directions, and SVG data. No theorem of general knot classification or Chinese semantic equivalence is claimed.','humanParticipants':0}
args.output.parent.mkdir(parents=True,exist_ok=True);args.output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'passed':True,'checks':len(checks),'counts':result['counts'],'output':str(args.output)},ensure_ascii=False))
