"""Independent finite review of the two original history figures.

No project TypeScript/Python math implementation is imported. Binary64 vertices
are treated as exact rationals; all nonadjacent segment pairs are intersected.
The port order, oriented arcs, every smoothing circle, and integer Laurent sum
are reconstructed. This verifies these finite pictures, not arbitrary geometric
extraction, the general span theorem, or current Lean acceptance.
"""
from __future__ import annotations

from fractions import Fraction
from functools import cmp_to_key
from hashlib import sha256
from itertools import product
import json
from pathlib import Path
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
fixture_path = ROOT / 'data/knowledge/iteration-10/history-figure-fixtures.json'
fixture = json.loads(fixture_path.read_text())
catalogue = json.loads((ROOT / 'data/knowledge/iteration-10/history-figure-catalogue.json').read_text())
assert fixture['format'] == 'KnotLab-history-figure-fixtures' and fixture['version'] == 1
assert [f['number'] for f in catalogue['figures']] == [50, 51]


def vector(a, b):
    return b[0] - a[0], b[1] - a[1]


def cross(a, b):
    return a[0] * b[1] - a[1] * b[0]


def rational(v):
    return Fraction.from_float(float(v))


def angle_compare(a, b):
    # atan2 order in (-pi, pi]; all vectors here have nonzero y, verified below.
    u, v = a['vector'], b['vector']
    assert u[1] != 0 and v[1] != 0
    hu, hv = int(u[1] > 0), int(v[1] > 0)
    if hu != hv:
        return -1 if hu < hv else 1
    d = cross(u, v)
    assert d != 0 or u == v
    return -1 if d > 0 else 1 if d < 0 else 0


def reconstruct(drawing):
    assert len(drawing['components']) == 1
    component = drawing['components'][0]
    assert component['closed'] and len(component['points']) == 12
    points = [(rational(p['x']), rational(p['y'])) for p in component['points']]
    edges = []
    for i, p in enumerate(points):
        j = (i + 1) % len(points)
        key = f"{component['id']}:{component['points'][i]['id']}>{component['points'][j]['id']}"
        edges.append({'i': i, 'key': key, 'a': p, 'direction': vector(p, points[j])})
    hits = []
    tested_pairs = 0
    for i, e in enumerate(edges):
        for j in range(i + 1, len(edges)):
            if j == i + 1 or (i == 0 and j == len(edges) - 1):
                continue
            tested_pairs += 1
            f = edges[j]
            den = cross(e['direction'], f['direction'])
            diff = vector(e['a'], f['a'])
            if den == 0:
                assert cross(diff, e['direction']) != 0, 'No collinear ambiguity in these fixtures'
                continue
            s, t = cross(diff, f['direction']) / den, cross(diff, e['direction']) / den
            if 0 <= s <= 1 and 0 <= t <= 1:
                assert 0 < s < 1 and 0 < t < 1, 'No endpoint intersection permitted'
                first, second = ({**e, 't': s}, {**f, 't': t})
                if first['key'] > second['key']:
                    first, second = second, first
                hits.append({'key': first['key'] + '|' + second['key'], 'first': first, 'second': second,
                             'point': (e['a'][0] + s * e['direction'][0], e['a'][1] + s * e['direction'][1])})
    hits.sort(key=lambda h: (h['first']['i'] + h['first']['t'], h['key']))
    assert len(hits) == 3 and tested_pairs == 54
    vertices, visits, signs, over_sequence = [], [], [], []
    for index, hit in enumerate(hits):
        over_key = drawing['choices'][hit['key']]
        assert over_key in (hit['first']['key'], hit['second']['key'])
        ports = []
        for segment in [hit['first'], hit['second']]:
            for incoming in [True, False]:
                sign = -1 if incoming else 1
                ports.append({'key': segment['key'], 'incoming': incoming,
                              'vector': tuple(sign * x for x in segment['direction'])})
        ports.sort(key=cmp_to_key(angle_compare))
        over = 0 if ports[0]['key'] == over_key else 1
        vertices.append({'over': over, 'incoming': [p['incoming'] for p in ports]})
        for segment in [hit['first'], hit['second']]:
            ip = next(i for i, p in enumerate(ports) if p['key'] == segment['key'] and p['incoming'])
            op = next(i for i, p in enumerate(ports) if p['key'] == segment['key'] and not p['incoming'])
            assert (ip + 2) % 4 == op
            visits.append((segment['i'] + segment['t'], index, ip, op, segment['key'] == over_key))
        over_segment = hit['first'] if hit['first']['key'] == over_key else hit['second']
        under_segment = hit['second'] if hit['first']['key'] == over_key else hit['first']
        signs.append(1 if cross(over_segment['direction'], under_segment['direction']) > 0 else -1)
    visits.sort()
    arcs = []
    for i, visit in enumerate(visits):
        following = visits[(i + 1) % len(visits)]
        arcs.append({'from': 4 * visit[1] + visit[3], 'to': 4 * following[1] + following[2]})
        over_sequence.append(visit[4])
    return {'crossings': vertices, 'arcs': arcs, 'isolatedCircles': 0}, hits, signs, over_sequence


def add(p, q):
    r = dict(p)
    for power, coefficient in q.items():
        r[power] = r.get(power, 0) + coefficient
    return {k: v for k, v in r.items() if v}


def mul(p, q):
    r = {}
    for i, a in p.items():
        for j, b in q.items():
            r[i + j] = r.get(i + j, 0) + a * b
    return {k: v for k, v in r.items() if v}


def power(p, n):
    assert n >= 0
    r = {0: 1}
    for _ in range(n):
        r = mul(r, p)
    return r


def decode(p):
    return {int(i): int(v) for i, v in p if int(v)}


def encode(p):
    return [[i, str(v)] for i, v in sorted(p.items())]


def components(vertices, edges):
    graph = {v: [] for v in vertices}
    for a, b in edges:
        graph[a].append(b)
        graph[b].append(a)
    pending, count = set(graph), 0
    while pending:
        stack, seen = [min(pending)], set()
        while stack:
            v = stack.pop()
            if v not in seen:
                seen.add(v)
                stack.extend(graph[v])
        pending -= seen
        count += 1
    return count


results = []
for record in fixture['records']:
    diagram, hits, signs, sequence = reconstruct(record['drawing'])
    assert diagram == record['diagram'], 'Exact finite re-extraction disagrees with saved Diagram'
    assert [h['key'] for h in hits] == [h['key'] for h in record['crossings']]
    for own, saved in zip(hits, record['crossings']):
        assert max(abs(float(x) - y) for x, y in zip(own['point'], saved['point'])) < 1e-12
        for side in ['first', 'second']:
            assert own[side]['i'] == saved[side]['edge'] and own[side]['key'] == saved[side]['edgeKey']
            assert abs(float(own[side]['t']) - saved[side]['t']) < 1e-12
    n, original_arcs = len(diagram['crossings']), [(a['from'], a['to']) for a in diagram['arcs']]
    strands = [(4 * c + p, 4 * c + p + 2) for c in range(n) for p in [0, 1]]
    assert components(range(4 * n), original_arcs + strands) == 1
    b, states, total, partial = record['bracket'], [], {}, []
    for choices in product('AB', repeat=n):
        edges = list(original_arcs)
        for i, (choice, vertex) in enumerate(zip(choices, diagram['crossings'])):
            pairs = [(0, 3), (1, 2)] if (choice == 'A') == (vertex['over'] == 0) else [(0, 1), (2, 3)]
            edges += [(4 * i + a, 4 * i + b) for a, b in pairs]
        circles = components(range(4 * n), edges)
        a_minus_b = choices.count('A') - choices.count('B')
        contribution = mul({a_minus_b: 1}, power({2: -1, -2: -1}, circles - 1))
        total = add(total, contribution)
        partial.append(encode(total))
        states.append({'choices': list(choices), 'aMinusB': a_minus_b, 'circles': circles, 'contribution': encode(contribution)})
    assert states == b['states'] and partial == b['partialSums'] and total == decode(b['bracket'])
    writhe = sum(signs)
    normalization = {-3 * writhe: -1 if writhe % 2 else 1}
    jones = mul(total, normalization)
    assert writhe == b['writhe'] and normalization == decode(b['normalization']) and jones == decode(b['jones'])
    alternating = all(sequence[i] != sequence[(i + 1) % len(sequence)] for i in range(len(sequence)))
    underlying = [(a // 4, b // 4) for a, b in original_arcs]
    # For this finite connected plane graph: no monogon edge and no cut crossing.
    no_nugatory_candidate = all(a != b for a, b in underlying) and all(
        components([i for i in range(n) if i != removed], [(a, b) for a, b in underlying if removed not in (a, b)]) == 1
        for removed in range(n))
    results.append({'id': record['id'], 'nonadjacentPairsExactlyChecked': 54, 'completeCrossingCount': n,
                    'diagramReconstructed': True, 'signs': signs, 'writhe': writhe, 'states': len(states),
                    'alternatingEncounterSequence': alternating, 'noLoopEdgeOrCutCrossing': no_nugatory_candidate,
                    'bracket': encode(total), 'jonesInA': encode(jones), 'statesRecomputed': states})

original, switched = fixture['records']
assert original['drawing']['components'] == switched['drawing']['components']
changed = [key for key, val in original['drawing']['choices'].items() if switched['drawing']['choices'][key] != val]
assert changed == [fixture['selectedCrossing']['key']]
assert results[0]['jonesInA'] != results[1]['jonesInA']
assert results[0]['alternatingEncounterSequence'] and results[0]['noLoopEdgeOrCutCrossing']
span = max(decode(results[0]['bracket'])) - min(decode(results[0]['bracket']))
assert span == fixture['spanLedger']['bracketSpan'] == 12
assert span / 4 == fixture['spanLedger']['minimumCrossingLowerBound'] == 3

ns = {'s': 'http://www.w3.org/2000/svg'}
svg_reviews = []
for figure in catalogue['figures']:
    path = ROOT / 'apps/web/public' / figure['path']
    data = path.read_bytes()
    assert sha256(data).hexdigest() == figure['sha256']
    svg = ET.fromstring(data)
    assert int(svg.attrib['width']) == figure['width'] and int(svg.attrib['height']) == figure['height']
    assert svg.find('s:title', ns) is not None and svg.find('s:desc', ns) is not None
    assert svg.find('s:title', ns).attrib['id'] == figure['id'] + '-title'
    assert svg.attrib['aria-labelledby'].split() == [figure['id'] + '-title', figure['id'] + '-description']
    assert not svg.findall('.//s:script', ns) and not svg.findall('.//s:image', ns)
    if figure['id'] == 'history-shadow-switch':
        for record in fixture['records']:
            panel = svg.find(f".//s:g[@data-input='{record['id']}']", ns)
            assert panel is not None
            x = float(panel.find('s:rect', ns).attrib['x'])
            cx, cy, scale = x + 210, 273, 58
            point_list = record['drawing']['components'][0]['points']
            outline = panel.find("s:path[@class='route']", ns)
            outline_values = [float(v) for v in re.findall(r'-?\d+(?:\.\d+)?', outline.attrib['d'])]
            assert len(outline_values) == 24 and outline.attrib['d'].endswith(' Z')
            expected_outline = [z for p in point_list for z in (cx + scale * p['x'], cy - scale * p['y'])]
            assert max(abs(a - b) for a, b in zip(outline_values, expected_outline)) < .00006
            drawn_crossings = panel.findall("s:g[@data-crossing]", ns)
            assert len(drawn_crossings) == 3
            for i, g in enumerate(drawn_crossings):
                hit = record['crossings'][i]
                assert g.attrib['data-crossing'] == f'C{i + 1}'
                assert g.attrib['data-over-edge'] == record['drawing']['choices'][hit['key']]
                segment = hit['first'] if hit['first']['edgeKey'] == g.attrib['data-over-edge'] else hit['second']
                paths = g.findall('s:path', ns)
                assert len(paths) == 2 and paths[0].attrib['d'] == paths[1].attrib['d']
                assert paths[0].attrib['stroke'] == '#fff' and paths[0].attrib['stroke-width'] == '14'
                ends = [float(v) for v in re.findall(r'-?\d+(?:\.\d+)?', paths[1].attrib['d'])]
                midpoint = ((ends[0] + ends[2]) / 2, (ends[1] + ends[3]) / 2)
                expected_midpoint = cx + scale * hit['point'][0], cy - scale * hit['point'][1]
                assert max(abs(a - b) for a, b in zip(midpoint, expected_midpoint)) < .00011
                rendered_direction = ends[2] - ends[0], ends[3] - ends[1]
                expected_direction = segment['direction'][0], -segment['direction'][1]
                assert abs(cross(rendered_direction, expected_direction)) < .001
            arrows = panel.findall('s:path[@data-directed-edge]', ns)
            assert [int(a.attrib['data-directed-edge']) for a in arrows] == [3, 7, 11]
            points = record['drawing']['components'][0]['points']
            for arrow in arrows:
                i = int(arrow.attrib['data-directed-edge'])
                p, q = points[i], points[(i + 1) % len(points)]
                values = [float(v) for v in re.findall(r'-?\d+(?:\.\d+)?', arrow.attrib['d'])]
                u = values[2] - values[0], values[3] - values[1]
                v = q['x'] - p['x'], -(q['y'] - p['y'])
                assert u[0] * v[0] + u[1] * v[1] > 0
                assert abs(cross(u, v)) < .001
    else:
        rows = svg.findall('.//s:g[@data-state]', ns)
        assert len(rows) == 8
        for g, state in zip(rows, results[0]['statesRecomputed']):
            assert g.attrib['data-state'] == ''.join(state['choices']) and int(g.attrib['data-circles']) == state['circles']
            cells = g.findall('s:text[@data-exponent]', ns)
            coefficients = decode(state['contribution'])
            assert [int(t.attrib['data-exponent']) for t in cells] == fixture['spanLedger']['degrees']
            for t in cells:
                value = coefficients.get(int(t.attrib['data-exponent']), 0)
                assert int(t.attrib['data-coefficient']) == value and int(t.text) == value
        for t in svg.findall('.//s:text[@data-total-exponent]', ns):
            value = decode(results[0]['bracket']).get(int(t.attrib['data-total-exponent']), 0)
            assert int(t.attrib['data-total-coefficient']) == value and int(t.text) == value
    svg_reviews.append({'id': figure['id'], 'number': figure['number'], 'sha256': figure['sha256'], 'svgDataMatchesRecomputedLedger': True})

print(json.dumps({'format': 'KnotLab-history-figure-independent-review', 'version': 1, 'passed': True,
                  'fixtureSha256': sha256(fixture_path.read_bytes()).hexdigest(), 'figures': svg_reviews,
                  'inputs': results, 'onlyChangedCrossing': changed[0], 'bracketSpan': span,
                  'scope': 'Independent exact finite geometry and integer state arithmetic for these two drawings. General invariance/span theorems are cited classical inputs; no new general proof or Lean acceptance is claimed.'}, ensure_ascii=False, indent=2))
