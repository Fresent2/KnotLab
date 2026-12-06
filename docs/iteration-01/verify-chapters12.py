#!/usr/bin/env python3
"""Independent small exact re-computation of the Chapter 1–2 fixed examples.

Run from any directory with Python 3: python docs/iteration-01/verify-chapters12.py
This is a graph traversal and integer-polynomial check of the specified wiring,
not a general proof about the TypeScript geometry or a Lean acceptance receipt.
No third-party dependencies or source PDFs are required.
"""
from collections import defaultdict
from itertools import product
import json

# Standard positive two-strand sigma_1^3 closure. Ports are 4*c + p.
TREFOIL_ARCS = [(2, 5), (7, 8), (10, 1), (3, 4), (6, 9), (11, 0)]
THROUGH = [(0, 3), (1, 2)]
TURN = [(0, 1), (2, 3)]
STRAND = [(0, 2), (1, 3)]


def circles(choices=None):
    adjacency = {i: [] for i in range(12)}
    for a, b in TREFOIL_ARCS:
        adjacency[a].append(b)
        adjacency[b].append(a)
    for c in range(3):
        pairs = STRAND if choices is None else THROUGH if choices[c] == 'A' else TURN
        for a, b in pairs:
            a, b = a + 4 * c, b + 4 * c
            adjacency[a].append(b)
            adjacency[b].append(a)
    seen, result = set(), 0
    for start in adjacency:
        if start in seen:
            continue
        result += 1
        todo = [start]
        while todo:
            vertex = todo.pop()
            if vertex in seen:
                continue
            seen.add(vertex)
            todo.extend(adjacency[vertex])
    return result


def multiply(left, right):
    answer = defaultdict(int)
    for e, a in left.items():
        for f, b in right.items():
            answer[e + f] += a * b
    return {e: c for e, c in answer.items() if c}


def main():
    total, rows = defaultdict(int), []
    for choices in product('AB', repeat=3):
        k = circles(choices)
        term = {choices.count('A') - choices.count('B'): 1}
        for _ in range(k - 1):
            term = multiply(term, {2: -1, -2: -1})
        for e, c in term.items():
            total[e] += c
        rows.append({'state': ''.join(choices), 'circles': k, 'contribution': sorted(term.items())})
    bracket = {e: c for e, c in total.items() if c}
    assert circles() == 1, 'The original trefoil must have one component.'
    assert [row['circles'] for row in rows] == [2, 1, 1, 2, 1, 2, 2, 3]
    assert bracket == {5: -1, -3: -1, -7: 1}
    for state in product('AB', repeat=3):
        for crossing in range(3):
            changed = list(state)
            changed[crossing] = 'B' if state[crossing] == 'A' else 'A'
            assert abs(circles(state) - circles(changed)) == 1
    # Underpass begins at p=1 for each positive standard layer.
    label = {port: i + 1 for i, edge in enumerate(TREFOIL_ARCS) for port in edge}
    pd = [[label[4 * c + (1 + offset) % 4] for offset in range(4)] for c in range(3)]
    assert pd == [[3, 1, 4, 6], [1, 5, 2, 4], [5, 3, 6, 2]]
    assert multiply({2: -1, -2: -1}, {2: -1, -2: -1}) == {4: 1, 0: 2, -4: 1}
    print(json.dumps({'status': 'passed', 'originalComponents': 1, 'pd': pd,
                      'states': rows, 'bracket': sorted(bracket.items()),
                      'singleSwitchComparisons': 24}, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
