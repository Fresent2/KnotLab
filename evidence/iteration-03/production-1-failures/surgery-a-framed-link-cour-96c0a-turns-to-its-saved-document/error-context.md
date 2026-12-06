# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: surgery.spec.ts >> a framed-link course carries the actual framing and returns to its saved document
- Location: tests/e2e/surgery.spec.ts:218:1

# Error details

```
Error: expect(received).toBeLessThan(expected)

Expected: < 29.2
Received:   309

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
            - button "第六章 三维流形与 Dehn 手术" [ref=e95] [cursor=pointer]:
              - generic [ref=e96]: 第六章
              - strong [ref=e97]: 三维流形与 Dehn 手术
            - button "第七章 带标架链环与 Kirby 入门" [pressed] [ref=e98] [cursor=pointer]:
              - generic [ref=e99]: 第七章
              - strong [ref=e100]: 带标架链环与 Kirby 入门
          - navigation "本章小节" [ref=e101]:
            - heading "带标架链环与 Kirby 入门" [level=3] [ref=e102]
            - button "1 带标架链环：从手术矩阵走向四维" [ref=e103] [cursor=pointer]:
              - generic [ref=e104]: "1"
              - text: 带标架链环：从手术矩阵走向四维
        - generic [ref=e105]: 选择一节课程或一个条目，继续阅读。
      - generic [ref=e106]:
        - generic [ref=e107]:
          - generic [ref=e108]:
            - button "收起知识目录" [expanded] [ref=e109] [cursor=pointer]
            - generic [ref=e113]:
              - generic [ref=e114]: 知识阅读
              - strong [ref=e115]: 入门课程
          - generic [ref=e116]:
            - button "展开纽结库" [ref=e117] [cursor=pointer]:
              - generic [ref=e118]: 当前结
              - strong [ref=e119]: Hopf 链环
            - button "返回工作台" [ref=e122] [cursor=pointer]:
              - generic [ref=e125]: 工作台
            - button "本页目录" [ref=e126] [cursor=pointer]
        - region "知识正文" [ref=e129]:
          - region "纽结入门课程" [ref=e131]:
            - article [ref=e133]:
              - generic [ref=e134]:
                - paragraph [ref=e135]: 带标架链环与 Kirby 入门 · 第 1 / 1 节
                - heading "带标架链环：从手术矩阵走向四维" [active] [level=2] [ref=e136]
                - link "本节链接" [ref=e137] [cursor=pointer]:
                  - /url: "#course/framed-link-homology"
              - generic [ref=e138]:
                - generic [ref=e139]:
                  - button "标记已读" [ref=e140] [cursor=pointer]
                  - button "收藏本节" [ref=e143] [cursor=pointer]
                  - generic [ref=e146]: 已读 0 / 32 节
                - paragraph [ref=e147]: 阅读标记只记录你的选择，不代表已掌握证明。记录保存在当前浏览器。
              - generic [ref=e148]:
                - paragraph [ref=e149]: 多条分支同时手术时，一条纬线在整个链环外部未必为零：它会记录与其他分支的链接。这些关系组成一个整数矩阵，也恰好成为相应四维二柄体的交叉形式。
                - button "打开本课实验" [ref=e150] [cursor=pointer]
              - generic [ref=e153]:
                - generic [ref=e154]:
                  - heading "完成这一节，你能做什么" [level=3] [ref=e155]
                  - list [ref=e156]:
                    - listitem [ref=e157]: 从整数标架和两两链接数写出链接矩阵
                    - listitem [ref=e158]: 用可追踪整数行列变换计算自由部分与挠部分
                    - listitem [ref=e159]: 说明链接矩阵为何同时描述边界 H₁ 与四维交叉形式
                    - listitem [ref=e160]: 区分真实柄滑动与其矩阵效果
                - navigation "本节前置知识" [ref=e161]:
                  - generic [ref=e164]: 先修
                  - button "单结手术同调的循环商" [ref=e165] [cursor=pointer]
                  - button "第一同调与基本群的交换化" [ref=e166] [cursor=pointer]
                  - button "经线、首选纬线与外部同调" [ref=e167] [cursor=pointer]
                - region "标架与整数手术系数" [ref=e169]:
                  - generic [ref=e170]:
                    - generic [ref=e171]: 定义
                    - heading "标架与整数手术系数" [level=3] [ref=e172]
                  - paragraph [ref=e173]: 对定向分支 Kᵢ，标架是法向二维圆盘束的平凡化；相对于 Kᵢ 作为 S³ 中单结的首选纬线，整数 fᵢ 表示推离曲线 λᵢ+fᵢμᵢ。相应整数手术杀死 fᵢμᵢ+λᵢ。黑板标架由图面的推离给出，其整数通常是自交叉的 writhe，不能自动当作零标架。实验中的整数框表示相对于首选零标架的手术系数。
                  - generic "本段文献依据" [ref=e174]:
                    - group [ref=e175]:
                      - 'generic "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries) §1.1.4，Lemma 1.5 及证明，pp.3–4" [ref=e176] [cursor=pointer]':
                        - text: "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries)"
                        - generic [ref=e177]: §1.1.4，Lemma 1.5 及证明，pp.3–4
                - generic [ref=e178]:
                  - region "定理：边界第一同调是链接矩阵的余核" [ref=e179]:
                    - generic [ref=e180]:
                      - generic [ref=e181]: 命题
                      - heading "定理：边界第一同调是链接矩阵的余核" [level=3] [ref=e182]
                    - paragraph [ref=e183]: 设 L⊂S³ 有 n 个定向分支，按整数标架 fᵢ 手术，结果为 M_L。定义对称整数矩阵 A，Aᵢᵢ=fᵢ，Aᵢⱼ=lk(Kᵢ,Kⱼ)（i≠j）。则 H₁(M_L;ℤ)≅coker(A)=ℤⁿ/Aℤⁿ。此结论适用于整数标架；一般有理系数不能直接抄进一个整数链接矩阵后使用同一算法。
                    - generic [ref=e186]:
                      - math [ref=e188]:
                        - generic [ref=e190]:
                          - generic [ref=e191]:
                            - generic [ref=e192]: A
                            - generic [ref=e193]:
                              - generic [ref=e194]: i
                              - generic [ref=e195]: i
                          - generic [ref=e196]: =
                          - generic [ref=e197]:
                            - generic [ref=e198]: f
                            - generic [ref=e199]: i
                          - generic [ref=e200]: ","
                          - generic [ref=e201]:
                            - generic [ref=e202]: A
                            - generic [ref=e203]:
                              - generic [ref=e204]: i
                              - generic [ref=e205]: j
                          - generic [ref=e206]: =
                          - generic [ref=e207]: lk
                          - generic: ⁡
                          - generic [ref=e208]: (
                          - generic [ref=e209]:
                            - generic [ref=e210]: K
                            - generic [ref=e211]: i
                          - generic [ref=e212]: ","
                          - generic [ref=e213]:
                            - generic [ref=e214]: K
                            - generic [ref=e215]: j
                          - generic [ref=e216]: )
                          - generic [ref=e217]: ","
                          - generic [ref=e218]:
                            - generic [ref=e219]: H
                            - generic [ref=e220]: "1"
                          - generic [ref=e221]: (
                          - generic [ref=e222]:
                            - generic [ref=e223]: M
                            - generic [ref=e224]: L
                          - generic [ref=e225]: )
                          - generic [ref=e226]: ≅
                          - generic [ref=e227]: coker
                          - generic: ⁡
                          - generic [ref=e228]: A
                      - generic [aria-hidden] [ref=e229]:
                        - generic [ref=e230]:
                          - generic [ref=e231]:
                            - text: A
                            - generic [ref=e232]: ii
                          - text: =
                        - generic [ref=e241]:
                          - generic [ref=e242]:
                            - text: f
                            - generic [ref=e243]: i
                          - text: ","
                          - generic [ref=e251]:
                            - text: A
                            - generic [ref=e252]: ij
                          - text: =
                        - generic [ref=e261]:
                          - generic [ref=e262]: lk
                          - text: (
                          - generic [ref=e263]:
                            - text: K
                            - generic [ref=e264]: i
                          - text: ","
                          - generic [ref=e272]:
                            - text: K
                            - generic [ref=e273]: j
                          - text: ),
                          - generic [ref=e281]:
                            - text: H
                            - generic [ref=e282]: "1"
                          - text: (
                          - generic [ref=e290]:
                            - text: M
                            - generic [ref=e291]: L
                          - text: ) ≅
                        - generic [ref=e299]:
                          - generic [ref=e300]: coker
                          - text: A
                    - generic "本段文献依据" [ref=e301]:
                      - group [ref=e302]:
                        - generic "来源 An Introduction to Geometric Topology — Version 4 §11.2.3，pp.348–349；§11.3.1，Proposition 11.3.1、Corollary 11.3.2，p.355" [ref=e303] [cursor=pointer]:
                          - text: 来源 An Introduction to Geometric Topology — Version 4
                          - generic [ref=e304]: §11.2.3，pp.348–349；§11.3.1，Proposition 11.3.1、Corollary 11.3.2，p.355
                      - group [ref=e305]:
                        - 'generic "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries) §1.1.4，Lemma 1.5 及证明，pp.3–4" [ref=e306] [cursor=pointer]':
                          - text: "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries)"
                          - generic [ref=e307]: §1.1.4，Lemma 1.5 及证明，pp.3–4
                  - region "手术矩阵实验" [ref=e308]:
                    - generic [ref=e309]:
                      - generic [ref=e312]: 观察 · 预测 · 操作 · 解释
                      - generic [ref=e313]: 内置数学实验
                    - generic [ref=e314]:
                      - heading "从带标架链环，算到阿贝尔群" [level=3] [ref=e315]
                      - paragraph [ref=e316]: 对角线记录标架，非对角线记录链接数。逐步查看整数行列变换。
                    - generic [ref=e317]:
                      - generic [ref=e318]:
                        - img "链接数为正一的 Hopf 链环，两个交叉交替上下穿" [ref=e319]:
                          - generic [ref=e332]: K₁ · 标架 3
                          - generic [ref=e333]: K₂ · 标架 4
                          - generic [ref=e334]: 取两分支同向，lk(K₁,K₂)=+1
                        - paragraph [ref=e335]: 限定预设的原创链环图；改变数字改变整数手术标架。
                      - generic [ref=e336]:
                        - generic [ref=e337]:
                          - text: 链环预设
                          - combobox "手术链环预设" [ref=e338]:
                            - option "Hopf 链环 · lk = +1" [selected]
                            - option "两分支无链环 · lk = 0"
                            - option "平凡结 · 单分支"
                        - generic [ref=e339]:
                          - generic [ref=e340]:
                            - text: K1 的整数标架
                            - textbox "分支 1 标架" [ref=e341]: "3"
                          - generic [ref=e342]:
                            - text: K2 的整数标架
                            - textbox "分支 2 标架" [ref=e343]: "4"
                        - generic [ref=e344]:
                          - button "Hopf (2,2)" [ref=e345] [cursor=pointer]
                          - button "奇异 (1,1)" [ref=e346] [cursor=pointer]
                          - button "ℤ/2 ⊕ ℤ/2" [ref=e347] [cursor=pointer]
                          - button "自由 ℤ²" [ref=e348] [cursor=pointer]
                        - generic [ref=e349]:
                          - generic [ref=e350]: 精确整数计算 · Smith 标准形
                          - generic [ref=e353]:
                            - math [ref=e355]:
                              - generic [ref=e357]:
                                - generic [ref=e358]: D
                                - generic [ref=e359]: =
                                - generic [ref=e360]:
                                  - generic [ref=e361]: (
                                  - generic [ref=e362]:
                                    - generic [ref=e363]:
                                      - generic [ref=e364]: "1"
                                      - generic [ref=e367]: "0"
                                    - generic [ref=e370]:
                                      - generic [ref=e371]: "0"
                                      - generic [ref=e374]: "11"
                                  - generic [ref=e377]: )
                            - generic [aria-hidden] [ref=e378]:
                              - generic [ref=e379]: D =
                              - generic [ref=e381]:
                                - generic [ref=e382]: (
                                - generic [ref=e384]:
                                  - generic [ref=e388]:
                                    - generic [ref=e389]: "1"
                                    - generic [ref=e390]: "0"
                                  - generic [ref=e397]:
                                    - generic [ref=e398]: "0"
                                    - generic [ref=e399]: "11"
                                - generic [ref=e403]: )
                          - generic [ref=e406]:
                            - math [ref=e408]:
                              - generic [ref=e410]:
                                - generic [ref=e411]:
                                  - generic [ref=e412]: H
                                  - generic [ref=e413]: "1"
                                - generic [ref=e414]: (
                                - generic [ref=e415]:
                                  - generic [ref=e416]: M
                                  - generic [ref=e417]: L
                                - generic [ref=e418]: ;
                                - generic [ref=e419]: Z
                                - generic [ref=e420]: )
                                - generic [ref=e421]: ≅
                                - generic [ref=e422]: Z
                                - generic [ref=e423]: /
                                - generic [ref=e424]: "11"
                                - generic [ref=e425]: Z
                            - generic [aria-hidden] [ref=e426]:
                              - generic [ref=e427]:
                                - generic [ref=e428]:
                                  - text: H
                                  - generic [ref=e429]: "1"
                                - text: (
                                - generic [ref=e437]:
                                  - text: M
                                  - generic [ref=e438]: L
                                - text: ; Z) ≅
                              - generic [ref=e446]: Z/11Z
                          - paragraph [ref=e447]: 秩 2 · 自由秩 0 · 非平凡挠因子 11
                    - generic [ref=e448]:
                      - generic [ref=e449]:
                        - heading "跟随整数变换" [level=4] [ref=e450]
                        - generic [ref=e451]: 第 0 / 4 步
                        - button "重置 Smith 步骤" [ref=e452] [cursor=pointer]
                      - generic [ref=e458]:
                        - math [ref=e460]:
                          - generic [ref=e462]:
                            - generic [ref=e463]: A
                            - generic [ref=e464]: =
                            - generic [ref=e465]:
                              - generic [ref=e466]: (
                              - generic [ref=e467]:
                                - generic [ref=e468]:
                                  - generic [ref=e469]: "3"
                                  - generic [ref=e472]: "1"
                                - generic [ref=e475]:
                                  - generic [ref=e476]: "1"
                                  - generic [ref=e479]: "4"
                              - generic [ref=e482]: )
                        - generic [aria-hidden] [ref=e483]:
                          - generic [ref=e484]: A =
                          - generic [ref=e486]:
                            - generic [ref=e487]: (
                            - generic [ref=e489]:
                              - generic [ref=e493]:
                                - generic [ref=e494]: "3"
                                - generic [ref=e495]: "1"
                              - generic [ref=e502]:
                                - generic [ref=e503]: "1"
                                - generic [ref=e504]: "4"
                            - generic [ref=e508]: )
                      - paragraph [ref=e509]: 初始链接矩阵：Aᵢᵢ=fᵢ，Aᵢⱼ=lk(Kᵢ,Kⱼ)。
                      - generic [ref=e510]:
                        - button "上一步" [disabled] [ref=e511]
                        - slider "Smith 变换步骤" [ref=e514]: "0"
                        - button "下一步" [ref=e515] [cursor=pointer]
                      - group [ref=e518]:
                        - generic "检查完整变换证据 U A V = D" [ref=e519] [cursor=pointer]
                    - paragraph [ref=e520]: 适用条件：S³ 中整数标架链环的手术。矩阵给出 H₁ 的有限表示；det(A) ≠ 0 时，|det(A)| 给出有限群的阶，不能代替 Smith 分解。矩阵合同、同调相等都不是一般 Kirby 等价的充分判据。
                    - group [ref=e521]:
                      - generic "Lean 数学依据 · 展开代码与证明范围" [ref=e522] [cursor=pointer]
                    - button "带着当前标架进入实验室" [ref=e523] [cursor=pointer]
                - region "完整推导：纬线为什么带来非对角项" [ref=e527]:
                  - generic [ref=e528]:
                    - generic [ref=e529]: 证明
                    - heading "完整推导：纬线为什么带来非对角项" [level=3] [ref=e530]
                  - paragraph [ref=e531]: Mayer–Vietoris 对 n 个管状邻域给 H₁(E(L))=ℤⁿ，以各正经线为基。一个闭曲线的第 j 个坐标就是与 Kⱼ 的链接数。首选 λᵢ 与 Kᵢ 的链接数为零，但对 j≠i，它作为 Kᵢ 的推离与 Kⱼ 的链接数仍为 lk(Kᵢ,Kⱼ)。因此 [λᵢ]=Σⱼ≠ᵢlk(Kᵢ,Kⱼ)[μⱼ]。第 i 次填充添加 fᵢ[μᵢ]+[λᵢ]=0，所有关系恰是 A 的各列（对称性使行列记法一致）。逐次做正规商并交换化，得到 ℤⁿ/Aℤⁿ。
                  - generic [ref=e534]:
                    - math [ref=e536]:
                      - generic [ref=e538]:
                        - generic [ref=e539]: "["
                        - generic [ref=e540]:
                          - generic [ref=e541]: λ
                          - generic [ref=e542]: i
                        - generic [ref=e543]: "]"
                        - generic [ref=e544]: =
                        - generic [ref=e545]:
                          - generic [ref=e546]: ∑
                          - generic [ref=e547]:
                            - generic [ref=e548]: j
                            - generic [ref=e549]: ≠
                            - generic [ref=e550]: i
                        - generic [ref=e551]: lk
                        - generic: ⁡
                        - generic [ref=e552]: (
                        - generic [ref=e553]:
                          - generic [ref=e554]: K
                          - generic [ref=e555]: i
                        - generic [ref=e556]: ","
                        - generic [ref=e557]:
                          - generic [ref=e558]: K
                          - generic [ref=e559]: j
                        - generic [ref=e560]: )
                        - generic [ref=e561]: "["
                        - generic [ref=e562]:
                          - generic [ref=e563]: μ
                          - generic [ref=e564]: j
                        - generic [ref=e565]: "]"
                    - generic [aria-hidden] [ref=e566]:
                      - generic [ref=e567]:
                        - text: "["
                        - generic [ref=e568]:
                          - text: λ
                          - generic [ref=e569]: i
                        - text: "] ="
                      - generic [ref=e577]:
                        - generic [ref=e581]:
                          - generic [ref=e583]:
                            - text: j
                            - generic [ref=e584]:
                              - generic [ref=e585]: 
                              - text: =
                            - text: i
                          - generic [ref=e587]: ∑
                        - generic [ref=e591]: lk
                        - text: (
                        - generic [ref=e592]:
                          - text: K
                          - generic [ref=e593]: i
                        - text: ","
                        - generic [ref=e601]:
                          - text: K
                          - generic [ref=e602]: j
                        - text: )[
                        - generic [ref=e610]:
                          - text: μ
                          - generic [ref=e611]: j
                        - text: "]"
                  - paragraph [ref=e619]: 中文论证；本段尚无覆盖其结论的 Lean 代码。
                  - generic "本段文献依据" [ref=e620]:
                    - group [ref=e621]:
                      - generic "来源 An Introduction to Geometric Topology — Version 4 §11.2.3，pp.348–349；§11.3.1，Proposition 11.3.1、Corollary 11.3.2，p.355" [ref=e622] [cursor=pointer]:
                        - text: 来源 An Introduction to Geometric Topology — Version 4
                        - generic [ref=e623]: §11.2.3，pp.348–349；§11.3.1，Proposition 11.3.1、Corollary 11.3.2，p.355
                    - group [ref=e624]:
                      - 'generic "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries) §1.1.4，Lemma 1.5 及证明，pp.3–4" [ref=e625] [cursor=pointer]':
                        - text: "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries)"
                        - generic [ref=e626]: §1.1.4，Lemma 1.5 及证明，pp.3–4
                - region "Smith 标准形保留完整整数群结构" [ref=e628]:
                  - generic [ref=e629]:
                    - generic [ref=e630]: 命题
                    - heading "Smith 标准形保留完整整数群结构" [level=3] [ref=e631]
                  - paragraph [ref=e632]: 对整数矩阵 A，若 U、V 是整数可逆矩阵且 UAV=diag(d₁,…,dᵣ,0,…,0)，其中 dᵢ>0 且 dᵢ整除dᵢ₊₁，则 coker A≅ℤⁿ⁻ʳ⊕⊕ᵢℤ/dᵢ。dᵢ=1 的因子为零群，可以省略。左乘 U 只是更换目标基，右乘 V 只是更换关系基，因此保持余核同构类型。这一原则完整说明为何显示的整数初等变换有效；一般 Smith 算法的终止证明不在本课冒充 Lean 结果。
                  - generic [ref=e635]:
                    - math [ref=e637]:
                      - generic [ref=e639]:
                        - generic [ref=e640]: coker
                        - generic: ⁡
                        - generic [ref=e641]: A
                        - generic [ref=e642]: ≅
                        - generic [ref=e643]:
                          - generic [ref=e644]: Z
                          - generic [ref=e645]:
                            - generic [ref=e646]: "n"
                            - generic [ref=e647]: −
                            - generic [ref=e648]: r
                        - generic [ref=e649]: ⊕
                        - generic [ref=e650]:
                          - generic [ref=e651]: ⨁
                          - generic [ref=e652]:
                            - generic [ref=e653]: i
                            - generic [ref=e654]: =
                            - generic [ref=e655]: "1"
                          - generic [ref=e656]: r
                        - generic [ref=e657]: Z
                        - generic [ref=e658]: /
                        - generic [ref=e659]:
                          - generic [ref=e660]: d
                          - generic [ref=e661]: i
                    - generic [aria-hidden] [ref=e662]:
                      - generic [ref=e663]:
                        - generic [ref=e664]: coker
                        - text: A ≅
                      - generic [ref=e665]:
                        - generic [ref=e666]:
                          - text: Z
                          - generic [ref=e667]: n−r
                        - text: ⊕
                      - generic [ref=e673]:
                        - generic [ref=e677]:
                          - generic [ref=e678]: i=1
                          - generic [ref=e680]: ⨁
                          - generic [ref=e681]: r
                        - text: Z/
                        - generic [ref=e686]:
                          - text: d
                          - generic [ref=e687]: i
                  - generic "本段文献依据" [ref=e695]:
                    - group [ref=e696]:
                      - 'generic "来源 SageMath Reference Manual — Integer matrices: smith_form Matrix_integer_dense.smith_form()，方法说明与 3×3 示例" [ref=e697] [cursor=pointer]':
                        - text: "来源 SageMath Reference Manual — Integer matrices: smith_form"
                        - generic [ref=e698]: Matrix_integer_dense.smith_form()，方法说明与 3×3 示例
                - region "完整算例：标架 (2,2) 的正 Hopf 链环" [ref=e700]:
                  - generic [ref=e701]:
                    - generic [ref=e702]: 证明
                    - heading "完整算例：标架 (2,2) 的正 Hopf 链环" [level=3] [ref=e703]
                  - paragraph [ref=e704]: 两分支链接数为 +1，故 A=[[2,1],[1,2]]。先交换两行得 [[1,2],[2,1]]；第二行减去第一行的两倍得 [[1,2],[0,−3]]；第二列减去第一列的两倍得 [[1,0],[0,−3]]；最后反转第二行符号得 diag(1,3)。每步都有整数逆，故 H₁=ℤ/3。合成矩阵为 U=[[0,1],[−1,2]]、V=[[1,−2],[0,1]]，可直接核对 det U=det V=1 且 UAV=diag(1,3)。
                  - generic [ref=e707]:
                    - math [ref=e709]:
                      - generic [ref=e711]:
                        - generic [ref=e712]:
                          - generic [ref=e713]: (
                          - generic [ref=e714]:
                            - generic [ref=e715]:
                              - generic [ref=e716]: "0"
                              - generic [ref=e719]: "1"
                            - generic [ref=e722]:
                              - generic [ref=e725]:
                                - generic [ref=e726]: −
                                - generic [ref=e727]: "1"
                              - generic [ref=e728]: "2"
                          - generic [ref=e731]: )
                        - generic [ref=e732]:
                          - generic [ref=e733]: (
                          - generic [ref=e734]:
                            - generic [ref=e735]:
                              - generic [ref=e736]: "2"
                              - generic [ref=e739]: "1"
                            - generic [ref=e742]:
                              - generic [ref=e743]: "1"
                              - generic [ref=e746]: "2"
                          - generic [ref=e749]: )
                        - generic [ref=e750]:
                          - generic [ref=e751]: (
                          - generic [ref=e752]:
                            - generic [ref=e753]:
                              - generic [ref=e754]: "1"
                              - generic [ref=e759]:
                                - generic [ref=e760]: −
                                - generic [ref=e761]: "2"
                            - generic [ref=e762]:
                              - generic [ref=e763]: "0"
                              - generic [ref=e766]: "1"
                          - generic [ref=e769]: )
                        - generic [ref=e770]: =
                        - generic [ref=e771]:
                          - generic [ref=e772]: (
                          - generic [ref=e773]:
                            - generic [ref=e774]:
                              - generic [ref=e775]: "1"
                              - generic [ref=e778]: "0"
                            - generic [ref=e781]:
                              - generic [ref=e782]: "0"
                              - generic [ref=e785]: "3"
                          - generic [ref=e788]: )
                    - generic [aria-hidden] [ref=e789]:
                      - generic [ref=e790]:
                        - generic [ref=e791]:
                          - generic [ref=e792]: (
                          - generic [ref=e794]:
                            - generic [ref=e798]:
                              - generic [ref=e799]: "0"
                              - generic [ref=e800]: −1
                            - generic [ref=e807]:
                              - generic [ref=e808]: "1"
                              - generic [ref=e809]: "2"
                          - generic [ref=e813]: )
                        - generic [ref=e814]:
                          - generic [ref=e815]: (
                          - generic [ref=e817]:
                            - generic [ref=e821]:
                              - generic [ref=e822]: "2"
                              - generic [ref=e823]: "1"
                            - generic [ref=e830]:
                              - generic [ref=e831]: "1"
                              - generic [ref=e832]: "2"
                          - generic [ref=e836]: )
                        - generic [ref=e837]:
                          - generic [ref=e838]: (
                          - generic [ref=e840]:
                            - generic [ref=e844]:
                              - generic [ref=e845]: "1"
                              - generic [ref=e846]: "0"
                            - generic [ref=e853]:
                              - generic [ref=e854]: −2
                              - generic [ref=e855]: "1"
                          - generic [ref=e859]: )
                        - text: =
                      - generic [ref=e861]:
                        - generic [ref=e862]: (
                        - generic [ref=e864]:
                          - generic [ref=e868]:
                            - generic [ref=e869]: "1"
                            - generic [ref=e870]: "0"
                          - generic [ref=e877]:
                            - generic [ref=e878]: "0"
                            - generic [ref=e879]: "3"
                        - generic [ref=e883]: )
                  - group [ref=e884]:
                    - generic "展开对应的 Lean 代码 · 3 条已审计声明" [ref=e885] [cursor=pointer]
                - region "从三维边界走到四维二柄体" [ref=e887]:
                  - generic [ref=e888]:
                    - generic [ref=e889]: 命题
                    - heading "从三维边界走到四维二柄体" [level=3] [ref=e890]
                  - paragraph [ref=e891]: 从 B⁴ 出发，沿带标架链环附加 n 个二柄 D²×D²，附着区域为 S¹×D²；记结果为 W_L。边界把每个旧 S¹×D² 换成 D²×S¹，故 ∂W_L=M_L。W_L 有一个零柄和 n 个二柄，H₂(W_L)=ℤⁿ。在由各核心圆盘与推入 B⁴ 的 Seifert 曲面组成的自然基下，交叉形式矩阵就是 A。这个范围不包括任意带一柄、三柄的 Kirby 图。
                  - generic [ref=e894]:
                    - math [ref=e896]:
                      - generic [ref=e898]:
                        - generic [ref=e899]: ∂
                        - generic [ref=e900]:
                          - generic [ref=e901]: W
                          - generic [ref=e902]: L
                        - generic [ref=e903]: =
                        - generic [ref=e904]:
                          - generic [ref=e905]: M
                          - generic [ref=e906]: L
                        - generic [ref=e907]: ","
                        - generic [ref=e908]:
                          - generic [ref=e909]: Q
                          - generic [ref=e910]:
                            - generic [ref=e911]: W
                            - generic [ref=e912]: L
                        - generic [ref=e913]: =
                        - generic [ref=e914]: A
                    - generic [aria-hidden] [ref=e915]:
                      - generic [ref=e916]:
                        - text: ∂
                        - generic [ref=e917]:
                          - text: W
                          - generic [ref=e918]: L
                        - text: =
                      - generic [ref=e926]:
                        - generic [ref=e927]:
                          - text: M
                          - generic [ref=e928]: L
                        - text: ","
                        - generic [ref=e936]:
                          - text: Q
                          - generic [ref=e943]:
                            - text: W
                            - generic [ref=e944]: L
                        - text: =
                      - generic [ref=e955]: A
                  - generic "本段文献依据" [ref=e956]:
                    - group [ref=e957]:
                      - 'generic "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries) §1.1.4，Lemma 1.5 及证明，pp.3–4" [ref=e958] [cursor=pointer]':
                        - text: "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries)"
                        - generic [ref=e959]: §1.1.4，Lemma 1.5 及证明，pp.3–4
                - region "交叉形式的几何证明思路" [ref=e961]:
                  - generic [ref=e962]:
                    - generic [ref=e963]: 证明
                    - heading "交叉形式的几何证明思路" [level=3] [ref=e964]
                  - paragraph [ref=e965]: 把每个二柄核心圆盘与附着圈的 Seifert 曲面接成闭曲面，再将曲面的内部推入 B⁴。两个不同基曲面的交数等于一条附着圈穿过另一张 Seifert 曲面的带符号次数，也就是链接数。一个基曲面的自交数则比较其给定标架推离与 Seifert 零标架推离，差恰为 fᵢ。于是非对角和对角条目分别是链接数与标架。这里给出几何证明机制，详细横截性和代表曲面处理依 Calegari Lemma 1.5；矩阵恒等式的 Lean 代码不覆盖这些四维几何论证。
                  - paragraph [ref=e966]: 中文论证；本段尚无覆盖其结论的 Lean 代码。
                  - generic "本段文献依据" [ref=e967]:
                    - group [ref=e968]:
                      - 'generic "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries) §1.1.4，Lemma 1.5 及证明，pp.3–4" [ref=e969] [cursor=pointer]':
                        - text: "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries)"
                        - generic [ref=e970]: §1.1.4，Lemma 1.5 及证明，pp.3–4
                - region "柄滑动的代数效果及其边界" [ref=e972]:
                  - generic [ref=e973]:
                    - generic [ref=e974]: 例子
                    - heading "柄滑动的代数效果及其边界" [level=3] [ref=e975]
                  - paragraph [ref=e976]: 在一个实际合法的柄滑动中，将第二基向量改为 e₁+e₂、第一个保持 e₁，对应 P=[[1,1],[0,1]]，新矩阵为 PᵀAP。对于 [[a,b],[b,c]]，结果为 [[a,a+b],[a+b,a+2b+c]]；Hopf (2,2) 例变为 [[2,3],[3,6]]，余核仍为 ℤ/3。能把矩阵做这种合同变化，不等于程序已经找到或验证了具体链环图上的滑动带；相同余核更不能证明 Kirby 等价。
                  - generic [ref=e979]:
                    - math [ref=e981]:
                      - generic [ref=e983]:
                        - generic [ref=e984]:
                          - generic [ref=e985]: A
                          - generic [ref=e986]: ′
                        - generic [ref=e987]: =
                        - generic [ref=e988]:
                          - generic [ref=e989]: P
                          - generic [ref=e990]: T
                        - generic [ref=e991]: A
                        - generic [ref=e992]: P
                        - generic [ref=e993]: =
                        - generic [ref=e994]:
                          - generic [ref=e995]: (
                          - generic [ref=e996]:
                            - generic [ref=e997]:
                              - generic [ref=e998]: a
                              - generic [ref=e1003]:
                                - generic [ref=e1004]: a
                                - generic [ref=e1005]: +
                                - generic [ref=e1006]: b
                            - generic [ref=e1007]:
                              - generic [ref=e1010]:
                                - generic [ref=e1011]: a
                                - generic [ref=e1012]: +
                                - generic [ref=e1013]: b
                              - generic [ref=e1016]:
                                - generic [ref=e1017]: a
                                - generic [ref=e1018]: +
                                - generic [ref=e1019]: "2"
                                - generic [ref=e1020]: b
                                - generic [ref=e1021]: +
                                - generic [ref=e1022]: c
                          - generic [ref=e1023]: )
                    - generic [aria-hidden] [ref=e1024]:
                      - generic [ref=e1025]:
                        - generic [ref=e1026]:
                          - text: A
                          - generic [ref=e1027]: ′
                        - text: =
                      - generic [ref=e1033]:
                        - generic [ref=e1034]:
                          - text: P
                          - generic [ref=e1035]: T
                        - text: AP =
                      - generic [ref=e1041]:
                        - generic [ref=e1042]: (
                        - generic [ref=e1044]:
                          - generic [ref=e1048]:
                            - generic [ref=e1049]: a
                            - generic [ref=e1050]: a + b
                          - generic [ref=e1057]:
                            - generic [ref=e1058]: a + b
                            - generic [ref=e1059]: a + 2b + c
                        - generic [ref=e1063]: )
                  - group [ref=e1064]:
                    - generic "展开对应的 Lean 代码 · 2 条已审计声明" [ref=e1065] [cursor=pointer]
                  - generic "本段文献依据" [ref=e1066]:
                    - group [ref=e1067]:
                      - 'generic "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries) §1.1.5，p.4" [ref=e1068] [cursor=pointer]':
                        - text: "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries)"
                        - generic [ref=e1069]: §1.1.5，p.4
                - region "这一章通往什么：手术表示定理" [ref=e1071]:
                  - generic [ref=e1072]:
                    - generic [ref=e1073]: 理解
                    - heading "这一章通往什么：手术表示定理" [level=3] [ref=e1074]
                  - paragraph [ref=e1075]: Lickorish–Wallace 定理说，每个闭连通定向三维流形都可由 S³ 中某条整数标架链环的手术得到。证明路线从 Heegaard 分解开始：把粘合映射相对 S³ 的差写成有限个 Dehn twists，再将各扭转曲线推进不同领圈高度，把每个 twist 换成整数手术。它说明课程中研究的对象非常普遍，却不给出从任意输入自动寻找到最简 Kirby 图的算法。本课只把这个证明路线作为后续四维课程的入口。
                  - generic "本段文献依据" [ref=e1076]:
                    - group [ref=e1077]:
                      - generic "来源 An Introduction to Geometric Topology — Version 4 §11.3.5，Theorem 11.3.15 及证明，pp.359–360" [ref=e1078] [cursor=pointer]:
                        - text: 来源 An Introduction to Geometric Topology — Version 4
                        - generic [ref=e1079]: §11.3.5，Theorem 11.3.15 及证明，pp.359–360
              - region "本节数学依据" [ref=e1080]:
                - button "本节公式与 Lean 依据" [ref=e1081] [cursor=pointer]
              - generic [ref=e1086]:
                - heading "检验你的理解" [level=3] [ref=e1087]
                - paragraph [ref=e1088]: 为什么 |det A| 不是完整的一阶同调答案？
                - group [ref=e1089]:
                  - generic "查看解答" [ref=e1090] [cursor=pointer]
              - generic [ref=e1091]:
                - generic "本节证据范围" [ref=e1092]:
                  - generic [ref=e1093]: 文献与局部形式化
                  - paragraph [ref=e1094]: 已关联可核查的 Lean 代数证明：完整给出链接矩阵关系推导、Smith 余核解释及 Hopf 整数变换；四维交叉形式和一般手术表示定理采用有定位的几何证明思路。实验限平凡结、正 Hopf 与无链接环；矩阵合同不是任意 Kirby 图的几何合法性证书。
                - region "完整手算例" [ref=e1095]:
                  - generic [ref=e1096]:
                    - generic [ref=e1097]: 算一遍
                    - heading "完整对照：有限群、自由部分与非循环挠群" [level=3] [ref=e1098]
                  - paragraph [ref=e1099]:
                    - strong [ref=e1100]: 固定例题输入
                    - text: 先选链接数 +1 的 Hopf，再选无链接环；整数系数相对首选零标架。
                  - button "在工作台载入本例" [ref=e1101] [cursor=pointer]
                  - list [ref=e1105]:
                    - listitem [ref=e1106]:
                      - heading "Hopf (2,2)" [level=4] [ref=e1107]
                      - paragraph [ref=e1108]: 四步整数变换给 diag(1,3)，所以没有自由部分，唯一非平凡因子为 ℤ/3。
                      - generic [ref=e1111]:
                        - math [ref=e1113]:
                          - generic [ref=e1115]:
                            - generic [ref=e1116]:
                              - generic [ref=e1117]: (
                              - generic [ref=e1118]:
                                - generic [ref=e1119]:
                                  - generic [ref=e1120]: "2"
                                  - generic [ref=e1123]: "1"
                                - generic [ref=e1126]:
                                  - generic [ref=e1127]: "1"
                                  - generic [ref=e1130]: "2"
                              - generic [ref=e1133]: )
                            - generic [ref=e1134]: ∼
                            - generic [ref=e1135]: diag
                            - generic: ⁡
                            - generic [ref=e1136]: (
                            - generic [ref=e1137]: "1"
                            - generic [ref=e1138]: ","
                            - generic [ref=e1139]: "3"
                            - generic [ref=e1140]: )
                        - generic [aria-hidden] [ref=e1141]:
                          - generic [ref=e1142]:
                            - generic [ref=e1143]:
                              - generic [ref=e1144]: (
                              - generic [ref=e1146]:
                                - generic [ref=e1150]:
                                  - generic [ref=e1151]: "2"
                                  - generic [ref=e1152]: "1"
                                - generic [ref=e1159]:
                                  - generic [ref=e1160]: "1"
                                  - generic [ref=e1161]: "2"
                              - generic [ref=e1165]: )
                            - text: ∼
                          - generic [ref=e1166]:
                            - generic [ref=e1167]: diag
                            - text: (1, 3)
                    - listitem [ref=e1168]:
                      - heading "Hopf (1,1)" [level=4] [ref=e1169]
                      - paragraph [ref=e1170]: 第二行减第一行，再第二列减第一列，得到 diag(1,0)。一个零因子留下一个自由生成元。
                      - generic [ref=e1173]:
                        - math [ref=e1175]:
                          - generic [ref=e1177]:
                            - generic [ref=e1178]:
                              - generic [ref=e1179]: (
                              - generic [ref=e1180]:
                                - generic [ref=e1181]:
                                  - generic [ref=e1182]: "1"
                                  - generic [ref=e1185]: "1"
                                - generic [ref=e1188]:
                                  - generic [ref=e1189]: "1"
                                  - generic [ref=e1192]: "1"
                              - generic [ref=e1195]: )
                            - generic [ref=e1196]: ∼
                            - generic [ref=e1197]: diag
                            - generic: ⁡
                            - generic [ref=e1198]: (
                            - generic [ref=e1199]: "1"
                            - generic [ref=e1200]: ","
                            - generic [ref=e1201]: "0"
                            - generic [ref=e1202]: )
                            - generic [ref=e1203]: ","
                            - generic [ref=e1204]:
                              - generic [ref=e1205]: H
                              - generic [ref=e1206]: "1"
                            - generic [ref=e1207]: ≅
                            - generic [ref=e1208]: Z
                        - generic [aria-hidden] [ref=e1209]:
                          - generic [ref=e1210]:
                            - generic [ref=e1211]:
                              - generic [ref=e1212]: (
                              - generic [ref=e1214]:
                                - generic [ref=e1218]:
                                  - generic [ref=e1219]: "1"
                                  - generic [ref=e1220]: "1"
                                - generic [ref=e1227]:
                                  - generic [ref=e1228]: "1"
                                  - generic [ref=e1229]: "1"
                              - generic [ref=e1233]: )
                            - text: ∼
                          - generic [ref=e1234]:
                            - generic [ref=e1235]: diag
                            - text: (1, 0),
                            - generic [ref=e1236]:
                              - text: H
                              - generic [ref=e1237]: "1"
                            - text: ≅
                          - generic [ref=e1245]: Z
                    - listitem [ref=e1246]:
                      - heading "无链接环 (0,4)" [level=4] [ref=e1247]
                      - paragraph [ref=e1248]: 没有非对角链接项。标准形为 diag(4,0)，所以结果同时含自由和有限部分。
                      - generic [ref=e1251]:
                        - math [ref=e1253]:
                          - generic [ref=e1255]:
                            - generic [ref=e1256]: diag
                            - generic: ⁡
                            - generic [ref=e1257]: (
                            - generic [ref=e1258]: "0"
                            - generic [ref=e1259]: ","
                            - generic [ref=e1260]: "4"
                            - generic [ref=e1261]: )
                            - generic [ref=e1262]: ∼
                            - generic [ref=e1263]: diag
                            - generic: ⁡
                            - generic [ref=e1264]: (
                            - generic [ref=e1265]: "4"
                            - generic [ref=e1266]: ","
                            - generic [ref=e1267]: "0"
                            - generic [ref=e1268]: )
                            - generic [ref=e1269]: ","
                            - generic [ref=e1270]:
                              - generic [ref=e1271]: H
                              - generic [ref=e1272]: "1"
                            - generic [ref=e1273]: ≅
                            - generic [ref=e1274]: Z
                            - generic [ref=e1275]: ⊕
                            - generic [ref=e1276]: Z
                            - generic [ref=e1277]: /
                            - generic [ref=e1278]: "4"
                        - generic [aria-hidden] [ref=e1279]:
                          - generic [ref=e1280]:
                            - generic [ref=e1281]: diag
                            - text: (0, 4) ∼
                          - generic [ref=e1282]:
                            - generic [ref=e1283]: diag
                            - text: (4, 0),
                            - generic [ref=e1284]:
                              - text: H
                              - generic [ref=e1285]: "1"
                            - text: ≅
                          - generic [ref=e1293]: Z ⊕
                          - generic [ref=e1294]: Z/4
                    - listitem [ref=e1295]:
                      - heading "无链接环 (2,4)" [level=4] [ref=e1296]
                      - paragraph [ref=e1297]: 已经满足 2整除4，故 Smith 因子是2、4，而不是1、8。
                      - generic [ref=e1300]:
                        - math [ref=e1302]:
                          - generic [ref=e1304]:
                            - generic [ref=e1305]:
                              - generic [ref=e1306]: H
                              - generic [ref=e1307]: "1"
                            - generic [ref=e1308]: ≅
                            - generic [ref=e1309]: Z
                            - generic [ref=e1310]: /
                            - generic [ref=e1311]: "2"
                            - generic [ref=e1312]: ⊕
                            - generic [ref=e1313]: Z
                            - generic [ref=e1314]: /
                            - generic [ref=e1315]: "4"
                        - generic [aria-hidden] [ref=e1316]:
                          - generic [ref=e1317]:
                            - generic [ref=e1318]:
                              - text: H
                              - generic [ref=e1319]: "1"
                            - text: ≅
                          - generic [ref=e1327]: Z/2 ⊕
                          - generic [ref=e1328]: Z/4
                    - listitem [ref=e1329]:
                      - heading "观察柄滑动的矩阵影子" [level=4] [ref=e1330]
                      - paragraph [ref=e1331]: 对 Hopf (2,2) 用 e₂↦e₁+e₂ 得 [[2,3],[3,6]]；检查它仍有 Smith 因子1、3。
                      - generic [ref=e1334]:
                        - math [ref=e1336]:
                          - generic [ref=e1338]:
                            - generic [ref=e1339]:
                              - generic [ref=e1340]: P
                              - generic [ref=e1341]: T
                            - generic [ref=e1342]: A
                            - generic [ref=e1343]: P
                            - generic [ref=e1344]: =
                            - generic [ref=e1345]:
                              - generic [ref=e1346]: (
                              - generic [ref=e1347]:
                                - generic [ref=e1348]:
                                  - generic [ref=e1349]: "2"
                                  - generic [ref=e1352]: "3"
                                - generic [ref=e1355]:
                                  - generic [ref=e1356]: "3"
                                  - generic [ref=e1359]: "6"
                              - generic [ref=e1362]: )
                        - generic [aria-hidden] [ref=e1363]:
                          - generic [ref=e1364]:
                            - generic [ref=e1365]:
                              - text: P
                              - generic [ref=e1366]: T
                            - text: AP =
                          - generic [ref=e1372]:
                            - generic [ref=e1373]: (
                            - generic [ref=e1375]:
                              - generic [ref=e1379]:
                                - generic [ref=e1380]: "2"
                                - generic [ref=e1381]: "3"
                              - generic [ref=e1388]:
                                - generic [ref=e1389]: "3"
                                - generic [ref=e1390]: "6"
                            - generic [ref=e1394]: )
                  - paragraph [ref=e1395]:
                    - strong [ref=e1396]: 算到这里，你应能解释：
                    - text: 矩阵实验既显示算出的群，也保留整数变换作为计算凭据；几何结论始终保留其额外前提。
                - complementary "易错与边界" [ref=e1397]:
                  - heading "留意这个边界" [level=3] [ref=e1398]
                  - paragraph [ref=e1399]: 本轮不实现一般 Kirby 图自动判定；矩阵层的可逆变换、同调同构和几何同胚是三个不同的结论。
                - region "本节练习与提示" [ref=e1400]:
                  - generic [ref=e1401]:
                    - generic [ref=e1402]: 自己试
                    - heading "把这一步算明白" [level=3] [ref=e1403]
                  - article [ref=e1404]:
                    - paragraph [ref=e1405]:
                      - strong [ref=e1406]: 练习 1
                      - text: 整数标架为0的单个平凡结，其矩阵与 H₁ 是什么？
                    - group [ref=e1407]:
                      - generic "先看提示" [ref=e1408] [cursor=pointer]
                    - group [ref=e1409]:
                      - generic "核对答案与理由" [ref=e1410] [cursor=pointer]
                  - article [ref=e1411]:
                    - paragraph [ref=e1412]:
                      - strong [ref=e1413]: 练习 2
                      - text: A=diag(2,2) 与 diag(1,4) 的余核是否同构？
                    - group [ref=e1414]:
                      - generic "先看提示" [ref=e1415] [cursor=pointer]
                    - group [ref=e1416]:
                      - generic "核对答案与理由" [ref=e1417] [cursor=pointer]
                  - article [ref=e1418]:
                    - paragraph [ref=e1419]:
                      - strong [ref=e1420]: 练习 3
                      - text: 对 [[a,b],[b,c]] 做 e₂↦e₁+e₂，为什么第二个新自交数是 a+2b+c？
                    - group [ref=e1421]:
                      - generic "先看提示" [ref=e1422] [cursor=pointer]
                    - group [ref=e1423]:
                      - generic "核对答案与理由" [ref=e1424] [cursor=pointer]
                  - article [ref=e1425]:
                    - paragraph [ref=e1426]:
                      - strong [ref=e1427]: 练习 4
                      - text: 两个 Kirby 图有相同 Smith 因子，能否直接判它们表示同一三维流形？
                    - group [ref=e1428]:
                      - generic "先看提示" [ref=e1429] [cursor=pointer]
                    - group [ref=e1430]:
                      - generic "核对答案与理由" [ref=e1431] [cursor=pointer]
                - region "本节原文出处" [ref=e1432]:
                  - heading "这一节读过哪些原文" [level=3] [ref=e1433]
                  - generic "本段文献依据" [ref=e1436]:
                    - group [ref=e1437]:
                      - 'generic "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries) §1.1.4，Lemma 1.5 及证明，pp.3–4" [ref=e1438] [cursor=pointer]':
                        - text: "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries)"
                        - generic [ref=e1439]: §1.1.4，Lemma 1.5 及证明，pp.3–4
                    - group [ref=e1440]:
                      - 'generic "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries) §1.1.5，p.4" [ref=e1441] [cursor=pointer]':
                        - text: "来源 3-Manifolds — Chapter 6: Floer Theories (classical preliminaries)"
                        - generic [ref=e1442]: §1.1.5，p.4
                    - group [ref=e1443]:
                      - generic "来源 An Introduction to Geometric Topology — Version 4 §11.2.3，pp.348–349；§11.3.1，Proposition 11.3.1、Corollary 11.3.2，p.355" [ref=e1444] [cursor=pointer]:
                        - text: 来源 An Introduction to Geometric Topology — Version 4
                        - generic [ref=e1445]: §11.2.3，pp.348–349；§11.3.1，Proposition 11.3.1、Corollary 11.3.2，p.355
                    - group [ref=e1446]:
                      - generic "来源 An Introduction to Geometric Topology — Version 4 §11.3.5，Theorem 11.3.15 及证明，pp.359–360" [ref=e1447] [cursor=pointer]:
                        - text: 来源 An Introduction to Geometric Topology — Version 4
                        - generic [ref=e1448]: §11.3.5，Theorem 11.3.15 及证明，pp.359–360
                    - group [ref=e1449]:
                      - 'generic "来源 SageMath Reference Manual — Integer matrices: smith_form Matrix_integer_dense.smith_form()，方法说明与 3×3 示例" [ref=e1450] [cursor=pointer]':
                        - text: "来源 SageMath Reference Manual — Integer matrices: smith_form"
                        - generic [ref=e1451]: Matrix_integer_dense.smith_form()，方法说明与 3×3 示例
              - navigation "小节翻页" [ref=e1452]:
                - button "上一节" [ref=e1453] [cursor=pointer]
                - button "下一节" [disabled] [ref=e1456]
        - generic [ref=e1459]:
          - progressbar "正文滚动位置" [ref=e1460]
          - generic [ref=e1462]: 正文位置 34%
          - button "返回顶部" [ref=e1463] [cursor=pointer]
```

# Test source

```ts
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
  212 |   await expect.poll(() => reader.evaluate((element, target) => Math.abs(element.scrollTop - target), before.top)).toBeLessThan(Math.max(2, before.height / 25));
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
> 235 |   await expect.poll(() => reader.evaluate((element, target) => Math.abs(element.scrollTop - target), before.top)).toBeLessThan(Math.max(2, before.height / 25));
      |                                                                                                                   ^ Error: expect(received).toBeLessThan(expected)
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