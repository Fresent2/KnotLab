# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: surgery.spec.ts >> a Dehn course transfers edited parameters to the laboratory and restores its reading position
- Location: tests/e2e/surgery.spec.ts:193:1

# Error details

```
Error: expect(received).toBeLessThan(expected)

Expected: < 29.2
Received:   138

Call Log:
- Timeout 5000ms exceeded while waiting on the predicate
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
      - button "文献图书馆" [ref=e30] [cursor=pointer]
    - generic [ref=e33]:
      - button "导入工作文件" [ref=e34] [cursor=pointer]:
        - generic [ref=e38]: 导入
      - button "导出当前闭辫" [ref=e39] [cursor=pointer]:
        - generic [ref=e43]: 导出
      - button "显示设置" [ref=e45] [cursor=pointer]
      - button "切换深色主题" [ref=e49] [cursor=pointer]
  - main [ref=e53]:
    - region "知识阅读工作区" [ref=e54]:
      - complementary "知识目录" [ref=e55]:
        - generic [ref=e57]:
          - generic [ref=e58]: KNOTLAB
          - heading "知识目录" [level=2] [ref=e59]
        - navigation "知识图谱视图" [ref=e60]:
          - button "入门课程" [pressed] [ref=e61] [cursor=pointer]
          - button "查定理" [ref=e64] [cursor=pointer]
          - button "文献索引" [ref=e70] [cursor=pointer]
        - generic [ref=e74]:
          - navigation "课程章节" [ref=e76]:
            - button "第零章 代数拓扑预备" [ref=e77] [cursor=pointer]:
              - generic [ref=e78]: 第零章
              - strong [ref=e79]: 代数拓扑预备
            - button "第一章 纽结基础" [ref=e80] [cursor=pointer]:
              - generic [ref=e81]: 第一章
              - strong [ref=e82]: 纽结基础
            - button "第二章 Kauffman bracket" [ref=e83] [cursor=pointer]:
              - generic [ref=e84]: 第二章
              - strong [ref=e85]: Kauffman bracket
            - button "第三章 Jones 多项式" [ref=e86] [cursor=pointer]:
              - generic [ref=e87]: 第三章
              - strong [ref=e88]: Jones 多项式
            - button "第四章 Alexander 多项式" [ref=e89] [cursor=pointer]:
              - generic [ref=e90]: 第四章
              - strong [ref=e91]: Alexander 多项式
            - button "第五章 纽结外部与纽结群" [ref=e92] [cursor=pointer]:
              - generic [ref=e93]: 第五章
              - strong [ref=e94]: 纽结外部与纽结群
            - button "第六章 三维流形与 Dehn 手术" [pressed] [ref=e95] [cursor=pointer]:
              - generic [ref=e96]: 第六章
              - strong [ref=e97]: 三维流形与 Dehn 手术
            - button "第七章 带标架链环与 Kirby 入门" [ref=e98] [cursor=pointer]:
              - generic [ref=e99]: 第七章
              - strong [ref=e100]: 带标架链环与 Kirby 入门
          - navigation "本章小节" [ref=e101]:
            - heading "三维流形与 Dehn 手术" [level=3] [ref=e102]
            - button "1 环面斜率：为什么必须互素" [ref=e103] [cursor=pointer]:
              - generic [ref=e104]: "1"
              - text: 环面斜率：为什么必须互素
            - button "2 Dehn 填充：粘进一个实心环面会杀死什么" [ref=e105] [cursor=pointer]:
              - generic [ref=e106]: "2"
              - text: Dehn 填充：粘进一个实心环面会杀死什么
            - button "3 手术后的 H₁：零、无穷、透镜空间" [ref=e107] [cursor=pointer]:
              - generic [ref=e108]: "3"
              - text: 手术后的 H₁：零、无穷、透镜空间
        - generic [ref=e109]: 选择一节课程或一个条目，继续阅读。
      - generic [ref=e110]:
        - generic [ref=e111]:
          - generic [ref=e112]:
            - button "收起知识目录" [expanded] [ref=e113] [cursor=pointer]
            - generic [ref=e117]:
              - generic [ref=e118]: 知识阅读
              - strong [ref=e119]: 入门课程
          - generic [ref=e120]:
            - button "展开纽结库" [ref=e121] [cursor=pointer]:
              - generic [ref=e122]: 当前结
              - strong [ref=e123]: 三叶结
            - button "返回工作台" [ref=e126] [cursor=pointer]:
              - generic [ref=e129]: 工作台
            - button "本页目录" [ref=e130] [cursor=pointer]
        - region "知识正文" [ref=e133]:
          - region "纽结入门课程" [ref=e135]:
            - article [ref=e137]:
              - generic [ref=e138]:
                - paragraph [ref=e139]: 三维流形与 Dehn 手术 · 第 1 / 3 节
                - heading "环面斜率：为什么必须互素" [active] [level=2] [ref=e140]
                - link "本节链接" [ref=e141] [cursor=pointer]:
                  - /url: "#course/primitive-slopes"
              - generic [ref=e142]:
                - generic [ref=e143]:
                  - button "标记已读" [ref=e144] [cursor=pointer]
                  - button "收藏本节" [ref=e147] [cursor=pointer]
                  - generic [ref=e150]: 已读 0 / 32 节
                - paragraph [ref=e151]: 阅读标记只记录你的选择，不代表已掌握证明。记录保存在当前浏览器。
              - generic [ref=e152]:
                - paragraph [ref=e153]: Dehn 填充由一条将要界定圆盘的边界曲线决定。环面上“绕几圈”必须精确到整数对，并排除同一条简单曲线被重复走过的输入；这就是本原条件的意义。
                - button "打开本课实验" [ref=e154] [cursor=pointer]
              - generic [ref=e157]:
                - generic [ref=e158]:
                  - heading "完成这一节，你能做什么" [level=3] [ref=e159]
                  - list [ref=e160]:
                    - listitem [ref=e161]: 由参数曲线读出经纬绕数 p、q
                    - listitem [ref=e162]: 用 Bézout 等式证明互素等价于不提前闭合
                    - listitem [ref=e163]: 解释无向斜率的共同变号及零、无穷的区别
                - navigation "本节前置知识" [ref=e164]:
                  - generic [ref=e167]: 先修
                  - button "环面与实心环面的两个方向" [ref=e168] [cursor=pointer]
                  - button "经线、首选纬线与外部同调" [ref=e169] [cursor=pointer]
                - region "斜率是无向本质简单闭曲线" [ref=e171]:
                  - generic [ref=e172]:
                    - generic [ref=e173]: 定义
                    - heading "斜率是无向本质简单闭曲线" [level=3] [ref=e174]
                  - paragraph [ref=e175]: 在固定基 (μ,λ) 下，将边界环面认作 ℝ²/ℤ²。整数对 (p,q) 给出 t↦(pt,qt) mod ℤ²。它沿 μ 方向走 p 圈、λ 方向走 q 圈；两方向的正负分别控制行走方向。本原非零向量满足 gcd(|p|,|q|)=1，对应一条本质简单闭曲线。无向斜率忘掉行走方向，所以 (p,q) 与 (−p,−q) 代表同一斜率。
                  - generic [ref=e178]:
                    - math [ref=e180]:
                      - generic [ref=e182]:
                        - generic [ref=e183]:
                          - generic [ref=e184]: γ
                          - generic [ref=e185]:
                            - generic [ref=e186]: p
                            - generic [ref=e187]: ","
                            - generic [ref=e188]: q
                        - generic [ref=e189]: (
                        - generic [ref=e190]: t
                        - generic [ref=e191]: )
                        - generic [ref=e192]: =
                        - generic [ref=e193]: (
                        - generic [ref=e194]: p
                        - generic [ref=e195]: t
                        - generic [ref=e196]: ","
                        - generic [ref=e197]: q
                        - generic [ref=e198]: t
                        - generic [ref=e199]: )
                        - generic [ref=e200]: mod
                        - generic [ref=e202]:
                          - generic [ref=e203]: Z
                          - generic [ref=e204]: "2"
                        - generic [ref=e205]: ","
                        - generic [ref=e206]: gcd
                        - generic: ⁡
                        - generic [ref=e207]: (
                        - generic [ref=e208]: ∣
                        - generic [ref=e209]: p
                        - generic [ref=e210]: ∣
                        - generic [ref=e211]: ","
                        - generic [ref=e212]: ∣
                        - generic [ref=e213]: q
                        - generic [ref=e214]: ∣
                        - generic [ref=e215]: )
                        - generic [ref=e216]: =
                        - generic [ref=e217]: "1"
                    - generic [aria-hidden] [ref=e218]:
                      - generic [ref=e219]:
                        - generic [ref=e220]:
                          - text: γ
                          - generic [ref=e221]: p,q
                        - text: (t) =
                      - generic [ref=e230]:
                        - text: (pt, qt)
                        - generic [ref=e231]: mod
                      - generic [ref=e233]:
                        - generic [ref=e234]:
                          - text: Z
                          - generic [ref=e235]: "2"
                        - text: ","
                        - generic [ref=e240]: gcd
                        - text: (∣p∣, ∣q∣) =
                      - generic [ref=e241]: "1"
                  - group [ref=e242]:
                    - generic "展开对应的 Lean 代码 · 3 条已审计声明" [ref=e243] [cursor=pointer]
                  - generic "本段文献依据" [ref=e244]:
                    - group [ref=e245]:
                      - 'generic "来源 3-Manifolds — Chapter 0: Constructions and Examples §2.4，pp.17–18" [ref=e246] [cursor=pointer]':
                        - text: "来源 3-Manifolds — Chapter 0: Constructions and Examples"
                        - generic [ref=e247]: §2.4，pp.17–18
                    - group [ref=e248]:
                      - 'generic "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries) §1.1.1–1.1.3，pp.1–3" [ref=e249] [cursor=pointer]':
                        - text: "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries)"
                        - generic [ref=e250]: §1.1.1–1.1.3，pp.1–3
                - generic [ref=e251]:
                  - region "本原性与嵌入的等价" [ref=e252]:
                    - generic [ref=e253]:
                      - generic [ref=e254]: 命题
                      - heading "本原性与嵌入的等价" [level=3] [ref=e255]
                    - paragraph [ref=e256]: 对非零整数对 (p,q)，上述映射从 ℝ/ℤ 到 T² 是嵌入，当且仅当 gcd(|p|,|q|)=1。若公因数 d>1，它在 t=1/d 就返回起点，是本原曲线的 d 重覆盖。实验拒绝 (2,4) 作为填充输入，尽管其像与 (1,2) 的像相同，因为前者给出的参数化不是一个边界经线的嵌入。
                    - generic [ref=e259]:
                      - math [ref=e261]:
                        - generic [ref=e263]:
                          - generic [ref=e264]:
                            - generic [ref=e265]: γ
                            - generic [ref=e266]:
                              - generic [ref=e267]: p
                              - generic [ref=e268]: ","
                              - generic [ref=e269]: q
                          - generic [ref=e270]: (
                          - generic [ref=e271]: t
                          - generic [ref=e272]: )
                          - generic [ref=e273]: =
                          - generic [ref=e274]:
                            - generic [ref=e275]: γ
                            - generic [ref=e276]:
                              - generic [ref=e277]: p
                              - generic [ref=e278]: ","
                              - generic [ref=e279]: q
                          - generic [ref=e280]: (
                          - generic [ref=e281]: s
                          - generic [ref=e282]: )
                          - generic [ref=e283]: ⟹
                          - generic [ref=e284]: t
                          - generic [ref=e285]: −
                          - generic [ref=e286]: s
                          - generic [ref=e287]: ∈
                          - generic [ref=e288]: Z
                          - generic [ref=e289]: (
                          - generic [ref=e290]: gcd
                          - generic: ⁡
                          - generic [ref=e291]: (
                          - generic [ref=e292]: p
                          - generic [ref=e293]: ","
                          - generic [ref=e294]: q
                          - generic [ref=e295]: )
                          - generic [ref=e296]: =
                          - generic [ref=e297]: "1"
                          - generic [ref=e298]: )
                      - generic [aria-hidden] [ref=e299]:
                        - generic [ref=e300]:
                          - generic [ref=e301]:
                            - text: γ
                            - generic [ref=e302]: p,q
                          - text: (t) =
                        - generic [ref=e311]:
                          - generic [ref=e312]:
                            - text: γ
                            - generic [ref=e313]: p,q
                          - text: (s) ⟹
                        - generic [ref=e322]: t −
                        - generic [ref=e323]: s ∈
                        - generic [ref=e324]:
                          - text: Z (
                          - generic [ref=e325]: gcd
                          - text: (p, q) =
                        - generic [ref=e326]: 1)
                    - generic "本段文献依据" [ref=e327]:
                      - group [ref=e328]:
                        - 'generic "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries) §1.1.1–1.1.3，pp.1–3" [ref=e329] [cursor=pointer]':
                          - text: "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries)"
                          - generic [ref=e330]: §1.1.1–1.1.3，pp.1–3
                  - region "Dehn 斜率实验" [ref=e331]:
                    - generic [ref=e332]:
                      - generic [ref=e335]: 观察 · 预测 · 操作 · 解释
                      - generic [ref=e336]: 内置数学实验
                    - generic [ref=e337]:
                      - heading "一条边界曲线，怎样改变同调？" [level=3] [ref=e338]
                      - paragraph [ref=e339]: 先猜测改变 q 会不会改变 H₁，再修改斜率。
                    - generic [ref=e340]:
                      - generic [ref=e341]:
                        - img "环面基本多边形：经线绕行 7 次，纬线绕行 3 次" [ref=e342]:
                          - generic [ref=e388]: 经线 μ · 水平方向
                          - generic [ref=e389]: 纬线 λ · 竖直方向
                          - generic [ref=e390]: 将相对的两条边分别识别
                          - generic [ref=e391]: 平面画线的斜率为 q/p；手术系数约定为 p/q
                        - generic [ref=e392]:
                          - text: 沿曲线行进
                          - slider "斜率曲线绘制进度" [ref=e393]: "100"
                          - generic [ref=e394]: 100%
                        - paragraph [ref=e395]: 原创新图：方形边界的识别模型；端点落在配对边上后继续行进。
                      - generic [ref=e396]:
                        - generic [ref=e397]:
                          - generic [ref=e398]:
                            - text: 经线系数 p
                            - textbox "经线系数 p" [ref=e399]: "7"
                          - generic [ref=e400]:
                            - text: 纬线系数 q
                            - textbox "纬线系数 q" [ref=e401]: "3"
                        - generic "斜率预设" [ref=e402]:
                          - button "∞" [ref=e403] [cursor=pointer]
                          - button "0" [ref=e404] [cursor=pointer]
                          - button "1/1" [ref=e405] [cursor=pointer]
                          - button "5/2" [ref=e406] [cursor=pointer]
                          - button "2/4 · 检查本原性" [ref=e407] [cursor=pointer]
                        - status [ref=e408]:
                          - strong [ref=e409]: 本原斜率
                          - generic [ref=e411]:
                            - math [ref=e413]:
                              - generic [ref=e415]:
                                - generic [ref=e416]: gcd
                                - generic: ⁡
                                - generic [ref=e417]: (
                                - generic [ref=e418]: "7"
                                - generic [ref=e419]: ","
                                - generic [ref=e420]: "3"
                                - generic [ref=e421]: )
                                - generic [ref=e422]: =
                                - generic [ref=e423]: "1"
                            - generic [aria-hidden] [ref=e424]:
                              - generic [ref=e425]:
                                - generic [ref=e426]: gcd
                                - text: (7, 3) =
                              - generic [ref=e427]: "1"
                        - generic [ref=e428]:
                          - generic [ref=e429]: 单分支纽结 · S³ · 首选纬线
                          - generic [ref=e432]:
                            - math [ref=e434]:
                              - generic [ref=e436]:
                                - generic [ref=e437]: γ
                                - generic [ref=e438]: =
                                - generic [ref=e439]: "7"
                                - generic [ref=e440]: μ
                                - generic [ref=e441]: +
                                - generic [ref=e442]: (
                                - generic [ref=e443]: "3"
                                - generic [ref=e444]: )
                                - generic [ref=e445]: λ
                            - generic [aria-hidden] [ref=e446]:
                              - generic [ref=e447]: γ =
                              - generic [ref=e448]: 7μ +
                              - generic [ref=e449]: (3)λ
                          - generic [ref=e452]:
                            - math [ref=e454]:
                              - generic [ref=e456]:
                                - generic [ref=e457]:
                                  - generic [ref=e458]: H
                                  - generic [ref=e459]: "1"
                                - generic [ref=e460]: (
                                - generic [ref=e461]:
                                  - generic [ref=e462]: M
                                  - generic [ref=e463]:
                                    - generic [ref=e464]: p
                                    - generic [ref=e465]: /
                                    - generic [ref=e466]: q
                                - generic [ref=e467]: (
                                - generic [ref=e468]: K
                                - generic [ref=e469]: )
                                - generic [ref=e470]: ;
                                - generic [ref=e471]: Z
                                - generic [ref=e472]: )
                                - generic [ref=e473]: ≅
                                - generic [ref=e474]: Z
                                - generic [ref=e475]: /
                                - generic [ref=e476]: "7"
                                - generic [ref=e477]: Z
                            - generic [aria-hidden] [ref=e478]:
                              - generic [ref=e479]:
                                - generic [ref=e480]:
                                  - text: H
                                  - generic [ref=e481]: "1"
                                - text: (
                                - generic [ref=e489]:
                                  - text: M
                                  - generic [ref=e490]: p/q
                                - text: (K); Z) ≅
                              - generic [ref=e499]: Z/7Z
                          - paragraph [ref=e500]: 商群只留下 p 的绝对值；q 仍影响粘合和流形的其他性质。
                        - button "同时反转方向 (p,q) ↔ (−p,−q)" [ref=e501] [cursor=pointer]
                    - navigation "手术推导步骤" [ref=e502]:
                      - button "1 边界曲线" [ref=e503] [cursor=pointer]:
                        - generic [ref=e504]: "1"
                        - text: 边界曲线
                      - button "2 粘合经线" [ref=e507] [cursor=pointer]:
                        - generic [ref=e508]: "2"
                        - text: 粘合经线
                      - button "3 交换化求 H₁" [ref=e511] [cursor=pointer]:
                        - generic [ref=e512]: "3"
                        - text: 交换化求 H₁
                    - generic [ref=e513]:
                      - generic [ref=e516]:
                        - math [ref=e518]:
                          - generic [ref=e520]:
                            - generic [ref=e521]: γ
                            - generic [ref=e522]: =
                            - generic [ref=e523]: p
                            - generic [ref=e524]: μ
                            - generic [ref=e525]: +
                            - generic [ref=e526]: q
                            - generic [ref=e527]: λ
                            - generic [ref=e528]: ","
                            - generic [ref=e529]: gcd
                            - generic: ⁡
                            - generic [ref=e530]: (
                            - generic [ref=e531]: p
                            - generic [ref=e532]: ","
                            - generic [ref=e533]: q
                            - generic [ref=e534]: )
                            - generic [ref=e535]: =
                            - generic [ref=e536]: "1"
                        - generic [aria-hidden] [ref=e537]:
                          - generic [ref=e538]: γ =
                          - generic [ref=e539]: pμ +
                          - generic [ref=e540]:
                            - text: qλ,
                            - generic [ref=e541]: gcd
                            - text: (p, q) =
                          - generic [ref=e542]: "1"
                      - paragraph [ref=e543]: 同一无向斜率由 (p,q) 与 (−p,−q) 表示。只有互素的非零整数对才能作为新实心环面的经线像。
                    - paragraph [ref=e544]: 适用条件：S³ 中的单分支纽结、首选纬线与本页 pμ+qλ 约定。此实验显示边界识别和精确代数，不重建任意手术后三维流形。相同 H₁ 不能推出同胚。
                    - group [ref=e545]:
                      - generic "Lean 数学依据 · 展开代码与证明范围" [ref=e546] [cursor=pointer]
                    - button "带着当前斜率进入实验室" [ref=e547] [cursor=pointer]
                - region "完整证明：用 Bézout 排除提前返回" [ref=e551]:
                  - generic [ref=e552]:
                    - generic [ref=e553]: 证明
                    - heading "完整证明：用 Bézout 排除提前返回" [level=3] [ref=e554]
                  - paragraph [ref=e555]: 若 gcd(|p|,|q|)=1，取整数 a、b 满足 ap+bq=1。若两参数给出同一点，则 p(t−s) 和 q(t−s) 均为整数，从而 t−s=a·p(t−s)+b·q(t−s) 也是整数。于是 S¹ 上映射单射；由定义域紧而环面 Hausdorff，它是嵌入。反之，若 d>1 同时整除 p、q，取 t−s=1/d 得到同一点，而这个差不为整数，故不单射。零向量是常值曲线，同样不合格。
                  - generic [ref=e558]:
                    - math [ref=e560]:
                      - generic [ref=e562]:
                        - generic [ref=e563]: a
                        - generic [ref=e564]: p
                        - generic [ref=e565]: +
                        - generic [ref=e566]: b
                        - generic [ref=e567]: q
                        - generic [ref=e568]: =
                        - generic [ref=e569]: "1"
                        - generic [ref=e570]: ⟹
                        - generic [ref=e571]: t
                        - generic [ref=e572]: −
                        - generic [ref=e573]: s
                        - generic [ref=e574]: =
                        - generic [ref=e575]: a
                        - generic [ref=e576]: p
                        - generic [ref=e577]: (
                        - generic [ref=e578]: t
                        - generic [ref=e579]: −
                        - generic [ref=e580]: s
                        - generic [ref=e581]: )
                        - generic [ref=e582]: +
                        - generic [ref=e583]: b
                        - generic [ref=e584]: q
                        - generic [ref=e585]: (
                        - generic [ref=e586]: t
                        - generic [ref=e587]: −
                        - generic [ref=e588]: s
                        - generic [ref=e589]: )
                        - generic [ref=e590]: ∈
                        - generic [ref=e591]: Z
                    - generic [aria-hidden] [ref=e592]:
                      - generic [ref=e593]: ap +
                      - generic [ref=e594]: bq =
                      - generic [ref=e595]: 1 ⟹
                      - generic [ref=e598]: t −
                      - generic [ref=e599]: s =
                      - generic [ref=e600]: a p(t −
                      - generic [ref=e601]: s) +
                      - generic [ref=e602]: b q(t −
                      - generic [ref=e603]: s) ∈
                      - generic [ref=e604]: Z
                  - paragraph [ref=e605]: 中文论证；本段尚无覆盖其结论的 Lean 代码。
                  - generic "本段文献依据" [ref=e606]:
                    - group [ref=e607]:
                      - 'generic "来源 3-Manifolds — Chapter 0: Constructions and Examples §2.4，pp.17–18" [ref=e608] [cursor=pointer]':
                        - text: "来源 3-Manifolds — Chapter 0: Constructions and Examples"
                        - generic [ref=e609]: §2.4，pp.17–18
                - region "为什么一条本原经线可以补成粘合矩阵" [ref=e611]:
                  - generic [ref=e612]:
                    - generic [ref=e613]: 证明
                    - heading "为什么一条本原经线可以补成粘合矩阵" [level=3] [ref=e614]
                  - paragraph [ref=e615]: Bézout 也可写成 ps−qr=1。因此向量 (p,q) 可以补上第二列 (r,s)，形成整数行列式为 1 的矩阵；它的逆仍是整数矩阵，给出抽象坐标环面的同胚。若第一列的两个数有共同因子 d>1，任意这种行列式都被 d 整除，不可能等于 ±1。实际定向三维粘合的入、出边界具有相反的诱导定向；这里的 +1 是固定经纬坐标下的矩阵约定，不能和边界反向粘合的符号混为一谈。
                  - generic [ref=e618]:
                    - math [ref=e620]:
                      - generic [ref=e622]:
                        - generic [ref=e623]: B
                        - generic [ref=e624]: =
                        - generic [ref=e625]:
                          - generic [ref=e626]: (
                          - generic [ref=e627]:
                            - generic [ref=e628]:
                              - generic [ref=e629]: p
                              - generic [ref=e632]: r
                            - generic [ref=e635]:
                              - generic [ref=e636]: q
                              - generic [ref=e639]: s
                          - generic [ref=e642]: )
                        - generic [ref=e643]: ","
                        - generic [ref=e644]: det
                        - generic: ⁡
                        - generic [ref=e645]: B
                        - generic [ref=e646]: =
                        - generic [ref=e647]: p
                        - generic [ref=e648]: s
                        - generic [ref=e649]: −
                        - generic [ref=e650]: q
                        - generic [ref=e651]: r
                        - generic [ref=e652]: =
                        - generic [ref=e653]: "1"
                    - generic [aria-hidden] [ref=e654]:
                      - generic [ref=e655]: B =
                      - generic [ref=e656]:
                        - generic [ref=e657]:
                          - generic [ref=e658]: (
                          - generic [ref=e660]:
                            - generic [ref=e664]:
                              - generic [ref=e665]: p
                              - generic [ref=e666]: q
                            - generic [ref=e673]:
                              - generic [ref=e674]: r
                              - generic [ref=e675]: s
                          - generic [ref=e679]: )
                        - text: ", det B ="
                      - generic [ref=e680]: ps −
                      - generic [ref=e681]: qr =
                      - generic [ref=e682]: "1"
                  - group [ref=e683]:
                    - generic "展开对应的 Lean 代码 · 1 条已审计声明" [ref=e684] [cursor=pointer]
                  - generic "本段文献依据" [ref=e685]:
                    - group [ref=e686]:
                      - 'generic "来源 3-Manifolds — Chapter 0: Constructions and Examples §2.4，pp.17–18" [ref=e687] [cursor=pointer]':
                        - text: "来源 3-Manifolds — Chapter 0: Constructions and Examples"
                        - generic [ref=e688]: §2.4，pp.17–18
                - region "零斜率与无穷斜率是两条不同曲线" [ref=e690]:
                  - generic [ref=e691]:
                    - generic [ref=e692]: 例子
                    - heading "零斜率与无穷斜率是两条不同曲线" [level=3] [ref=e693]
                  - paragraph [ref=e694]: (0,1) 表示首选纬线 λ，记为 0；(1,0) 表示经线 μ，记为 ∞，不是一个巨大有限整数。(1,1) 是 μ+λ；(5,2) 是 5μ+2λ。输入共同变号不改变无向斜率，单独变号通常会改变。对 (5,2)，可选第二列 (2,1)，因为 5·1−2·2=1。
                  - generic [ref=e697]:
                    - math [ref=e699]:
                      - generic [ref=e701]:
                        - generic [ref=e702]: (
                        - generic [ref=e703]: "0"
                        - generic [ref=e704]: ","
                        - generic [ref=e705]: "1"
                        - generic [ref=e706]: )
                        - generic [ref=e707]: ↦
                        - generic [ref=e708]: "0"
                        - generic [ref=e709]: ","
                        - generic [ref=e710]: (
                        - generic [ref=e711]: "1"
                        - generic [ref=e712]: ","
                        - generic [ref=e713]: "0"
                        - generic [ref=e714]: )
                        - generic [ref=e715]: ↦
                        - generic [ref=e716]: ∞
                        - generic [ref=e717]: ","
                        - generic [ref=e718]: (
                        - generic [ref=e719]: "5"
                        - generic [ref=e720]: ","
                        - generic [ref=e721]: "2"
                        - generic [ref=e722]: )
                        - generic [ref=e723]: ↦
                        - generic [ref=e724]: "5"
                        - generic [ref=e725]: /
                        - generic [ref=e726]: "2"
                    - generic [aria-hidden] [ref=e727]:
                      - generic [ref=e728]: (0, 1) ↦
                      - generic [ref=e729]: 0, (1, 0) ↦
                      - generic [ref=e730]: ∞, (5, 2) ↦
                      - generic [ref=e731]: 5/2
                  - group [ref=e732]:
                    - generic "展开对应的 Lean 代码 · 2 条已审计声明" [ref=e733] [cursor=pointer]
                  - generic "本段文献依据" [ref=e734]:
                    - group [ref=e735]:
                      - 'generic "来源 3-Manifolds — Chapter 0: Constructions and Examples §2.4，pp.17–18" [ref=e736] [cursor=pointer]':
                        - text: "来源 3-Manifolds — Chapter 0: Constructions and Examples"
                        - generic [ref=e737]: §2.4，pp.17–18
              - region "本节数学依据" [ref=e738]:
                - button "本节公式与 Lean 依据" [ref=e739] [cursor=pointer]
              - generic [ref=e744]:
                - heading "检验你的理解" [level=3] [ref=e745]
                - paragraph [ref=e746]: 为什么不把 (2,4) 静默约分，然后当作合法原输入？
                - group [ref=e747]:
                  - generic "查看解答" [ref=e748] [cursor=pointer]
              - generic [ref=e749]:
                - generic "本节证据范围" [ref=e750]:
                  - generic [ref=e751]: 文献与局部形式化
                  - paragraph [ref=e752]: 已关联可核查的 Lean 代数证明：本原曲线与 Bézout 补基的中文证明完整给出；整数代数部分可由 Lean 单独审计。环面同胚分类和对任意嵌入曲线的分类使用经典文献，不由本实验的折线动画证明。
                - region "完整手算例" [ref=e753]:
                  - generic [ref=e754]:
                    - generic [ref=e755]: 算一遍
                    - heading "完整算例：5/2 的曲线与补基" [level=3] [ref=e756]
                  - paragraph [ref=e757]:
                    - strong [ref=e758]: 固定例题输入
                    - text: 经向坐标水平、纬向坐标竖直；对边同向识别。
                  - list [ref=e759]:
                    - listitem [ref=e760]:
                      - heading "先验证输入" [level=4] [ref=e761]
                      - paragraph [ref=e762]: Euclid 算法给 gcd(5,2)=1，因此这是允许的本原斜率。
                      - generic [ref=e765]:
                        - math [ref=e767]:
                          - generic [ref=e769]:
                            - generic [ref=e770]: "5"
                            - generic [ref=e771]: =
                            - generic [ref=e772]: "2"
                            - generic [ref=e773]: ⋅
                            - generic [ref=e774]: "2"
                            - generic [ref=e775]: +
                            - generic [ref=e776]: "1"
                        - generic [aria-hidden] [ref=e777]:
                          - generic [ref=e778]: 5 =
                          - generic [ref=e779]: 2 ⋅
                          - generic [ref=e780]: 2 +
                          - generic [ref=e781]: "1"
                    - listitem [ref=e782]:
                      - heading "追踪基本方形" [level=4] [ref=e783]
                      - paragraph [ref=e784]: 沿 (5t,2t) 在平面上前进；每跨过整数边便从已识别的对边继续，t=1 返回起点。图中每段只是同一条闭曲线的切片。
                      - generic [ref=e787]:
                        - math [ref=e789]:
                          - generic [ref=e791]:
                            - generic [ref=e792]: γ
                            - generic [ref=e793]: (
                            - generic [ref=e794]: t
                            - generic [ref=e795]: )
                            - generic [ref=e796]: =
                            - generic [ref=e797]: (
                            - generic [ref=e798]: "5"
                            - generic [ref=e799]: t
                            - generic [ref=e800]: ","
                            - generic [ref=e801]: "2"
                            - generic [ref=e802]: t
                            - generic [ref=e803]: )
                            - generic [ref=e804]: mod
                            - generic [ref=e806]:
                              - generic [ref=e807]: Z
                              - generic [ref=e808]: "2"
                        - generic [aria-hidden] [ref=e809]:
                          - generic [ref=e810]: γ(t) =
                          - generic [ref=e811]:
                            - text: (5t, 2t)
                            - generic [ref=e812]: mod
                          - generic [ref=e815]:
                            - text: Z
                            - generic [ref=e816]: "2"
                    - listitem [ref=e821]:
                      - heading "给出完整整数基" [level=4] [ref=e822]
                      - paragraph [ref=e823]: 选 r=2、s=1，矩阵及其整数逆同时可直接检查。
                      - generic [ref=e826]:
                        - math [ref=e828]:
                          - generic [ref=e830]:
                            - generic [ref=e831]:
                              - generic [ref=e832]:
                                - generic [ref=e833]: (
                                - generic [ref=e834]:
                                  - generic [ref=e835]:
                                    - generic [ref=e836]: "5"
                                    - generic [ref=e839]: "2"
                                  - generic [ref=e842]:
                                    - generic [ref=e843]: "2"
                                    - generic [ref=e846]: "1"
                                - generic [ref=e849]: )
                              - generic [ref=e850]:
                                - generic [ref=e851]: −
                                - generic [ref=e852]: "1"
                            - generic [ref=e853]: =
                            - generic [ref=e854]:
                              - generic [ref=e855]: (
                              - generic [ref=e856]:
                                - generic [ref=e857]:
                                  - generic [ref=e858]: "1"
                                  - generic [ref=e863]:
                                    - generic [ref=e864]: −
                                    - generic [ref=e865]: "2"
                                - generic [ref=e866]:
                                  - generic [ref=e869]:
                                    - generic [ref=e870]: −
                                    - generic [ref=e871]: "2"
                                  - generic [ref=e872]: "5"
                              - generic [ref=e875]: )
                        - generic [aria-hidden] [ref=e876]:
                          - generic [ref=e877]:
                            - generic [ref=e878]:
                              - generic [ref=e879]:
                                - generic [ref=e880]: (
                                - generic [ref=e882]:
                                  - generic [ref=e886]:
                                    - generic [ref=e887]: "5"
                                    - generic [ref=e888]: "2"
                                  - generic [ref=e895]:
                                    - generic [ref=e896]: "2"
                                    - generic [ref=e897]: "1"
                                - generic [ref=e901]: )
                              - generic [ref=e902]: −1
                            - text: =
                          - generic [ref=e909]:
                            - generic [ref=e910]: (
                            - generic [ref=e912]:
                              - generic [ref=e916]:
                                - generic [ref=e917]: "1"
                                - generic [ref=e918]: −2
                              - generic [ref=e925]:
                                - generic [ref=e926]: −2
                                - generic [ref=e927]: "5"
                            - generic [ref=e931]: )
                    - listitem [ref=e932]:
                      - heading "读进入外部后的关系" [level=4] [ref=e933]
                      - paragraph [ref=e934]: 在首选纬线同调为零的前提下，填充添加 5[μ]+2[λ]=5[μ]=0。
                      - generic [ref=e937]:
                        - math [ref=e939]:
                          - generic [ref=e941]:
                            - generic [ref=e942]:
                              - generic [ref=e943]: H
                              - generic [ref=e944]: "1"
                            - generic [ref=e945]: (
                            - generic [ref=e946]:
                              - generic [ref=e947]: M
                              - generic [ref=e948]:
                                - generic [ref=e949]: "5"
                                - generic [ref=e950]: /
                                - generic [ref=e951]: "2"
                            - generic [ref=e952]: (
                            - generic [ref=e953]: K
                            - generic [ref=e954]: )
                            - generic [ref=e955]: )
                            - generic [ref=e956]: ≅
                            - generic [ref=e957]: Z
                            - generic [ref=e958]: /
                            - generic [ref=e959]: "5"
                        - generic [aria-hidden] [ref=e960]:
                          - generic [ref=e961]:
                            - generic [ref=e962]:
                              - text: H
                              - generic [ref=e963]: "1"
                            - text: (
                            - generic [ref=e971]:
                              - text: M
                              - generic [ref=e972]: 5/2
                            - text: (K)) ≅
                          - generic [ref=e981]: Z/5
                  - paragraph [ref=e982]:
                    - strong [ref=e983]: 算到这里，你应能解释：
                    - text: 同一个 (p,q) 同时控制曲线、本原验证、粘合经线与同调关系；显示同调不构成三维几何重建。
                - complementary "易错与边界" [ref=e984]:
                  - heading "留意这个边界" [level=3] [ref=e985]
                  - paragraph [ref=e986]: 环面图上的绕数不是纽结本身的交叉数；非本原输入没有本轮定义的合法填充结果。
                - region "本节练习与提示" [ref=e987]:
                  - generic [ref=e988]:
                    - generic [ref=e989]: 自己试
                    - heading "把这一步算明白" [level=3] [ref=e990]
                  - article [ref=e991]:
                    - paragraph [ref=e992]:
                      - strong [ref=e993]: 练习 1
                      - text: 给 (3,2) 找一组 r、s，使 ps−qr=1。
                    - group [ref=e994]:
                      - generic "先看提示" [ref=e995] [cursor=pointer]
                    - group [ref=e996]:
                      - generic "核对答案与理由" [ref=e997] [cursor=pointer]
                  - article [ref=e998]:
                    - paragraph [ref=e999]:
                      - strong [ref=e1000]: 练习 2
                      - text: 在 (2,4) 曲线中首次返回起点是什么时刻？
                    - group [ref=e1001]:
                      - generic "先看提示" [ref=e1002] [cursor=pointer]
                    - group [ref=e1003]:
                      - generic "核对答案与理由" [ref=e1004] [cursor=pointer]
                  - article [ref=e1005]:
                    - paragraph [ref=e1006]:
                      - strong [ref=e1007]: 练习 3
                      - text: 为什么 (0,0) 不是零手术？
                    - group [ref=e1008]:
                      - generic "先看提示" [ref=e1009] [cursor=pointer]
                    - group [ref=e1010]:
                      - generic "核对答案与理由" [ref=e1011] [cursor=pointer]
                - region "本节原文出处" [ref=e1012]:
                  - heading "这一节读过哪些原文" [level=3] [ref=e1013]
                  - generic "本段文献依据" [ref=e1016]:
                    - group [ref=e1017]:
                      - 'generic "来源 3-Manifolds — Chapter 0: Constructions and Examples §2.4，pp.17–18" [ref=e1018] [cursor=pointer]':
                        - text: "来源 3-Manifolds — Chapter 0: Constructions and Examples"
                        - generic [ref=e1019]: §2.4，pp.17–18
                    - group [ref=e1020]:
                      - 'generic "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries) §1.1.1–1.1.3，pp.1–3" [ref=e1021] [cursor=pointer]':
                        - text: "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries)"
                        - generic [ref=e1022]: §1.1.1–1.1.3，pp.1–3
              - navigation "小节翻页" [ref=e1023]:
                - button "上一节" [ref=e1024] [cursor=pointer]
                - button "下一节" [ref=e1027] [cursor=pointer]
        - generic [ref=e1030]:
          - progressbar "正文滚动位置" [ref=e1031]
          - generic [ref=e1033]: 正文位置 46%
          - button "返回顶部" [ref=e1034] [cursor=pointer]
```

# Test source

```ts
  112 | test('framed-link presets distinguish torsion structure and free rank, and reject inexact drafts', async ({ page }) => {
  113 |   await page.goto('/#surgery/surgery-matrix');
  114 |   const lab = matrixLab(page);
  115 |   await expectMatrixResult(lab, [[1, 0], [0, 3]], '\\mathbb Z/3\\mathbb Z', 2, 0);
  116 |   await lab.getByRole('button', { name: '奇异 (1,1)', exact: true }).click();
  117 |   await expectMatrixResult(lab, [[1, 0], [0, 0]], '\\mathbb Z', 1, 1);
  118 |   await lab.getByRole('button', { name: 'ℤ/2 ⊕ ℤ/2', exact: true }).click();
  119 |   await expect(lab.getByLabel('手术链环预设', { exact: true })).toHaveValue('unlink');
  120 |   await expectMatrixResult(lab, [[2, 0], [0, 2]], '\\mathbb Z/2\\mathbb Z\\oplus\\mathbb Z/2\\mathbb Z', 2, 0);
  121 |   await lab.getByRole('button', { name: '自由 ℤ²', exact: true }).click();
  122 |   await expectMatrixResult(lab, [[0, 0], [0, 0]], '\\mathbb Z^{2}', 0, 2);
  123 |   await lab.getByLabel('手术链环预设', { exact: true }).selectOption('unknot');
  124 |   await expectMatrixResult(lab, [[0]], '\\mathbb Z', 0, 1);
  125 |   await expect(lab.getByLabel('分支 2 标架', { exact: true })).toHaveCount(0);
  126 |   await lab.getByLabel('分支 1 标架', { exact: true }).fill('2.5');
  127 |   await expect(lab.getByRole('alert')).toBeVisible();
  128 |   await expect(lab.getByTestId('surgery-matrix-result')).toHaveCount(0);
  129 |   await lab.getByLabel('分支 1 标架', { exact: true }).fill('-7');
  130 |   await expectMatrixResult(lab, [[7]], '\\mathbb Z/7\\mathbb Z', 1, 0);
  131 |   await expect(lab.locator('.katex-error')).toHaveCount(0);
  132 | });
  133 | 
  134 | test('a one-component framing link supplies and persists the second framing, with exact numeric boundaries and invalid figure labels', async ({ page }) => {
  135 |   await page.goto('/#surgery/surgery-matrix?preset=unknot&f=-7');
  136 |   const lab = matrixLab(page);
  137 |   await expectMatrixResult(lab, [[7]], '\\mathbb Z/7\\mathbb Z', 1, 0);
  138 |   await lab.getByLabel('手术链环预设', { exact: true }).selectOption('hopf');
  139 |   await expect(lab.getByLabel('分支 1 标架', { exact: true })).toHaveValue('-7');
  140 |   await expect(lab.getByLabel('分支 2 标架', { exact: true })).toHaveValue('2');
  141 |   await expect(lab.locator('.framed-link-figure')).toContainText('K₂ · 标架 2');
  142 |   await expect(page).toHaveURL(/#surgery\/surgery-matrix\?preset=hopf&f=-7%2C2$/);
  143 |   await expectMatrixResult(lab, [[1, 0], [0, 15]], '\\mathbb Z/15\\mathbb Z', 2, 0);
  144 |   await page.reload();
  145 |   await expect(lab.getByLabel('分支 2 标架', { exact: true })).toHaveValue('2');
  146 |   await expect(lab.locator('.framed-link-figure')).toContainText('K₂ · 标架 2');
  147 |   await expectMatrixResult(lab, [[1, 0], [0, 15]], '\\mathbb Z/15\\mathbb Z', 2, 0);
  148 | 
  149 |   const second = lab.getByLabel('分支 2 标架', { exact: true });
  150 |   for (const value of ['', '2.5', '1e3', '1000001', '-1000001']) {
  151 |     await second.fill(value);
  152 |     await expect(second).toHaveValue(value);
  153 |     await expect(lab.getByRole('alert')).toBeVisible();
  154 |     await expect(lab.getByTestId('surgery-matrix-result')).toHaveCount(0);
  155 |     await expect(lab.locator('.smith-trace')).toHaveCount(0);
  156 |     await expect(lab.locator('.framed-link-figure')).toContainText('K₂ · 标架 待校正');
  157 |     await expect(lab.locator('.diagram-note')).toContainText('当前标架输入无效');
  158 |   }
  159 |   await second.fill('1000000');
  160 |   await lab.getByLabel('分支 1 标架', { exact: true }).fill('-1000000');
  161 |   // det([[-10^6,1],[1,10^6]]) = -(10^12+1), and an off-diagonal entry is 1.
  162 |   await expectMatrixResult(lab, [[1, 0], [0, 1000000000001]], '\\mathbb Z/1000000000001\\mathbb Z', 2, 0);
  163 |   await expect(page).toHaveURL(/#surgery\/surgery-matrix\?preset=hopf&f=-1000000%2C1000000$/);
  164 |   await expect(lab.locator('.katex-error')).toHaveCount(0);
  165 | });
  166 | 
  167 | test('Hopf Smith trace displays actual integer operations and source-backed Lean quotient proofs', async ({ page }) => {
  168 |   await page.goto('/#surgery/surgery-matrix?preset=hopf&f=2,2');
  169 |   const lab = matrixLab(page), trace = lab.locator('.smith-trace');
  170 |   const display = trace.locator(':scope > .math-block annotation[encoding="application/x-tex"]');
  171 |   await expect(display).toHaveText(`A=${matrix([[2, 1], [1, 2]])}`);
  172 |   const expectedSteps = [
  173 |     { value: [[1, 2], [2, 1]], operation: 'C1 ↔ C2' },
  174 |     { value: [[1, 2], [0, -3]], operation: 'R2 ← R2 − 2R1' },
  175 |     { value: [[1, 0], [0, -3]], operation: 'C2 ← C2 − 2C1' },
  176 |     { value: [[1, 0], [0, 3]], operation: 'R2 ← −R2' },
  177 |   ];
  178 |   for (const [index, step] of expectedSteps.entries()) {
  179 |     await trace.getByRole('button', { name: '下一步', exact: true }).click();
  180 |     await expect(display).toHaveText(`A_{${index + 1}}=${matrix(step.value)}`);
  181 |     await expect(trace.locator('p[aria-live="polite"]')).toHaveText(step.operation);
  182 |   }
  183 |   await expect(trace.getByRole('button', { name: '下一步', exact: true })).toBeDisabled();
  184 |   await trace.getByText('检查完整变换证据 U A V = D', { exact: true }).click();
  185 |   await expect(trace).toContainText('当前整数矩阵恒等式检查通过');
  186 |   await expect(tex(trace.locator('details'))).toHaveText(`U=${matrix([[1, 0], [2, -1]])},\\quad V=${matrix([[0, 1], [1, -2]])}`);
  187 |   await trace.getByRole('button', { name: '重置 Smith 步骤', exact: true }).click();
  188 |   await expect(display).toHaveText(`A=${matrix([[2, 1], [1, 2]])}`);
  189 |   await expectActualLeanSources(lab, ['hopf_smith_factorization', 'hopf_unimodular', 'hopfCokernelEquiv', 'singularHopfCokernelEquiv', 'slide_congruence']);
  190 |   await expect(lab.locator('.katex-error')).toHaveCount(0);
  191 | });
  192 | 
  193 | test('a Dehn course transfers edited parameters to the laboratory and restores its reading position', async ({ page }) => {
  194 |   await page.goto('/#course/primitive-slopes');
  195 |   const reader = page.getByTestId('knowledge-reader'), courseLab = dehnLab(page);
  196 |   await expect(reader).toBeVisible();
  197 |   await courseLab.getByLabel('经线系数 p', { exact: true }).fill('7');
  198 |   await courseLab.getByLabel('纬线系数 q', { exact: true }).fill('3');
  199 |   await expectDehnHomology(courseLab, '\\mathbb Z/7\\mathbb Z');
  200 |   const enter = courseLab.getByRole('button', { name: '带着当前斜率进入实验室', exact: true });
  201 |   await enter.scrollIntoViewIfNeeded();
  202 |   const before = await reader.evaluate(element => ({ top: element.scrollTop, height: element.clientHeight }));
  203 |   expect(before.top).toBeGreaterThan(200);
  204 |   await enter.click();
  205 |   await expect(page).toHaveURL(/#surgery\/dehn\?p=7&q=3$/);
  206 |   const lab = dehnLab(page);
  207 |   await expect(lab.getByLabel('经线系数 p', { exact: true })).toHaveValue('7');
  208 |   await expect(lab.getByLabel('纬线系数 q', { exact: true })).toHaveValue('3');
  209 |   await expectDehnHomology(lab, '\\mathbb Z/7\\mathbb Z');
  210 |   await page.getByRole('button', { name: '返回进入实验室前的课程', exact: true }).click();
  211 |   await expect(page).toHaveURL(/#course\/primitive-slopes$/);
> 212 |   await expect.poll(() => reader.evaluate((element, target) => Math.abs(element.scrollTop - target), before.top)).toBeLessThan(Math.max(2, before.height / 25));
      |                                                                                                                   ^ Error: expect(received).toBeLessThan(expected)
  213 |   await expect(courseLab.getByLabel('经线系数 p', { exact: true })).toHaveValue('7');
  214 |   await expect(courseLab.getByLabel('纬线系数 q', { exact: true })).toHaveValue('3');
  215 |   expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe('BODY');
  216 | });
  217 | 
  218 | test('a framed-link course carries the actual framing and returns to its saved document', async ({ page }) => {
  219 |   await page.goto('/#course/framed-link-homology');
  220 |   const reader = page.getByTestId('knowledge-reader'), courseLab = matrixLab(page);
  221 |   await courseLab.getByLabel('分支 1 标架', { exact: true }).fill('3');
  222 |   await courseLab.getByLabel('分支 2 标架', { exact: true }).fill('4');
  223 |   await expectMatrixResult(courseLab, [[1, 0], [0, 11]], '\\mathbb Z/11\\mathbb Z', 2, 0);
  224 |   const enter = courseLab.getByRole('button', { name: '带着当前标架进入实验室', exact: true });
  225 |   await enter.scrollIntoViewIfNeeded();
  226 |   const before = await reader.evaluate(element => ({ top: element.scrollTop, height: element.clientHeight }));
  227 |   expect(before.top).toBeGreaterThan(200);
  228 |   await enter.click();
  229 |   await expect(page).toHaveURL(/#surgery\/surgery-matrix\?preset=hopf&f=3%2C4$/);
  230 |   await expect(matrixLab(page).getByLabel('分支 1 标架', { exact: true })).toHaveValue('3');
  231 |   await expect(matrixLab(page).getByLabel('分支 2 标架', { exact: true })).toHaveValue('4');
  232 |   await expectMatrixResult(matrixLab(page), [[1, 0], [0, 11]], '\\mathbb Z/11\\mathbb Z', 2, 0);
  233 |   await page.getByRole('button', { name: '返回进入实验室前的课程', exact: true }).click();
  234 |   await expect(page).toHaveURL(/#course\/framed-link-homology$/);
  235 |   await expect.poll(() => reader.evaluate((element, target) => Math.abs(element.scrollTop - target), before.top)).toBeLessThan(Math.max(2, before.height / 25));
  236 |   await expect(courseLab.getByLabel('分支 1 标架', { exact: true })).toHaveValue('3');
  237 |   await expect(courseLab.getByLabel('分支 2 标架', { exact: true })).toHaveValue('4');
  238 | });
  239 | 
  240 | test('Dehn and framed-link proof panels remain readable without page overflow on mobile', async ({ page }) => {
  241 |   await page.setViewportSize({ width: 390, height: 844 });
  242 |   for (const route of ['/#surgery/dehn?p=5&q=2', '/#surgery/surgery-matrix?preset=hopf&f=2,2']) {
  243 |     await page.goto(route);
  244 |     const lab = route.includes('surgery-matrix') ? matrixLab(page) : dehnLab(page);
  245 |     await lab.locator('details.experiment-lean > summary').click();
  246 |     await expect(lab.locator('details.experiment-lean .lean-source pre')).toHaveCount(5);
  247 |     expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  248 |     const codeMetrics = await lab.locator('details.experiment-lean .lean-source pre').evaluateAll(elements =>
  249 |       elements.map(element => ({ scroll: element.scrollHeight, client: element.clientHeight })));
  250 |     for (const metrics of codeMetrics) expect(metrics.scroll - metrics.client).toBeLessThanOrEqual(1);
  251 |     await expect(lab.locator('.katex-error')).toHaveCount(0);
  252 |   }
  253 | });
  254 | 
```