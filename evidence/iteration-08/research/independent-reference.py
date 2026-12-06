"""Independent finite checks of the exported twelve-point trefoil ledger.

Python integer Laurent arithmetic and graph traversal only; no project engine
imports.  This does not independently certify binary64 drawing intersections,
general polynomial invariance, or current Lean acceptance.
"""
from __future__ import annotations

import hashlib
from itertools import product
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
SOURCE = ROOT / 'evidence/iteration-08/invariant-reference.json'
ledger = json.loads(SOURCE.read_text())
diagram = ledger['diagram']
bracket = ledger['result']['bracket']
alexander = ledger['result']['alexander']
checks = []


def add(*ps):
    out = {}
    for p in ps:
        for k, v in p.items(): out[k] = out.get(k, 0) + v
    return {k: v for k, v in out.items() if v}


def mul(p, q):
    out = {}
    for k, v in p.items():
        for j, w in q.items(): out[k+j] = out.get(k+j, 0) + v*w
    return {k: v for k, v in out.items() if v}


def power(p, n):
    assert n >= 0
    out = {0: 1}
    for _ in range(n): out = mul(out, p)
    return out


def decode(p):
    return {int(k): int(v) for k, v in p if int(v)}


def encode(p):
    return [[k, str(v)] for k, v in sorted(p.items())]


def check(name, assertion, result):
    assert assertion, name
    checks.append({'name': name, 'passed': True, 'result': result})


def components(edges):
    graph = {v: [] for v in range(4*len(diagram['crossings']))}
    for u, v in edges:
        graph[u].append(v)
        graph[v].append(u)
    pending = set(graph)
    output = []
    while pending:
        stack = [min(pending)]
        seen = set()
        while stack:
            v = stack.pop()
            if v not in seen:
                seen.add(v)
                stack.extend(graph[v])
        pending -= seen
        output.append(seen)
    return output


arcs = [(a['from'], a['to']) for a in diagram['arcs']]
crossings = diagram['crossings']
point_count = sum(len(c['points']) for c in ledger['drawing']['components'])
check('one canonical twelve-point input', point_count == 12 and len(crossings) == 3,
      {'points': point_count, 'crossings': len(crossings), 'source': ledger['inputSource']})
strands = [(4*i+p, 4*i+p+2) for i in range(3) for p in (0, 1)]
check('the Diagram is a single closed component', len(components(arcs+strands)) == 1
      and diagram['isolatedCircles'] == 0, 1)

xy = [(1, 1), (-1, 1), (-1, -1), (1, -1)]
signs = []
for cross in crossings:
    directions = []
    for start in [cross['over'], 1-cross['over']]:
        a, b = (start, start+2) if cross['incoming'][start] else (start+2, start)
        directions.append((xy[b][0]-xy[a][0], xy[b][1]-xy[a][1]))
    u, v = directions
    det = u[0]*v[1]-u[1]*v[0]
    signs.append(1 if det > 0 else -1)
check('oriented crossing signs and writhe', signs == [1, 1, 1]
      and bracket['writhe'] == sum(signs), {'signs': signs, 'writhe': sum(signs)})

all_states = []
contributions = []
partial_sums = []
total = {}
for choices in product('AB', repeat=3):
    smooth = []
    for i, (choice, cross) in enumerate(zip(choices, crossings)):
        pairs = [(0, 3), (1, 2)] if (choice == 'A') == (cross['over'] == 0) else [(0, 1), (2, 3)]
        smooth += [(4*i+p, 4*i+q) for p, q in pairs]
    circles = len(components(arcs+smooth))
    shift = choices.count('A')-choices.count('B')
    contribution = mul({shift: 1}, power({2: -1, -2: -1}, circles-1))
    total = add(total, contribution)
    all_states.append({'choices': list(choices), 'circles': circles, 'aMinusB': shift})
    contributions.append(contribution)
    partial_sums.append(total)
check('all eight smoothing circle counts and shifts', len(bracket['states']) == 8 and
      all({k:s[k] for k in ('choices','circles','aMinusB')} == actual
          for s, actual in zip(bracket['states'], all_states)), all_states)
check('all eight integer state contributions',
      all(decode(s['contribution']) == c for s, c in zip(bracket['states'], contributions)),
      [encode(p) for p in contributions])
check('all eight partial sums and final bracket',
      [decode(p) for p in bracket['partialSums']] == partial_sums
      and decode(bracket['bracket']) == total == {-7:1, -3:-1, 5:-1}, encode(total))
normalization = {-9: -1}
jones = mul(total, normalization)
check('writhe normalization and exact Jones exponents',
      decode(bracket['normalization']) == normalization
      and decode(bracket['jones']) == jones == {-16:-1, -12:1, -4:1},
      {'jonesInA': encode(jones), 'jonesInT': [[-k//4,str(v)] for k,v in sorted(jones.items())]})

pres = alexander['presentation']
over_pairs = [(4*i+c['over'], 4*i+c['over']+2) for i,c in enumerate(crossings)]
generator_sets = components(arcs+over_pairs)
published_sets = [set(g['ports']) for g in pres['generators']]
owners = {p:g['index'] for g in pres['generators'] for p in g['ports']}
check('generators are the actual overpass-connected arcs',
      {frozenset(s) for s in generator_sets} == {frozenset(s) for s in published_sets}
      and [owners[p] for p in range(12)] == pres['generatorOfPort'],
      [sorted(s) for s in published_sets])

relations = []
for i, c in enumerate(crossings):
    u = 1-c['over']
    incoming, outgoing = (u,u+2) if c['incoming'][u] else (u+2,u)
    over = owners[4*i+c['over']]
    under_in, under_out = owners[4*i+incoming], owners[4*i+outgoing]
    relations.append([{'generator':g, 'exponent':e} for g,e in
                      [(over,signs[i]),(under_in,1),(over,-signs[i]),(under_out,-1)]])
check('each relator uses the actual over, incoming and outgoing generators',
      relations == [r['word'] for r in pres['relations']], relations)

matrix = []
prefixes = []
for word in relations:
    row = [{} for _ in range(3)]
    height = 0
    heights = [0]
    for letter in word:
        step = letter['exponent']
        exponent = height if step > 0 else height-1
        row[letter['generator']] = add(row[letter['generator']], {exponent: step})
        height += step
        heights.append(height)
    assert height == 0 and add(*row) == {}
    matrix.append(row)
    prefixes.append(heights)
check('Fox prefix rules reconstruct all three matrix rows',
      matrix == [[decode(p) for p in row] for row in alexander['matrix']],
      {'prefixHeights':prefixes,'matrix':[[encode(p) for p in row] for row in matrix]})
minor = [row[:2] for row in matrix[:2]]
det = add(mul(minor[0][0],minor[1][1]),mul({0:-1},mul(minor[0][1],minor[1][0])))
centered = mul({-1:1},det)
check('default deleted row and column, determinant, and unit normalization',
      alexander['deletedRow'] == 2 and alexander['deletedColumn'] == 2
      and [[decode(p) for p in row] for row in alexander['minor']] == minor
      and decode(alexander['raw']) == det == {0:1,1:-1,2:1}
      and decode(alexander['normalized']) == centered == {-1:1,0:-1,1:1},
      {'raw':encode(det),'normalized':encode(centered)})

report = {'version':1,'source':'evidence/iteration-08/invariant-reference.json',
          'inputSource':ledger['inputSource'],
          'drawingAndDiagramSha256':hashlib.sha256(json.dumps({'drawing':ledger['drawing'],'diagram':diagram},ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest(),
          'scope':'Finite integer Laurent and graph checks of the exported same-Diagram ledger; no production engine import, no claim of current Lean acceptance or general invariant proof.',
          'humanParticipants':0,'passed':len(checks),'checks':checks}
out = Path(__file__).with_suffix('.json')
out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'passed':len(checks),'output':str(out.relative_to(ROOT))},ensure_ascii=False))
