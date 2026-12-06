#!/usr/bin/env python3
"""Two deterministic, mathematically useful SVGs from declared finite inputs."""
from pathlib import Path
import argparse
import hashlib
import json
import math
import xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"apps/web/public/figures/iteration-09"
DATA=ROOT/"data/knowledge/iteration-09"
parser=argparse.ArgumentParser()
parser.add_argument("--check",action="store_true")
args=parser.parse_args()
changed=[]
sha=lambda b:hashlib.sha256(b if isinstance(b,bytes) else b.encode()).hexdigest()
def emit(path,text):
    if args.check:
        if not path.exists() or path.read_text()!=text:changed.append(str(path.relative_to(ROOT)))
    else:
        path.parent.mkdir(parents=True,exist_ok=True);path.write_text(text)
def dump(value):return json.dumps(value,ensure_ascii=False,indent=2)+"\n"
def el(parent,tag,attrs=None,text=None):
    child=ET.SubElement(parent,tag,{str(k):str(v) for k,v in (attrs or {}).items()})
    child.text=text
    return child
INK="#203438";TEAL="#087e76";ORANGE="#bc6a28";MUTED="#617277"
def label(parent,x,y,text,size=18,fill=INK,anchor="middle",extra=None):
    return el(parent,"text",{"x":x,"y":y,"font-size":size,"fill":fill,"text-anchor":anchor,**(extra or {})},text)
def box(parent,x,y,w,h,fill="#f5f9f8"):
    return el(parent,"rect",{"x":x,"y":y,"width":w,"height":h,"rx":10,"fill":fill,"stroke":"#d4e0df"})
def arrow(parent,start,end,color=TEAL,dashed=False,extra=None):
    attrs={"x1":f"{start[0]:.3f}","y1":f"{start[1]:.3f}","x2":f"{end[0]:.3f}","y2":f"{end[1]:.3f}",
           "stroke":color,"stroke-width":"2.6","marker-end":"url(#arrow)",**(extra or {})}
    if dashed:attrs["stroke-dasharray"]="7 6"
    return el(parent,"line",attrs)
def trimmed_arrow(parent,a,b,**kwargs):
    dx=b[0]-a[0];dy=b[1]-a[1];length=math.hypot(dx,dy);ux=dx/length;uy=dy/length
    return arrow(parent,(a[0]+23*ux,a[1]+23*uy),(b[0]-24*ux,b[1]-24*uy),**kwargs)
def matrix(parent,x,y,values,cell=40,line=27,metadata=None):
    height=len(values)*line
    width=(len(values[0]) if values else 0)*cell
    for i,row in enumerate(values):
        for j,value in enumerate(row):
            label(parent,x+(j+.5)*cell,y+(i+.72)*line,str(value),19,extra={"data-matrix-row":i,"data-matrix-column":j,**(metadata or {})})
    for side,sign in [(x-6,1),(x+width+6,-1)]:
        el(parent,"path",{"d":f"M{side+8*sign},{y}H{side}V{y+height}H{side+8*sign}",
                          "fill":"none","stroke":INK,"stroke-width":2})
    return width,height
def document(id,title,caption,height):
    root=ET.Element("svg",{"xmlns":"http://www.w3.org/2000/svg","width":"900","height":str(height),
                          "viewBox":f"0 0 900 {height}","role":"img","aria-labelledby":id+"-title "+id+"-desc"})
    el(root,"title",{"id":id+"-title"},title)
    el(root,"desc",{"id":id+"-desc"},caption)
    el(root,"style",text='text{font-family:"Noto Sans CJK SC","Microsoft YaHei",Arial,sans-serif}svg{overflow:visible}')
    defs=el(root,"defs")
    marker=el(defs,"marker",{"id":"arrow","viewBox":"0 0 10 10","refX":"8","refY":"5","markerWidth":"5","markerHeight":"5","orient":"auto"})
    el(marker,"path",{"d":"M1 1L9 5L1 9Z","fill":"context-stroke"})
    el(root,"rect",{"width":"900","height":str(height),"fill":"white"})
    label(root,28,36,title,25,anchor="start")
    return root
registry=[];fixtures={}
def finish(id,title,caption,height,root,lessons,convention,fixture,references):
    svg=ET.tostring(root,encoding="unicode",short_empty_elements=True)+"\n"
    emit(OUT/(id+".svg"),svg)
    fixtures[id]=fixture
    registry.append(dict(id=id,number=46+len(registry),title=title,caption=caption,
        lessonIds=lessons,theoremIds=["alexander-cofactor-theorem"],
        path="figures/iteration-09/"+id+".svg",kind="computed-diagram",computed=True,
        convention=convention,source=dict(kind="original",author="KnotLab Iteration09",license="MIT",
            referenceIds=references,note="原创程序化SVG；精确有限数学输入、标签和检验值保存于iteration-09/figure-fixtures.json，不复制原文图，也不把有限例当一般证明。"),
        width=900,height=height,sha256=sha(svg)))

ledger_bytes=(DATA/"cofactor-cases.json").read_bytes()
cases=json.loads(ledger_bytes)["cases"]
trefoil=next(c for c in cases if c["id"]=="trefoil")
assert trefoil["pointCount"]==12 and len(trefoil["matrix"])==3
relations=trefoil["presentation"]["relations"]
evaluated=[[sum(int(coefficient) for exponent,coefficient in p) for p in row] for row in trefoil["matrix"]]
assert evaluated==[[-1,1,0],[0,-1,1],[1,0,-1]]
positions=[(105,250),(208,125),(310,250)]
deleted_row=2;deleted_column=2
reduced=[[value for j,value in enumerate(row) if j!=deleted_column] for i,row in enumerate(evaluated) if i!=deleted_row]
assert reduced[0][0]*reduced[1][1]-reduced[0][1]*reduced[1][0]==1
id="alexander-underarc-cycle"
title="从欠弧循环到非零余子式"
caption=r"当前十二点三叶的真实欠弧标签构成有向循环：$C_1$为$x_2\to x_1$、$C_2$为$x_3\to x_2$、$C_3$为$x_1\to x_3$。删$C_3$并以$x_3$为根，约化关联矩阵行列式为1。这是实际Diagram导出的关联图，不是结本身的几何图。"
root=document(id,title,caption,475)
label(root,28,64,"输入：当前十二点三叶 · 交叉与生成弧标签取自实际 Diagram",16,MUTED,"start")
box(root,30,85,350,260);box(root,435,85,430,260)
for panel,offset in [("cycle",0),("rooted-tree",450)]:
    panel_group=el(root,"g",{"id":panel})
    for row,relation in enumerate(relations):
        a=positions[relation["underIn"]];b=positions[relation["underOut"]]
        removed=panel=="rooted-tree" and row==deleted_row
        a=(a[0]+offset,a[1]);b=(b[0]+offset,b[1])
        trimmed_arrow(panel_group,a,b,color=MUTED if removed else TEAL,dashed=removed,
                      extra={"data-relation":row,"data-from-generator":relation["underIn"],
                             "data-to-generator":relation["underOut"],"data-deleted":str(removed).lower()})
        lx,ly=[(137,181),(278,180),(208,283)][row]
        label(panel_group,lx+offset,ly,("删 " if removed else "")+"C"+str(row+1),16,MUTED if removed else TEAL)
    for generator,(x,y) in enumerate(positions):
        x+=offset;is_root=panel=="rooted-tree" and generator==deleted_column
        el(panel_group,"circle",{"cx":x,"cy":y,"r":21,"fill":"#fff2df" if is_root else "white",
                                 "stroke":ORANGE if is_root else TEAL,"stroke-width":2,
                                 "data-generator":generator,"data-root":str(is_root).lower()})
        label(panel_group,x,y+6,"x"+str(generator+1),19)
    label(panel_group,205+offset,326,"每条欠弧恰好一入一出" if panel=="cycle" else "删 C3，选根 x3",17)
label(root,60,404,"J(1)",19,anchor="start")
matrix(root,129,362,evaluated,cell=39,line=26,metadata={"data-matrix":"full"})
label(root,470,404,"Q₃₃(1)",19,anchor="start")
matrix(root,578,375,reduced,cell=41,line=27,metadata={"data-matrix":"reduced"})
label(root,769,407,"det = 1",24,TEAL)
label(root,450,460,"这里画的是欠弧关联图，不是 Seifert 圈图；箭头保留实际入弧→出弧方向。",16,MUTED)
finish(id,title,caption,475,root,["fox-alexander-matrix"],
       r"关系$J_i(1)=e_{\mathrm{underIn}}-e_{\mathrm{underOut}}$，箭头从入弧到出弧；矩阵为负关联约定。删行号与根列号均为零基2，图上显示$C_3$与$x_3$。",
       dict(source="data/knowledge/iteration-09/cofactor-cases.json",sourceSha256=sha(ledger_bytes),
            caseId="trefoil",drawingSha256=trefoil["drawingSha256"],positions=positions,
            directedEdges=[dict(relation=r["crossing"],source=r["underIn"],target=r["underOut"]) for r in relations],
            deletedRow=deleted_row,deletedColumn=deleted_column,matrixAtOne=evaluated,reducedAtOne=reduced,determinant=1),
       ["fox-free-differential-calculus-ii-1954","ozsvath-stipsicz-szabo-grid-book"])

id="fitting-generator-stabilization"
title="新增生成元后，最大子式怎样保持"
caption=r"精确有限例取$p=1-t+t^2$、$H=\Lambda/(p)$，新增$y=tx$。关系矩阵由$(p)$扩大为$\left(\begin{smallmatrix}p&-t\\0&1\end{smallmatrix}\right)$；左乘可逆$U=\left(\begin{smallmatrix}1&t\\0&1\end{smallmatrix}\right)$成为$\operatorname{diag}(p,1)$，行列式仍为$p$。图中关系作列，和Fox关系作行的约定通过转置明确区别。"
root=document(id,title,caption,445)
label(root,28,65,"精确参数：p = 1 − t + t²，H = Λ/(p)，新生成元满足 y = t x",17,MUTED,"start")
for x,w in [(30,205),(325,245),(665,205)]:box(root,x,98,w,192)
label(root,132,128,"原呈示",19);label(root,447,128,"添加定义关系",19);label(root,767,128,"可逆换基以后",19)
matrix(root,107,174,[["p"]],cell=50,line=35,metadata={"data-matrix":"old"})
matrix(root,387,156,[["p","−t"],["0","1"]],cell=58,line=37,metadata={"data-matrix":"enlarged"})
matrix(root,709,156,[["p","0"],["0","1"]],cell=58,line=37,metadata={"data-matrix":"reduced"})
label(root,132,264,"一个生成元 x",16)
label(root,447,264,"关系列：p x，y − t x",16)
label(root,767,264,"det = p",20,TEAL)
arrow(root,(249,192),(310,192));label(root,280,163,"增广",16,TEAL)
arrow(root,(585,192),(650,192));label(root,618,163,"左乘 U",16,TEAL)
label(root,41,350,"U =",19,anchor="start")
matrix(root,100,316,[["1","t"],["0","1"]],cell=36,line=28,metadata={"data-matrix":"basis"})
label(root,230,350,"U⁻¹ =",19,anchor="start")
matrix(root,299,316,[["1","−t"],["0","1"]],cell=38,line=28,metadata={"data-matrix":"inverse"})
label(root,628,339,"[u,v] 映到 [u + tv] mod p",21,TEAL)
label(root,628,373,"给出扩大前后余核的明确同构",16)
label(root,450,421,"本图关系列、生成元行；一般证明使用同一单位块操作，不依赖 Λ 是 PID。",16,MUTED)
finish(id,title,caption,445,root,["alexander-module"],
       r"本图模呈示矩阵的列为关系，坐标用列向量；Fox关系作行时需先转置。$U$在目标上作可逆行变换，新增$y$的定义关系不改变余核。",
       dict(ring="Z[t,t^-1]",p=[[0,"1"],[1,"-1"],[2,"1"]],a=[[1,"1"]],
            oldMatrix=[[ [[0,"1"],[1,"-1"],[2,"1"]] ]],
            enlargedMatrix=[[[[0,"1"],[1,"-1"],[2,"1"]],[[1,"-1"]]],[[],[[0,"1"]]]],
            targetBasisChange=[[[[0,"1"]],[[1,"1"]]],[[],[[0,"1"]]]],
            targetBasisInverse=[[[[0,"1"]],[[1,"-1"]]],[[],[[0,"1"]]]],
            afterBasisChange=[[[[0,"1"],[1,"-1"],[2,"1"]],[]],[[],[[0,"1"]]]],
            determinant=[[0,"1"],[1,"-1"],[2,"1"]]),
       ["stacks-fitting-ideals","fox-free-differential-calculus-ii-1954"])

global_path=ROOT/"data/knowledge/textbook-figures.json"
global_catalog=json.loads(global_path.read_text())
historical=[f for f in global_catalog["figures"] if not f["path"].startswith("figures/iteration-09/")]
assert len([f for f in historical if not f["path"].startswith("figures/iteration-10/")])==45
assert not ({f["id"] for f in historical}&{f["id"] for f in registry})
combined={**global_catalog,"figures":sorted(historical+registry,key=lambda f:f["number"])}
emit(global_path,dump(combined))
emit(DATA/"figure-catalogue.json",dump(dict(version=1,iteration=9,generator="scripts/export-cofactor-figures.py",figures=registry)))
emit(DATA/"figure-fixtures.json",dump(fixtures))
if changed:raise SystemExit("Generated cofactor figures differ: "+", ".join(changed))
print(json.dumps(dict(mode="check" if args.check else "export",newFigures=len(registry),
                      totalTextbookFigures=len(combined["figures"]),computedNew=2,
                      ids=[f["id"] for f in registry],sha256=[f["sha256"] for f in registry])))
