"""Intentional authoring helper, not a production build step.

The mathematical draft is original Chinese prose. The root agent independently
reviewed its full chain and approved D -> C on 2026-12-05. No new Lean coverage
is claimed. Existing registry statement/formula/hypotheses are inherited.
"""
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent
doc = (ROOT / "docs/iteration-09/ALEXANDER-COFACTOR-PROOF.md").read_text()

def body(heading, next_heading):
    text = doc.split(heading + "\n", 1)[1].split(next_heading + "\n", 1)[0].strip()
    # ReadingText renders authored mathematics and code, not Markdown emphasis.
    return text.replace("**", "")

headings = [m.group(0) for m in re.finditer(r"^#{2,3} .+$", doc, re.M)]
chunks = {headings[i]: body(headings[i], headings[i+1]) for i in range(len(headings)-1)}

def chunk(prefix):
    return next(text for heading, text in chunks.items() if heading.startswith(prefix))

def step(id, title, text, basis=None):
    return dict(id=id, title=title, text=text, **({"basis": basis} if basis else {}))

steps = [
    step("alexander-cofactor-conventions-i09", "固定绝对模、关系方向和两种评价",
         r"设 $K\subset S^3$ 是定向驯单结，正则图有 $n>0$ 个横截交叉且已指定上下穿；$E=S^3\setminus\operatorname{int}N(K)$。按既有相容基点路径，程序生成元为几何正经线的逆 $x_i=\mu_i^{-1}$。整数指数 $\varphi(x_i)=1$、$\varphi(\mu_i)=-1$，群环同态 $\alpha(g)=t^{\varphi(g)}$；采用左 $\Lambda=\mathbb Z[t,t^{-1}]$ 模，$t$ 使覆盖层号增加1。$A_K=H_1(\widetilde E;\mathbb Z)$ 是绝对 Alexander 模。关系 $r_i=x_{o_i}^{\varepsilon_i}x_{u_i}x_{o_i}^{-\varepsilon_i}x_{v_i}^{-1}$，其中标签允许重复；$J_{ij}=\alpha(\partial r_i/\partial x_j)$，行标关系、列标生成元。记 $Q_{rc}=J^{\widehat r,\widehat c}$。原假设中的“经线映到$t$”指选定程序经线 $x_i$，不是把几何正向 $\mu_i$ 同时也送到$t$。", "alexander-module"),
    step("alexander-cofactor-current-presentations-i07", "绝对模与完整 Fox 相对余核分别是什么",
         chunk("## 1."), "alexander-cover-chain-model"),
    step("alexander-cofactor-delete-row-i09", "正规后果公式保证任意删行保持边界像",
         chunk("## 2."), "wirtinger-redundant-relation"),
    step("alexander-cofactor-current-kernel-basis-i07", "删任意列是边界核的可逆坐标选择",
         chunk("## 3."), "alexander-boundary-kernel-basis"),
    step("alexander-cofactor-fitting-gap-i07", "定义将要证明呈示无关的 Fitting 理想",
         chunk("## 4.")),
    step("alexander-cofactor-fitting-relations-i09", "固定生成元，更换关系集的双向子式包含",
         chunk("### 4.1")),
    step("alexander-cofactor-fitting-stabilization-i09", "新增生成元和定义关系的实际增广矩阵",
         chunk("### 4.2")),
    step("alexander-cofactor-fitting-common-generators-i09", "任意有限呈示通过共同生成元比较",
         chunk("### 4.3")),
    step("alexander-cofactor-tietze-chain-i09", "实际群呈示操作与可缩覆盖链块",
         chunk("## 5."), "fox-relator-consequence"),
    step("alexander-cofactor-nonzero-cycle-i09", "单分支欠弧循环使所有余子式在1取±1",
         chunk("## 6."), "fox-wirtinger-row"),
    step("alexander-cofactor-unit-class-gap-i07", "方阵生成同一个非零阶理想，因此只差单位",
         chunk("## 7.")),
    step("alexander-cofactor-isotopy-module-i09", "环境同痕保持带deck作用的绝对模",
         chunk("## 8."), "alexander-cover-chain-model"),
    step("alexander-cofactor-zero-crossing-i09", "零交叉圆保留一生成元，独立定义空呈示阶为1",
         chunk("## 9."), "wirtinger-presentation"),
    step("alexander-cofactor-scope-i09", "回看假设：任意行和零矩阵没有本定理",
         chunk("## 10.")),
]

fox_ref = dict(sourceId="fox-free-differential-calculus-ii-1954",
               locator="§1 pp.197–198，Theorem (1.1)；§2 pp.199–202，Theorem (2.1)；§4 pp.204–205，(4.1)",
               supports="实际Tietze操作的Fox行、交换化矩阵与初等理想下标；本条给出当前左模约定下的自足有限推导。")
stacks_ref = dict(sourceId="stacks-fitting-ideals",
                  locator="§15.8，Lemma 15.8.2 (Tag 07Z8)、Definition 15.8.3；2026-12-05读取官方正文",
                  supports="Fitting理想的呈示无关定义；本条以共同生成元、全部核和多线性展开完整证明有限情形。")
grid_ref = dict(sourceId="ozsvath-stipsicz-szabo-grid-book",
                locator="§11.5 pp.199–201，Remark 11.5.1、Proposition 11.5.2；§11.5.1 Theorem 11.5.5、Corollary 11.5.6",
                supports="绝对覆盖模的阶定义、相对Fox模及第一初等理想的字典；本项目不把书中转引证明算成本地证明。")

review = {
    "version": 1,
    "scope": "Iteration09 incremental review of the existing cofactor theorem; no duplicate teaching theorem.",
    "reviewedBy": "Author agent plus independent root project-agent review; no human reviewer.",
    "reviews": {
        "alexander-cofactor-theorem": {
            "naturalComplete": True,
            "leanCoverage": "none",
            "leanNames": [],
            "courseProof": False,
            "motivation": "删行与删列已经给出同一个覆盖模的方阵呈示；还必须证明有限呈示的最大子式理想不变，才能合法地从一张图的一次计算走向结的单位类。",
            "strategy": r"对真实有向驯单结的标准经线Wirtinger图，先把 $\partial_2=J^{\mathsf T}$ 的绝对覆盖模用任意删行列写成方阵余核；用共同生成元证明Fitting理想不依赖有限呈示；在$t=1$用单分支欠弧循环证明非零；从同一非零主理想推出所有余子式相差$\pm t^k$。零交叉圆另保留一生成元、零模与空行列式1。",
            "dependencies": ["alexander-cover-chain-model", "alexander-boundary-kernel-basis",
                             "fox-relator-consequence", "wirtinger-redundant-relation",
                             "fox-wirtinger-row", "wirtinger-presentation", "alexander-module", "alexander-matrix"],
            "proofSteps": steps,
            "obligations": [
                "本条自然语言证明已由另一项目代理独立审阅；尚无完整匹配的Lean形式证明，保持C而非A。",
                "完整Lean仍须构造相容覆盖与左模、有限呈示Fitting理想及其不变性、单分支循环的约化关联行列式，并把实际Diagram的几何识别接入。",
                "FoxCheck.check_sound只检查给定有限代数证书；其接受前提、6交叉/5阶/256KiB实时预算与本条无交叉数上限的数学量词分别说明。",
            ],
            "pitfalls": [
                r"完整 $J^{\mathsf T}$ 呈示的是带一个自由方向的相对模；绝对模是先取边界核再商掉像。",
                r"$\Lambda=\mathbb Z[t,t^{-1}]$ 不是PID；本题理想为主理想来自特定方阵呈示，不能把Smith标准形应用到任意Laurent矩阵。",
                "本证明不关闭一般互反性、Seifert–Alexander、Burau闭包或Reidemeister完备性；中心化对称规范的整条原命题仍有自己的未闭合依赖。",
                "保留四个原证明步骤ID，包括名字含gap的历史ID；它们现在承载已补齐的对应推导，避免旧深链接失效。",
            ],
            "references": [fox_ref, stacks_ref, grid_ref],
        }
    },
    "supplemental": [],
}
(HERE / "theorem-review.json").write_text(json.dumps(review, ensure_ascii=False, indent=2)+"\n")

sources_path = ROOT / "data/knowledge/sources.json"
sources = json.loads(sources_path.read_text())
new_sources = [
    dict(id=fox_ref["sourceId"], authors=["Ralph H. Fox"],
         title="Free Differential Calculus. II. The Isomorphism Problem of Groups",
         year=1954, url="https://webhomes.maths.ed.ac.uk/~v1ranick/papers/fox2.pdf",
         readStatus="read",
         locators=["§1，印刷pp.197–198，Theorem (1.1)",
                   "§2，印刷pp.199–202，关系后果、生成元稳定化及Theorem (2.1)",
                   "§4，印刷pp.204–205，初等理想定义及(4.1)"],
         supports=["群呈示的实际Tietze操作如何改变Fox矩阵",
                   "交换化矩阵的初等理想及其呈示无关性"],
         lessonIds=["fox-calculus","alexander-module","fox-alexander-matrix","alex-minor"],
         nodeIds=["alexander-cofactor-theorem","alexander-matrix","fox-derivative"],
         licenseNote="只链接大学公开扫描并给出原创中文证明，不随包再分发论文全文、原图或长段摘录。",
         readNote="2026-12-05实际读取大学托管的原论文扫描之文本提取，核对Annals 59(2), March 1954, pp.196–210。实际用于推导的阅读范围为上述§1、§2及§4指定页；没有声称通读全部论文。Fox原矩阵行标关系，本项目链映射为其转置；原式的一般群环左系数在本项目交换化为整数Laurent系数。"),
    dict(id=stacks_ref["sourceId"], authors=["The Stacks Project Authors"],
         title="The Stacks Project — Section 15.8: Fitting ideals",
         year=None, url="https://stacks.math.columbia.edu/tag/07Z6",
         readStatus="read",
         locators=["Lemma 15.8.2，Tag 07Z8；Definition 15.8.3",
                   "Lemma 15.8.1的子式理想约定；Lemma 15.8.4(6)的伴随矩阵论证"],
         supports=["有限模Fitting理想的呈示无关性与下标约定",
                   "最大子式杀掉余核的有限矩阵论证"],
         lessonIds=["alexander-module","fox-alexander-matrix","alex-minor"],
         nodeIds=["alexander-cofactor-theorem","alexander-module"],
         licenseNote="官方正文采用GNU FDL；本项目只提供永久tag链接、定位及独立中文推导，不转载原章。",
         readNote="2026-12-05实际读取官方§15.8与永久Tag07Z8的HTML正文，无印刷页码。原Lemma15.8.2的证明使用核元素、稳定化与Schanuel；本项目改用两份有限生成集的共同满射，并逐项证明增广矩阵生成全部核。不把自动结构检查算成数学语义审稿。"),
]
for source in new_sources:
    old = next((i for i,s in enumerate(sources) if s["id"] == source["id"]), None)
    if old is None: sources.append(source)
    else: sources[old] = source
grid = next(s for s in sources if s["id"] == grid_ref["sourceId"])
note = " Iteration09（2026-12-05）重新读取作者公开版印刷pp.199–201的§11.5、Remark11.5.1、Proposition11.5.2、Theorem11.5.5及Corollary11.5.6；明确记录Theorem11.5.5原文转引而未在书中证明。本轮自足余子式论证不依赖互反性或Seifert公式。"
if note not in grid["readNote"]: grid["readNote"] += note
sources_path.write_text(json.dumps(sources, ensure_ascii=False, indent=2)+"\n")
print(json.dumps({"reviewId":"alexander-cofactor-theorem","naturalComplete":True,
                  "leanCoverage":"none","proofSteps":len(steps),"sourceWorks":len(sources),
                  "newSources":[s["id"] for s in new_sources]},ensure_ascii=False))
