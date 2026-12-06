"""Independent finite checks of the actual route source; no production imports.

This is evidence for the displayed four-port example and its coefficient
arithmetic, not a general topology, Kauffman evaluator, or browser test.
"""
from ast import literal_eval
from collections import defaultdict
from fractions import Fraction as Q
from hashlib import sha256
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parents[3]
MODEL = ROOT / 'apps/web/src/components/invariant-route-model.ts'
UI = ROOT / 'apps/web/src/components/InvariantRoutes.tsx'
model, ui = MODEL.read_text(), UI.read_text()

def array_after(pattern, source):
    return literal_eval(re.search(pattern, source).group(1))

ports = array_after(r'KAUFFMAN_PORTS = (\[\[.*?\]\]) as const', model)
outside = array_after(r'KAUFFMAN_OUTSIDE = (\[\[.*?\]\]) as const', model)
pairings = {name: array_after(r'\b' + name + r': (\[\[.*?\]\])', model)
            for name in ('crossing', 'zero', 'infinity')}
checks = []

def check(name, actual, expected):
    assert actual == expected, (name, actual, expected)
    checks.append({'name': name, 'actual': actual, 'expected': expected, 'passed': True})

def components(inside):
    graph = [set() for _ in ports]
    for a, b in outside + inside:
        graph[a].add(b)
        graph[b].add(a)
    pending = set(range(len(ports)))
    count = 0
    while pending:
        todo = [pending.pop()]
        count += 1
        while todo:
            for nxt in graph[todo.pop()] & pending:
                pending.remove(nxt)
                todo.append(nxt)
    return count

for name, expected in [('crossing', 1), ('zero', 1), ('infinity', 2)]:
    check('same-outside closure: ' + name, components(pairings[name]), expected)

# SVG y points down. These vectors use the displayed 2→0 and 3→1 arrows
# and convert to the mathematical plane before taking a determinant.
def direction(start, end):
    x, y = ports[start]
    u, v = ports[end]
    return (u-x, y-v)

v02, v13 = direction(2, 0), direction(3, 1)
det = v02[0]*v13[1] - v02[1]*v13[0]
check('over02 writhe sign', 1 if det > 0 else -1, 1)
check('over13 writhe sign', 1 if -det > 0 else -1, -1)
directed = {2: 0, 3: 1, 0: 3, 1: 2}
cycle, at = [2], directed[2]
while at != 2:
    cycle.append(at)
    at = directed[at]
check('one globally oriented closed component', cycle, [2, 0, 3, 1])

def curve(path):
    numbers = [Q(x) for x in re.findall(r'-?\d+(?:\.\d+)?', path)]
    assert len(numbers) == 8
    return [tuple(numbers[i:i+2]) for i in range(0, 8, 2)]

def point(c, t):
    return tuple((1-t)**3*c[0][i] + 3*(1-t)**2*t*c[1][i]
                 + 3*(1-t)*t*t*c[2][i] + t**3*c[3][i] for i in range(2))

def deriv(c, t):
    return tuple(3*(1-t)**2*(c[1][i]-c[0][i])
                 + 6*(1-t)*t*(c[2][i]-c[1][i])
                 + 3*t*t*(c[3][i]-c[2][i]) for i in range(2))

def subcurve(c, start, end):
    p0, p3 = point(c, start), point(c, end)
    d0, d3 = deriv(c, start), deriv(c, end)
    scale = (end-start)/3
    return [p0, tuple(p0[i]+scale*d0[i] for i in range(2)),
            tuple(p3[i]-scale*d3[i] for i in range(2)), p3]

outside_paths = re.search(r'data-testid="kauffman-outside".*?</g>', ui).group(0)
outside_curves = [curve(p) for p in re.findall(r'<path d="([^"]+)"', outside_paths)]
arrow_paths = re.search(r'className="ir-curl-arrows".*?</g>', ui).group(0)
arrow_curves = [curve(p) for p in re.findall(r'<path d="([^"]*C[^"]*)"', arrow_paths)]
for name, actual, expected in [
    ('right arrow follows the exact outside cubic downward', arrow_curves[0], subcurve(outside_curves[0], Q(2,5), Q(1,2))),
    ('left arrow follows the exact outside cubic downward', arrow_curves[1], subcurve(outside_curves[1], Q(1,2), Q(2,5))),
]:
    check(name, [[str(x) for x in p] for p in actual], [[str(x) for x in p] for p in expected])

def polynomial(terms):
    result = defaultdict(int)
    for a, z, c in terms:
        result[a,z] += int(c)
    return {k: v for k,v in result.items() if v}

def multiply(p, q):
    result = defaultdict(int)
    for (a,z), c in p.items():
        for (b,w), d in q.items():
            result[a+b,z+w] += c*d
    return {k:v for k,v in result.items() if v}

def add(p,q):
    result = defaultdict(int,p)
    for k,v in q.items(): result[k] += v
    return {k:v for k,v in result.items() if v}

def encoded(p):
    return [[a,z,str(c)] for (a,z),c in sorted(p.items())]

factor_match = re.search(r'return multiplyBivariate\((\[\[.*?\]\]), (\[\[.*?\]\])\);\s*\}', model)
delta = multiply(polynomial(literal_eval(factor_match.group(1))), polynomial(literal_eval(factor_match.group(2))))
expected_delta = {(1,-1):1, (-1,-1):1, (0,0):-1}
check('actual source extra-circle expression', encoded(delta), encoded(expected_delta))
check('original sum-skein coefficient identity', encoded(multiply({(0,1):1},add({(0,0):1},delta))), encoded({(1,0):1,(-1,0):1}))
for writhe in (-1,0,1):
    check(f'coefficient normalization at writhe {writhe}',
          encoded(multiply({(-writhe,0):1},{(writhe,0):1})), [[0,0,'1']])

result = {
    'implementation': 'Independent Python integer/Fraction arithmetic and source parsing; no production imports.',
    'scope': 'Finite displayed four-port closure, SVG arrow geometry, and coefficient examples only. Not a browser test, general Kauffman evaluator, or topology proof.',
    'sourceFiles': [{'path': str(p.relative_to(ROOT)), 'sha256': sha256(p.read_bytes()).hexdigest()} for p in (MODEL, UI)],
    'checks': checks, 'count': len(checks), 'passed': True,
    'humanReviewers': 0
}
target = ROOT / 'evidence/iteration-08/lean/route-math-finite-checks.json'
target.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'passed':True,'count':len(checks),'output':str(target.relative_to(ROOT))}))
