"""Independent integer/Fraction review of Iteration07 figure and exercise mathematics.
No TypeScript imports or production geometry routines are used.
This verifies these finite examples, not a universal motion or covering theorem.
"""
from pathlib import Path
from fractions import Fraction as F
import json, hashlib
ROOT=Path(__file__).resolve().parents[1]
path=ROOT/'data/knowledge/iteration-07/figure-fixtures.json'
data=json.loads(path.read_text())
sub=lambda a,b:[x-y for x,y in zip(a,b)]
cross=lambda a,b:[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
dot=lambda a,b:sum(x*y for x,y in zip(a,b))
qv=lambda v:list(map(F,v))
lerp=lambda a,b,t:[(1-t)*x+t*y for x,y in zip(a,b)]
checks=[]

b=data['motion-intermediate-collision']
V0=qv([0,0,-1]);V1=qv(b['input']['request']['to'])
Q=qv([0,-1,0]);R=qv([0,1,0])
point=lerp(V0,V1,F(1,2))
assert point==lerp(Q,R,F(1,2))==[0,0,0]
assert b['result']['collision']['timeExact']=='1/2'
# The two displayed endpoints are not on this obstacle; whole embedding is independently
# checked by the geometry suite, not inferred from these three coordinate equations.
assert lerp(V0,V1,F(0))!=point and lerp(V0,V1,F(1))!=point
checks.append({'name':'actual intermediate collision','time':'1/2','point':list(map(str,point))})

u=data['motion-boundary-uncertain']; tri=u['result']['triangles'][0]
a,v0,v1=map(qv,[tri['anchor'],tri['from'],tri['to']])
radial=sub(v0,a); displacement=sub(v1,v0); normal=cross(radial,displacement)
area=dot(normal,normal); scale=dot(radial,radial)*dot(displacement,displacement)
ratio=area/scale
assert area>0 and ratio<F(1,10**20)
if 'sineSquaredExact' in tri: assert F(tri['sineSquaredExact'])==ratio
assert u['result']['status']=='uncertain' and 'collision' not in u['result']
checks.append({'name':'actual near-degenerate rational margin','sineSquaredExact':str(ratio),'threshold':'1/100000000000000000000','isCollisionClaim':False})

# Barycentric ↔ time correspondence, with exact endpoint exception.
for a,b,c in [(F(1,2),F(1,8),F(3,8)),(F(0),F(1,2),F(1,2)),(F(1,3),F(1,3),F(1,3))]:
    anchor=qv([-2,0,0]);start=qv([0,2,0]);finish=qv([0,2,1]);s=b+c;t=c/s
    point=[a*x+b*y+c*z for x,y,z in zip(anchor,start,finish)]
    assert point==lerp(anchor,lerp(start,finish,t),s)
assert (F(1,8)+F(3,8),F(3,8)/(F(1,8)+F(3,8)))==(F(1,2),F(3,4))
checks.append({'name':'barycentric time recovery','exerciseSolution':{'s':'1/2','time':'3/4'}})

det=lambda a,b:a[0]*b[1]-a[1]*b[0]
def intersection(a,b):
    p,q=qv(a['from']),qv(b['from']);u=sub(qv(a['to']),p);v=sub(qv(b['to']),q);w=sub(q,p);d=det(u,v)
    if d==0: return {'kind':'parallel-disjoint'} if det(w,u)!=0 else {'kind':'collinear'}
    s,r=det(w,v)/d,det(w,u)/d
    if not 0<s<1 or not 0<r<1:return {'kind':'disjoint'}
    x,y=lerp(p,qv(a['to']),s),lerp(q,qv(b['to']),r)
    assert x[:2]==y[:2]
    return {'kind':'crossing','parameters':[str(s),str(r)],'xy':list(map(str,x[:2])),'depthDifference':str(x[2]-y[2]),'determinant':str(d)}
p=data['projection-evidence-ports']; hit=intersection(*p['edges'])
assert hit['parameters']==p['parameters'] and hit['depthDifference']=='2' and hit['determinant']=='16'
assert all(det(p['ports'][i]['direction'],p['ports'][(i+1)%4]['direction'])>0 for i in range(4))
assert [i%4 for i in range(3,7)]==p['pdPortOrder']
checks.append({'name':'local rational crossing parameters, depths and CCW ports','result':hit})
p=data['projection-pair-completeness'];found=[]
for i,a in enumerate(p['edges']):
    for b in p['edges'][i+1:]:
        result=intersection(a,b);found.append({'pair':[a['id'],b['id']],**result})
assert [x['kind'] for x in found]==['crossing','crossing','parallel-disjoint']
assert [x.get('parameters') for x in found[:2]]==[['1/4','1/2'],['3/4','1/2']]
checks.append({'name':'complete local pair enumeration','pairs':found})

def clean(p):return {e:c for e,c in p.items() if c}
def add(p,q):
    r=p.copy()
    for e,c in q.items():r[e]=r.get(e,0)+c
    return clean(r)
def mul(p,q):
    r={}
    for i,a in p.items():
        for j,b in q.items():r[i+j]=r.get(i+j,0)+a*b
    return clean(r)
def neg(p):return {e:-c for e,c in p.items()}
def poly(v):return {e:int(c) for e,c in v}
for id in ['lifted-cell-boundary','fox-prefix-lift']:
    f=data[id];rows=[{}, {}, {}];h=0;heights=[0];steps=[]
    for letter in f['relation']['word']:
        power=h if letter['exponent']==1 else h-1
        rows[letter['generator']]=add(rows[letter['generator']],{power:letter['exponent']})
        steps.append((h,h+letter['exponent'],power));h+=letter['exponent'];heights.append(h)
    assert h==0 and rows==[poly(r) for r in f['row']]
    assert all((s['before'],s['after'],s['power'])==x for s,x in zip(f['steps'],steps))
    assert not add(add(rows[0],rows[1]),rows[2])
    if id=='lifted-cell-boundary':assert heights==[0,1,2,1,0]
    else:assert heights==[0,-1,0,1,0] and rows==[{0:-1},{-1:1},{-1:-1,0:1}]
    checks.append({'name':id+' independent word-chain computation','heights':heights,'row':rows})
f=data['alexander-kernel-basis'];coords=list(map(poly,f['coordinates']))
assert coords+[neg(add(*coords))]==list(map(poly,f['row']))
m=[[poly(x) for x in row] for row in f['minor']]
minor=add(mul(m[0][0],m[1][1]),neg(mul(m[0][1],m[1][0])))
assert minor==poly(f['raw'])=={0:1,1:-1,2:1}
checks.append({'name':'kernel coordinates and trefoil determinant','raw':minor,'normalized':{-1:1,0:-1,1:1}})
mm=lambda a,b:[[sum(x*y for x,y in zip(row,col)) for col in zip(*b)] for row in a]
S=[[-1,0],[1,-1]];P=[[1,1],[0,1]]
changed=mm(mm(list(map(list,zip(*P))),S),P)
assert changed==[[-1,-1],[0,-1]]
def seifert_det(S):
    m=[[clean({0:S[i][j],1:-S[j][i]}) for j in range(2)] for i in range(2)]
    return add(mul(m[0][0],m[1][1]),neg(mul(m[0][1],m[1][0])))
assert seifert_det(S)==seifert_det(changed)=={0:1,1:-1,2:1}
checks.append({'name':'given-matrix basis-change exercise only','newMatrix':changed,'geometricPairingComputed':False})
result={'scope':'Independent finite example arithmetic; no TypeScript production calls, no universal theorem or human trial claim.',
 'input':'data/knowledge/iteration-07/figure-fixtures.json','inputSha256':hashlib.sha256(path.read_bytes()).hexdigest(),'checks':checks,'passed':len(checks)}
print(json.dumps(result,ensure_ascii=False,indent=2))
