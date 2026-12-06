# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: math-reading.spec.ts >> renders every registered statement, hypothesis and proof step through the same LaTeX pipeline
- Location: tests/e2e/math-reading.spec.ts:42:1

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 90

- Array []
+ Array [
+   Object {
+     "id": "curl-normalization",
+     "text": "对在同一小盘外接线一致、盘内相差一次合法正或负 RI 卷曲的有向图，单圈归一化括号乘以 −A^{±3}，writhe 改变 ±1，因此校正值保持。",
+   },
+   Object {
+     "id": "curl-normalization",
+     "text": "额外圈因子 δ=−A²−A⁻²。",
+   },
+   Object {
+     "id": "curl-normalization",
+     "text": "先乘 (−A³)⁻ʷ，再令 A=t⁻¹/⁴。",
+   },
+   Object {
+     "id": "curl-normalization",
+     "text": "没有图参数；δ 已展开为 −A²−A⁻²。",
+   },
+   Object {
+     "id": "curl-normalization",
+     "text": "Aδ+A⁻¹=−A³。",
+   },
+   Object {
+     "id": "curl-normalization",
+     "text": "A⁻¹δ+A=−A⁻³。",
+   },
+   Object {
+     "id": "curl-normalization",
+     "text": "normalization(w+1)*(-A³*P)=normalization(w)*P。",
+   },
+   Object {
+     "id": "curl-normalization",
+     "text": "normalization(w−1)*(-A⁻³*P)=normalization(w)*P。",
+   },
+   Object {
+     "id": "fox-wirtinger-row",
+     "text": "对任意可判等生成元标签和交换环中的互逆 t、u，四字母关系 o^ε a o^{-ε} b^{-1} 的交换化 Fox 行等于 (1−t^ε)e_o+t^εe_a−e_b，且三个角色的标签可以重复。",
+   },
+   Object {
+     "id": "fox-wirtinger-row",
+     "text": "只为应用到图说明 x=μ⁻¹ 的字典，不作为纯代数定理的前提。",
+   },
+   Object {
+     "id": "fox-wirtinger-row",
+     "text": "逆元导数贡献 −t⁻¹。",
+   },
+   Object {
+     "id": "fox-wirtinger-row",
+     "text": "t*u=1；u 表示 t⁻¹。",
+   },
+   Object {
+     "id": "fox-wirtinger-row",
+     "text": "对 [(o,false),(a,true),(o,true),(b,false)] 的导数为 (1-u)e_o+u e_a-e_b。",
+   },
+   Object {
+     "id": "fox-certificate-soundness",
+     "text": "±t^k 的逆为 ±t^{-k}。",
+   },
+   Object {
+     "id": "fox-certificate-soundness",
+     "text": "∀ c : KnotLab.FoxCheck.Claim；形式定理量化Lean中的有限结构体，不要求先提供其JSON解码来源；系数为 ℤ[t,t⁻¹]。",
+   },
+   Object {
+     "id": "fox-certificate-soundness",
+     "text": "四个合取：提交矩阵的值=提交关系字的自由群交换化 Fox 值；提交 minor 的值=semanticMinor；raw 的值=其 Mathlib.det；normalized 的值=sign·t^shift·raw 的值。",
+   },
+   Object {
+     "id": "fox-certificate-soundness",
+     "text": "对每张合法有向结图，证明当前端口追踪产生的生成元与关系呈示其补空间基本群，并符合 x=μ⁻¹ 的几何经线字典。",
+   },
+   Object {
+     "id": "fox-certificate-soundness",
+     "text": "在明确的单结 Wirtinger、模阶与初等理想条件下，证明所有合法删行删列所得非零余子式代表同一 ±t^k 单位类，并等于 Alexander 模阶。",
+   },
+   Object {
+     "id": "kauffman-ri-normalization",
+     "text": "对任意交换环 R、单位 a、整数 w 和系数值 L，在明确给定 L₊=aL 或 L₋=a⁻¹L 的卷曲律时，归一化值 a⁻ʷL 在相应的 w±1 后相等。",
+   },
+   Object {
+     "id": "kauffman-ri-normalization",
+     "text": "原始和式 Λ 与 F=a⁻ʷΛ；区别于 Dubrovnik 差式。",
+   },
+   Object {
+     "id": "kauffman-ri-normalization",
+     "text": "curl : curled = ↑(a⁻¹) * base。",
+   },
+   Object {
+     "id": "kauffman-ri-normalization",
+     "text": "单圆与正、负卷曲圆分别代入 (0,1)、(1,a)、(-1,a^{-1})，规范值都为1；不把规则级例子称为任意图的二元算法。",
+   },
+ ]
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - generic [ref=e13]:
      - strong [ref=e14]: KnotLab
      - generic [ref=e15]: 纽结理论实验室
    - navigation "工作区" [ref=e16]:
      - button "课程学院" [ref=e17] [cursor=pointer]
      - button "图与几何" [ref=e20] [cursor=pointer]
      - button "知识图谱" [ref=e24] [cursor=pointer]
      - button "不变量脉络" [ref=e30] [cursor=pointer]
      - button "文献图书馆" [ref=e35] [cursor=pointer]
    - generic [ref=e38]:
      - button "导入工作文件" [ref=e39] [cursor=pointer]:
        - generic [ref=e43]: 导入
      - button "导出当前闭辫" [ref=e44] [cursor=pointer]:
        - generic [ref=e48]: 导出
      - button "显示设置" [ref=e50] [cursor=pointer]
      - button "切换深色主题" [ref=e54] [cursor=pointer]
  - main [ref=e58]:
    - navigation [ref=e59]:
      - button "返回工作台" [ref=e60] [cursor=pointer]
      - link "继续绘制纽结" [ref=e61] [cursor=pointer]:
        - /url: "#draw"
      - link "全库证明状态" [ref=e62] [cursor=pointer]:
        - /url: "#proofs"
      - link "学习路线" [ref=e63] [cursor=pointer]:
        - /url: "#academy"
      - link "不变量脉络" [ref=e64] [cursor=pointer]:
        - /url: "#invariants"
    - article [ref=e66]:
      - link "全部定理与覆盖率" [ref=e67] [cursor=pointer]:
        - /url: "#proofs"
      - generic [ref=e70]:
        - generic [ref=e71]: 课程内命题 · Abelianization of a one-component Wirtinger presentation
        - heading "单分支 Wirtinger 表示的交换化" [level=1] [ref=e72]
        - generic [ref=e73]: B · 部分形式化
        - paragraph [ref=e74]: 正式代码仅覆盖明确列出的中间结论。
      - navigation "定理页内导航" [ref=e75]:
        - button "陈述与假设" [ref=e76] [cursor=pointer]
        - button "自然语言证明" [ref=e77] [cursor=pointer]
        - button "证明依赖" [ref=e78] [cursor=pointer]
        - button "Lean 代码" [ref=e79] [cursor=pointer]
        - button "文献来源" [ref=e80] [cursor=pointer]
      - region "数学陈述" [ref=e81]:
        - heading "数学陈述" [level=2] [ref=e82]
        - paragraph [ref=e83]:
          - text: 单分支有向结图的标准 Wirtinger 表示，其交换化为无限循环群
          - generic [ref=e85]:
            - math [ref=e87]:
              - generic [ref=e88]: Z
            - generic [ref=e92]: Z
          - text: ；同构把每个正经线生成元送到1。零交叉时仍保留一个生成元。
        - generic [ref=e96]:
          - math [ref=e98]:
            - generic [ref=e100]:
              - generic [ref=e101]: ⟨
              - generic [ref=e102]:
                - generic [ref=e103]: x
                - generic [ref=e104]: "1"
              - generic [ref=e105]: ","
              - generic [ref=e106]: …
              - generic [ref=e107]: ","
              - generic [ref=e108]:
                - generic [ref=e109]: x
                - generic [ref=e110]: "n"
              - generic [ref=e111]: ∣
              - generic [ref=e112]:
                - generic [ref=e113]: r
                - generic [ref=e114]: c
              - generic [ref=e115]:
                - generic [ref=e116]: ⟩
                - generic [ref=e117]:
                  - generic [ref=e118]: a
                  - generic [ref=e119]: b
              - generic [ref=e120]: ≅
              - generic [ref=e121]: Z
          - generic [aria-hidden] [ref=e122]:
            - generic [ref=e123]:
              - text: ⟨
              - generic [ref=e124]:
                - text: x
                - generic [ref=e125]: "1"
              - text: ", … ,"
              - generic [ref=e133]:
                - text: x
                - generic [ref=e134]: "n"
              - text: ∣
            - generic [ref=e142]:
              - generic [ref=e143]:
                - text: r
                - generic [ref=e144]: c
              - generic [ref=e152]:
                - text: ⟩
                - generic [ref=e153]: ab
              - text: ≅
            - generic [ref=e160]: Z
        - heading "对象与假设" [level=3] [ref=e161]
        - list [ref=e162]:
          - listitem [ref=e163]: 单分支有向图的标准经线Wirtinger表示；零交叉时保留一个生成元。
      - generic [ref=e164]:
        - generic [ref=e165]:
          - heading "自然语言证明" [level=2] [ref=e166]
          - button "对照 Lean 步骤" [ref=e167] [cursor=pointer]
        - paragraph [ref=e168]:
          - strong [ref=e169]: 思路：
          - text: 完整证明：单分支把所有经线交换化为同一生成元 → 正经线版本与当前程序字母的字典
        - generic [ref=e171]:
          - heading "完整证明：单分支把所有经线交换化为同一生成元" [level=3] [ref=e172]: 01完整证明：单分支把所有经线交换化为同一生成元
          - paragraph [ref=e173]:
            - text: 每个关系在交换化中成为
            - generic [ref=e175]:
              - math [ref=e177]:
                - generic [ref=e179]:
                  - generic [ref=e180]: "["
                  - generic [ref=e181]: u
                  - generic [ref=e182]: "]"
                  - generic [ref=e183]: =
                  - generic [ref=e184]: "["
                  - generic [ref=e185]: v
                  - generic [ref=e186]: "]"
              - generic [aria-hidden] [ref=e187]:
                - generic [ref=e188]: "[u] ="
                - generic [ref=e189]: "[v]"
            - text: ，因为
            - generic [ref=e191]:
              - math [ref=e193]:
                - generic [ref=e195]:
                  - generic [ref=e196]: "["
                  - generic [ref=e197]: o
                  - generic [ref=e198]: "]"
              - generic [ref=e200]: "[o]"
            - text: 与
            - generic [ref=e202]:
              - math [ref=e204]:
                - generic [ref=e206]:
                  - generic [ref=e207]: −
                  - generic [ref=e208]: "["
                  - generic [ref=e209]: o
                  - generic [ref=e210]: "]"
              - generic [ref=e212]: −[o]
            - text: 抵消。沿唯一结分支依次经过全部下穿事件，这些等式把所有最大弧的类连成一个循环，于是交换化由一个类
            - generic [ref=e214]:
              - math [ref=e216]:
                - generic [ref=e217]: m
              - generic [ref=e221]: m
            - text: 生成。还要排除有限阶关系：把每个经线送到整数1，每个关系的指数总和
            - generic [ref=e223]:
              - math [ref=e225]:
                - generic [ref=e227]:
                  - generic [ref=e228]: ε
                  - generic [ref=e229]: +
                  - generic [ref=e230]: "1"
                  - generic [ref=e231]: −
                  - generic [ref=e232]: ε
                  - generic [ref=e233]: −
                  - generic [ref=e234]: "1"
                  - generic [ref=e235]: =
                  - generic [ref=e236]: "0"
              - generic [aria-hidden] [ref=e237]:
                - generic [ref=e238]: ε +
                - generic [ref=e239]: 1 −
                - generic [ref=e240]: ε −
                - generic [ref=e241]: 1 =
                - generic [ref=e242]: "0"
            - text: ，所以得到到
            - generic [ref=e244]:
              - math [ref=e246]:
                - generic [ref=e247]: Z
              - generic [ref=e251]: Z
            - text: 的同态。反向把1送到
            - generic [ref=e253]:
              - math [ref=e255]:
                - generic [ref=e256]: m
              - generic [ref=e260]: m
            - text: ，两复合均为恒等，故交换化为
            - generic [ref=e262]:
              - math [ref=e264]:
                - generic [ref=e265]: Z
              - generic [ref=e269]: Z
            - text: 。
            - generic [ref=e271]:
              - math [ref=e273]:
                - generic [ref=e275]:
                  - generic [ref=e276]: "n"
                  - generic [ref=e277]: =
                  - generic [ref=e278]: "0"
              - generic [aria-hidden] [ref=e279]:
                - generic [ref=e280]: n =
                - generic [ref=e281]: "0"
            - text: 时本来就是单生成元自由群，结论相同。
          - generic [ref=e285]:
            - math [ref=e287]:
              - generic [ref=e289]:
                - generic [ref=e290]: ⟨
                - generic [ref=e291]:
                  - generic [ref=e292]: x
                  - generic [ref=e293]: "1"
                - generic [ref=e294]: ","
                - generic [ref=e295]: …
                - generic [ref=e296]: ","
                - generic [ref=e297]:
                  - generic [ref=e298]: x
                  - generic [ref=e299]: "n"
                - generic [ref=e300]: ∣
                - generic [ref=e301]:
                  - generic [ref=e302]: r
                  - generic [ref=e303]: c
                - generic [ref=e304]:
                  - generic [ref=e305]: ⟩
                  - generic [ref=e306]:
                    - generic [ref=e307]: a
                    - generic [ref=e308]: b
                - generic [ref=e309]: ≅
                - generic [ref=e310]: Z
            - generic [aria-hidden] [ref=e311]:
              - generic [ref=e312]:
                - text: ⟨
                - generic [ref=e313]:
                  - text: x
                  - generic [ref=e314]: "1"
                - text: ", … ,"
                - generic [ref=e322]:
                  - text: x
                  - generic [ref=e323]: "n"
                - text: ∣
              - generic [ref=e331]:
                - generic [ref=e332]:
                  - text: r
                  - generic [ref=e333]: c
                - generic [ref=e341]:
                  - text: ⟩
                  - generic [ref=e342]: ab
                - text: ≅
              - generic [ref=e349]: Z
        - generic [ref=e351]:
          - heading "正经线版本与当前程序字母的字典" [level=3] [ref=e352]: 02正经线版本与当前程序字母的字典
          - paragraph [ref=e353]:
            - text: 本条陈述中的“正经线”按链接数
            - generic [ref=e355]:
              - math [ref=e357]:
                - generic [ref=e359]:
                  - generic [ref=e360]: +
                  - generic [ref=e361]: "1"
              - generic [ref=e363]: "+1"
            - text: 解释，上述整数同态就是
            - generic [ref=e365]:
              - math [ref=e367]:
                - generic [ref=e369]:
                  - generic [ref=e370]: lk
                  - generic: ⁡
              - generic [ref=e372]: lk
            - text: 。若用几何正经线
            - generic [ref=e375]:
              - math [ref=e377]:
                - generic [ref=e380]:
                  - generic [ref=e381]: μ
                  - generic [ref=e382]: j
              - generic [ref=e385]:
                - text: μ
                - generic [ref=e386]: j
            - text: 作生成元，交叉共轭指数与当前程序相反，但交换化时共轭仍全部抵消，刚才论证逐字适用。当前Diagram使用
            - generic [ref=e395]:
              - math [ref=e397]:
                - generic [ref=e399]:
                  - generic [ref=e400]:
                    - generic [ref=e401]: x
                    - generic [ref=e402]: j
                  - generic [ref=e403]: =
                  - generic [ref=e404]:
                    - generic [ref=e405]: μ
                    - generic [ref=e406]: j
                    - generic [ref=e407]:
                      - generic [ref=e408]: −
                      - generic [ref=e409]: "1"
              - generic [aria-hidden] [ref=e410]:
                - generic [ref=e411]:
                  - generic [ref=e412]:
                    - text: x
                    - generic [ref=e413]: j
                  - text: =
                - generic [ref=e422]:
                  - text: μ
                  - generic [ref=e426]:
                    - generic [ref=e427]: j
                    - generic [ref=e428]: −1
            - text: ；此时把程序正字母
            - generic [ref=e434]:
              - math [ref=e436]:
                - generic [ref=e439]:
                  - generic [ref=e440]: x
                  - generic [ref=e441]: j
              - generic [ref=e444]:
                - text: x
                - generic [ref=e445]: j
            - text: 送到
            - generic [ref=e454]:
              - math [ref=e456]:
                - generic [ref=e457]: "1"
              - generic [ref=e461]: "1"
            - text: 得到的是
            - generic [ref=e463]:
              - math [ref=e465]:
                - generic [ref=e467]:
                  - generic [ref=e468]: −
                  - generic [ref=e469]: lk
                  - generic: ⁡
              - generic [ref=e471]:
                - text: −
                - generic [ref=e472]: lk
            - text: ，它也为同构，却须再取整数群的负号同构才恢复本条所述
            - generic [ref=e474]:
              - math [ref=e476]:
                - generic [ref=e478]:
                  - generic [ref=e479]:
                    - generic [ref=e480]: μ
                    - generic [ref=e481]: j
                  - generic [ref=e482]: ↦
                  - generic [ref=e483]: "1"
              - generic [aria-hidden] [ref=e484]:
                - generic [ref=e485]:
                  - generic [ref=e486]:
                    - text: μ
                    - generic [ref=e487]: j
                  - text: ↦
                - generic [ref=e495]: "1"
            - text: 。不改变本条原陈述。
        - paragraph [ref=e496]: 以上论证只给出陈述中列出的结论；其假设与对象范围须一并保留。
      - generic [ref=e500]:
        - heading "正式代码与实际审计" [level=2] [ref=e501]
        - paragraph [ref=e502]: Lean 4.24.0 / Mathlib 4.24.0。以下类型、imports、源码位置和公理来自当前发布源码的实际构建与导出。它们不等于当前绘图结果的实时证书。
        - group [ref=e503]:
          - generic "KnotLab.Surgery.conjugation_abelianizes 展开类型、imports 与完整模块" [ref=e504] [cursor=pointer]:
            - code [ref=e505]: KnotLab.Surgery.conjugation_abelianizes
            - generic [ref=e506]: 展开类型、imports 与完整模块
        - group [ref=e507]:
          - generic "KnotLab.Surgery.wirtinger_abelianizes 展开类型、imports 与完整模块" [ref=e508] [cursor=pointer]:
            - code [ref=e509]: KnotLab.Surgery.wirtinger_abelianizes
            - generic [ref=e510]: 展开类型、imports 与完整模块
        - group [ref=e511]:
          - generic "当前构建依据与源码哈希" [ref=e512] [cursor=pointer]
      - generic [ref=e513]:
        - heading "证明依赖" [level=2] [ref=e514]
        - heading "人工整理的数学依赖" [level=3] [ref=e515]
        - list [ref=e516]:
          - listitem [ref=e517]:
            - link "有限表示的交换化指数矩阵" [ref=e518] [cursor=pointer]:
              - /url: "#theorem/integer-presentation-abelianization"
            - generic [ref=e519]: C · 尚待形式化
        - heading "学习前置知识 · 人工教学整理" [level=3] [ref=e520]
        - paragraph [ref=e521]: 来源：知识节点 prerequisites 与定理审查记录，由项目作者/代理维护；这些先修边不是 Lean 提取的形式证明依赖。
        - generic [ref=e522]:
          - link "群表示与正规闭包" [ref=e523] [cursor=pointer]:
            - /url: "#knowledge/group-presentation"
          - link "平面图编码" [ref=e524] [cursor=pointer]:
            - /url: "#knowledge/pd"
          - link "紧纽结外部与补空间" [ref=e525] [cursor=pointer]:
            - /url: "#knowledge/knot-exterior"
        - group [ref=e526]:
          - generic "Lean 实际直接证明依赖 · 38 个" [ref=e527] [cursor=pointer]
      - generic [ref=e528]:
        - heading "尚未完成的证明义务" [level=2] [ref=e529]
        - list [ref=e530]:
          - listitem [ref=e531]: Lean覆盖每条共轭关系的交换化；一般单分支的弧循环传播和全呈示商同构尚未整体形式化。
      - generic [ref=e532]:
        - heading "文献与课程位置" [level=2] [ref=e533]
        - generic "本段文献依据" [ref=e534]:
          - group [ref=e535]:
            - generic "来源 Knots Knotes §8.4，Theorem 8.4.4 与证明，pp.125–126；Iteration03 已核读" [ref=e536] [cursor=pointer]:
              - text: 来源 Knots Knotes
              - generic [ref=e537]: §8.4，Theorem 8.4.4 与证明，pp.125–126；Iteration03 已核读
        - link "从任意有效单结图读 Wirtinger 表示" [ref=e539] [cursor=pointer]:
          - /url: "#course/diagram-wirtinger"
        - paragraph [ref=e540]:
          - text: 唯一 ID：
          - code [ref=e541]: wirtinger-abelianization
          - text: 。课程中的重复引用归并到本记录，不重复计数。
  - contentinfo [ref=e542]:
    - generic [ref=e543]: 浏览器内精确计算
    - link "第三方许可" [ref=e545] [cursor=pointer]:
      - /url: ./THIRD_PARTY_NOTICES.md
    - generic [ref=e546]:
      - text: Lean 4.24
      - generic [ref=e547]: ·
      - text: 静态声明审计已保存 · 实时核验需本机服务
```

# Test source

```ts
  1  | import { mkdirSync, writeFileSync } from 'node:fs';
  2  | import { expect, test, type Locator, type Page } from '@playwright/test';
  3  | import nodes from '../../data/knowledge/nodes.json' with { type:'json' };
  4  | import chapters from '../../data/knowledge/curriculum.json' with { type:'json' };
  5  | import registry from '../../data/knowledge/theorems.json' with { type:'json' };
  6  | import { readingTokens } from '../../packages/knowledge-engine/reading-math';
  7  | 
  8  | const evidence='evidence/iteration-05/latex';
  9  | async function inspect(root: Locator) {
  10 |   return root.evaluate(element=>{
  11 |     const fragments=element.querySelectorAll('[data-math-source]');
  12 |     const raw:string[]=[];const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
  13 |     while(walker.nextNode()) {
  14 |       const node=walker.currentNode as Text;const parent=node.parentElement;
  15 |       // This audit targets explanatory prose. Navigation labels, diagram labels,
  16 |       // heading identifiers and literal Lean/source code keep their own notation.
  17 |       if(!parent||parent.closest('.math,code,pre,svg,textarea,input,h1,h2,h3,h4,h5,h6,button,nav,a,select,summary,.teaching-panel > strong,.source-reference,.source-path'))continue;
  18 |       const value=node.textContent??'';
  19 |       if(/\$[^$\n]+\$|\\(?:frac|mathbb|begin|operatorname|varepsilon|alpha|pi)\b|\b[A-Za-z](?:\^|_[A-Za-z])|[A-Za-zα-ωℤ][⁰¹²³⁴⁵⁶⁷⁸⁹⁻₀₁₂₃₄₅₆₇₈₉]/u.test(value))raw.push(value.trim());
  20 |     }
  21 |     return {mathFragments:fragments.length,katexErrors:element.querySelectorAll('.katex-error').length,raw:[...new Set(raw)]};
  22 |   });
  23 | }
  24 | async function changeHash(page:Page,hash:string) {await page.evaluate(value=>{location.hash=value;},hash);}
  25 | function save(name:string,value:unknown){mkdirSync(evidence,{recursive:true});writeFileSync(`${evidence}/${name}.json`,JSON.stringify(value,null,2)+'\n');}
  26 | 
  27 | test('renders LaTeX throughout all 85 knowledge bodies without raw authored formula delimiters',async({page})=>{
  28 |   test.setTimeout(180_000);const rows=[];
  29 |   await page.goto('/#knowledge/'+nodes[0].id);
  30 |   for(const node of nodes){
  31 |     await changeHash(page,'#knowledge/'+node.id);
  32 |     const article=page.locator('.node-detail');await expect(article.locator('h2').first()).toHaveText(node.name);
  33 |     await expect(article.locator('.teaching-steps')).toHaveCount(1);
  34 |     rows.push({id:node.id,...await inspect(article)});
  35 |   }
  36 |   save('knowledge-dom-audit',rows);
  37 |   expect(rows.flatMap(r=>r.katexErrors?[r.id]:[])).toEqual([]);
  38 |   expect(rows.flatMap(r=>r.raw.map(text=>({id:r.id,text})))).toEqual([]);
  39 |   expect(rows.reduce((sum,r)=>sum+r.mathFragments,0)).toBeGreaterThan(800);
  40 | });
  41 | 
  42 | test('renders every registered statement, hypothesis and proof step through the same LaTeX pipeline',async({page})=>{
  43 |   test.setTimeout(180_000);const rows=[];
  44 |   await page.goto('/#theorem/'+registry.records[0].id);
  45 |   for(const record of registry.records){
  46 |     await changeHash(page,'#theorem/'+record.id);
  47 |     const article=page.locator('.proof-article');await expect(article.locator('h1')).toHaveText(record.name);
  48 |     rows.push({id:record.id,status:record.status,...await inspect(article)});
  49 |   }
  50 |   save('theorem-dom-audit',rows);
  51 |   expect(rows).toHaveLength(registry.records.length);
  52 |   expect(rows.flatMap(r=>r.katexErrors?[r.id]:[])).toEqual([]);
> 53 |   expect(rows.flatMap(r=>r.raw.map(text=>({id:r.id,text})))).toEqual([]);
     |                                                              ^ Error: expect(received).toEqual(expected) // deep equality
  54 | });
  55 | 
  56 | test('keeps all continuous courses and exercises free of exposed TeX and unsupported superscript notation',async({page})=>{
  57 |   test.setTimeout(180_000);const lessons=(chapters as {lessons:{id:string;title:string}[]}[]).flatMap(c=>c.lessons),rows=[];
  58 |   await page.goto('/#course/'+lessons[0].id);
  59 |   for(const lesson of lessons){
  60 |     await changeHash(page,'#course/'+lesson.id);
  61 |     const article=page.locator('.course-article');await expect(article.locator('.course-heading h2')).toHaveText(lesson.title);
  62 |     rows.push({id:lesson.id,...await inspect(article)});
  63 |   }
  64 |   save('course-dom-audit',rows);
  65 |   expect(rows.flatMap(r=>r.katexErrors?[r.id]:[])).toEqual([]);
  66 |   expect(rows.flatMap(r=>r.raw.map(text=>({id:r.id,text})))).toEqual([]);
  67 | });
  68 | 
  69 | for(const width of [1440,390])test(`preserves native reading and horizontally scrollable long mathematics at ${width}px`,async({page})=>{
  70 |   await page.setViewportSize({width,height:width===390?844:1000});
  71 |   await page.goto('/#theorem/trefoil-presentation-equivalence');
  72 |   const article=page.locator('.proof-article');await expect(article.locator('h1')).toHaveText('三叶三元与二元呈示群的具体同构');
  73 |   await expect(article.locator('.math-inline').first()).toBeVisible();
  74 |   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
  75 |   const position=()=>page.getByTestId('proof-workspace').evaluate(e=>e.scrollTop+(document.scrollingElement?.scrollTop??0));
  76 |   const before=await position();await page.mouse.move(width/2,500);await page.mouse.wheel(0,680);
  77 |   await expect.poll(position).toBeGreaterThan(before+150);
  78 |   if(width===390){await page.evaluate(()=>document.documentElement.dataset.theme='dark');await expect(page.locator('html')).toHaveAttribute('data-theme','dark');}
  79 |   await article.locator('.proof-formal > summary').first().click();
  80 |   await expect(article.locator('.proof-formal .lean-source pre').first()).toBeVisible();
  81 |   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
  82 |   await changeHash(page,'#knowledge/fox-wirtinger-row');
  83 |   const selected=nodes.find(n=>n.id==='fox-wirtinger-row')!;
  84 |   const node=page.locator('.node-detail');await expect(node.locator('h2')).toHaveText(selected.name);
  85 |   await expect(node.locator('.statement-card .katex')).toHaveCount(readingTokens(selected.statement).filter(t=>t.kind==='math').length);
  86 |   const reader=page.getByTestId('knowledge-reader');const top=await reader.evaluate(e=>e.scrollTop);
  87 |   await page.mouse.move(width/2,500);await page.mouse.wheel(0,420);await expect.poll(()=>reader.evaluate(e=>e.scrollTop)).toBeGreaterThan(top+100);
  88 |   await node.locator('.statement-card').scrollIntoViewIfNeeded();
  89 |   mkdirSync(evidence,{recursive:true});await page.screenshot({path:`${evidence}/knowledge-fox-${width}${width===390?'-dark':''}.png`});
  90 |   await changeHash(page,'#course/alex-unit');await page.locator('[data-lecture-section="iteration05-seifert-circle-band-theorem"]').scrollIntoViewIfNeeded();
  91 |   await expect(page.locator('.course-article .katex-error')).toHaveCount(0);
  92 |   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
  93 |   await page.screenshot({path:`${evidence}/seifert-reading-${width}${width===390?'-dark':''}.png`});
  94 | });
  95 | 
```