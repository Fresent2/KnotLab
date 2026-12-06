"""Independent finite review: BFS gluing and integer Laurent sums, no Lean/TS import.

This checks the concrete finite tables, not arbitrary geometric RIII disks.
The table inputs are read from the current Lean source, not a saved expected JSON.
"""
from pathlib import Path
from collections import defaultdict
from itertools import permutations, product
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parents[2]
P = ROOT / 'formalization/KnotLab/SixPort.lean'
Q = ROOT / 'formalization/KnotLab/SixPortLayers.lean'
p, q = P.read_text(), Q.read_text()


def vector(name):
    tail = p[p.index(name):]
    return tuple(map(int, re.search(r'!\[([0-9, ]+)\]', tail).group(1).split(',')))


E, F = vector('theorem leftTurnback_partner'), vector('theorem rightTurnback_partner')
EF, FE = vector('def leftRight'), vector('def rightLeft')
I = tuple(reversed(range(6)))


def components(n, edges):
    adj = [set() for _ in range(n)]
    for a, b in edges:
        adj[a].add(b)
        adj[b].add(a)
    remaining, groups = set(range(n)), []
    while remaining:
        start = min(remaining)
        group, pending = {start}, [start]
        while pending:
            for b in adj[pending.pop()]:
                if b not in group:
                    group.add(b)
                    pending.append(b)
        remaining -= group
        groups.append(group)
    return groups


def glue(a, b):
    # Six endpoints in each distinct layer; upper bottom is reversed.
    edges = [(j, a[j]) for j in range(6)]
    edges += [(6+j, 6+b[j]) for j in range(6)]
    edges += [(5-j, 6+j) for j in range(3)]
    outer = [0, 1, 2, 9, 10, 11]
    partner, circles = [-1]*6, 0
    for group in components(12, edges):
        exposed = [j for j, v in enumerate(outer) if v in group]
        if not exposed:
            circles += 1
        else:
            assert len(exposed) == 2
            x, y = exposed
            partner[x], partner[y] = y, x
    return tuple(partner), circles


def poly_add(*polys):
    out = defaultdict(int)
    for poly in polys:
        for e, c in poly.items():
            out[e] += c
    return {e: c for e, c in out.items() if c}


def poly_mul(a, b):
    out = defaultdict(int)
    for i, x in a.items():
        for j, y in b.items():
            out[i+j] += x*y
    return {e: c for e, c in out.items() if c}


DELTA = {2: -1, -2: -1}


def delta_power(n):
    result = {0: 1}
    for _ in range(n):
        result = poly_mul(result, DELTA)
    return result


def expand(word):
    result = {I: {0: 1}}
    for signed in word:
        sign = 1 if signed > 0 else -1
        layer = [(I, {sign: 1}), (E if abs(signed) == 1 else F, {-sign: 1})]
        out = {}
        for a, coeff_a in result.items():
            for b, coeff_b in layer:
                exterior, circles = glue(a, b)
                term = poly_mul(poly_mul(coeff_a, coeff_b), delta_power(circles))
                out[exterior] = poly_add(out.get(exterior, {}), term)
        result = {a: b for a, b in out.items() if b}
    return result


def table(name):
    block = q[q.index('def '+name):].split('\n\n', 1)[0]
    return {k: vals.strip() for k, vals in re.findall(r'\| \.(\w+) => !?\[([^\]]+)\]', block)}


values = {'leftPositive': 1, 'leftNegative': -1, 'rightPositive': 2, 'rightNegative': -2}
ranks = {k: tuple(map(int, v.split(','))) for k, v in table('heightRank').items()}
left = {k: [values[x.strip()] for x in v.split(',')] for k, v in table('leftWord').items()}
right = {k: [values[x.strip()] for x in v.split(',')] for k, v in table('rightWord').items()}
assert set(ranks.values()) == set(permutations(range(3)))

products = []
for label, a, b, expected, circles in [('EE', E, E, E, 1), ('FF', F, F, F, 1),
        ('EF', E, F, EF, 0), ('FE', F, E, FE, 0),
        ('(EF)E', EF, E, E, 0), ('(FE)F', FE, F, F, 0)]:
    actual, count = glue(a, b)
    assert (actual, count) == (expected, circles), label
    products.append({'product': label, 'partner': actual, 'internalCircles': count})

height_cases = []
for k, h in ranks.items():
    s = [1 if h[i] > h[j] else -1 for i, j in [(0, 1), (0, 2), (1, 2)]]
    assert left[k] == [s[0], 2*s[1], s[2]]
    assert right[k] == [2*s[2], s[1], 2*s[0]]
    assert expand(left[k]) == expand(right[k]), k
    height_cases.append({'kind': k, 'rank': h, 'left': left[k], 'right': right[k],
                         'eightStateExpansionsEqual': True})

excluded = []
for s in product([1, -1], repeat=3):
    equal = expand([s[0], 2*s[1], s[2]]) == expand([2*s[2], s[1], 2*s[0]])
    assert equal == (s not in [(1, -1, 1), (-1, 1, -1)])
    if not equal:
        excluded.append(list(s))


def all_matchings(points):
    if not points:
        yield []
        return
    a = points[0]
    for ix in range(1, len(points), 2):
        b = points[ix]
        for inside in all_matchings(points[1:ix]):
            for outside in all_matchings(points[ix+1:]):
                yield [(a, b)] + inside + outside


outside = []
for pairs in all_matchings(list(range(6))):
    b = [-1]*6
    for a, c in pairs:
        b[a], b[c] = c, a
    outside.append(tuple(b))
assert len(outside) == 5


def close(expansion, exterior):
    terms = []
    for a, coeff in expansion.items():
        loops = len(components(6, [(j, a[j]) for j in range(6)] +
                               [(j, exterior[j]) for j in range(6)]))
        assert loops > 0
        terms.append(poly_mul(coeff, delta_power(loops-1)))
    return poly_add(*terms)


for k in ranks:
    for o in outside:
        assert close(expand(left[k]), o) == close(expand(right[k]), o)

audit = json.loads((ROOT / 'data/knowledge/lean-audit.json').read_text())
declarations = [r for r in audit['declarations'] if r['name'].startswith('KnotLab.SixPort')]
axioms = sorted({a for r in declarations for a in r['axioms']})
assert set(axioms) <= {'Classical.choice', 'Quot.sound', 'propext'}
assert len(declarations) == 54
result = {'kind': 'independent-finite-enumeration-not-Lean-build', 'humanParticipants': 0,
    'sourceSHA256': {str(f.relative_to(ROOT)): hashlib.sha256(f.read_bytes()).hexdigest() for f in [P, Q]},
    'seamProducts': products, 'heightCases': height_cases,
    'excludedCyclicPatternsHaveUnequalExpansions': excluded,
    'outsideMatchings': outside, 'closureComparisons': 30,
    'readExistingAudit': {'file': 'data/knowledge/lean-audit.json', 'sourceHash': audit['sourceHash'],
                          'newDeclarations': len(declarations), 'axioms': axioms},
    'pass': True,
    'scope': 'Concrete finite tables, exact Laurent arithmetic, and source/audit review. No new Lean run; no arbitrary geometric RIII parser or current-input certificate proof.'}
dest = Path(__file__).with_suffix('.json')
dest.write_text(json.dumps(result, ensure_ascii=False, indent=2)+'\n')
print(json.dumps(result, ensure_ascii=False, indent=2))
