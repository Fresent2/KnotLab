#!/usr/bin/env python3
"""Independent finite checks for the cofactor experiment ledger.

Only Python's standard library is used. This checker reconstructs under-arc
components from Diagram ports, uses the closed Wirtinger row formula, and uses
the Leibniz determinant, not the production prefix/DP implementations. It does
not re-prove floating-point extraction of a drawing into a planar Diagram.
"""
from pathlib import Path
from itertools import permutations
from collections import Counter
from datetime import datetime, timezone
import argparse
import copy
import hashlib
import json

ROOT = Path(__file__).resolve().parents[1]

def require(condition, message):
    if not condition:
        raise AssertionError(message)

def clean(p):
    return {e: c for e, c in p.items() if c}

def poly(data):
    exponents = [x[0] for x in data]
    require(exponents == sorted(set(exponents)), "Laurent exponents must be unique and sorted")
    require(all(isinstance(e, int) and not isinstance(e, bool) for e in exponents), "Integer powers required")
    result = {}
    for e, c in data:
        require(isinstance(c, str) and str(int(c)) == c and int(c) != 0, "Canonical nonzero integer coefficient required")
        result[e] = int(c)
    return result

def serial(p):
    return [[e, str(c)] for e, c in sorted(clean(p).items())]

def add(*ps):
    result = Counter()
    for p in ps:
        for e, c in p.items():
            result[e] += c
    return clean(result)

def mul(p, q):
    result = Counter()
    for e, c in p.items():
        for f, d in q.items():
            result[e+f] += c*d
    return clean(result)

def shifted(p, exponent=0, sign=1):
    return {e+exponent: sign*c for e, c in p.items()}

def det_leibniz(matrix):
    n = len(matrix)
    require(all(len(row) == n for row in matrix), "Determinant input is not square")
    result = {}
    for permutation in permutations(range(n)):
        parity = sum(permutation[i] > permutation[j] for i in range(n) for j in range(i+1,n))
        term = {0: (-1)**parity}
        for row, column in enumerate(permutation):
            term = mul(term, matrix[row][column])
        result = add(result, term)
    return result

def unit_class(p):
    require(bool(p), "Nonzero polynomial required")
    value = sum(p.values())
    require(abs(value) == 1, "Knot cofactor at 1 must be ±1")
    return shifted(p, -min(p), value)

def components(vertex_count, edges):
    parents = list(range(vertex_count))
    def root(i):
        while parents[i] != i:
            parents[i] = parents[parents[i]]
            i = parents[i]
        return i
    for a, b in edges:
        parents[root(a)] = root(b)
    return [root(i) for i in range(vertex_count)]

def diagram_relations(case):
    diagram = case["diagram"]
    crossings, arcs = diagram["crossings"], diagram["arcs"]
    n = len(crossings)
    generators = case["presentation"]["generators"]
    if not n:
        require(diagram["isolatedCircles"] == 1 and not arcs, "Zero-crossing input must be one circle")
        require(len(generators) == 1 and not case["presentation"]["relations"], "Zero-crossing group must retain one generator")
        return []
    require(diagram["isolatedCircles"] == 0 and len(generators) == n, "Single-knot crossing/generator count")
    directions = [(1,0),(0,1),(-1,0),(0,-1)]
    arc_edges = [(a["from"], a["to"]) for a in arcs]
    require(len(arcs) == 2*n, "Every outgoing port must have exactly one Diagram arc")
    require(sorted(a["from"] for a in arcs) == sorted(
        4*i+p for i,c in enumerate(crossings) for p,incoming in enumerate(c["incoming"]) if not incoming),
        "Outgoing arc completeness")
    require(sorted(a["to"] for a in arcs) == sorted(
        4*i+p for i,c in enumerate(crossings) for p,incoming in enumerate(c["incoming"]) if incoming),
        "Incoming arc completeness")
    over_edges = []
    all_strands = []
    for i, c in enumerate(crossings):
        require(c["over"] in (0,1) and len(c["incoming"]) == 4, "Four-port crossing")
        for p in range(2):
            require(c["incoming"][p] != c["incoming"][p+2], "Opposite strand has one input and one output")
            all_strands.append((4*i+p,4*i+p+2))
        over_edges.append((4*i+c["over"],4*i+c["over"]+2))
    knot_components = components(4*n,arc_edges+all_strands)
    require(len(set(knot_components)) == 1, "Diagram must close to one knot")
    under_groups = components(4*n,arc_edges+over_edges)
    require(len(set(under_groups)) == n, "Cutting every underpass must give n complete arcs")
    owner = {}
    actual_groups = {frozenset(p for p,r in enumerate(under_groups) if r==group) for group in set(under_groups)}
    reported_groups = {frozenset(g["ports"]) for g in generators}
    require(actual_groups == reported_groups, "Reported generators must be the actual under-arc components")
    for index, g in enumerate(generators):
        require(g["index"] == index, "Generator label/index mismatch")
        for p in g["ports"]:
            require(p not in owner, "Duplicate port ownership")
            owner[p] = index
        require(set(g["arcIndices"]) == {i for i,a in enumerate(arcs) if a["from"] in g["ports"]},
                "Generator arc list must be complete")
    expected = []
    for i,c in enumerate(crossings):
        over_ports = [c["over"], c["over"]+2]
        under_ports = [(1-c["over"]), (1-c["over"])+2]
        over_out = next(p for p in over_ports if not c["incoming"][p])
        under_in = next(p for p in under_ports if c["incoming"][p])
        under_out = next(p for p in under_ports if not c["incoming"][p])
        ov, uv = directions[over_out], directions[under_out]
        sign = ov[0]*uv[1]-ov[1]*uv[0]
        require(abs(sign)==1, "Transverse abstract crossing")
        expected.append({"crossing":i,"over":owner[4*i+over_out],
                         "underIn":owner[4*i+under_in],"underOut":owner[4*i+under_out],"exponent":sign})
    return expected

EXPECTED = {
    "trefoil": {0:1,1:-1,2:1},
    "figure-eight": {0:-1,1:3,2:-1},
    "cinquefoil": {0:1,1:-1,2:1,3:-1,4:1},
    "unknot": {0:1},
    "ri-unknot": {0:1},
}

def check_case(case):
    n = len(case["diagram"]["crossings"])
    expected_relations = diagram_relations(case)
    relations = case["presentation"]["relations"]
    require(len(relations) == n, "Every crossing supplies one relation")
    require(len(case["matrix"]) == n, "Every relation supplies one Fox row")
    matrix = [[poly(p) for p in row] for row in case["matrix"]]
    for i,(given,expected) in enumerate(zip(relations,expected_relations)):
        require(all(given[k]==v for k,v in expected.items()), "Relation labels/sign do not match actual Diagram")
        o,u,v,e = (expected[k] for k in ["over","underIn","underOut","exponent"])
        expected_word = [{"generator":o,"exponent":e},{"generator":u,"exponent":1},
                         {"generator":o,"exponent":-e},{"generator":v,"exponent":-1}]
        require(given["word"] == expected_word, "Submitted word differs from the geometric relation")
        local = [{} for _ in range(n)]
        local[o] = add(local[o],{0:1,e:-1})
        local[u] = add(local[u],{e:1})
        local[v] = add(local[v],{0:-1})
        require(matrix[i] == local, "Fox matrix does not equal the independent local row formula")
        require(not add(*matrix[i]), "Fox row sum must vanish")
        evaluated = [sum(p.values()) for p in matrix[i]]
        incidence = [int(j==u)-int(j==v) for j in range(n)]
        require(evaluated == incidence, "At-one matrix is not the actual under-arc incidence")
    if n:
        outgoing = {r["underIn"]:r["underOut"] for r in expected_relations}
        require(len(outgoing)==n and len(set(outgoing.values()))==n, "Each under-arc has one predecessor/successor")
        visit, cursor = [],0
        while cursor not in visit:
            visit.append(cursor);cursor=outgoing[cursor]
        require(cursor==0 and len(visit)==n, "Under-arc incidence must be one cycle")
    else: visit=[]
    choices=case["choices"]
    labels={(x["deletedRow"],x["deletedColumn"]) for x in choices}
    expected_labels={(r,c) for r in range(n) for c in range(n)} if n else {(None,0)}
    require(labels==expected_labels and len(choices)==len(expected_labels), "Cofactor list must be complete and unique")
    canonical=[]
    details=[]
    for choice in choices:
        r,c=choice["deletedRow"],choice["deletedColumn"]
        rows=[i for i in range(n) if i!=r]
        columns=[j for j in range(n) if j!=c]
        require(choice["retainedRows"]==rows and choice["retainedColumns"]==columns,"Original labels not preserved")
        minor=[[matrix[i][j] for j in columns] for i in rows]
        require([[poly(p) for p in row] for row in choice["minor"]]==minor,"Wrong retained minor")
        determinant=det_leibniz(minor)
        require(poly(choice["raw"])==determinant,"Leibniz determinant differs from production DP result")
        require(str(sum(determinant.values()))==choice["atOne"] and abs(sum(determinant.values()))==1,"At-one determinant")
        require(choice["sign"] in (-1,1) and isinstance(choice["shift"],int),"Laurent unit parameters")
        require(shifted(determinant,choice["shift"],choice["sign"])==poly(choice["normalized"]),"Unit normalization does not match")
        canonical.append(unit_class(determinant))
        details.append({"deletedRow":r,"deletedColumn":c,"atOne":sum(determinant.values()),
                        "raw":serial(determinant),"unitToMinimumExponentZero": {"sign":sum(determinant.values()),"shift":-min(determinant)}})
    require(all(p==canonical[0] for p in canonical),"Cofactors do not represent one unit class")
    require(canonical[0]==EXPECTED[case["id"]],"Known fixed-knot polynomial mismatch")
    require(unit_class(poly(case["normalized"]))==canonical[0],"Primary normalized answer differs")
    if n==1: require(matrix==[[{}]],"RI repeated labels must accumulate to a zero row")
    return {"id":case["id"],"pointCount":case["pointCount"],"crossings":n,
            "checkedCofactors":len(choices),"underArcCycle":visit,
            "unitClassWithMinimumExponentZero":serial(canonical[0]),
            "cofactors":details,
            "checks":["Diagram under-arc completeness and signs","relations and independent closed Fox row",
                      "all labeled minors and Leibniz determinant","at-one cycle/nonzero check",
                      "all unit classes and claimed normalization"]}

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--input",default="data/knowledge/iteration-09/cofactor-cases.json")
    parser.add_argument("--output",default="evidence/iteration-09/research/cofactor-independent.json")
    args=parser.parse_args()
    payload=(ROOT/args.input).read_bytes()
    ledger=json.loads(payload)
    require(ledger["format"]=="KnotLab-alexander-cofactor-experiments" and ledger["version"]==1,"Ledger format")
    for source in ledger["sources"]:
        require(hashlib.sha256((ROOT/source["path"]).read_bytes()).hexdigest()==source["sha256"],"Kernel source identity differs")
    require({c["id"] for c in ledger["cases"]}==set(EXPECTED),"Missing or extra requested cases")
    results=[check_case(c) for c in ledger["cases"]]
    tampered=copy.deepcopy(ledger["cases"][0])
    tampered["matrix"][0][0][0][1]="2"
    try:
        check_case(tampered)
    except AssertionError as error:
        mutation={"status":"rejected","changed":"first matrix coefficient -1 -> 2","reason":str(error)}
    else: raise AssertionError("Independent checker accepted a changed matrix coefficient")
    forged=copy.deepcopy(ledger["cases"][0])
    forged["choices"]=forged["choices"][:-1]
    try:
        check_case(forged)
    except AssertionError as error:
        omission={"status":"rejected","changed":"one cofactor choice omitted","reason":str(error)}
    else: raise AssertionError("Independent checker accepted an incomplete choice list")
    report={"format":"KnotLab-independent-cofactor-check","version":1,
            "checkedAt":datetime.now(timezone.utc).isoformat(),
            "input":args.input,"inputSha256":hashlib.sha256(payload).hexdigest(),
            "result":"passed","caseCount":len(results),"cofactorCount":sum(x["checkedCofactors"] for x in results),
            "cases":results,"mutationExperiments":[mutation,omission],
            "limits":"Independent finite algebra and Diagram connectivity checks, not general proof, numerical projection proof, or a Lean acceptance receipt."}
    destination=ROOT/args.output
    destination.parent.mkdir(parents=True,exist_ok=True)
    destination.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
    print(json.dumps({k:report[k] for k in ["result","caseCount","cofactorCount","inputSha256","mutationExperiments"]},ensure_ascii=False))

if __name__=="__main__":
    main()
