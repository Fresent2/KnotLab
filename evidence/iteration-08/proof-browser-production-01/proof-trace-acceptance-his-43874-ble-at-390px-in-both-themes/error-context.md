# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: proof-trace-acceptance.spec.ts >> history has exact substitutions and primary locators, and five proof pages remain usable at 390px in both themes
- Location: tests/e2e/proof-trace-acceptance.spec.ts:103:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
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
      - button "导入工作文件" [ref=e39] [cursor=pointer]
      - button "导出当前闭辫" [ref=e43] [cursor=pointer]
      - button "显示设置" [ref=e48] [cursor=pointer]
      - button "切换深色主题" [ref=e52] [cursor=pointer]
  - main [ref=e56]:
    - main [ref=e58]:
      - generic [ref=e59]:
        - generic [ref=e60]:
          - text: 从一张图走到两个不变量
          - heading "不变量脉络" [level=1] [ref=e61]
          - paragraph [ref=e62]: 保持这张有向三叶结图不变。沿平滑态和走向 Jones，沿关系字与 Fox 微分走向 Alexander。
        - link "先学会读图" [ref=e63] [cursor=pointer]:
          - /url: "#course/read-diagram"
      - navigation "不变量路线" [ref=e66]:
        - button "Jones 路线" [ref=e67] [cursor=pointer]
        - button "Alexander 路线" [ref=e68] [cursor=pointer]
        - button "二元 Kauffman" [ref=e69] [cursor=pointer]
        - button "历史与关系" [active] [pressed] [ref=e70] [cursor=pointer]
      - article "不变量历史与数学关系" [ref=e71]:
        - generic [ref=e72]:
          - heading "这些理论各自解决什么问题" [level=2] [ref=e73]
          - paragraph [ref=e74]: 历史年份按正式出版年记录。原始文献的区域矩阵、辫群迹和局部态和是不同构造；下面逐条说明它们如何连接到本项目的当前计算。
        - list [ref=e75]:
          - listitem [ref=e76]:
            - generic [ref=e77]: "1928"
            - generic [ref=e78]:
              - heading "Alexander：从区域线性方程得到可计算量" [level=3] [ref=e79]
              - paragraph [ref=e80]:
                - strong [ref=e81]: 问题：
                - text: 如何从有限图式得到能区分一些结型的数值/代数量，而不先解决整个群同构问题？
              - paragraph [ref=e82]: 把结图的区域关系转为整系数多项式矩阵，以删列行列式产生单位类；三叶得到1−t+t²。
              - generic [ref=e85]:
                - math [ref=e87]:
                  - generic [ref=e89]:
                    - generic [ref=e90]: Δ
                    - generic [ref=e91]: (
                    - generic [ref=e92]: t
                    - generic [ref=e93]: )
                    - generic [ref=e94]: ∼
                    - generic [ref=e95]: ±
                    - generic [ref=e96]:
                      - generic [ref=e97]: t
                      - generic [ref=e98]: k
                    - generic [ref=e99]: Δ
                    - generic [ref=e100]: (
                    - generic [ref=e101]: t
                    - generic [ref=e102]: )
                    - generic [ref=e103]: ;
                    - generic [ref=e104]:
                      - generic [ref=e105]: t
                      - generic [ref=e106]:
                        - generic [ref=e107]: −
                        - generic [ref=e108]: "1"
                    - generic [ref=e109]: (
                    - generic [ref=e110]: "1"
                    - generic [ref=e111]: −
                    - generic [ref=e112]: t
                    - generic [ref=e113]: +
                    - generic [ref=e114]:
                      - generic [ref=e115]: t
                      - generic [ref=e116]: "2"
                    - generic [ref=e117]: )
                    - generic [ref=e118]: =
                    - generic [ref=e119]:
                      - generic [ref=e120]: t
                      - generic [ref=e121]:
                        - generic [ref=e122]: −
                        - generic [ref=e123]: "1"
                    - generic [ref=e124]: −
                    - generic [ref=e125]: "1"
                    - generic [ref=e126]: +
                    - generic [ref=e127]: t
                - generic [aria-hidden] [ref=e128]:
                  - generic [ref=e129]: Δ(t) ∼
                  - generic [ref=e130]:
                    - text: ±
                    - generic [ref=e131]:
                      - text: t
                      - generic [ref=e132]: k
                    - text: Δ(t);
                    - generic [ref=e137]:
                      - text: t
                      - generic [ref=e138]: −1
                    - text: (1 −
                  - generic [ref=e144]: t +
                  - generic [ref=e145]:
                    - generic [ref=e146]:
                      - text: t
                      - generic [ref=e147]: "2"
                    - text: ) =
                  - generic [ref=e152]:
                    - generic [ref=e153]:
                      - text: t
                      - generic [ref=e154]: −1
                    - text: −
                  - generic [ref=e160]: 1 +
                  - generic [ref=e161]: t
              - paragraph [ref=e162]: 原文没有声称完整分类；当前Fox路径不是原1928区域矩阵的同一矩阵。
              - generic "本段文献依据" [ref=e163]:
                - group [ref=e164]:
                  - generic "来源 Topological Invariants of Knots and Links §1 p275；§3–4 pp278–281，(3.3)、(3.4)、(4.7)，§4未编号不变性命题" [ref=e165] [cursor=pointer]:
                    - text: 来源 Topological Invariants of Knots and Links
                    - generic [ref=e166]: §1 p275；§3–4 pp278–281，(3.3)、(3.4)、(4.7)，§4未编号不变性命题
          - listitem [ref=e167]:
            - generic [ref=e168]: "1985"
            - generic [ref=e169]:
              - heading "Jones：辫表示与迹产生新的链环不变量" [level=3] [ref=e170]
              - paragraph [ref=e171]:
                - strong [ref=e172]: 问题：
                - text: 如何让辫表示中的迹在改变辫表示后仍描述同一个有向链环？
              - paragraph [ref=e173]: 从辫群表示与迹构造同痕不变量，镜像对应变量取逆，提供新的手性检测信息。
              - paragraph [ref=e174]: 1985是正式刊年，收稿在1984。项目具体t规范使用1987 Theorem2.8；原文交叉标签不能脱离图直接搬用。
              - generic "本段文献依据" [ref=e175]:
                - group [ref=e176]:
                  - generic "来源 A Polynomial Invariant for Knots via von Neumann Algebras pp103–105，Theorems1–3；pp106–107，Figure2、Theorem12；p107 Theorem15" [ref=e177] [cursor=pointer]:
                    - text: 来源 A Polynomial Invariant for Knots via von Neumann Algebras
                    - generic [ref=e178]: pp103–105，Theorems1–3；pp106–107，Figure2、Theorem12；p107 Theorem15
          - listitem [ref=e179]:
            - generic [ref=e180]: "1987"
            - generic [ref=e181]:
              - heading "Kauffman bracket：把Jones改写成局部平滑态和" [level=3] [ref=e182]
              - paragraph [ref=e183]:
                - strong [ref=e184]: 问题：
                - text: 如何从一张结图直接计算Jones，并看见每个系数来自哪些状态？
              - paragraph [ref=e185]: 每处交叉二选一，按平滑圈数求和；先有正则同痕不变量，再用writhe补偿RI得到Jones。
              - generic [ref=e188]:
                - math [ref=e190]:
                  - generic [ref=e192]:
                    - generic [ref=e193]: ⟨
                    - generic [ref=e194]: D
                    - generic [ref=e195]: ⟩
                    - generic [ref=e196]: =
                    - generic [ref=e197]:
                      - generic [ref=e198]: ∑
                      - generic [ref=e199]: s
                    - generic [ref=e200]:
                      - generic [ref=e201]: A
                      - generic [ref=e202]:
                        - generic [ref=e203]: a
                        - generic [ref=e204]: (
                        - generic [ref=e205]: s
                        - generic [ref=e206]: )
                        - generic [ref=e207]: −
                        - generic [ref=e208]: b
                        - generic [ref=e209]: (
                        - generic [ref=e210]: s
                        - generic [ref=e211]: )
                    - generic [ref=e212]: (
                    - generic [ref=e213]: −
                    - generic [ref=e214]:
                      - generic [ref=e215]: A
                      - generic [ref=e216]: "2"
                    - generic [ref=e217]: −
                    - generic [ref=e218]:
                      - generic [ref=e219]: A
                      - generic [ref=e220]:
                        - generic [ref=e221]: −
                        - generic [ref=e222]: "2"
                    - generic [ref=e223]:
                      - generic [ref=e224]: )
                      - generic [ref=e225]:
                        - generic [ref=e226]: k
                        - generic [ref=e227]: (
                        - generic [ref=e228]: s
                        - generic [ref=e229]: )
                        - generic [ref=e230]: −
                        - generic [ref=e231]: "1"
                - generic [aria-hidden] [ref=e232]:
                  - generic [ref=e233]: ⟨D⟩ =
                  - generic [ref=e234]:
                    - generic [ref=e238]:
                      - generic [ref=e239]: s
                      - generic [ref=e240]: ∑
                    - generic [ref=e244]:
                      - text: A
                      - generic [ref=e245]: a(s)−b(s)
                    - text: (−
                    - generic [ref=e251]:
                      - text: A
                      - generic [ref=e252]: "2"
                    - text: −
                  - generic [ref=e257]:
                    - generic [ref=e258]:
                      - text: A
                      - generic [ref=e259]: −2
                    - generic [ref=e265]:
                      - text: )
                      - generic [ref=e266]: k(s)−1
              - paragraph [ref=e272]: 单圈值1、非空链环；两态bracket本身不是二变量F。
              - generic "本段文献依据" [ref=e273]:
                - group [ref=e274]:
                  - generic "来源 State Models and the Jones Polynomial §2 Def2.1 p396、Prop2.2 p397、Lemmas2.3–2.4/Prop2.5 p398、Thm2.6 p399、Thm2.8 p400" [ref=e275] [cursor=pointer]:
                    - text: 来源 State Models and the Jones Polynomial
                    - generic [ref=e276]: §2 Def2.1 p396、Prop2.2 p397、Lemmas2.3–2.4/Prop2.5 p398、Thm2.6 p399、Thm2.8 p400
          - listitem [ref=e277]:
            - generic [ref=e278]: "1988"
            - generic [ref=e279]:
              - heading "二变量Kauffman：原始和式关系与独立卷曲变量" [level=3] [ref=e280]
              - paragraph [ref=e281]:
                - strong [ref=e282]: 问题：
                - text: 能否把交叉交换/平滑关系与卷曲变化分开保留，而不一开始令a=−A³？
              - paragraph [ref=e283]: 公开阐述未定向四图和式与独立的a卷曲因子，再归一化为有向链环F；保留可特化为Jones的二变量信息。
              - generic [ref=e286]:
                - math [ref=e288]:
                  - generic [ref=e290]:
                    - generic [ref=e291]:
                      - generic [ref=e292]: Λ
                      - generic [ref=e293]: +
                    - generic [ref=e294]: +
                    - generic [ref=e295]:
                      - generic [ref=e296]: Λ
                      - generic [ref=e297]: −
                    - generic [ref=e298]: =
                    - generic [ref=e299]: z
                    - generic [ref=e300]: (
                    - generic [ref=e301]:
                      - generic [ref=e302]: Λ
                      - generic [ref=e303]: "0"
                    - generic [ref=e304]: +
                    - generic [ref=e305]:
                      - generic [ref=e306]: Λ
                      - generic [ref=e307]: ∞
                    - generic [ref=e308]: )
                    - generic [ref=e309]: ","
                    - generic [ref=e310]:
                      - generic [ref=e311]: F
                      - generic [ref=e312]: D
                    - generic [ref=e313]: =
                    - generic [ref=e314]:
                      - generic [ref=e315]: a
                      - generic [ref=e316]:
                        - generic [ref=e317]: −
                        - generic [ref=e318]: w
                        - generic [ref=e319]: (
                        - generic [ref=e320]: D
                        - generic [ref=e321]: )
                    - generic [ref=e322]:
                      - generic [ref=e323]: Λ
                      - generic [ref=e324]: D
                - generic [aria-hidden] [ref=e325]:
                  - generic [ref=e326]:
                    - generic [ref=e327]:
                      - text: Λ
                      - generic [ref=e328]: +
                    - text: +
                  - generic [ref=e336]:
                    - generic [ref=e337]:
                      - text: Λ
                      - generic [ref=e338]: −
                    - text: =
                  - generic [ref=e346]:
                    - text: z(
                    - generic [ref=e347]:
                      - text: Λ
                      - generic [ref=e348]: "0"
                    - text: +
                  - generic [ref=e356]:
                    - generic [ref=e357]:
                      - text: Λ
                      - generic [ref=e358]: ∞
                    - text: ),
                    - generic [ref=e366]:
                      - text: F
                      - generic [ref=e367]: D
                    - text: =
                  - generic [ref=e375]:
                    - generic [ref=e376]:
                      - text: a
                      - generic [ref=e377]: −w(D)
                    - generic [ref=e383]:
                      - text: Λ
                      - generic [ref=e384]: D
              - paragraph [ref=e392]: 这是1988刊物中的明确阐述，不声称首次发现于1988。一般存在唯一性的完整原论文依据另见1990 Theorem2.3。
              - generic "本段文献依据" [ref=e393]:
                - group [ref=e394]:
                  - generic "来源 New Invariants in the Theory of Knots American Mathematical Monthly95(3)，§V pp220–223，尤其p222规则及p223换元" [ref=e395] [cursor=pointer]:
                    - text: 来源 New Invariants in the Theory of Knots
                    - generic [ref=e396]: American Mathematical Monthly95(3)，§V pp220–223，尤其p222规则及p223换元
          - listitem [ref=e397]:
            - generic [ref=e398]: "1990"
            - generic [ref=e399]:
              - heading "和式 Kauffman 的一般存在与唯一性" [level=3] [ref=e400]
              - paragraph [ref=e401]: 先以带方向基点的下降图/分支抬起序列给归纳赋值，再证明基点选择无关、四图与卷曲规则、RII/RIII不变。唯一性来自规则递归降低到已知下降图及分裂圈值。
              - paragraph [ref=e402]: 经典外部定理依据；新Lean仅证明给定raw卷曲等式后的RI归一化代数，不形式化此一般构造。
              - generic "本段文献依据" [ref=e403]:
                - group [ref=e404]:
                  - generic "来源 An Invariant of Regular Isotopy Theorem2.3 p421/PDF6；证明 §VI pp452–465/PDF37–50，Definition6.4与Lemmas6.6–6.11" [ref=e405] [cursor=pointer]:
                    - text: 来源 An Invariant of Regular Isotopy
                    - generic [ref=e406]: Theorem2.3 p421/PDF6；证明 §VI pp452–465/PDF37–50，Definition6.4与Lemmas6.6–6.11
              - paragraph [ref=e407]:
                - link "逐项核对本轮实际编译的条件 RI 命题" [ref=e408] [cursor=pointer]:
                  - /url: "#theorem/kauffman-ri-normalization"
        - heading "数学关系：每条边具体意味着什么" [level=2] [ref=e409]
        - group "带含义的三条不变量关系图" [ref=e410]:
          - article [ref=e411]:
            - generic [ref=e412]:
              - link "Kauffman bracket 态求和" [ref=e413] [cursor=pointer]:
                - /url: "#knowledge/bracket"
              - generic [ref=e414]:
                - strong [ref=e415]: writhe归一化，再换元
                - text: →
              - link "Jones 多项式归一化" [ref=e416] [cursor=pointer]:
                - /url: "#knowledge/jones"
            - generic [ref=e419]:
              - math [ref=e421]:
                - generic [ref=e423]:
                  - generic [ref=e424]:
                    - generic [ref=e425]: V
                    - generic [ref=e426]: D
                  - generic [ref=e427]: (
                  - generic [ref=e428]: t
                  - generic [ref=e429]: )
                  - generic [ref=e430]: =
                  - generic [ref=e431]:
                    - generic [ref=e432]:
                      - generic [ref=e433]: (
                      - generic [ref=e434]: −
                      - generic [ref=e435]:
                        - generic [ref=e436]: A
                        - generic [ref=e437]: "3"
                      - generic [ref=e438]:
                        - generic [ref=e439]: )
                        - generic [ref=e440]:
                          - generic [ref=e441]: −
                          - generic [ref=e442]: w
                          - generic [ref=e443]: (
                          - generic [ref=e444]: D
                          - generic [ref=e445]: )
                      - generic [ref=e446]: ⟨
                      - generic [ref=e447]: D
                      - generic [ref=e448]: ⟩
                      - generic [ref=e449]: ∣
                    - generic [ref=e450]:
                      - generic [ref=e451]: A
                      - generic [ref=e452]: =
                      - generic [ref=e453]:
                        - generic [ref=e454]: t
                        - generic [ref=e455]:
                          - generic [ref=e456]: −
                          - generic [ref=e457]: "1"
                          - generic [ref=e458]: /
                          - generic [ref=e459]: "4"
              - generic [aria-hidden] [ref=e460]:
                - generic [ref=e461]:
                  - generic [ref=e462]:
                    - text: V
                    - generic [ref=e463]: D
                  - text: (t) =
                - generic [ref=e472]:
                  - generic [ref=e473]:
                    - text: (−
                    - generic [ref=e474]:
                      - text: A
                      - generic [ref=e475]: "3"
                    - generic [ref=e480]:
                      - text: )
                      - generic [ref=e481]: −w(D)
                    - text: ⟨D⟩
                  - generic [ref=e503]:
                    - text: A=
                    - generic [ref=e504]:
                      - text: t
                      - generic [ref=e505]: −1/4
            - list [ref=e514]:
              - listitem [ref=e515]: 同一非空有向Diagram的bracket和writhe
              - listitem [ref=e516]: 单圈值1
              - listitem [ref=e517]: 多分支允许半整数t指数
            - paragraph [ref=e518]: 当前图实际计算。
            - generic "本段文献依据" [ref=e519]:
              - group [ref=e520]:
                - generic "来源 State Models and the Jones Polynomial Theorems2.6、2.8，pp399–400" [ref=e521] [cursor=pointer]:
                  - text: 来源 State Models and the Jones Polynomial
                  - generic [ref=e522]: Theorems2.6、2.8，pp399–400
            - text: 边的含义与条件：项目代理依据所列原始文献整理；这不是 Lean 提取的形式依赖。
          - article [ref=e523]:
            - generic [ref=e524]:
              - link "二元 Kauffman 多项式" [ref=e525] [cursor=pointer]:
                - /url: "#knowledge/kauffman-two"
              - generic [ref=e526]:
                - strong [ref=e527]: 精确特化，需约定与归一化
                - text: →
              - link "Jones 多项式归一化" [ref=e528] [cursor=pointer]:
                - /url: "#knowledge/jones"
            - generic [ref=e531]:
              - math [ref=e533]:
                - generic [ref=e535]:
                  - generic [ref=e536]:
                    - generic [ref=e537]: V
                    - generic [ref=e538]: D
                  - generic [ref=e539]: (
                  - generic [ref=e540]: t
                  - generic [ref=e541]: )
                  - generic [ref=e542]: =
                  - generic [ref=e543]:
                    - generic [ref=e544]: F
                    - generic [ref=e545]: D
                  - generic [ref=e546]: (
                  - generic [ref=e547]: −
                  - generic [ref=e548]:
                    - generic [ref=e549]: t
                    - generic [ref=e550]:
                      - generic [ref=e551]: −
                      - generic [ref=e552]: "3"
                      - generic [ref=e553]: /
                      - generic [ref=e554]: "4"
                  - generic [ref=e555]: ","
                  - generic [ref=e556]:
                    - generic [ref=e557]: t
                    - generic [ref=e558]:
                      - generic [ref=e559]: −
                      - generic [ref=e560]: "1"
                      - generic [ref=e561]: /
                      - generic [ref=e562]: "4"
                  - generic [ref=e563]: +
                  - generic [ref=e564]:
                    - generic [ref=e565]: t
                    - generic [ref=e566]:
                      - generic [ref=e567]: "1"
                      - generic [ref=e568]: /
                      - generic [ref=e569]: "4"
                  - generic [ref=e570]: )
              - generic [aria-hidden] [ref=e571]:
                - generic [ref=e572]:
                  - generic [ref=e573]:
                    - text: V
                    - generic [ref=e574]: D
                  - text: (t) =
                - generic [ref=e582]:
                  - generic [ref=e583]:
                    - text: F
                    - generic [ref=e584]: D
                  - text: (−
                  - generic [ref=e592]:
                    - text: t
                    - generic [ref=e593]: −3/4
                  - text: ","
                  - generic [ref=e599]:
                    - text: t
                    - generic [ref=e600]: −1/4
                  - text: +
                - generic [ref=e606]:
                  - generic [ref=e607]:
                    - text: t
                    - generic [ref=e608]: 1/4
                  - text: )
            - list [ref=e614]:
              - listitem [ref=e615]: 原始和式F，不是未经换元的Dubrovnik
              - listitem [ref=e616]: 单圈1；非空有向链环，同图writhe
              - listitem [ref=e617]: 形式上先在Q(A)或适当局部化中作a=−A³、z=A+A⁻¹；化简落回Z[A±1]
            - paragraph [ref=e618]: 界面不提供任意图F计算；有限curl/已注明的文献三叶式可以独立核对。
            - generic "本段文献依据" [ref=e619]:
              - group [ref=e620]:
                - generic "来源 An Invariant of Regular Isotopy Proposition3.2 p432/PDF17；Monthly1988 pp222–223" [ref=e621] [cursor=pointer]:
                  - text: 来源 An Invariant of Regular Isotopy
                  - generic [ref=e622]: Proposition3.2 p432/PDF17；Monthly1988 pp222–223
            - text: 边的含义与条件：项目代理依据所列原始文献整理；这不是 Lean 提取的形式依赖。
          - article [ref=e623]:
            - generic [ref=e624]:
              - link "同一有向结图" [ref=e625] [cursor=pointer]:
                - /url: "#draw"
              - generic [ref=e626]:
                - strong [ref=e627]: 同图追踪Wirtinger与Fox，独立于态和
                - text: →
              - link "Fox–Alexander 单位类" [ref=e628] [cursor=pointer]:
                - /url: "#knowledge/alexander-matrix"
            - generic [ref=e631]:
              - math [ref=e633]:
                - generic [ref=e635]:
                  - generic [ref=e636]: D
                  - generic [ref=e637]: ⟼
                  - generic [ref=e638]: Wirtinger words
                  - generic [ref=e639]: ⟼
                  - generic [ref=e640]: J
                  - generic [ref=e641]: (
                  - generic [ref=e642]: t
                  - generic [ref=e643]: )
                  - generic [ref=e644]: ⟼
                  - generic [ref=e645]:
                    - generic [ref=e646]: Δ
                    - generic [ref=e647]: K
                  - generic [ref=e648]: (
                  - generic [ref=e649]: t
                  - generic [ref=e650]: )
                  - generic [ref=e651]: (
                  - generic [ref=e652]:
                    - generic [ref=e653]: m
                    - generic [ref=e654]: o
                    - generic [ref=e655]: d
                  - generic [ref=e656]: ±
                  - generic [ref=e657]:
                    - generic [ref=e658]: t
                    - generic [ref=e659]: k
                  - generic [ref=e660]: )
              - generic [aria-hidden] [ref=e661]:
                - generic [ref=e662]: D ⟼
                - generic [ref=e663]:
                  - generic [ref=e664]: Wirtinger words
                  - text: ⟼
                - generic [ref=e665]: J(t) ⟼
                - generic [ref=e666]:
                  - generic [ref=e667]:
                    - text: Δ
                    - generic [ref=e668]: K
                  - text: (t)
                - generic [ref=e676]:
                  - text: (
                  - generic [ref=e677]: mod
                  - text: ±
                - generic [ref=e679]:
                  - generic [ref=e680]:
                    - text: t
                    - generic [ref=e681]: k
                  - text: )
            - list [ref=e686]:
              - listitem [ref=e687]: 当前Fox算法限单结
              - listitem [ref=e688]: 删末行末列及全部原始矩阵由当前Diagram实际生成
              - listitem [ref=e689]: 几何生成元与deck变量沿项目已有x=mu^-1约定
            - paragraph [ref=e690]: 当前图实际计算；不把原1928区域矩阵说成当前Fox矩阵。
            - generic "本段文献依据" [ref=e691]:
              - group [ref=e692]:
                - generic "来源 Topological Invariants of Knots and Links 历史来源§3–4 pp278–281；当前Fox/覆盖论证见既有课程" [ref=e693] [cursor=pointer]:
                  - text: 来源 Topological Invariants of Knots and Links
                  - generic [ref=e694]: 历史来源§3–4 pp278–281；当前Fox/覆盖论证见既有课程
            - text: 边的含义与条件：项目代理依据所列原始文献整理；这不是 Lean 提取的形式依赖。
        - paragraph [ref=e695]: Alexander与Jones在同图上并行比较，不能凭一个三叶例的相等推出一般关系。
        - heading "二元 F 特化为 Jones：把换元和归一化都写全" [level=2] [ref=e696]
        - generic [ref=e699]:
          - math [ref=e701]:
            - generic [ref=e703]:
              - generic [ref=e704]:
                - generic [ref=e705]: Λ
                - generic [ref=e706]: D
              - generic [ref=e707]: (
              - generic [ref=e708]: −
              - generic [ref=e709]:
                - generic [ref=e710]: A
                - generic [ref=e711]: "3"
              - generic [ref=e712]: ","
              - generic [ref=e713]: A
              - generic [ref=e714]: +
              - generic [ref=e715]:
                - generic [ref=e716]: A
                - generic [ref=e717]:
                  - generic [ref=e718]: −
                  - generic [ref=e719]: "1"
              - generic [ref=e720]: )
              - generic [ref=e721]: =
              - generic [ref=e722]: ⟨
              - generic [ref=e723]: D
              - generic [ref=e724]: ⟩
          - generic [aria-hidden] [ref=e725]:
            - generic [ref=e726]:
              - generic [ref=e727]:
                - text: Λ
                - generic [ref=e728]: D
              - text: (−
              - generic [ref=e736]:
                - text: A
                - generic [ref=e737]: "3"
              - text: ", A +"
            - generic [ref=e742]:
              - generic [ref=e743]:
                - text: A
                - generic [ref=e744]: −1
              - text: ) =
            - generic [ref=e750]: ⟨D⟩
        - generic [ref=e753]:
          - math [ref=e755]:
            - generic [ref=e757]:
              - generic [ref=e758]:
                - generic [ref=e759]: F
                - generic [ref=e760]: D
              - generic [ref=e761]: (
              - generic [ref=e762]: −
              - generic [ref=e763]:
                - generic [ref=e764]: A
                - generic [ref=e765]: "3"
              - generic [ref=e766]: ","
              - generic [ref=e767]: A
              - generic [ref=e768]: +
              - generic [ref=e769]:
                - generic [ref=e770]: A
                - generic [ref=e771]:
                  - generic [ref=e772]: −
                  - generic [ref=e773]: "1"
              - generic [ref=e774]: )
              - generic [ref=e775]: =
              - generic [ref=e776]: (
              - generic [ref=e777]: −
              - generic [ref=e778]:
                - generic [ref=e779]: A
                - generic [ref=e780]: "3"
              - generic [ref=e781]:
                - generic [ref=e782]: )
                - generic [ref=e783]:
                  - generic [ref=e784]: −
                  - generic [ref=e785]: w
                  - generic [ref=e786]: (
                  - generic [ref=e787]: D
                  - generic [ref=e788]: )
              - generic [ref=e789]: ⟨
              - generic [ref=e790]: D
              - generic [ref=e791]: ⟩
          - generic [aria-hidden] [ref=e792]:
            - generic [ref=e793]:
              - generic [ref=e794]:
                - text: F
                - generic [ref=e795]: D
              - text: (−
              - generic [ref=e803]:
                - text: A
                - generic [ref=e804]: "3"
              - text: ", A +"
            - generic [ref=e809]:
              - generic [ref=e810]:
                - text: A
                - generic [ref=e811]: −1
              - text: ) =
            - generic [ref=e817]:
              - text: (−
              - generic [ref=e818]:
                - text: A
                - generic [ref=e819]: "3"
              - generic [ref=e824]:
                - text: )
                - generic [ref=e825]: −w(D)
              - text: ⟨D⟩
        - paragraph [ref=e831]: Q(A)先作合法代换，结果为Z[A±1]中的Laurent多项式；也可用Z[A±1,(A+A^-1)^-1]。
        - list [ref=e832]:
          - listitem [ref=e833]: 把两种bracket交叉展开相加，平滑共同系数变成A+A⁻¹。
          - listitem [ref=e834]: 正卷曲乘−A³、负卷曲乘−A⁻³，与a及其逆匹配；单圈仍1。
          - listitem [ref=e835]: 调用原始和式Λ的存在唯一性识别两者，而非从单一四图恒等式直接宣称一般不变量。
          - listitem [ref=e836]: 乘同一writhe归一化因子，再令A=t⁻¹/⁴。
        - generic "本段文献依据" [ref=e837]:
          - group [ref=e838]:
            - generic "来源 An Invariant of Regular Isotopy Proposition3.2 p432" [ref=e839] [cursor=pointer]:
              - text: 来源 An Invariant of Regular Isotopy
              - generic [ref=e840]: Proposition3.2 p432
        - region "文献三叶式的可复核特化" [ref=e841]:
          - heading "固定三叶例：独立代数核对文献式" [level=3] [ref=e842]
          - paragraph [ref=e843]: 下面的二元式来自文献固定三叶图。它的特化结果与本页当前12点正三叶图的实际 Jones 结果对照；本项目没有声称从这12点图自动提取了二元 F。
          - generic [ref=e846]:
            - math [ref=e848]:
              - generic [ref=e850]:
                - generic [ref=e851]:
                  - generic [ref=e852]: F
                  - generic [ref=e853]: T
                - generic [ref=e854]: (
                - generic [ref=e855]: a
                - generic [ref=e856]: ","
                - generic [ref=e857]: z
                - generic [ref=e858]: )
                - generic [ref=e859]: =
                - generic [ref=e860]: (
                - generic [ref=e861]:
                  - generic [ref=e862]: a
                  - generic [ref=e863]:
                    - generic [ref=e864]: −
                    - generic [ref=e865]: "2"
                - generic [ref=e866]: +
                - generic [ref=e867]:
                  - generic [ref=e868]: a
                  - generic [ref=e869]:
                    - generic [ref=e870]: −
                    - generic [ref=e871]: "4"
                - generic [ref=e872]: )
                - generic [ref=e873]:
                  - generic [ref=e874]: z
                  - generic [ref=e875]: "2"
                - generic [ref=e876]: +
                - generic [ref=e877]: (
                - generic [ref=e878]:
                  - generic [ref=e879]: a
                  - generic [ref=e880]:
                    - generic [ref=e881]: −
                    - generic [ref=e882]: "3"
                - generic [ref=e883]: +
                - generic [ref=e884]:
                  - generic [ref=e885]: a
                  - generic [ref=e886]:
                    - generic [ref=e887]: −
                    - generic [ref=e888]: "5"
                - generic [ref=e889]: )
                - generic [ref=e890]: z
                - generic [ref=e891]: −
                - generic [ref=e892]: "2"
                - generic [ref=e893]:
                  - generic [ref=e894]: a
                  - generic [ref=e895]:
                    - generic [ref=e896]: −
                    - generic [ref=e897]: "2"
                - generic [ref=e898]: −
                - generic [ref=e899]:
                  - generic [ref=e900]: a
                  - generic [ref=e901]:
                    - generic [ref=e902]: −
                    - generic [ref=e903]: "4"
            - generic [aria-hidden] [ref=e904]:
              - generic [ref=e905]:
                - generic [ref=e906]:
                  - text: F
                  - generic [ref=e907]: T
                - text: (a, z) =
              - generic [ref=e915]:
                - text: (
                - generic [ref=e916]:
                  - text: a
                  - generic [ref=e917]: −2
                - text: +
              - generic [ref=e923]:
                - generic [ref=e924]:
                  - text: a
                  - generic [ref=e925]: −4
                - text: )
                - generic [ref=e931]:
                  - text: z
                  - generic [ref=e932]: "2"
                - text: +
              - generic [ref=e937]:
                - text: (
                - generic [ref=e938]:
                  - text: a
                  - generic [ref=e939]: −3
                - text: +
              - generic [ref=e945]:
                - generic [ref=e946]:
                  - text: a
                  - generic [ref=e947]: −5
                - text: )z −
              - generic [ref=e953]:
                - text: "2"
                - generic [ref=e954]:
                  - text: a
                  - generic [ref=e955]: −2
                - text: −
              - generic [ref=e962]:
                - text: a
                - generic [ref=e963]: −4
          - list [ref=e969]:
            - listitem [ref=e970]:
              - generic [ref=e972]:
                - math [ref=e974]:
                  - generic [ref=e976]:
                    - generic [ref=e977]:
                      - generic [ref=e978]: Λ
                      - generic [ref=e979]: T
                    - generic [ref=e980]: =
                    - generic [ref=e981]:
                      - generic [ref=e982]: a
                      - generic [ref=e983]: "3"
                    - generic [ref=e984]:
                      - generic [ref=e985]: F
                      - generic [ref=e986]: T
                - generic [aria-hidden] [ref=e987]:
                  - generic [ref=e988]:
                    - generic [ref=e989]:
                      - text: Λ
                      - generic [ref=e990]: T
                    - text: =
                  - generic [ref=e998]:
                    - generic [ref=e999]:
                      - text: a
                      - generic [ref=e1000]: "3"
                    - generic [ref=e1005]:
                      - text: F
                      - generic [ref=e1006]: T
            - listitem [ref=e1014]:
              - generic [ref=e1016]:
                - math [ref=e1018]:
                  - generic [ref=e1020]:
                    - generic [ref=e1021]:
                      - generic [ref=e1022]: F
                      - generic [ref=e1023]: T
                    - generic [ref=e1024]: (
                    - generic [ref=e1025]: −
                    - generic [ref=e1026]:
                      - generic [ref=e1027]: A
                      - generic [ref=e1028]: "3"
                    - generic [ref=e1029]: ","
                    - generic [ref=e1030]: A
                    - generic [ref=e1031]: +
                    - generic [ref=e1032]:
                      - generic [ref=e1033]: A
                      - generic [ref=e1034]:
                        - generic [ref=e1035]: −
                        - generic [ref=e1036]: "1"
                    - generic [ref=e1037]: )
                    - generic [ref=e1038]: =
                    - generic [ref=e1039]:
                      - generic [ref=e1040]: A
                      - generic [ref=e1041]:
                        - generic [ref=e1042]: −
                        - generic [ref=e1043]: "4"
                    - generic [ref=e1044]: +
                    - generic [ref=e1045]:
                      - generic [ref=e1046]: A
                      - generic [ref=e1047]:
                        - generic [ref=e1048]: −
                        - generic [ref=e1049]: "12"
                    - generic [ref=e1050]: −
                    - generic [ref=e1051]:
                      - generic [ref=e1052]: A
                      - generic [ref=e1053]:
                        - generic [ref=e1054]: −
                        - generic [ref=e1055]: "16"
                - generic [aria-hidden] [ref=e1056]:
                  - generic [ref=e1057]:
                    - generic [ref=e1058]:
                      - text: F
                      - generic [ref=e1059]: T
                    - text: (−
                    - generic [ref=e1067]:
                      - text: A
                      - generic [ref=e1068]: "3"
                    - text: ", A +"
                  - generic [ref=e1073]:
                    - generic [ref=e1074]:
                      - text: A
                      - generic [ref=e1075]: −1
                    - text: ) =
                  - generic [ref=e1081]:
                    - generic [ref=e1082]:
                      - text: A
                      - generic [ref=e1083]: −4
                    - text: +
                  - generic [ref=e1089]:
                    - generic [ref=e1090]:
                      - text: A
                      - generic [ref=e1091]: −12
                    - text: −
                  - generic [ref=e1098]:
                    - text: A
                    - generic [ref=e1099]: −16
            - listitem [ref=e1105]:
              - generic [ref=e1107]:
                - math [ref=e1109]:
                  - generic [ref=e1111]:
                    - generic [ref=e1112]:
                      - generic [ref=e1113]: Λ
                      - generic [ref=e1114]: T
                    - generic [ref=e1115]: (
                    - generic [ref=e1116]: −
                    - generic [ref=e1117]:
                      - generic [ref=e1118]: A
                      - generic [ref=e1119]: "3"
                    - generic [ref=e1120]: ","
                    - generic [ref=e1121]: A
                    - generic [ref=e1122]: +
                    - generic [ref=e1123]:
                      - generic [ref=e1124]: A
                      - generic [ref=e1125]:
                        - generic [ref=e1126]: −
                        - generic [ref=e1127]: "1"
                    - generic [ref=e1128]: )
                    - generic [ref=e1129]: =
                    - generic [ref=e1130]: −
                    - generic [ref=e1131]:
                      - generic [ref=e1132]: A
                      - generic [ref=e1133]: "5"
                    - generic [ref=e1134]: −
                    - generic [ref=e1135]:
                      - generic [ref=e1136]: A
                      - generic [ref=e1137]:
                        - generic [ref=e1138]: −
                        - generic [ref=e1139]: "3"
                    - generic [ref=e1140]: +
                    - generic [ref=e1141]:
                      - generic [ref=e1142]: A
                      - generic [ref=e1143]:
                        - generic [ref=e1144]: −
                        - generic [ref=e1145]: "7"
                - generic [aria-hidden] [ref=e1146]:
                  - generic [ref=e1147]:
                    - generic [ref=e1148]:
                      - text: Λ
                      - generic [ref=e1149]: T
                    - text: (−
                    - generic [ref=e1157]:
                      - text: A
                      - generic [ref=e1158]: "3"
                    - text: ", A +"
                  - generic [ref=e1163]:
                    - generic [ref=e1164]:
                      - text: A
                      - generic [ref=e1165]: −1
                    - text: ) =
                  - generic [ref=e1171]:
                    - text: −
                    - generic [ref=e1172]:
                      - text: A
                      - generic [ref=e1173]: "5"
                    - text: −
                  - generic [ref=e1178]:
                    - generic [ref=e1179]:
                      - text: A
                      - generic [ref=e1180]: −3
                    - text: +
                  - generic [ref=e1187]:
                    - text: A
                    - generic [ref=e1188]: −7
            - listitem [ref=e1194]:
              - generic [ref=e1196]:
                - math [ref=e1198]:
                  - generic [ref=e1200]:
                    - generic [ref=e1201]:
                      - generic [ref=e1202]: V
                      - generic [ref=e1203]: T
                    - generic [ref=e1204]: (
                    - generic [ref=e1205]: t
                    - generic [ref=e1206]: )
                    - generic [ref=e1207]: =
                    - generic [ref=e1208]: t
                    - generic [ref=e1209]: +
                    - generic [ref=e1210]:
                      - generic [ref=e1211]: t
                      - generic [ref=e1212]: "3"
                    - generic [ref=e1213]: −
                    - generic [ref=e1214]:
                      - generic [ref=e1215]: t
                      - generic [ref=e1216]: "4"
                - generic [aria-hidden] [ref=e1217]:
                  - generic [ref=e1218]:
                    - generic [ref=e1219]:
                      - text: V
                      - generic [ref=e1220]: T
                    - text: (t) =
                  - generic [ref=e1228]: t +
                  - generic [ref=e1229]:
                    - generic [ref=e1230]:
                      - text: t
                      - generic [ref=e1231]: "3"
                    - text: −
                  - generic [ref=e1237]:
                    - text: t
                    - generic [ref=e1238]: "4"
          - paragraph [ref=e1243]: 二元F系文献固定三叶例，独立代数重算；不是从任意当前Diagram计算F。 生成器使用独立整数系数双 Laurent 展开，原始输入、运算与断言保存在随包研究证据中。
          - generic "本段文献依据" [ref=e1244]:
            - group [ref=e1245]:
              - generic "来源 An Invariant of Regular Isotopy pp422–423，Figure4(3)" [ref=e1246] [cursor=pointer]:
                - text: 来源 An Invariant of Regular Isotopy
                - generic [ref=e1247]: pp422–423，Figure4(3)
        - group [ref=e1248]:
          - generic "原文排印差异与 Dubrovnik 约定" [ref=e1249] [cursor=pointer]
        - heading "比较不变量能读出什么" [level=2] [ref=e1250]
        - paragraph [ref=e1251]: 同图计算允许核查每条路线自己的定义、规范和中间量。一次三叶例相等不能证明两个不变量一般互相决定；非平凡的不变量值相同也不能证明两个结同痕。
        - list [ref=e1252]:
          - listitem [ref=e1253]: 不提供任意图的二变量F计算器。
          - listitem [ref=e1254]: 有限curl补偿、文献三叶特化、一般存在唯一性与当前输入Lean接受分别标识。
          - listitem [ref=e1255]: 不声称Alexander是此原始和式F的一般特化，也不从少数共同值推出两个不变量可相互恢复。
          - listitem [ref=e1256]: 不把HOMFLY、原始和式Kauffman、Dubrovnik或单变量bracket混成同一规则。
          - listitem [ref=e1257]: 旧35/45图、38课及既有证明状态继续保留；本轮课程新增不用于抬高完整覆盖率。
          - listitem [ref=e1258]: 真人教师、学生和参与者均为0。
      - paragraph [ref=e1262]: 选中间量看来源，再进入定义与证明页核对范围。计算结果、自然语言论证和实际 Lean 回执分别提供不同证据。
  - contentinfo [ref=e1263]:
    - generic [ref=e1264]: 浏览器内精确计算
    - link "第三方许可" [ref=e1266] [cursor=pointer]:
      - /url: ./THIRD_PARTY_NOTICES.md
    - generic [ref=e1267]:
      - text: Lean 4.24
      - generic [ref=e1268]: ·
      - text: 静态声明审计已保存 · 实时核验需本机服务
```

# Test source

```ts
  13  |   await expect(page.locator('.lean-source pre')).toContainText('structure Claim');
  14  |   await page.getByRole('link',{name:/返回原命题：当前 Fox/}).click();
  15  |   await expect(page).toHaveURL(/#theorem\/fox-certificate-soundness$/);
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
  28  |   await expect(proof.getByLabel('从本命题走向拓扑应用的剩余命题')).toContainText('同一 ±t^k 单位类');
  29  |   await expect(proof.locator('.katex-error')).toHaveCount(0);
  30  |   await contract.scrollIntoViewIfNeeded();
  31  |   await page.screenshot({path:dir+'/fox-actual-type-and-source.png'});
  32  | });
  33  | 
  34  | test('starts at the Fox proposition, accepts the real trefoil certificate then really rejects one changed matrix coefficient',async({page},info)=>{
  35  |   test.setTimeout(90_000);
  36  |   await page.goto('/#theorem/fox-certificate-soundness');
  37  |   await page.getByRole('link',{name:/同一张三叶图：关系字/}).click();
  38  |   const routes=page.getByTestId('invariant-routes');
  39  |   await routes.getByRole('button',{name:'Alexander 路线',exact:true}).click();
  40  |   await routes.getByRole('navigation',{name:'Alexander步骤'}).getByRole('button',{name:/核验这次计算/}).click();
  41  |   const certificate=routes.getByRole('region',{name:'当前绘图 Fox 计算证书',exact:true});
  42  |   const acceptedPromise=page.waitForResponse(r=>r.url().endsWith('/api/verify-fox')&&r.request().method()==='POST');
  43  |   await certificate.getByRole('button',{name:'用 Lean 核验当前 Fox 计算',exact:true}).click();
  44  |   const acceptedResponse=await acceptedPromise;
  45  |   const original=acceptedResponse.request().postDataJSON();
  46  |   const accepted=await acceptedResponse.json();
  47  |   expect(accepted).toEqual({status:'accepted',theorem:'KnotLab.FoxCheck.check_sound',inputKey:original.inputKey});
  48  |   await expect(page.getByTestId('drawing-fox-certificate-status')).toHaveText('Lean 已核验当前 Fox 计算');
  49  |   await certificate.getByRole('button',{name:'填入一个错误系数',exact:true}).click();
  50  |   const rejectedPromise=page.waitForResponse(r=>r.url().endsWith('/api/verify-fox')&&r.request().method()==='POST');
  51  |   await certificate.getByRole('button',{name:'提交改动后的证书',exact:true}).click();
  52  |   const rejectedResponse=await rejectedPromise;
  53  |   const altered=rejectedResponse.request().postDataJSON();
  54  |   const rejected=await rejectedResponse.json();
  55  |   expect(rejected).toMatchObject({status:'rejected',stage:'lean'});
  56  |   expect(altered.drawing).toEqual(original.drawing);
  57  |   expect(altered.presentation).toEqual(original.presentation);
  58  |   expect(altered.minor).toEqual(original.minor);
  59  |   const differences=[];
  60  |   for(let i=0;i<original.matrix.length;i++)for(let j=0;j<original.matrix[i].length;j++)for(let k=0;k<original.matrix[i][j].length;k++){
  61  |     if(altered.matrix[i][j][k][1]!==original.matrix[i][j][k][1])differences.push({row:i,column:j,term:k,from:original.matrix[i][j][k],to:altered.matrix[i][j][k]});
  62  |   }
  63  |   expect(differences).toHaveLength(1);
  64  |   await expect(page.getByTestId('fox-tamper-status')).toHaveText('本机 Lean 已实际拒绝改动后的矩阵');
  65  |   const observation={mocked:false,productionPreview:process.env.KNOTLAB_E2E_PREVIEW==='1',checkedAt:new Date().toISOString(),
  66  |     executableSha256:createHash('sha256').update(readFileSync('formalization/.lake/build/bin/knotcheck')).digest('hex'),
  67  |     original,accepted,altered,rejected,differences};
  68  |   const body=JSON.stringify(observation,null,2)+'\n';
  69  |   writeFileSync(dir+'/trefoil-accept-and-one-coefficient-reject.json',body);
  70  |   await info.attach('Real Lean accept then coefficient reject',{body,contentType:'application/json'});
  71  |   await certificate.getByRole('heading',{name:'再改动一个矩阵系数'}).scrollIntoViewIfNeeded();
  72  |   await page.screenshot({path:dir+'/trefoil-real-rejection.png'});
  73  | });
  74  | 
  75  | test('opens two-variable Kauffman from the knowledge graph and reaches four diagrams, original source, examples and the compiled conditional proof',async({page})=>{
  76  |   await page.goto('/#knowledge/kauffman-two');
  77  |   await expect(page.locator('.node-detail')).toContainText('一般 Λ 存在唯一性仍依赖所列文献');
  78  |   await page.locator('.node-detail').getByRole('link',{name:/不变量脉络 · 同一张三叶图/}).click();
  79  |   const routes=page.getByTestId('invariant-routes');
  80  |   await routes.getByRole('button',{name:'二元 Kauffman',exact:true}).click();
  81  |   await expect(routes.getByLabel('相同盘外接线的四图关系').locator('svg')).toHaveCount(4);
  82  |   await routes.getByRole('button',{name:'负卷曲',exact:true}).click();
  83  |   await expect(routes.getByTestId('kauffman-curl-ledger')).toContainText('w(D)=−1');
  84  |   await expect(routes.locator('.katex-error')).toHaveCount(0);
  85  |   await routes.getByRole('link',{name:/定理、证明与 Lean/}).click();
  86  |   const proof=page.getByTestId('proof-workspace');
  87  |   await expect(page).toHaveURL(/#theorem\/kauffman-ri-normalization$/);
  88  |   await expect(proof.getByTestId('proof-one-sentence')).toContainText('明确给定');
  89  |   const positive=proof.getByTestId('proof-contract').first();
  90  |   await positive.getByText('展开实际类型、证明正文与公理',{exact:true}).click();
  91  |   await expect(positive.locator('pre').first()).toContainText('curled = ↑a * base →');
  92  |   await expect(positive.locator('.lean-source pre')).toContainText('theorem positive_curl_normalization');
  93  |   const downloadPromise=page.waitForEvent('download');
  94  |   await positive.getByRole('button',{name:'下载完整 Lean 模块',exact:true}).click();
  95  |   const download=await downloadPromise;
  96  |   expect(download.suggestedFilename()).toBe('Kauffman.lean');
  97  |   expect(readFileSync((await download.path())!,'utf8')).toBe(readFileSync('formalization/KnotLab/Kauffman.lean','utf8'));
  98  |   await expect(proof.getByLabel('从本命题走向拓扑应用的剩余命题')).toContainText('一般Lean证明');
  99  |   await positive.scrollIntoViewIfNeeded();
  100 |   await page.screenshot({path:dir+'/kauffman-conditional-lean.png'});
  101 | });
  102 | 
  103 | test('history has exact substitutions and primary locators, and five proof pages remain usable at 390px in both themes',async({page})=>{
  104 |   await page.setViewportSize({width:390,height:844});
  105 |   await page.goto('/#invariants');
  106 |   const routes=page.getByTestId('invariant-routes');
  107 |   await routes.getByRole('button',{name:'历史与关系',exact:true}).click();
  108 |   const history=routes.getByLabel('不变量历史与数学关系');
  109 |   await expect(history).toContainText('Theorem2.3');
  110 |   await expect(history).toContainText('Q(A)');
  111 |   await expect(history.getByLabel('带含义的三条不变量关系图').locator('article')).toHaveCount(3);
  112 |   await expect(history.locator('.katex-error')).toHaveCount(0);
> 113 |   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
      |                                                                                       ^ Error: expect(received).toBe(expected) // Object.is equality
  114 |   await history.getByRole('heading',{name:'数学关系：每条边具体意味着什么'}).scrollIntoViewIfNeeded();
  115 |   await page.screenshot({path:dir+'/history-390-light.png'});
  116 |   for(const theme of ['dark','light']){
  117 |     await page.evaluate(value=>{localStorage.setItem('knotlab-theme',value);},theme);
  118 |     for(const id of ['fox-certificate-soundness','fox-wirtinger-row','annular-state-sum','curl-normalization','kauffman-ri-normalization']){
  119 |       await page.goto('/#theorem/'+id);await page.reload();
  120 |       const proof=page.getByTestId('proof-workspace');
  121 |       await expect(proof.getByTestId('proof-one-sentence')).toBeVisible();
  122 |       await proof.getByTestId('proof-contract').first().getByText('展开实际类型、证明正文与公理',{exact:true}).click();
  123 |       await expect(proof.locator('.katex-error')).toHaveCount(0);
  124 |       expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' '+theme).toBe(true);
  125 |     }
  126 |   }
  127 | });
  128 | 
```