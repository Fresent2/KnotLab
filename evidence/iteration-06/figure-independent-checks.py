"""Independent finite-graph/rational arithmetic review; run from the project root.

This script intentionally imports no production TypeScript function. It checks
the saved figure fixtures and exact SVG segments, not general knot invariance.
"""
from collections import defaultdict
from fractions import Fraction
from pathlib import Path
import hashlib
import itertools
import json
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[2]
fixtures = json.loads((ROOT / 'data/knowledge/iteration-06/figure-fixtures.json').read_text())
fixture = fixtures['smoothing-states-trefoil']
diagram = fixture['diagram']
arcs = diagram['arcs']
crossings = diagram['crossings']


def pairs(crossing, choice):
    return [(0, 3), (1, 2)] if (choice == 'A') == (crossing['over'] == 0) else [(0, 1), (2, 3)]


def components(edges, count):
    adjacency = [[] for _ in range(count)]
    for a, b in edges:
        adjacency[a].append(b)
        adjacency[b].append(a)
    unseen = set(range(count))
    result = []
    while unseen:
        queue = [min(unseen)]
        reached = set()
        while queue:
            v = queue.pop()
            if v in reached:
                continue
            reached.add(v)
            queue.extend(adjacency[v])
        unseen -= reached
        result.append(reached)
    return result


def multiply(left, right):
    result = defaultdict(int)
    for a, x in left.items():
        for b, y in right.items():
            result[a + b] += x * y
    return {p: c for p, c in result.items() if c}


states = []
bracket = defaultdict(int)
assert len(fixture['states']) == 2 ** len(crossings) == 8
assert {''.join(s['choices']) for s in fixture['states']} == {''.join(s) for s in itertools.product('AB', repeat=3)}
for state in fixture['states']:
    edges = [(a['from'], a['to']) for a in arcs]
    for index, (crossing, choice) in enumerate(zip(crossings, state['choices'])):
        edges.extend((4 * index + p, 4 * index + q) for p, q in pairs(crossing, choice))
    circles = len(components(edges, 4 * len(crossings))) + diagram['isolatedCircles']
    assert circles == state['circles']
    exponent = state['choices'].count('A') - state['choices'].count('B')
    assert exponent == state['aMinusB']
    term = {exponent: 1}
    for _ in range(circles - 1):
        term = multiply(term, {2: -1, -2: -1})
    assert term == {p: int(c) for p, c in state['contribution']}
    for p, c in term.items():
        bracket[p] += c
    states.append({'choices': ''.join(state['choices']), 'circles': circles, 'aMinusB': exponent, 'contribution': sorted(term.items())})
bracket = {p: c for p, c in bracket.items() if c}
assert bracket == {-7: 1, -3: -1, 5: -1}
svg_tag = '{http://www.w3.org/2000/svg}'
state_svg = ET.parse(ROOT / 'apps/web/public/figures/iteration-06/smoothing-states-trefoil.svg').getroot()
panels = list(state_svg.iter(svg_tag + 'svg'))[1:]
assert len(panels) == 8
for panel, state in zip(panels, states):
    loops = [p for p in panel.iter(svg_tag + 'path') if p.get('data-testid') == 'smoothed-loop']
    assert len(loops) == state['circles']
    assert state['choices'] in panel.find(svg_tag + 'desc').text

# Trace the directed Seifert circles from outgoing arcs, using only one-in/one-out pairings.
seifert = fixtures['seifert-cycle-basis']['seifert']
outgoing = {arc['from']: i for i, arc in enumerate(arcs)}
paired = {}
for index, crossing in enumerate(crossings):
    choices = [s for s in 'AB' if all(crossing['incoming'][p] != crossing['incoming'][q] for p, q in pairs(crossing, s))]
    assert choices == [seifert['choices'][index]]
    for p, q in pairs(crossing, choices[0]):
        paired[4 * index + p] = 4 * index + q
        paired[4 * index + q] = 4 * index + p
traced = []
unseen = set(range(len(arcs)))
while unseen:
    start = min(unseen)
    current = start
    circle = []
    while not circle or current != start:
        assert current in unseen
        unseen.remove(current)
        circle.append(current)
        current = outgoing[paired[arcs[current]['to']]]
    traced.append(circle)
assert traced == [circle['arcIndices'] for circle in seifert['circles']]
assert (len(traced), len(seifert['bands']), seifert['boundaryComponents'], seifert['euler'], seifert['genus']) == (2, 3, 1, -1, 1)
cycles = []
for cycle in seifert['cycleBasis']:
    boundary = [0] * len(traced)
    chain = [0] * len(seifert['bands'])
    for step in cycle['steps']:
        a, b = seifert['bands'][step['band']]['circles']
        boundary[a] -= step['sign']
        boundary[b] += step['sign']
        chain[step['band']] += step['sign']
    assert boundary == [0, 0]
    cycles.append({'chain': chain, 'boundary': boundary})
assert [x['chain'] for x in cycles] == [[-1, 1, 0], [1, 0, 1]]
for name in ['seifert-smoothing', 'seifert-bands']:
    svg = ET.parse(ROOT / f'apps/web/public/figures/iteration-06/{name}.svg').getroot()
    loops = [p for p in svg.iter(svg_tag + 'path') if p.get('data-testid') == 'smoothed-loop']
    assert len(loops) == 2 and all(p.get('marker-end', '').startswith('url(#') for p in loops)
    if name == 'seifert-bands':
        glyphs = [p for p in svg.iter(svg_tag + 'g') if p.get('data-testid') == 'seifert-band']
        assert len(glyphs) == 3 and all(g.get('data-crossing-sign') == '1' for g in glyphs)

# Wirtinger maximal arcs join exactly across an overpass. Check the three local rows.
presentation = fixtures['trefoil-generators']['presentation']
arc_at = {p: i for i, arc in enumerate(arcs) for p in (arc['from'], arc['to'])}
joins = []
for i, crossing in enumerate(crossings):
    o = crossing['over']
    joins.append((arc_at[4 * i + o], arc_at[4 * i + o + 2]))
actual_groups = components(joins, len(arcs))
assert {frozenset(s) for s in actual_groups} == {frozenset(g['arcIndices']) for g in presentation['generators']}
vectors = [(1, 0), (0, 1), (-1, 0), (0, -1)]
relations = []
for i, crossing in enumerate(crossings):
    over = [p for p in range(4) if p % 2 == crossing['over']]
    under = [p for p in range(4) if p % 2 != crossing['over']]
    over_out = next(p for p in over if not crossing['incoming'][p])
    under_out = next(p for p in under if not crossing['incoming'][p])
    under_in = next(p for p in under if crossing['incoming'][p])
    a, b = vectors[over_out], vectors[under_out]
    sign = a[0] * b[1] - a[1] * b[0]
    row = presentation['relations'][i]
    assert row['exponent'] == sign == 1
    for key, port in [('over', over_out), ('underIn', under_in), ('underOut', under_out)]:
        assert row[key] == presentation['generatorOfPort'][4 * i + port]
    relations.append(row['latex'])

# Exact rational cut times and wrapped (3t,2t) segments; compare both final SVGs.
cuts = sorted({Fraction(0), Fraction(1, 3), Fraction(1, 2), Fraction(2, 3), Fraction(1)})
expected_segments = []
for a, b in zip(cuts, cuts[1:]):
    mid = (a + b) / 2
    kx, ky = (3 * mid).__floor__(), (2 * mid).__floor__()
    expected_segments.append([Fraction(90) + 240 * (3 * a - kx), Fraction(275) - 240 * (2 * a - ky),
                              Fraction(90) + 240 * (3 * b - kx), Fraction(275) - 240 * (2 * b - ky)])
for name in ['primitive-slope', 'dehn-filling']:
    svg = (ROOT / f'apps/web/public/figures/iteration-06/{name}.svg').read_text()
    actual = re.findall(r'<path d="M([\d.e+-]+),([\d.e+-]+)L([\d.e+-]+),([\d.e+-]+)" stroke="#087d74" stroke-width="3"', svg)
    assert len(actual) == len(expected_segments) == 4
    assert all(abs(float(a) - float(b)) < 1e-9 for actual_segment, expected_segment in zip(actual, expected_segments) for a, b in zip(actual_segment, expected_segment))

reviewed = ['smoothing-states-trefoil', 'trefoil-generators', 'seifert-smoothing', 'seifert-bands',
            'seifert-cycle-basis', 'cyclic-cover', 'deck-action', 'primitive-slope', 'dehn-filling', 'push-off-pairing']
result = {'reviewKind': 'independent-automated-finite-checks', 'humanReviewers': 0,
          'states': states, 'bracket': sorted(bracket.items()), 'seifertCircles': traced, 'integerCycles': cycles,
          'wirtingerRelations': relations, 'torusCuts': [str(t) for t in cuts],
          'torusSvgSegments': [[str(x) for x in segment] for segment in expected_segments],
          'figureSha256': {name: hashlib.sha256((ROOT / f'apps/web/public/figures/iteration-06/{name}.svg').read_bytes()).hexdigest() for name in reviewed},
          'scope': 'Finite saved fixtures and SVG segment consistency; no general topology or Lean geometry certificate.'}
(ROOT / 'evidence/iteration-06/figure-independent-checks.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'passed': True, 'states': len(states), 'cycles': len(cycles), 'relations': len(relations), 'wrappedTorusSegments': 4}))
