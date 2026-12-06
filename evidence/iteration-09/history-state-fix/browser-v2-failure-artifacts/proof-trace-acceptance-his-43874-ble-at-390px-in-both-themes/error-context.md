# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: proof-trace-acceptance.spec.ts >> history has exact substitutions and primary locators, and five proof pages remain usable at 390px in both themes
- Location: tests/e2e/proof-trace-acceptance.spec.ts:107:1

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('.proof-scope')
Expected substring: "Iteration08加入的 A 级声明"
Error: strict mode violation: locator('.proof-scope') resolved to 2 elements:
    1) <p class="proof-scope">Iteration08加入的 A 级声明只证明“给定正负卷曲律时的归一化抵消”。本节点的一般 Λ …</p> aka getByText('Iteration08加入的 A')
    2) <p class="proof-scope">一般存在唯一性、RII/RIII及几何卷曲律引用1990年原文。kauffman-ri-norma…</p> aka getByText('一般存在唯一性、RII/RIII及几何卷曲律引用1990')

Call log:
  - Expect "toContainText" locator('.proof-scope') with timeout 5000ms
  - waiting for locator('.proof-scope')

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
      - button "图与几何" [ref=e18] [cursor=pointer]
      - button "知识图谱" [ref=e19] [cursor=pointer]
      - button "不变量脉络" [ref=e20] [cursor=pointer]
      - button "文献图书馆" [ref=e21] [cursor=pointer]
    - generic [ref=e22]:
      - button "导入工作文件" [ref=e23] [cursor=pointer]
      - button "导出当前闭辫" [ref=e27] [cursor=pointer]
      - button "显示设置" [ref=e32] [cursor=pointer]
      - button "切换深色主题" [ref=e36] [cursor=pointer]
  - main [ref=e40]:
    - region "知识阅读工作区" [ref=e41]:
      - generic [ref=e42]:
        - generic [ref=e43]:
          - generic [ref=e44]:
            - button "展开知识目录" [ref=e45] [cursor=pointer]
            - generic [ref=e49]:
              - generic [ref=e50]: 知识阅读
              - strong [ref=e51]: 查定理
          - generic [ref=e52]:
            - button "展开纽结库" [ref=e53] [cursor=pointer]:
              - strong [ref=e54]: 三叶结
            - button "本页目录" [ref=e57] [cursor=pointer]
        - region "知识正文" [active] [ref=e59]:
          - generic "知识图谱" [ref=e61]:
            - article [ref=e63]:
              - link "条目链接" [ref=e64] [cursor=pointer]:
                - /url: "#knowledge/kauffman-two"
              - generic [ref=e65]: 定义 · 多项式
              - heading "二元 Kauffman 多项式" [level=2] [ref=e68]
              - paragraph [ref=e69]: Two-variable Kauffman polynomial
              - paragraph [ref=e70]:
                - link "不变量脉络 · 同一张三叶图的Alexander、Jones与二元Kauffman" [ref=e71] [cursor=pointer]:
                  - /url: "#invariants"
              - generic [ref=e72]:
                - link "条件 RI 系数命题 · A · 完整双重证明" [ref=e73] [cursor=pointer]:
                  - /url: "#theorem/kauffman-ri-normalization"
                - link "全库覆盖情况" [ref=e74] [cursor=pointer]:
                  - /url: "#proofs"
              - paragraph [ref=e75]: Iteration08加入的 A 级声明只证明“给定正负卷曲律时的归一化抵消”。本节点的一般 Λ 存在唯一性仍依赖所列文献，未在 Lean 中完整形式化。
              - generic [ref=e76]:
                - generic [ref=e77]: 命题与适用条件
                - paragraph [ref=e78]:
                  - text: 先取正则同痕不变量
                  - generic [ref=e80]:
                    - math [ref=e82]:
                      - generic [ref=e84]:
                        - generic [ref=e85]: Λ
                        - generic [ref=e86]: (
                        - generic [ref=e87]: a
                        - generic [ref=e88]: ","
                        - generic [ref=e89]: z
                        - generic [ref=e90]: )
                    - generic [ref=e92]: Λ(a, z)
                  - text: ，规定圆的值为 1、两个方向卷曲的因子互逆，使用未定向的四图 skein 关系。再乘 writhe 对应的
                  - generic [ref=e94]:
                    - math [ref=e96]:
                      - generic [ref=e97]: a
                    - generic [ref=e101]: a
                  - text: 因子得到环境同痕不变量。以下是原始 Kauffman 的和式约定。
              - generic [ref=e104]:
                - math [ref=e106]:
                  - generic [ref=e108]:
                    - generic [ref=e109]:
                      - generic [ref=e110]: Λ
                      - generic [ref=e111]: +
                    - generic [ref=e112]: +
                    - generic [ref=e113]:
                      - generic [ref=e114]: Λ
                      - generic [ref=e115]: −
                    - generic [ref=e116]: =
                    - generic [ref=e117]: z
                    - generic [ref=e118]: (
                    - generic [ref=e119]:
                      - generic [ref=e120]: Λ
                      - generic [ref=e121]: "0"
                    - generic [ref=e122]: +
                    - generic [ref=e123]:
                      - generic [ref=e124]: Λ
                      - generic [ref=e125]: ∞
                    - generic [ref=e126]: )
                    - generic [ref=e127]: ","
                    - generic [ref=e128]:
                      - generic [ref=e129]: F
                      - generic [ref=e130]: D
                    - generic [ref=e131]: =
                    - generic [ref=e132]:
                      - generic [ref=e133]: a
                      - generic [ref=e134]:
                        - generic [ref=e135]: −
                        - generic [ref=e136]: w
                        - generic [ref=e137]: (
                        - generic [ref=e138]: D
                        - generic [ref=e139]: )
                    - generic [ref=e140]:
                      - generic [ref=e141]: Λ
                      - generic [ref=e142]: D
                - generic [aria-hidden] [ref=e143]:
                  - generic [ref=e144]:
                    - generic [ref=e145]:
                      - text: Λ
                      - generic [ref=e146]: +
                    - text: +
                  - generic [ref=e154]:
                    - generic [ref=e155]:
                      - text: Λ
                      - generic [ref=e156]: −
                    - text: =
                  - generic [ref=e164]:
                    - text: z(
                    - generic [ref=e165]:
                      - text: Λ
                      - generic [ref=e166]: "0"
                    - text: +
                  - generic [ref=e174]:
                    - generic [ref=e175]:
                      - text: Λ
                      - generic [ref=e176]: ∞
                    - text: ),
                    - generic [ref=e184]:
                      - text: F
                      - generic [ref=e185]: D
                    - text: =
                  - generic [ref=e193]:
                    - generic [ref=e194]:
                      - text: a
                      - generic [ref=e195]: −w(D)
                    - generic [ref=e201]:
                      - text: Λ
                      - generic [ref=e202]: D
              - generic "条目段落" [ref=e210]:
                - button "跳到推导" [ref=e211] [cursor=pointer]
                - button "跳到用途" [ref=e212] [cursor=pointer]
              - region "图示与直观" [ref=e213]:
                - heading "图示与直观" [level=3] [ref=e214]
                - figure "数学图解" [ref=e215]:
                  - generic [ref=e216]:
                    - generic [ref=e217]:
                      - strong [ref=e218]: 一处交叉
                      - img "一处交叉" [ref=e219]
                      - paragraph [ref=e226]:
                        - text: 局部值
                        - generic [ref=e228]:
                          - math [ref=e230]:
                            - generic [ref=e233]:
                              - generic [ref=e234]: Λ
                              - generic [ref=e235]: +
                          - generic [ref=e238]:
                            - text: Λ
                            - generic [ref=e239]: +
                        - text: ；加号用于区分这对交叉图。
                    - generic [ref=e247]:
                      - strong [ref=e248]: 交换上下穿
                      - img "交换上下穿" [ref=e249]
                      - paragraph [ref=e256]:
                        - text: 局部值
                        - generic [ref=e258]:
                          - math [ref=e260]:
                            - generic [ref=e263]:
                              - generic [ref=e264]: Λ
                              - generic [ref=e265]: −
                          - generic [ref=e268]:
                            - text: Λ
                            - generic [ref=e269]: −
                        - text: ；四端和窗外保持相同。
                    - generic [ref=e277]:
                      - strong [ref=e278]: 上下帽杯
                      - img "上下帽杯" [ref=e279]
                      - paragraph [ref=e289]:
                        - text: 本轮记为
                        - generic [ref=e291]:
                          - math [ref=e293]:
                            - generic [ref=e296]:
                              - generic [ref=e297]: Λ
                              - generic [ref=e298]: "0"
                          - generic [ref=e301]:
                            - text: Λ
                            - generic [ref=e302]: "0"
                        - text: ，对应
                        - generic [ref=e311]:
                          - math [ref=e313]:
                            - generic [ref=e315]:
                              - generic [ref=e316]: (
                              - generic [ref=e317]: "0"
                              - generic [ref=e318]: ","
                              - generic [ref=e319]: "1"
                              - generic [ref=e320]: )
                              - generic [ref=e321]: ","
                              - generic [ref=e322]: (
                              - generic [ref=e323]: "2"
                              - generic [ref=e324]: ","
                              - generic [ref=e325]: "3"
                              - generic [ref=e326]: )
                          - generic [ref=e328]: (0, 1), (2, 3)
                        - text: 。
                    - generic [ref=e329]:
                      - strong [ref=e330]: 左右贯通
                      - img "左右贯通" [ref=e331]
                      - paragraph [ref=e341]:
                        - text: 本轮记为
                        - generic [ref=e343]:
                          - math [ref=e345]:
                            - generic [ref=e348]:
                              - generic [ref=e349]: Λ
                              - generic [ref=e350]: ∞
                          - generic [ref=e353]:
                            - text: Λ
                            - generic [ref=e354]: ∞
                        - text: ，对应
                        - generic [ref=e363]:
                          - math [ref=e365]:
                            - generic [ref=e367]:
                              - generic [ref=e368]: (
                              - generic [ref=e369]: "0"
                              - generic [ref=e370]: ","
                              - generic [ref=e371]: "3"
                              - generic [ref=e372]: )
                              - generic [ref=e373]: ","
                              - generic [ref=e374]: (
                              - generic [ref=e375]: "1"
                              - generic [ref=e376]: ","
                              - generic [ref=e377]: "2"
                              - generic [ref=e378]: )
                          - generic [ref=e380]: (0, 3), (1, 2)
                        - text: 。
                  - generic [ref=e381]:
                    - text: 原始和式的四幅未定向局部图共用窗外：交换上下穿的两个值相加，等于两种相邻平滑值之和乘
                    - generic [ref=e383]:
                      - math [ref=e385]:
                        - generic [ref=e386]: z
                      - generic [ref=e390]: z
                    - text: 。下列示意只展示局部；完整固定闭合与圈数见“不变量对照”。
                - paragraph [ref=e391]: 旋转局部十字会给出两种交叉与两种平滑。关系在交叉对之间保留第二个参数，形成独立于单变量 bracket 的理论。Dubrovnik 使用差式 skein 与交叉／平滑配对及变量转换约定。
              - region "定义与推导" [ref=e392]:
                - heading "定义与构造" [level=3] [ref=e393]
                - paragraph [ref=e394]: 一般存在唯一性、RII/RIII及几何卷曲律引用1990年原文。kauffman-ri-normalization仅形式化交换环中单位a、整数w以及显式正负卷曲等式所蕴含的归一化不变。没有通用二元求值器，没有从当前F到Alexander的一般特化，也没有把固定三叶参考公式当作当前任意图计算。
                - list [ref=e395]:
                  - listitem [ref=e396]:
                    - heading "给出原始和式及系数环" [level=5] [ref=e397]
                    - paragraph [ref=e398]:
                      - text: 对非空未定向链环图赋值于
                      - generic [ref=e400]:
                        - math [ref=e402]:
                          - generic [ref=e404]:
                            - generic [ref=e405]: Z
                            - generic [ref=e406]: "["
                            - generic [ref=e407]:
                              - generic [ref=e408]: a
                              - generic [ref=e409]:
                                - generic [ref=e410]: ±
                                - generic [ref=e411]: "1"
                            - generic [ref=e412]: ","
                            - generic [ref=e413]:
                              - generic [ref=e414]: z
                              - generic [ref=e415]:
                                - generic [ref=e416]: ±
                                - generic [ref=e417]: "1"
                            - generic [ref=e418]: "]"
                        - generic [ref=e420]:
                          - text: Z[
                          - generic [ref=e421]:
                            - text: a
                            - generic [ref=e422]: ±1
                          - text: ","
                          - generic [ref=e428]:
                            - text: z
                            - generic [ref=e429]: ±1
                          - text: "]"
                      - text: ，单圆取1。四图仅在同一圆盘内不同，窗外完全相同；两个交叉交换上下穿，另两图是相邻平滑。
                    - generic [ref=e437]:
                      - math [ref=e439]:
                        - generic [ref=e441]:
                          - generic [ref=e442]:
                            - generic [ref=e443]: Λ
                            - generic [ref=e444]: +
                          - generic [ref=e445]: +
                          - generic [ref=e446]:
                            - generic [ref=e447]: Λ
                            - generic [ref=e448]: −
                          - generic [ref=e449]: =
                          - generic [ref=e450]: z
                          - generic [ref=e451]: (
                          - generic [ref=e452]:
                            - generic [ref=e453]: Λ
                            - generic [ref=e454]: "0"
                          - generic [ref=e455]: +
                          - generic [ref=e456]:
                            - generic [ref=e457]: Λ
                            - generic [ref=e458]: ∞
                          - generic [ref=e459]: )
                      - generic [aria-hidden] [ref=e460]:
                        - generic [ref=e461]:
                          - generic [ref=e462]:
                            - text: Λ
                            - generic [ref=e463]: +
                          - text: +
                        - generic [ref=e471]:
                          - generic [ref=e472]:
                            - text: Λ
                            - generic [ref=e473]: −
                          - text: =
                        - generic [ref=e481]:
                          - text: z(
                          - generic [ref=e482]:
                            - text: Λ
                            - generic [ref=e483]: "0"
                          - text: +
                        - generic [ref=e491]:
                          - generic [ref=e492]:
                            - text: Λ
                            - generic [ref=e493]: ∞
                          - text: )
                    - generic "本段文献依据" [ref=e501]:
                      - group [ref=e502]:
                        - generic "来源 New Invariants in the Theory of Knots §V，印刷pp.220–223（作者Bracket.pdf第27–30页），尤其p.222" [ref=e503] [cursor=pointer]:
                          - text: 来源 New Invariants in the Theory of Knots
                          - generic [ref=e504]: §V，印刷pp.220–223（作者Bracket.pdf第27–30页），尤其p.222
                      - group [ref=e505]:
                        - generic "来源 An Invariant of Regular Isotopy Definition 2.2、Theorem 2.3，p.421；Definition 2.4、Proposition 2.5，p.422；§VI，pp.452–465" [ref=e506] [cursor=pointer]:
                          - text: 来源 An Invariant of Regular Isotopy
                          - generic [ref=e507]: Definition 2.2、Theorem 2.3，p.421；Definition 2.4、Proposition 2.5，p.422；§VI，pp.452–465
                  - listitem [ref=e508]:
                    - heading "一般存在唯一性在原文哪里证明" [level=5] [ref=e509]
                    - paragraph [ref=e510]: 1990年Definition 2.2与Theorem 2.3在p.421列规则并陈述唯一正则同痕不变量；§VI pp.452–465通过下降图归纳，验证选择独立、skein以及RII/RIII。1988年Monthly §V是同一原始和式构造的介绍，不能把后来论文的收稿年冒充发表年。
                    - generic "本段文献依据" [ref=e511]:
                      - group [ref=e512]:
                        - generic "来源 An Invariant of Regular Isotopy Definition 2.2、Theorem 2.3，p.421；Definition 2.4、Proposition 2.5，p.422；§VI，pp.452–465" [ref=e513] [cursor=pointer]:
                          - text: 来源 An Invariant of Regular Isotopy
                          - generic [ref=e514]: Definition 2.2、Theorem 2.3，p.421；Definition 2.4、Proposition 2.5，p.422；§VI，pp.452–465
                      - group [ref=e515]:
                        - generic "来源 New Invariants in the Theory of Knots §V，印刷pp.220–223（作者Bracket.pdf第27–30页），尤其p.222" [ref=e516] [cursor=pointer]:
                          - text: 来源 New Invariants in the Theory of Knots
                          - generic [ref=e517]: §V，印刷pp.220–223（作者Bracket.pdf第27–30页），尤其p.222
                  - listitem [ref=e518]:
                    - heading "正负卷曲分别校正" [level=5] [ref=e519]
                    - paragraph [ref=e520]:
                      - text: 采用正卷曲乘
                      - generic [ref=e522]:
                        - math [ref=e524]:
                          - generic [ref=e525]: a
                        - generic [ref=e529]: a
                      - text: 、负卷曲乘
                      - generic [ref=e531]:
                        - math [ref=e533]:
                          - generic [ref=e536]:
                            - generic [ref=e537]: a
                            - generic [ref=e538]:
                              - generic [ref=e539]: −
                              - generic [ref=e540]: "1"
                        - generic [ref=e543]:
                          - text: a
                          - generic [ref=e544]: −1
                      - text: 。先忘掉方向求
                      - generic [ref=e551]:
                        - math [ref=e553]:
                          - generic [ref=e554]: Λ
                        - generic [ref=e558]: Λ
                      - text: ，再由同一有向图求
                      - generic [ref=e560]:
                        - math [ref=e562]:
                          - generic [ref=e563]: w
                        - generic [ref=e567]: w
                      - text: 并令
                      - generic [ref=e569]:
                        - math [ref=e571]:
                          - generic [ref=e573]:
                            - generic [ref=e574]: F
                            - generic [ref=e575]: =
                            - generic [ref=e576]:
                              - generic [ref=e577]: a
                              - generic [ref=e578]:
                                - generic [ref=e579]: −
                                - generic [ref=e580]: w
                            - generic [ref=e581]: Λ
                        - generic [aria-hidden] [ref=e582]:
                          - generic [ref=e583]: F =
                          - generic [ref=e584]:
                            - generic [ref=e585]:
                              - text: a
                              - generic [ref=e586]: −w
                            - text: Λ
                      - text: 。正卷曲给
                      - generic [ref=e593]:
                        - math [ref=e595]:
                          - generic [ref=e597]:
                            - generic [ref=e598]:
                              - generic [ref=e599]: a
                              - generic [ref=e600]:
                                - generic [ref=e601]: −
                                - generic [ref=e602]: (
                                - generic [ref=e603]: w
                                - generic [ref=e604]: +
                                - generic [ref=e605]: "1"
                                - generic [ref=e606]: )
                            - generic [ref=e607]: a
                            - generic [ref=e608]: Λ
                            - generic [ref=e609]: =
                            - generic [ref=e610]:
                              - generic [ref=e611]: a
                              - generic [ref=e612]:
                                - generic [ref=e613]: −
                                - generic [ref=e614]: w
                            - generic [ref=e615]: Λ
                        - generic [aria-hidden] [ref=e616]:
                          - generic [ref=e617]:
                            - generic [ref=e618]:
                              - text: a
                              - generic [ref=e619]: −(w+1)
                            - text: aΛ =
                          - generic [ref=e625]:
                            - generic [ref=e626]:
                              - text: a
                              - generic [ref=e627]: −w
                            - text: Λ
                      - text: ；负卷曲给
                      - generic [ref=e634]:
                        - math [ref=e636]:
                          - generic [ref=e638]:
                            - generic [ref=e639]:
                              - generic [ref=e640]: a
                              - generic [ref=e641]:
                                - generic [ref=e642]: −
                                - generic [ref=e643]: (
                                - generic [ref=e644]: w
                                - generic [ref=e645]: −
                                - generic [ref=e646]: "1"
                                - generic [ref=e647]: )
                            - generic [ref=e648]:
                              - generic [ref=e649]: a
                              - generic [ref=e650]:
                                - generic [ref=e651]: −
                                - generic [ref=e652]: "1"
                            - generic [ref=e653]: Λ
                            - generic [ref=e654]: =
                            - generic [ref=e655]:
                              - generic [ref=e656]: a
                              - generic [ref=e657]:
                                - generic [ref=e658]: −
                                - generic [ref=e659]: w
                            - generic [ref=e660]: Λ
                        - generic [aria-hidden] [ref=e661]:
                          - generic [ref=e662]:
                            - generic [ref=e663]:
                              - text: a
                              - generic [ref=e664]: −(w−1)
                            - generic [ref=e670]:
                              - text: a
                              - generic [ref=e671]: −1
                            - text: Λ =
                          - generic [ref=e677]:
                            - generic [ref=e678]:
                              - text: a
                              - generic [ref=e679]: −w
                            - text: Λ
                      - text: 。新增Lean检查这两个有明确卷曲前提的代数命题，不证明几何前提本身。
                    - generic [ref=e687]:
                      - math [ref=e689]:
                        - generic [ref=e691]:
                          - generic [ref=e692]:
                            - generic [ref=e693]: F
                            - generic [ref=e694]: D
                          - generic [ref=e695]: (
                          - generic [ref=e696]: a
                          - generic [ref=e697]: ","
                          - generic [ref=e698]: z
                          - generic [ref=e699]: )
                          - generic [ref=e700]: =
                          - generic [ref=e701]:
                            - generic [ref=e702]: a
                            - generic [ref=e703]:
                              - generic [ref=e704]: −
                              - generic [ref=e705]: w
                              - generic [ref=e706]: (
                              - generic [ref=e707]: D
                              - generic [ref=e708]: )
                          - generic [ref=e709]:
                            - generic [ref=e710]: Λ
                            - generic [ref=e711]: D
                          - generic [ref=e712]: (
                          - generic [ref=e713]: a
                          - generic [ref=e714]: ","
                          - generic [ref=e715]: z
                          - generic [ref=e716]: )
                      - generic [aria-hidden] [ref=e717]:
                        - generic [ref=e718]:
                          - generic [ref=e719]:
                            - text: F
                            - generic [ref=e720]: D
                          - text: (a, z) =
                        - generic [ref=e728]:
                          - generic [ref=e729]:
                            - text: a
                            - generic [ref=e730]: −w(D)
                          - generic [ref=e736]:
                            - text: Λ
                            - generic [ref=e737]: D
                          - text: (a, z)
                    - button "查依据 · 交叉符号和" [ref=e745] [cursor=pointer]
                    - generic "本段文献依据" [ref=e746]:
                      - group [ref=e747]:
                        - generic "来源 An Invariant of Regular Isotopy Definition 2.2、Theorem 2.3，p.421；Definition 2.4、Proposition 2.5，p.422；§VI，pp.452–465" [ref=e748] [cursor=pointer]:
                          - text: 来源 An Invariant of Regular Isotopy
                          - generic [ref=e749]: Definition 2.2、Theorem 2.3，p.421；Definition 2.4、Proposition 2.5，p.422；§VI，pp.452–465
                  - listitem [ref=e750]:
                    - heading "单圆、正卷曲圆、负卷曲圆" [level=5] [ref=e751]
                    - paragraph [ref=e752]:
                      - text: 单圆
                      - generic [ref=e754]:
                        - math [ref=e756]:
                          - generic [ref=e758]:
                            - generic [ref=e759]: w
                            - generic [ref=e760]: =
                            - generic [ref=e761]: "0"
                            - generic [ref=e762]: ","
                            - generic [ref=e763]: Λ
                            - generic [ref=e764]: =
                            - generic [ref=e765]: "1"
                        - generic [aria-hidden] [ref=e766]:
                          - generic [ref=e767]: w =
                          - generic [ref=e768]: 0, Λ =
                          - generic [ref=e769]: "1"
                      - text: ，所以
                      - generic [ref=e771]:
                        - math [ref=e773]:
                          - generic [ref=e775]:
                            - generic [ref=e776]: F
                            - generic [ref=e777]: =
                            - generic [ref=e778]: "1"
                        - generic [aria-hidden] [ref=e779]:
                          - generic [ref=e780]: F =
                          - generic [ref=e781]: "1"
                      - text: 。添正卷曲后
                      - generic [ref=e783]:
                        - math [ref=e785]:
                          - generic [ref=e787]:
                            - generic [ref=e788]: w
                            - generic [ref=e789]: =
                            - generic [ref=e790]: "1"
                            - generic [ref=e791]: ","
                            - generic [ref=e792]: Λ
                            - generic [ref=e793]: =
                            - generic [ref=e794]: a
                        - generic [aria-hidden] [ref=e795]:
                          - generic [ref=e796]: w =
                          - generic [ref=e797]: 1, Λ =
                          - generic [ref=e798]: a
                      - text: ，归一化为
                      - generic [ref=e800]:
                        - math [ref=e802]:
                          - generic [ref=e804]:
                            - generic [ref=e805]:
                              - generic [ref=e806]: a
                              - generic [ref=e807]:
                                - generic [ref=e808]: −
                                - generic [ref=e809]: "1"
                            - generic [ref=e810]: a
                            - generic [ref=e811]: =
                            - generic [ref=e812]: "1"
                        - generic [aria-hidden] [ref=e813]:
                          - generic [ref=e814]:
                            - generic [ref=e815]:
                              - text: a
                              - generic [ref=e816]: −1
                            - text: a =
                          - generic [ref=e822]: "1"
                      - text: ；添负卷曲后
                      - generic [ref=e824]:
                        - math [ref=e826]:
                          - generic [ref=e828]:
                            - generic [ref=e829]: w
                            - generic [ref=e830]: =
                            - generic [ref=e831]: −
                            - generic [ref=e832]: "1"
                            - generic [ref=e833]: ","
                            - generic [ref=e834]: Λ
                            - generic [ref=e835]: =
                            - generic [ref=e836]:
                              - generic [ref=e837]: a
                              - generic [ref=e838]:
                                - generic [ref=e839]: −
                                - generic [ref=e840]: "1"
                        - generic [aria-hidden] [ref=e841]:
                          - generic [ref=e842]: w =
                          - generic [ref=e843]: −1, Λ =
                          - generic [ref=e845]:
                            - text: a
                            - generic [ref=e846]: −1
                      - text: ，归一化为
                      - generic [ref=e853]:
                        - math [ref=e855]:
                          - generic [ref=e857]:
                            - generic [ref=e858]: a
                            - generic [ref=e859]:
                              - generic [ref=e860]: a
                              - generic [ref=e861]:
                                - generic [ref=e862]: −
                                - generic [ref=e863]: "1"
                            - generic [ref=e864]: =
                            - generic [ref=e865]: "1"
                        - generic [aria-hidden] [ref=e866]:
                          - generic [ref=e867]:
                            - text: a
                            - generic [ref=e868]:
                              - text: a
                              - generic [ref=e869]: −1
                            - text: =
                          - generic [ref=e875]: "1"
                      - text: 。这些是本地二元演示真实支持的规则运算。
                    - generic "本段文献依据" [ref=e876]:
                      - group [ref=e877]:
                        - generic "来源 An Invariant of Regular Isotopy Definition 2.2、Theorem 2.3，p.421；Definition 2.4、Proposition 2.5，p.422；§VI，pp.452–465" [ref=e878] [cursor=pointer]:
                          - text: 来源 An Invariant of Regular Isotopy
                          - generic [ref=e879]: Definition 2.2、Theorem 2.3，p.421；Definition 2.4、Proposition 2.5，p.422；§VI，pp.452–465
                  - listitem [ref=e880]:
                    - heading "用同一个闭合读额外圈" [level=5] [ref=e881]
                    - paragraph [ref=e882]:
                      - text: 固定闭合使两交叉成为正负卷曲圆、两平滑成为一圈和两圈，故
                      - generic [ref=e884]:
                        - math [ref=e886]:
                          - generic [ref=e888]:
                            - generic [ref=e889]: a
                            - generic [ref=e890]: +
                            - generic [ref=e891]:
                              - generic [ref=e892]: a
                              - generic [ref=e893]:
                                - generic [ref=e894]: −
                                - generic [ref=e895]: "1"
                            - generic [ref=e896]: =
                            - generic [ref=e897]: z
                            - generic [ref=e898]: (
                            - generic [ref=e899]: "1"
                            - generic [ref=e900]: +
                            - generic [ref=e901]:
                              - generic [ref=e902]: δ
                              - generic [ref=e903]: F
                            - generic [ref=e904]: )
                        - generic [aria-hidden] [ref=e905]:
                          - generic [ref=e906]: a +
                          - generic [ref=e907]:
                            - generic [ref=e908]:
                              - text: a
                              - generic [ref=e909]: −1
                            - text: =
                          - generic [ref=e915]: z(1 +
                          - generic [ref=e916]:
                            - generic [ref=e917]:
                              - text: δ
                              - generic [ref=e918]: F
                            - text: )
                      - text: 。解得
                      - generic [ref=e927]:
                        - math [ref=e929]:
                          - generic [ref=e931]:
                            - generic [ref=e932]:
                              - generic [ref=e933]: δ
                              - generic [ref=e934]: F
                            - generic [ref=e935]: =
                            - generic [ref=e936]: (
                            - generic [ref=e937]: a
                            - generic [ref=e938]: +
                            - generic [ref=e939]:
                              - generic [ref=e940]: a
                              - generic [ref=e941]:
                                - generic [ref=e942]: −
                                - generic [ref=e943]: "1"
                            - generic [ref=e944]: )
                            - generic [ref=e945]: /
                            - generic [ref=e946]: z
                            - generic [ref=e947]: −
                            - generic [ref=e948]: "1"
                        - generic [aria-hidden] [ref=e949]:
                          - generic [ref=e950]:
                            - generic [ref=e951]:
                              - text: δ
                              - generic [ref=e952]: F
                            - text: =
                          - generic [ref=e960]: (a +
                          - generic [ref=e961]:
                            - generic [ref=e962]:
                              - text: a
                              - generic [ref=e963]: −1
                            - text: )/z −
                          - generic [ref=e969]: "1"
                      - text: 。Figure 4(1) p.423及原始规则都给减1；p.422末段的加1不相容，已作为来源勘误记录。
                    - generic [ref=e972]:
                      - math [ref=e974]:
                        - generic [ref=e976]:
                          - generic [ref=e977]:
                            - generic [ref=e978]: Λ
                            - generic [ref=e979]:
                              - generic [ref=e980]: U
                              - generic [ref=e981]: k
                          - generic [ref=e982]: =
                          - generic [ref=e983]:
                            - generic [ref=e984]:
                              - generic [ref=e985]: (
                              - generic [ref=e986]:
                                - generic [ref=e987]:
                                  - generic [ref=e988]: a
                                  - generic [ref=e989]: +
                                  - generic [ref=e990]:
                                    - generic [ref=e991]: a
                                    - generic [ref=e992]:
                                      - generic [ref=e993]: −
                                      - generic [ref=e994]: "1"
                                - generic [ref=e995]: z
                              - generic [ref=e996]: −
                              - generic [ref=e997]: "1"
                              - generic [ref=e998]: )
                            - generic [ref=e999]:
                              - generic [ref=e1000]: k
                              - generic [ref=e1001]: −
                              - generic [ref=e1002]: "1"
                          - generic [ref=e1003]: (
                          - generic [ref=e1004]: k
                          - generic [ref=e1005]: ≥
                          - generic [ref=e1006]: "1"
                          - generic [ref=e1007]: )
                      - generic [aria-hidden] [ref=e1008]:
                        - generic [ref=e1009]:
                          - generic [ref=e1010]:
                            - text: Λ
                            - generic [ref=e1017]:
                              - text: U
                              - generic [ref=e1018]: k
                          - text: =
                        - generic [ref=e1029]:
                          - generic [ref=e1030]:
                            - generic [ref=e1031]:
                              - generic [ref=e1032]: (
                              - generic [ref=e1037]:
                                - generic [ref=e1038]: z
                                - generic [ref=e1040]:
                                  - text: a +
                                  - generic [ref=e1041]:
                                    - text: a
                                    - generic [ref=e1042]: −1
                              - text: − 1
                              - generic [ref=e1051]: )
                            - generic [ref=e1052]: k−1
                          - text: (k ≥
                        - generic [ref=e1058]: 1)
                    - generic "本段文献依据" [ref=e1059]:
                      - group [ref=e1060]:
                        - generic "来源 An Invariant of Regular Isotopy Figure 4(1)，p.423；与Definition 2.2，p.421合读" [ref=e1061] [cursor=pointer]:
                          - text: 来源 An Invariant of Regular Isotopy
                          - generic [ref=e1062]: Figure 4(1)，p.423；与Definition 2.2，p.421合读
                  - listitem [ref=e1063]:
                    - heading "到Jones的确切关系" [level=5] [ref=e1064]
                    - paragraph [ref=e1065]:
                      - text: Proposition 3.2给出
                      - generic [ref=e1067]:
                        - math [ref=e1069]:
                          - generic [ref=e1071]:
                            - generic [ref=e1072]: a
                            - generic [ref=e1073]: =
                            - generic [ref=e1074]: −
                            - generic [ref=e1075]:
                              - generic [ref=e1076]: A
                              - generic [ref=e1077]: "3"
                            - generic [ref=e1078]: ","
                            - generic [ref=e1079]: z
                            - generic [ref=e1080]: =
                            - generic [ref=e1081]: A
                            - generic [ref=e1082]: +
                            - generic [ref=e1083]:
                              - generic [ref=e1084]: A
                              - generic [ref=e1085]:
                                - generic [ref=e1086]: −
                                - generic [ref=e1087]: "1"
                        - generic [aria-hidden] [ref=e1088]:
                          - generic [ref=e1089]: a =
                          - generic [ref=e1090]:
                            - text: −
                            - generic [ref=e1091]:
                              - text: A
                              - generic [ref=e1092]: "3"
                            - text: ", z ="
                          - generic [ref=e1097]: A +
                          - generic [ref=e1099]:
                            - text: A
                            - generic [ref=e1100]: −1
                      - text: ，使
                      - generic [ref=e1107]:
                        - math [ref=e1109]:
                          - generic [ref=e1110]: Λ
                        - generic [ref=e1114]: Λ
                      - text: 成为单圈取1的bracket，
                      - generic [ref=e1116]:
                        - math [ref=e1118]:
                          - generic [ref=e1119]: F
                        - generic [ref=e1123]: F
                      - text: 成为其writhe校正。再取
                      - generic [ref=e1125]:
                        - math [ref=e1127]:
                          - generic [ref=e1129]:
                            - generic [ref=e1130]: A
                            - generic [ref=e1131]: =
                            - generic [ref=e1132]:
                              - generic [ref=e1133]: t
                              - generic [ref=e1134]:
                                - generic [ref=e1135]: −
                                - generic [ref=e1136]: "1"
                                - generic [ref=e1137]: /
                                - generic [ref=e1138]: "4"
                        - generic [aria-hidden] [ref=e1139]:
                          - generic [ref=e1140]: A =
                          - generic [ref=e1142]:
                            - text: t
                            - generic [ref=e1143]: −1/4
                      - text: 即本项目Jones。因
                      - generic [ref=e1150]:
                        - math [ref=e1152]:
                          - generic [ref=e1153]: z
                        - generic [ref=e1157]: z
                      - text: 原本可逆，严格代入先在
                      - generic [ref=e1159]:
                        - math [ref=e1161]:
                          - generic [ref=e1163]:
                            - generic [ref=e1164]: Q
                            - generic [ref=e1165]: (
                            - generic [ref=e1166]: A
                            - generic [ref=e1167]: )
                        - generic [ref=e1169]: Q(A)
                      - text: 或适当局部化环中进行；不把
                      - generic [ref=e1171]:
                        - math [ref=e1173]:
                          - generic [ref=e1175]:
                            - generic [ref=e1176]: A
                            - generic [ref=e1177]: +
                            - generic [ref=e1178]:
                              - generic [ref=e1179]: A
                              - generic [ref=e1180]:
                                - generic [ref=e1181]: −
                                - generic [ref=e1182]: "1"
                        - generic [aria-hidden] [ref=e1183]:
                          - generic [ref=e1184]: A +
                          - generic [ref=e1186]:
                            - text: A
                            - generic [ref=e1187]: −1
                      - text: 冒称整数Laurent环的单位。
                    - generic [ref=e1195]:
                      - math [ref=e1197]:
                        - generic [ref=e1199]:
                          - generic [ref=e1200]:
                            - generic [ref=e1201]: V
                            - generic [ref=e1202]: D
                          - generic [ref=e1203]: (
                          - generic [ref=e1204]: t
                          - generic [ref=e1205]: )
                          - generic [ref=e1206]: =
                          - generic [ref=e1207]:
                            - generic [ref=e1208]: F
                            - generic [ref=e1209]: D
                          - generic [ref=e1210]: (
                          - generic [ref=e1211]: −
                          - generic [ref=e1212]:
                            - generic [ref=e1213]: t
                            - generic [ref=e1214]:
                              - generic [ref=e1215]: −
                              - generic [ref=e1216]: "3"
                              - generic [ref=e1217]: /
                              - generic [ref=e1218]: "4"
                          - generic [ref=e1219]: ","
                          - generic [ref=e1220]:
                            - generic [ref=e1221]: t
                            - generic [ref=e1222]:
                              - generic [ref=e1223]: −
                              - generic [ref=e1224]: "1"
                              - generic [ref=e1225]: /
                              - generic [ref=e1226]: "4"
                          - generic [ref=e1227]: +
                          - generic [ref=e1228]:
                            - generic [ref=e1229]: t
                            - generic [ref=e1230]:
                              - generic [ref=e1231]: "1"
                              - generic [ref=e1232]: /
                              - generic [ref=e1233]: "4"
                          - generic [ref=e1234]: )
                      - generic [aria-hidden] [ref=e1235]:
                        - generic [ref=e1236]:
                          - generic [ref=e1237]:
                            - text: V
                            - generic [ref=e1238]: D
                          - text: (t) =
                        - generic [ref=e1246]:
                          - generic [ref=e1247]:
                            - text: F
                            - generic [ref=e1248]: D
                          - text: (−
                          - generic [ref=e1256]:
                            - text: t
                            - generic [ref=e1257]: −3/4
                          - text: ","
                          - generic [ref=e1263]:
                            - text: t
                            - generic [ref=e1264]: −1/4
                          - text: +
                        - generic [ref=e1270]:
                          - generic [ref=e1271]:
                            - text: t
                            - generic [ref=e1272]: 1/4
                          - text: )
                    - generic "本段文献依据" [ref=e1278]:
                      - group [ref=e1279]:
                        - generic "来源 An Invariant of Regular Isotopy Proposition 3.2，p.432（作者IRH.pdf第17页）；Figure 4(3)，p.423" [ref=e1280] [cursor=pointer]:
                          - text: 来源 An Invariant of Regular Isotopy
                          - generic [ref=e1281]: Proposition 3.2，p.432（作者IRH.pdf第17页）；Figure 4(3)，p.423
                  - listitem [ref=e1282]:
                    - heading "Dubrovnik和Alexander各自的边界" [level=5] [ref=e1283]
                    - paragraph [ref=e1284]:
                      - text: 所核读Dubrovnik采用差式，而原始版本采用和式；§VII的两者都用正卷曲
                      - generic [ref=e1286]:
                        - math [ref=e1288]:
                          - generic [ref=e1289]: a
                        - generic [ref=e1293]: a
                      - text: 、负卷曲
                      - generic [ref=e1295]:
                        - math [ref=e1297]:
                          - generic [ref=e1300]:
                            - generic [ref=e1301]: a
                            - generic [ref=e1302]:
                              - generic [ref=e1303]: −
                              - generic [ref=e1304]: "1"
                        - generic [ref=e1307]:
                          - text: a
                          - generic [ref=e1308]: −1
                      - text: ，转换还带
                      - generic [ref=e1315]:
                        - math [ref=e1317]:
                          - generic [ref=e1318]: i
                        - generic [ref=e1322]: i
                      - text: 、writhe与分支数。Alexander在同一图上由Fox呈示独立计算；本轮没有建立从这里的二元
                      - generic [ref=e1324]:
                        - math [ref=e1326]:
                          - generic [ref=e1327]: F
                        - generic [ref=e1331]: F
                      - text: 到Alexander的一般特化，因而不会在关系图中画出无依据的代换箭头。
                    - generic "本段文献依据" [ref=e1332]:
                      - group [ref=e1333]:
                        - generic "来源 An Invariant of Regular Isotopy §VII，p.466（作者IRH.pdf第51页）" [ref=e1334] [cursor=pointer]:
                          - text: 来源 An Invariant of Regular Isotopy
                          - generic [ref=e1335]: §VII，p.466（作者IRH.pdf第51页）
                      - group [ref=e1336]:
                        - generic "来源 Topological Invariants of Knots and Links §3–4，印刷pp.278–281；三叶矩阵与未编号定理在p.281" [ref=e1337] [cursor=pointer]:
                          - text: 来源 Topological Invariants of Knots and Links
                          - generic [ref=e1338]: §3–4，印刷pp.278–281；三叶矩阵与未编号定理在p.281
              - region "具体用途" [ref=e1339]:
                - heading "具体用途" [level=3] [ref=e1340]
                - paragraph [ref=e1341]: 在“不变量对照”中读四图共同窗外、正负卷曲校正与历史原文。Jones和Alexander来自同一固定十二点三叶Diagram；编辑实验请转到自由绘图区。二元本地求值只支持单圆及正负卷曲。
                - paragraph [ref=e1342]:
                  - text: 单圆和正负卷曲圆的
                  - generic [ref=e1344]:
                    - math [ref=e1346]:
                      - generic [ref=e1347]: F
                    - generic [ref=e1351]: F
                  - text: 都为1。固定正三叶的文献
                  - generic [ref=e1353]:
                    - math [ref=e1355]:
                      - generic [ref=e1358]:
                        - generic [ref=e1359]: F
                        - generic [ref=e1360]: T
                    - generic [ref=e1363]:
                      - text: F
                      - generic [ref=e1364]: T
                  - text: 另可精确代换为
                  - generic [ref=e1373]:
                    - math [ref=e1375]:
                      - generic [ref=e1377]:
                        - generic [ref=e1378]: t
                        - generic [ref=e1379]: +
                        - generic [ref=e1380]:
                          - generic [ref=e1381]: t
                          - generic [ref=e1382]: "3"
                        - generic [ref=e1383]: −
                        - generic [ref=e1384]:
                          - generic [ref=e1385]: t
                          - generic [ref=e1386]: "4"
                    - generic [aria-hidden] [ref=e1387]:
                      - generic [ref=e1388]: t +
                      - generic [ref=e1389]:
                        - generic [ref=e1390]:
                          - text: t
                          - generic [ref=e1391]: "3"
                        - text: −
                      - generic [ref=e1397]:
                        - text: t
                        - generic [ref=e1398]: "4"
                  - text: ；这一核算没有实现任意绘图的二元多项式算法。
                - button "继续看 · Jones 多项式归一化" [ref=e1403] [cursor=pointer]
              - region "条目原文出处" [ref=e1404]:
                - heading "出处与核读位置" [level=3] [ref=e1405]
                - generic "本段文献依据" [ref=e1406]:
                  - group [ref=e1407]:
                    - generic "来源 New Invariants in the Theory of Knots §V，印刷pp.220–223（作者Bracket.pdf第27–30页），尤其p.222" [ref=e1408] [cursor=pointer]:
                      - text: 来源 New Invariants in the Theory of Knots
                      - generic [ref=e1409]: §V，印刷pp.220–223（作者Bracket.pdf第27–30页），尤其p.222
                  - group [ref=e1410]:
                    - generic "来源 An Invariant of Regular Isotopy Definition 2.2、Theorem 2.3，p.421；Definition 2.4、Proposition 2.5，p.422；§VI，pp.452–465" [ref=e1411] [cursor=pointer]:
                      - text: 来源 An Invariant of Regular Isotopy
                      - generic [ref=e1412]: Definition 2.2、Theorem 2.3，p.421；Definition 2.4、Proposition 2.5，p.422；§VI，pp.452–465
                  - group [ref=e1413]:
                    - generic "来源 An Invariant of Regular Isotopy Figure 4(1)，p.423；与Definition 2.2，p.421合读" [ref=e1414] [cursor=pointer]:
                      - text: 来源 An Invariant of Regular Isotopy
                      - generic [ref=e1415]: Figure 4(1)，p.423；与Definition 2.2，p.421合读
                  - group [ref=e1416]:
                    - generic "来源 An Invariant of Regular Isotopy Proposition 3.2，p.432（作者IRH.pdf第17页）；Figure 4(3)，p.423" [ref=e1417] [cursor=pointer]:
                      - text: 来源 An Invariant of Regular Isotopy
                      - generic [ref=e1418]: Proposition 3.2，p.432（作者IRH.pdf第17页）；Figure 4(3)，p.423
                  - group [ref=e1419]:
                    - generic "来源 An Invariant of Regular Isotopy §VII，p.466（作者IRH.pdf第51页）" [ref=e1420] [cursor=pointer]:
                      - text: 来源 An Invariant of Regular Isotopy
                      - generic [ref=e1421]: §VII，p.466（作者IRH.pdf第51页）
              - region "概念关系子图" [ref=e1422]:
                - generic [ref=e1423]:
                  - heading "理解它，需要哪些知识？" [level=3] [ref=e1429]
                  - generic [ref=e1430]: 2 条局部关系
                - generic "知识关系类型" [ref=e1431]:
                  - button "全部关系" [pressed] [ref=e1432] [cursor=pointer]
                  - button "概念前置" [ref=e1433] [cursor=pointer]
                  - button "证明依赖" [ref=e1434] [cursor=pointer]
                  - button "后续应用" [ref=e1435] [cursor=pointer]
                - generic [ref=e1436]:
                  - text: 按课程查看
                  - combobox "关系图课程筛选" [ref=e1437]:
                    - option "全部课程" [selected]
                    - option "代数拓扑预备"
                    - option "纽结基础"
                    - option "Kauffman bracket"
                    - option "Jones 多项式"
                    - option "Alexander 多项式"
                    - option "纽结外部与纽结群"
                    - option "三维流形与 Dehn 手术"
                    - option "带标架链环与 Kirby 入门"
                - group [ref=e1438]:
                  - generic "展开当前条目的局部关系图" [ref=e1439] [cursor=pointer]
                - generic [ref=e1440]:
                  - article [ref=e1441]:
                    - generic [ref=e1442]:
                      - generic [ref=e1443]:
                        - generic [ref=e1444]: 前置知识 · 教学整理
                        - button "二元 Kauffman 多项式" [ref=e1445] [cursor=pointer]
                      - button "交叉符号和" [ref=e1448] [cursor=pointer]
                    - paragraph [ref=e1449]: 这项概念为当前条目的阅读准备必要的语言与条件。
                    - paragraph [ref=e1450]: 人工先修来源：data/knowledge/nodes.json 的 prerequisites；不是编译依赖。
                  - article [ref=e1451]:
                    - generic [ref=e1452]:
                      - generic [ref=e1453]:
                        - generic [ref=e1454]: 前置知识 · 教学整理
                        - button "二元 Kauffman 多项式" [ref=e1455] [cursor=pointer]
                      - button "A/B 平滑" [ref=e1458] [cursor=pointer]
                    - paragraph [ref=e1459]: 这项概念为当前条目的阅读准备必要的语言与条件。
                    - paragraph [ref=e1460]: 人工先修来源：data/knowledge/nodes.json 的 prerequisites；不是编译依赖。
                - paragraph [ref=e1461]:
                  - link "查看 Alexander、Jones 与二元 Kauffman 的不变量脉络" [ref=e1462] [cursor=pointer]:
                    - /url: "#invariants"
                - group [ref=e1463]:
                  - generic "Lean 类型与证明项的自动依赖图" [ref=e1464] [cursor=pointer]
                - paragraph [ref=e1465]: 实线与文字关系由教学整理；Lean 形式依赖来自已审计声明，单独标注。阅读依赖不能替代数学证明。
              - generic "相关概念" [ref=e1466]:
                - generic [ref=e1467]:
                  - button "Kauffman bracket 态求和" [ref=e1468] [cursor=pointer]
                  - button "Jones 多项式归一化" [ref=e1469] [cursor=pointer]
              - region "形式化依据" [ref=e1470]:
                - heading "形式化状态" [level=3] [ref=e1471]
                - generic [ref=e1472]: 待 Lean 形式化
              - paragraph [ref=e1474]:
                - link "文献 1" [ref=e1475] [cursor=pointer]:
                  - /url: https://homepages.math.uic.edu/~kauffman/IRH.pdf#page=5
        - generic [ref=e1476]:
          - progressbar "正文滚动位置" [ref=e1477]
          - generic [ref=e1478]: 正文位置 0%
          - button "返回顶部" [disabled] [ref=e1479]
```

# Test source

```ts
  16  |   const step=proof.locator('#fox-certificate-derivative');
  17  |   await step.getByRole('link',{name:'KnotLab.FoxAlgebra.derivative_freeGroup',exact:true}).click();
  18  |   await expect(page.locator('.lean-source pre')).toContainText('theorem derivative_freeGroup');
  19  |   await page.getByRole('link',{name:/返回原命题：当前 Fox/}).click();
  20  |   const contract=proof.getByTestId('proof-contract').filter({has:page.locator('h3 a',{hasText:'KnotLab.FoxCheck.check_sound'})});
  21  |   await contract.getByText('展开实际类型、证明正文与公理',{exact:true}).click();
  22  |   await expect(contract.locator('pre').first()).toContainText('KnotLab.FoxCheck.check c = true →');
  23  |   await expect(contract.locator('.lean-source pre')).toContainText('theorem check_sound');
  24  |   await expect(contract.locator('.proof-axioms')).toContainText('#print axioms');
  25  |   await proof.getByText('Lean 类型与证明项的自动依赖图',{exact:true}).click();
  26  |   await expect(proof.locator('.formal-dependency-graph')).toContainText('类型引用 · 自动提取');
  27  |   await expect(proof.locator('.formal-dependency-graph')).toContainText('证明项引用 · 自动提取');
  28  |   const gaps=proof.getByLabel('从本命题走向拓扑应用的剩余命题');
  29  |   await expect(gaps).toContainText('Fitting 理想不变性、非零性与任意合法余子式');
  30  |   await expect(gaps).toContainText('自然证明 C 已闭合');
  31  |   await expect(gaps).toContainText('该一般拓扑/模论结论尚无完整匹配 Lean');
  32  |   expect(await gaps.locator('[data-math-source]').evaluateAll(elements=>elements.map(element=>element.getAttribute('data-math-source')))).toContain('\\pm t^k');
  33  |   await expect(proof.locator('.katex-error')).toHaveCount(0);
  34  |   await contract.scrollIntoViewIfNeeded();
  35  |   await page.screenshot({path:dir+'/fox-actual-type-and-source.png'});
  36  | });
  37  | 
  38  | test('starts at the Fox proposition, accepts the real trefoil certificate then really rejects one changed matrix coefficient',async({page},info)=>{
  39  |   test.setTimeout(90_000);
  40  |   await page.goto('/#theorem/fox-certificate-soundness');
  41  |   await page.getByRole('link',{name:/同一张三叶图：关系字/}).click();
  42  |   const routes=page.getByTestId('invariant-routes');
  43  |   await routes.getByRole('button',{name:'Alexander 路线',exact:true}).click();
  44  |   await routes.getByRole('navigation',{name:'Alexander步骤'}).getByRole('button',{name:/核验这次计算/}).click();
  45  |   const certificate=routes.getByRole('region',{name:'当前绘图 Fox 计算证书',exact:true});
  46  |   const acceptedPromise=page.waitForResponse(r=>r.url().endsWith('/api/verify-fox')&&r.request().method()==='POST');
  47  |   await certificate.getByRole('button',{name:'用 Lean 核验当前 Fox 计算',exact:true}).click();
  48  |   const acceptedResponse=await acceptedPromise;
  49  |   const original=acceptedResponse.request().postDataJSON();
  50  |   const accepted=await acceptedResponse.json();
  51  |   expect(accepted).toEqual({status:'accepted',theorem:'KnotLab.FoxCheck.check_sound',inputKey:original.inputKey});
  52  |   await expect(page.getByTestId('drawing-fox-certificate-status')).toHaveText('Lean 已核验当前 Fox 计算');
  53  |   await certificate.getByRole('button',{name:'填入一个错误系数',exact:true}).click();
  54  |   const rejectedPromise=page.waitForResponse(r=>r.url().endsWith('/api/verify-fox')&&r.request().method()==='POST');
  55  |   await certificate.getByRole('button',{name:'提交改动后的证书',exact:true}).click();
  56  |   const rejectedResponse=await rejectedPromise;
  57  |   const altered=rejectedResponse.request().postDataJSON();
  58  |   const rejected=await rejectedResponse.json();
  59  |   expect(rejected).toMatchObject({status:'rejected',stage:'lean'});
  60  |   expect(altered.drawing).toEqual(original.drawing);
  61  |   expect(altered.presentation).toEqual(original.presentation);
  62  |   expect(altered.minor).toEqual(original.minor);
  63  |   const differences=[];
  64  |   for(let i=0;i<original.matrix.length;i++)for(let j=0;j<original.matrix[i].length;j++)for(let k=0;k<original.matrix[i][j].length;k++){
  65  |     if(altered.matrix[i][j][k][1]!==original.matrix[i][j][k][1])differences.push({row:i,column:j,term:k,from:original.matrix[i][j][k],to:altered.matrix[i][j][k]});
  66  |   }
  67  |   expect(differences).toHaveLength(1);
  68  |   await expect(page.getByTestId('fox-tamper-status')).toHaveText('本机 Lean 已实际拒绝改动后的矩阵');
  69  |   const observation={mocked:false,productionPreview:process.env.KNOTLAB_E2E_PREVIEW==='1',checkedAt:new Date().toISOString(),
  70  |     executableSha256:createHash('sha256').update(readFileSync('formalization/.lake/build/bin/knotcheck')).digest('hex'),
  71  |     original,accepted,altered,rejected,differences};
  72  |   const body=JSON.stringify(observation,null,2)+'\n';
  73  |   writeFileSync(dir+'/trefoil-accept-and-one-coefficient-reject.json',body);
  74  |   await info.attach('Real Lean accept then coefficient reject',{body,contentType:'application/json'});
  75  |   await certificate.getByRole('heading',{name:'再改动一个矩阵系数'}).scrollIntoViewIfNeeded();
  76  |   await page.screenshot({path:dir+'/trefoil-real-rejection.png'});
  77  | });
  78  | 
  79  | test('opens two-variable Kauffman from the knowledge graph and reaches four diagrams, original source, examples and the compiled conditional proof',async({page})=>{
  80  |   await page.goto('/#knowledge/kauffman-two');
  81  |   await expect(page.locator('.node-detail')).toContainText('一般 Λ 存在唯一性仍依赖所列文献');
  82  |   await page.locator('.node-detail').getByRole('link',{name:/不变量脉络 · 同一张三叶图/}).click();
  83  |   const routes=page.getByTestId('invariant-routes');
  84  |   await routes.getByRole('button',{name:'二元 Kauffman',exact:true}).click();
  85  |   await expect(routes.getByLabel('相同盘外接线的四图关系').locator('svg')).toHaveCount(4);
  86  |   await routes.getByRole('button',{name:'负卷曲',exact:true}).click();
  87  |   await expect(routes.getByTestId('kauffman-curl-ledger')).toContainText('w(D)=−1');
  88  |   await expect(routes.locator('.katex-error')).toHaveCount(0);
  89  |   await routes.getByRole('link',{name:/定理、证明与 Lean/}).click();
  90  |   const proof=page.getByTestId('proof-workspace');
  91  |   await expect(page).toHaveURL(/#theorem\/kauffman-ri-normalization$/);
  92  |   await expect(proof.getByTestId('proof-one-sentence')).toContainText('明确给定');
  93  |   const positive=proof.getByTestId('proof-contract').first();
  94  |   await positive.getByText('展开实际类型、证明正文与公理',{exact:true}).click();
  95  |   await expect(positive.locator('pre').first()).toContainText('curled = ↑a * base →');
  96  |   await expect(positive.locator('.lean-source pre')).toContainText('theorem positive_curl_normalization');
  97  |   const downloadPromise=page.waitForEvent('download');
  98  |   await positive.getByRole('button',{name:'下载完整 Lean 模块',exact:true}).click();
  99  |   const download=await downloadPromise;
  100 |   expect(download.suggestedFilename()).toBe('Kauffman.lean');
  101 |   expect(readFileSync((await download.path())!,'utf8')).toBe(readFileSync('formalization/KnotLab/Kauffman.lean','utf8'));
  102 |   await expect(proof.getByLabel('从本命题走向拓扑应用的剩余命题')).toContainText('一般Lean证明');
  103 |   await positive.scrollIntoViewIfNeeded();
  104 |   await page.screenshot({path:dir+'/kauffman-conditional-lean.png'});
  105 | });
  106 | 
  107 | test('history has exact substitutions and primary locators, and five proof pages remain usable at 390px in both themes',async({page})=>{
  108 |   await page.setViewportSize({width:390,height:844});
  109 |   await page.goto('/#proofs');
  110 |   const index=page.getByTestId('proof-workspace');
  111 |   await expect(index).toContainText('Iteration08新增1条');
  112 |   await expect(index).toContainText('Iteration09仍为101条独立教学命题');
  113 |   await index.getByText('统计口径、原始基线与本轮增量',{exact:true}).click();
  114 |   await expect(index).toContainText('最早原始基线的49个独立教学节点');
  115 |   await page.goto('/#knowledge/kauffman-two');
> 116 |   await expect(page.locator('.proof-scope')).toContainText('Iteration08加入的 A 级声明');
      |                                              ^ Error: expect(locator).toContainText(expected) failed
  117 |   await page.goto('/#invariants');
  118 |   const routes=page.getByTestId('invariant-routes');
  119 |   await routes.getByRole('button',{name:'历史与关系',exact:true}).click();
  120 |   const history=routes.getByLabel('不变量历史与数学关系');
  121 |   await expect(history).toContainText('Theorem2.3');
  122 |   await expect(history).toContainText('Q(A)');
  123 |   await expect(history.getByLabel('带含义的三条不变量关系图').locator('article')).toHaveCount(3);
  124 |   const cofactorStatus=history.getByLabel('一般余子式当前证明状态');
  125 |   await expect(cofactorStatus).toContainText('自然证明完整，状态 C');
  126 |   await expect(cofactorStatus).toContainText('完整 Lean 仍缺');
  127 |   await expect(history.getByRole('link',{name:'Fox–Alexander 单位类',exact:true})).toHaveAttribute('href','#theorem/alexander-cofactor-theorem');
  128 |   await expect(history).not.toContainText(/余子式[^。；\n]*(?:仍D|保持D|仍为D)/);
  129 |   await expect(history).toContainText('自由绘图区当前有效单结');
  130 |   await expect(history).toContainText('与当前编辑输入无关');
  131 |   await expect(history.locator('.katex-error')).toHaveCount(0);
  132 |   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  133 |   await history.getByRole('heading',{name:'数学关系：每条边具体意味着什么'}).scrollIntoViewIfNeeded();
  134 |   await page.screenshot({path:dir+'/history-390-light.png'});
  135 |   for(const theme of ['dark','light']){
  136 |     await page.evaluate(value=>{localStorage.setItem('knotlab-theme',value);},theme);
  137 |     for(const id of ['fox-certificate-soundness','fox-wirtinger-row','annular-state-sum','curl-normalization','kauffman-ri-normalization']){
  138 |       await page.goto('/#theorem/'+id);await page.reload();
  139 |       const proof=page.getByTestId('proof-workspace');
  140 |       await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  141 |       await expect(proof.getByTestId('proof-one-sentence')).toBeVisible();
  142 |       await proof.getByTestId('proof-contract').first().getByText('展开实际类型、证明正文与公理',{exact:true}).click();
  143 |       await expect(proof.locator('.katex-error')).toHaveCount(0);
  144 |       expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' '+theme).toBe(true);
  145 |       if(theme==='dark'&&id==='kauffman-ri-normalization'){
  146 |         await proof.getByTestId('proof-contract').first().scrollIntoViewIfNeeded();
  147 |         await page.screenshot({path:dir+'/kauffman-proof-390-dark.png'});
  148 |       }
  149 |     }
  150 |   }
  151 | });
  152 | 
```