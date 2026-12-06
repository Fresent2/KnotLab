#!/usr/bin/env python3
"""Independently check generated SVG edge directions, labels and finite algebra."""
from pathlib import Path
from datetime import datetime, timezone
import argparse
import importlib.util
import json
import hashlib
import math
import xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location("cofactor_independent",ROOT/"scripts/check-alexander-cofactor-cases.py")
algebra=importlib.util.module_from_spec(spec);spec.loader.exec_module(algebra)
poly,add,mul,det=algebra.poly,algebra.add,algebra.mul,algebra.det_leibniz
require=algebra.require
def read(path):return json.loads((ROOT/path).read_text())
def entries(tree,id):
    return {(int(e.attrib["data-matrix-row"]),int(e.attrib["data-matrix-column"])):e.text
            for e in tree.iter() if e.attrib.get("data-matrix")==id}
def mat(data):return [[poly(p) for p in row] for row in data]
def product(a,b):
    return [[add(*(mul(a[i][k],b[k][j]) for k in range(len(b)))) for j in range(len(b[0]))] for i in range(len(a))]

parser=argparse.ArgumentParser()
parser.add_argument("--output",default="evidence/iteration-09/research/cofactor-figures-independent.json")
args=parser.parse_args()
catalog=read("data/knowledge/iteration-09/figure-catalogue.json")
fixtures=read("data/knowledge/iteration-09/figure-fixtures.json")
results=[]
for figure in catalog["figures"]:
    raw=(ROOT/"apps/web/public"/figure["path"]).read_bytes()
    require(hashlib.sha256(raw).hexdigest()==figure["sha256"],"Figure hash differs from catalogue")
    root=ET.fromstring(raw)
    require(root.attrib["viewBox"]==f"0 0 {figure['width']} {figure['height']}","Viewport dimensions")
    if figure["id"]=="alexander-underarc-cycle":
        fixture=fixtures[figure["id"]]
        ledger_bytes=(ROOT/fixture["source"]).read_bytes()
        require(hashlib.sha256(ledger_bytes).hexdigest()==fixture["sourceSha256"],"Actual Diagram source hash")
        case=next(c for c in json.loads(ledger_bytes)["cases"] if c["id"]==fixture["caseId"])
        algebra.check_case(case)
        expected=[(r["crossing"],r["underIn"],r["underOut"]) for r in case["presentation"]["relations"]]
        for panel,offset in [("cycle",0),("rooted-tree",450)]:
            group=next(e for e in root.iter() if e.attrib.get("id")==panel)
            edges=[e for e in group.iter() if "data-relation" in e.attrib]
            require(sorted((int(e.attrib["data-relation"]),int(e.attrib["data-from-generator"]),
                            int(e.attrib["data-to-generator"])) for e in edges)==sorted(expected),
                    "Rendered directed edges differ from actual crossing labels")
            for edge in edges:
                row=int(edge.attrib["data-relation"])
                removed=panel=="rooted-tree" and row==fixture["deletedRow"]
                require(edge.attrib["data-deleted"]==str(removed).lower(),"Wrong removed edge")
                require(("stroke-dasharray" in edge.attrib)==removed,"Visual deletion style disagrees")
                a=fixture["positions"][int(edge.attrib["data-from-generator"])]
                b=fixture["positions"][int(edge.attrib["data-to-generator"])]
                start=(float(edge.attrib["x1"])-offset,float(edge.attrib["y1"]))
                end=(float(edge.attrib["x2"])-offset,float(edge.attrib["y2"]))
                require(abs(math.dist(start,a)-23)<.002 and abs(math.dist(end,b)-24)<.002,"Arrow ends are attached to wrong vertices")
                require((end[0]-start[0])*(b[0]-a[0])+(end[1]-start[1])*(b[1]-a[1])>0,"Arrow orientation reversed")
                require(edge.attrib.get("marker-end")=="url(#arrow)","Arrowhead missing")
            roots=[e for e in group.iter() if e.attrib.get("data-root")=="true"]
            require(len(roots)==(1 if panel=="rooted-tree" else 0),"Root marker count")
            if roots:require(int(roots[0].attrib["data-generator"])==fixture["deletedColumn"],"Wrong root column")
        for id,data in [("full",fixture["matrixAtOne"]),("reduced",fixture["reducedAtOne"])]:
            require(entries(root,id)=={(i,j):str(v) for i,row in enumerate(data) for j,v in enumerate(row)},
                    "Rendered incidence matrix differs")
        reduced=[[{0:v} if v else {} for v in row] for row in fixture["reducedAtOne"]]
        require(det(reduced)=={0:1},"Reduced incidence determinant")
        checks=["actual crossing/under-arc directions","unique deleted edge/root","arrow endpoint attachment",
                "rendered matrix labels","independent reduced determinant"]
    else:
        require(figure["id"]=="fitting-generator-stabilization","Unexpected figure")
        fixture=fixtures[figure["id"]]
        old,enlarged,u,uinv,reduced=[mat(fixture[key]) for key in
            ["oldMatrix","enlargedMatrix","targetBasisChange","targetBasisInverse","afterBasisChange"]]
        require(product(u,enlarged)==reduced,"U times augmented matrix")
        identity=[[{0:1},{}],[{},{0:1}]]
        require(product(u,uinv)==identity and product(uinv,u)==identity,"U is not explicitly invertible")
        require(det(old)==det(enlarged)==det(reduced)==poly(fixture["p"]),"Maximal determinant changed")
        symbols={"p":poly(fixture["p"]),"t":{1:1},"−t":{1:-1},"0":{},"1":{0:1}}
        for id,data in [("old",old),("enlarged",enlarged),("basis",u),("inverse",uinv),("reduced",reduced)]:
            rendered=entries(root,id)
            require(set(rendered)=={(i,j) for i,row in enumerate(data) for j in range(len(row))},"Rendered matrix cell completeness")
            require(all(symbols[value]==data[i][j] for (i,j),value in rendered.items()),"Rendered finite algebra entry differs")
        checks=["every displayed matrix cell","explicit U and inverse","actual U multiplication","equal nonzero determinants"]
    results.append({"id":figure["id"],"sha256":figure["sha256"],"checks":checks,"result":"passed"})

report={"format":"KnotLab-independent-cofactor-figure-check","version":1,
        "checkedAt":datetime.now(timezone.utc).isoformat(),"figures":results,
        "result":"passed","scope":"SVG semantics and finite integer/Laurent algebra; visual layout and browser rendering are reviewed separately. No human teaching trial."}
destination=ROOT/args.output;destination.parent.mkdir(parents=True,exist_ok=True)
destination.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({"result":"passed","figures":len(results),"ids":[r["id"] for r in results]},ensure_ascii=False))
