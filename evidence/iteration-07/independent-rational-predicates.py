"""Independent finite oracle: exact feasible vertices of bounded affine polytopes.
No production TypeScript predicate is imported. Python Fraction converts each saved
binary64 value exactly. The oracle solves linear systems and enumerates active
constraints, instead of using the production plane/barycentric clipping algorithm.
"""
from fractions import Fraction as F
from itertools import combinations
from pathlib import Path
from random import Random
import hashlib
import json

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'data/spatial/iteration-07/exact-predicate-regression.json'
rng = Random(202607)

def fv(p): return tuple(F(x) for x in p)
def sub(a,b): return tuple(x-y for x,y in zip(a,b))
def cross(a,b): return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def dot(a,b): return sum(x*y for x,y in zip(a,b))
def solve(rows, n):
    a = [[F(x) for x in row] for row in rows]
    for col in range(n):
        pivot = next((j for j in range(col,n) if a[j][col]), None)
        if pivot is None: return None
        a[col],a[pivot] = a[pivot],a[col]
        factor = a[col][col]; a[col] = [x/factor for x in a[col]]
        for j in range(n):
            if j != col:
                f=a[j][col];a[j]=[x-f*y for x,y in zip(a[j],a[col])]
    return tuple(a[i][-1] for i in range(n))
def feasible(equalities, inequalities, n):
    # inequalities are c.x >= rhs; every nonempty bounded feasible polytope has a vertex.
    constraints=equalities+inequalities
    for indices in combinations(range(len(constraints)),n):
        x=solve([constraints[i] for i in indices],n)
        if x is None: continue
        if all(dot(row[:-1],x)==row[-1] for row in equalities) and all(dot(row[:-1],x)>=row[-1] for row in inequalities): return True
    return False
def triangle(a,b,c,p,q):
    a,b,c,p,q=map(fv,(a,b,c,p,q));r=sub(b,a);s=sub(c,a);d=sub(q,p);w=sub(p,a)
    eq=[[r[k],s[k],-d[k],w[k]] for k in range(3)]
    # a + beta*r + gamma*s = p + t*d; beta,gamma>=0; beta+gamma<=1; 0<=t<=1.
    inequalities=[[1,0,0,0],[0,1,0,0],[-1,-1,0,-1],[0,0,1,0],[0,0,-1,-1]]
    return feasible(eq,inequalities,3)
def segment(a,b,c,d):
    a,b,c,d=map(fv,(a,b,c,d));r=sub(b,a);s=sub(d,c);w=sub(c,a)
    eq=[[r[k],-s[k],w[k]] for k in range(3)]
    return feasible(eq,[[1,0,0],[-1,0,-1],[0,1,0],[0,-1,-1]],2)
def point(planar=False): return [rng.randint(-4,4),rng.randint(-4,4),0 if planar else rng.randint(-4,4)]
def valid_triangle(planar=False):
    while True:
        a,b,c=[point(planar) for _ in range(3)]
        if any(cross(sub(b,a),sub(c,a))): return a,b,c

t=[]
for i in range(32):
    a,b,c=valid_triangle();p,q=point(),point()
    while p==q:q=point()
    t.append(dict(id=f'generic-{i}',a=a,b=b,c=c,p=p,q=q))
for i in range(48):
    a,b,c=valid_triangle(True);p,q=point(True),point(True)
    while p==q:q=point(True)
    t.append(dict(id=f'coplanar-{i}',a=a,b=b,c=c,p=p,q=q))
for i in range(32):
    a,b,c=valid_triangle();normal=cross(sub(b,a),sub(c,a));x=[(a[k]+b[k]+2*c[k])/4 for k in range(3)]
    p=[x[k]-normal[k]/4 for k in range(3)];q=[x[k]+normal[k]/4 for k in range(3)]
    t.append(dict(id=f'interior-transverse-{i}',a=a,b=b,c=c,p=p,q=q))
for i in range(16):
    a,b,c=valid_triangle(True);x=[(a[k]+b[k])/2 for k in range(3)]
    p=[x[0],x[1],-1];q=[x[0],x[1],1]
    t.append(dict(id=f'boundary-{i}',a=a,b=b,c=c,p=p,q=q))
for row in t:row['intersects']=triangle(*(row[k] for k in ['a','b','c','p','q']))
s=[]
for i in range(32):
    a,b,c,d=[point(i%2==0) for _ in range(4)]
    while a==b:b=point(i%2==0)
    while c==d:d=point(i%2==0)
    s.append(dict(id=f'general-{i}',a=a,b=b,c=c,d=d))
for i in range(32):
    base=point();v=point()
    while not any(v):v=point()
    values=[rng.randint(-4,4) for _ in range(4)]
    while values[0]==values[1]:values[1]=rng.randint(-4,4)
    while values[2]==values[3]:values[3]=rng.randint(-4,4)
    endpoints=[[base[k]+u*v[k] for k in range(3)] for u in values]
    s.append(dict(id=f'collinear-{i}',**dict(zip(['a','b','c','d'],endpoints))))
for i in range(32):
    x=point();r=point();v=point()
    while not any(cross(r,v)):v=point()
    endpoints=[[x[k]+factor*vec[k] for k in range(3)] for factor,vec in [(-1,r),(1,r),(-1,v),(1,v)]]
    s.append(dict(id=f'interior-crossing-{i}',**dict(zip(['a','b','c','d'],endpoints))))
for row in s:row['intersects']=segment(*(row[k] for k in ['a','b','c','d']))
value={'format':'knotlab-independent-rational-predicate-regression','version':1,'seed':202607,
       'oracle':'Python Fraction; vertices of bounded affine feasibility polytope; independent of production triangle clipping',
       'humanParticipants':0,'triangles':t,'segments':s}
content=json.dumps(value,ensure_ascii=False,indent=2)+'\n';OUT.write_text(content)
report={'oracle':'independent exact linear feasibility','triangleCases':len(t),'triangleIntersections':sum(r['intersects'] for r in t),
        'segmentCases':len(s),'segmentIntersections':sum(r['intersects'] for r in s),
        'fixtureSha256':hashlib.sha256(content.encode()).hexdigest(),'humanParticipants':0,
        'scope':'Finite deterministic predicate examples; not a proof of all rational inputs.'}
(ROOT/'evidence/iteration-07/independent-rational-predicate-oracle.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report))
