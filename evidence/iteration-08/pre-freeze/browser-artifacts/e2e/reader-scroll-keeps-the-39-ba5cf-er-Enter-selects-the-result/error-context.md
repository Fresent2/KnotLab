# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: reader-scroll.spec.ts >> keeps the 390px directory open while typing a theorem search and closes it after Enter selects the result
- Location: tests/e2e/reader-scroll.spec.ts:252:1

# Error details

```
Error: Header button  文献图书馆 should stay inside the header and above the reading toolbar

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 391
Received:    474.25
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
    - region "知识阅读工作区" [ref=e57]:
      - generic [ref=e58]:
        - generic [ref=e59]:
          - generic [ref=e60]:
            - button "展开知识目录" [ref=e61] [cursor=pointer]
            - generic [ref=e65]:
              - generic [ref=e66]: 知识阅读
              - strong [ref=e67]: 查定理
          - generic [ref=e68]:
            - button "展开纽结库" [ref=e69] [cursor=pointer]:
              - strong [ref=e70]: 三叶结
            - button "本页目录" [ref=e73] [cursor=pointer]
        - region "知识正文" [ref=e75]:
          - generic "知识图谱" [ref=e77]:
            - article [ref=e79]:
              - link "条目链接" [ref=e80] [cursor=pointer]:
                - /url: "#knowledge/trefoil-eight-states"
              - generic [ref=e81]: 例题 · 多项式
              - heading "正三叶结的八态账本" [level=2] [ref=e84]
              - paragraph [ref=e85]: The eight states of the positive trefoil
              - generic [ref=e86]:
                - generic [ref=e87]: 命题与适用条件
                - paragraph [ref=e88]:
                  - text: 固定两股闭辫
                  - generic [ref=e90]:
                    - math [ref=e92]:
                      - generic [ref=e94]:
                        - generic [ref=e95]: β
                        - generic [ref=e96]: =
                        - generic [ref=e97]:
                          - generic [ref=e98]: σ
                          - generic [ref=e99]: "1"
                          - generic [ref=e100]: "3"
                    - generic [aria-hidden] [ref=e101]:
                      - generic [ref=e102]: β =
                      - generic [ref=e104]:
                        - text: σ
                        - generic [ref=e108]:
                          - generic [ref=e109]: "1"
                          - generic [ref=e111]: "3"
                  - text: 、XY标准正交叉和本项目A/B约定。八个状态的圈数按AAA到BBB顺序为2,1,1,2,1,2,2,3；精确相加得到bracket
                  - generic [ref=e117]:
                    - math [ref=e119]:
                      - generic [ref=e121]:
                        - generic [ref=e122]: =
                        - generic [ref=e123]: −
                        - generic [ref=e124]:
                          - generic [ref=e125]: A
                          - generic [ref=e126]: "5"
                        - generic [ref=e127]: −
                        - generic [ref=e128]:
                          - generic [ref=e129]: A
                          - generic [ref=e130]:
                            - generic [ref=e131]: −
                            - generic [ref=e132]: "3"
                        - generic [ref=e133]: +
                        - generic [ref=e134]:
                          - generic [ref=e135]: A
                          - generic [ref=e136]:
                            - generic [ref=e137]: −
                            - generic [ref=e138]: "7"
                    - generic [aria-hidden] [ref=e139]:
                      - generic [ref=e140]: =
                      - generic [ref=e141]:
                        - text: −
                        - generic [ref=e142]:
                          - text: A
                          - generic [ref=e143]: "5"
                        - text: −
                      - generic [ref=e149]:
                        - generic [ref=e150]:
                          - text: A
                          - generic [ref=e151]: −3
                        - text: +
                      - generic [ref=e158]:
                        - text: A
                        - generic [ref=e159]: −7
                  - text: 。
              - generic [ref=e167]:
                - math [ref=e169]:
                  - generic [ref=e171]:
                    - generic [ref=e172]: ⟨
                    - generic [ref=e173]:
                      - generic [ref=e174]:
                        - generic [ref=e175]: σ
                        - generic [ref=e176]: "1"
                        - generic [ref=e177]: "3"
                      - generic [ref=e178]: ^
                    - generic [ref=e179]: ⟩
                    - generic [ref=e180]: =
                    - generic [ref=e181]:
                      - generic [ref=e182]: A
                      - generic [ref=e183]: "3"
                    - generic [ref=e184]: δ
                    - generic [ref=e185]: +
                    - generic [ref=e186]: "3"
                    - generic [ref=e187]: A
                    - generic [ref=e188]: +
                    - generic [ref=e189]: "3"
                    - generic [ref=e190]:
                      - generic [ref=e191]: A
                      - generic [ref=e192]:
                        - generic [ref=e193]: −
                        - generic [ref=e194]: "1"
                    - generic [ref=e195]: δ
                    - generic [ref=e196]: +
                    - generic [ref=e197]:
                      - generic [ref=e198]: A
                      - generic [ref=e199]:
                        - generic [ref=e200]: −
                        - generic [ref=e201]: "3"
                    - generic [ref=e202]:
                      - generic [ref=e203]: δ
                      - generic [ref=e204]: "2"
                    - generic [ref=e205]: =
                    - generic [ref=e206]: −
                    - generic [ref=e207]:
                      - generic [ref=e208]: A
                      - generic [ref=e209]: "5"
                    - generic [ref=e210]: −
                    - generic [ref=e211]:
                      - generic [ref=e212]: A
                      - generic [ref=e213]:
                        - generic [ref=e214]: −
                        - generic [ref=e215]: "3"
                    - generic [ref=e216]: +
                    - generic [ref=e217]:
                      - generic [ref=e218]: A
                      - generic [ref=e219]:
                        - generic [ref=e220]: −
                        - generic [ref=e221]: "7"
                - generic [aria-hidden] [ref=e222]:
                  - generic [ref=e223]:
                    - text: ⟨
                    - generic [ref=e228]:
                      - text: σ
                      - generic [ref=e232]:
                        - generic [ref=e233]: "1"
                        - generic [ref=e234]: "3"
                    - text: ⟩ =
                  - generic [ref=e243]:
                    - generic [ref=e244]:
                      - text: A
                      - generic [ref=e245]: "3"
                    - text: δ +
                  - generic [ref=e250]: 3A +
                  - generic [ref=e251]:
                    - text: "3"
                    - generic [ref=e252]:
                      - text: A
                      - generic [ref=e253]: −1
                    - text: δ +
                  - generic [ref=e259]:
                    - generic [ref=e260]:
                      - text: A
                      - generic [ref=e261]: −3
                    - generic [ref=e267]:
                      - text: δ
                      - generic [ref=e268]: "2"
                    - text: =
                  - generic [ref=e273]:
                    - text: −
                    - generic [ref=e274]:
                      - text: A
                      - generic [ref=e275]: "5"
                    - text: −
                  - generic [ref=e280]:
                    - generic [ref=e281]:
                      - text: A
                      - generic [ref=e282]: −3
                    - text: +
                  - generic [ref=e289]:
                    - text: A
                    - generic [ref=e290]: −7
              - generic "条目段落" [ref=e296]:
                - button "跳到推导" [ref=e297] [cursor=pointer]
                - button "跳到用途" [ref=e298] [cursor=pointer]
              - region "图示与直观" [ref=e299]:
                - heading "图示与直观" [level=3] [ref=e300]
                - figure "数学图解" [ref=e301]:
                  - generic [ref=e302]:
                    - generic [ref=e303]:
                      - strong [ref=e304]: 零B组
                      - group "当前平滑态" [ref=e307]:
                        - button "第 1 圈" [ref=e312] [cursor=pointer]:
                          - generic [aria-hidden]: "1"
                        - button "第 2 圈" [ref=e314] [cursor=pointer]:
                          - generic [aria-hidden]: "2"
                      - paragraph [ref=e316]:
                        - text: AAA：两圈，项为
                        - generic [ref=e318]:
                          - math [ref=e320]:
                            - generic [ref=e322]:
                              - generic [ref=e323]: −
                              - generic [ref=e324]:
                                - generic [ref=e325]: A
                                - generic [ref=e326]: "5"
                              - generic [ref=e327]: −
                              - generic [ref=e328]: A
                          - generic [aria-hidden] [ref=e329]:
                            - generic [ref=e330]:
                              - text: −
                              - generic [ref=e331]:
                                - text: A
                                - generic [ref=e332]: "5"
                              - text: −
                            - generic [ref=e338]: A
                        - text: 。
                    - generic [ref=e339]:
                      - strong [ref=e340]: 单B代表
                      - group "当前平滑态" [ref=e343]:
                        - button "第 1 圈" [ref=e347] [cursor=pointer]:
                          - generic [aria-hidden]: "1"
                      - paragraph [ref=e349]: ABA：一圈，与AAB、BAA分别各计一行。
                    - generic [ref=e350]:
                      - strong [ref=e351]: 保留全部分支
                      - img "保留全部分支" [ref=e352]:
                        - generic [ref=e353]:
                          - generic [ref=e354]: A
                          - generic [ref=e357]: B
                        - generic [ref=e360]:
                          - generic [ref=e361]: A
                          - generic [ref=e364]: B
                        - generic [ref=e367]:
                          - generic [ref=e368]: A
                          - generic [ref=e371]: B
                        - generic [ref=e394]: AAA
                        - generic [ref=e395]: AAB
                        - generic [ref=e396]: ABA
                        - generic [ref=e397]: ABB
                        - generic [ref=e398]: BAA
                        - generic [ref=e399]: BAB
                        - generic [ref=e400]: BBA
                        - generic [ref=e401]: BBB
                      - paragraph [ref=e402]: 每层二选一，三层共有八个叶子。
                  - generic [ref=e403]: 原图、完整状态和逐层展开树共用同一组交叉标签。
                - paragraph [ref=e404]: 把每项记上出处：同次幂可来自不同状态，只有相加完全部八行才能丢弃抵消项。
              - region "定义与推导" [ref=e405]:
                - heading "定义与构造" [level=3] [ref=e406]
                - paragraph [ref=e407]: 证明范围：本条给出上述有限定义域内的完整中文论证。本条是固定输入的手算与程序复算例。既有groupedBracket只证明给定圈权下的代数合并；若要说当前某态已Lean核验，仍需它自己的真实接受回执。
                - list [ref=e408]:
                  - listitem [ref=e409]:
                    - heading "固定输入和约定" [level=5] [ref=e410]
                    - paragraph [ref=e411]:
                      - text: 本例只指两股三个正生成元，正层
                      - generic [ref=e413]:
                        - math [ref=e415]:
                          - generic [ref=e416]: A
                        - generic [ref=e420]: A
                      - text: 贯通、
                      - generic [ref=e422]:
                        - math [ref=e424]:
                          - generic [ref=e425]: B
                        - generic [ref=e429]: B
                      - text: 回接，单圈值1。屏幕若选了别的结，应先载入本例；同名三叶镜像会反演
                      - generic [ref=e431]:
                        - math [ref=e433]:
                          - generic [ref=e434]: A
                        - generic [ref=e438]: A
                      - text: 指数。
                    - generic [ref=e441]:
                      - math [ref=e443]:
                        - generic [ref=e445]:
                          - generic [ref=e446]: β
                          - generic [ref=e447]: =
                          - generic [ref=e448]:
                            - generic [ref=e449]: σ
                            - generic [ref=e450]: "1"
                            - generic [ref=e451]: "3"
                          - generic [ref=e452]: ","
                          - generic [ref=e453]: δ
                          - generic [ref=e454]: =
                          - generic [ref=e455]: −
                          - generic [ref=e456]:
                            - generic [ref=e457]: A
                            - generic [ref=e458]: "2"
                          - generic [ref=e459]: −
                          - generic [ref=e460]:
                            - generic [ref=e461]: A
                            - generic [ref=e462]:
                              - generic [ref=e463]: −
                              - generic [ref=e464]: "2"
                      - generic [aria-hidden] [ref=e465]:
                        - generic [ref=e466]: β =
                        - generic [ref=e467]:
                          - generic [ref=e468]:
                            - text: σ
                            - generic [ref=e472]:
                              - generic [ref=e473]: "1"
                              - generic [ref=e474]: "3"
                          - text: ", δ ="
                        - generic [ref=e478]:
                          - text: −
                          - generic [ref=e479]:
                            - text: A
                            - generic [ref=e480]: "2"
                          - text: −
                        - generic [ref=e486]:
                          - text: A
                          - generic [ref=e487]: −2
                    - button "查依据 · 闭辫四端口与平滑层" [ref=e493] [cursor=pointer]
                  - listitem [ref=e494]:
                    - heading "列全八个状态" [level=5] [ref=e495]
                    - paragraph [ref=e496]:
                      - text: 先按每张完整平滑图逐弧追踪圈数，写下完整字和圈数，再展开每行。相同
                      - generic [ref=e498]:
                        - math [ref=e500]:
                          - generic [ref=e501]: B
                        - generic [ref=e505]: B
                      - text: 数在这个特定闭辫中有相同圈数；一般结不可未经检查就这样分组。
                    - generic [ref=e508]:
                      - math [ref=e510]:
                        - generic [ref=e512]:
                          - generic [ref=e513]:
                            - generic [ref=e514]: s
                            - generic [ref=e519]:
                              - generic [ref=e520]: a
                              - generic [ref=e521]: −
                              - generic [ref=e522]: b
                            - generic [ref=e523]: k
                            - generic [ref=e526]: 贡献
                          - generic [ref=e529]:
                            - generic [ref=e532]:
                              - generic [ref=e533]: A
                              - generic [ref=e534]: A
                              - generic [ref=e535]: A
                            - generic [ref=e536]: "3"
                            - generic [ref=e539]: "2"
                            - generic [ref=e544]:
                              - generic [ref=e545]: −
                              - generic [ref=e546]:
                                - generic [ref=e547]: A
                                - generic [ref=e548]: "5"
                              - generic [ref=e549]: −
                              - generic [ref=e550]: A
                          - generic [ref=e551]:
                            - generic [ref=e554]:
                              - generic [ref=e555]: A
                              - generic [ref=e556]: A
                              - generic [ref=e557]: B
                            - generic [ref=e558]: "1"
                            - generic [ref=e561]: "1"
                            - generic [ref=e564]: A
                          - generic [ref=e567]:
                            - generic [ref=e570]:
                              - generic [ref=e571]: A
                              - generic [ref=e572]: B
                              - generic [ref=e573]: A
                            - generic [ref=e574]: "1"
                            - generic [ref=e577]: "1"
                            - generic [ref=e580]: A
                          - generic [ref=e583]:
                            - generic [ref=e586]:
                              - generic [ref=e587]: A
                              - generic [ref=e588]: B
                              - generic [ref=e589]: B
                            - generic [ref=e592]:
                              - generic [ref=e593]: −
                              - generic [ref=e594]: "1"
                            - generic [ref=e595]: "2"
                            - generic [ref=e600]:
                              - generic [ref=e601]: −
                              - generic [ref=e602]: A
                              - generic [ref=e603]: −
                              - generic [ref=e604]:
                                - generic [ref=e605]: A
                                - generic [ref=e606]:
                                  - generic [ref=e607]: −
                                  - generic [ref=e608]: "3"
                          - generic [ref=e609]:
                            - generic [ref=e612]:
                              - generic [ref=e613]: B
                              - generic [ref=e614]: A
                              - generic [ref=e615]: A
                            - generic [ref=e616]: "1"
                            - generic [ref=e619]: "1"
                            - generic [ref=e622]: A
                          - generic [ref=e625]:
                            - generic [ref=e628]:
                              - generic [ref=e629]: B
                              - generic [ref=e630]: A
                              - generic [ref=e631]: B
                            - generic [ref=e634]:
                              - generic [ref=e635]: −
                              - generic [ref=e636]: "1"
                            - generic [ref=e637]: "2"
                            - generic [ref=e642]:
                              - generic [ref=e643]: −
                              - generic [ref=e644]: A
                              - generic [ref=e645]: −
                              - generic [ref=e646]:
                                - generic [ref=e647]: A
                                - generic [ref=e648]:
                                  - generic [ref=e649]: −
                                  - generic [ref=e650]: "3"
                          - generic [ref=e651]:
                            - generic [ref=e654]:
                              - generic [ref=e655]: B
                              - generic [ref=e656]: B
                              - generic [ref=e657]: A
                            - generic [ref=e660]:
                              - generic [ref=e661]: −
                              - generic [ref=e662]: "1"
                            - generic [ref=e663]: "2"
                            - generic [ref=e668]:
                              - generic [ref=e669]: −
                              - generic [ref=e670]: A
                              - generic [ref=e671]: −
                              - generic [ref=e672]:
                                - generic [ref=e673]: A
                                - generic [ref=e674]:
                                  - generic [ref=e675]: −
                                  - generic [ref=e676]: "3"
                          - generic [ref=e677]:
                            - generic [ref=e680]:
                              - generic [ref=e681]: B
                              - generic [ref=e682]: B
                              - generic [ref=e683]: B
                            - generic [ref=e686]:
                              - generic [ref=e687]: −
                              - generic [ref=e688]: "3"
                            - generic [ref=e689]: "3"
                            - generic [ref=e694]:
                              - generic [ref=e695]: A
                              - generic [ref=e696]: +
                              - generic [ref=e697]: "2"
                              - generic [ref=e698]:
                                - generic [ref=e699]: A
                                - generic [ref=e700]:
                                  - generic [ref=e701]: −
                                  - generic [ref=e702]: "3"
                              - generic [ref=e703]: +
                              - generic [ref=e704]:
                                - generic [ref=e705]: A
                                - generic [ref=e706]:
                                  - generic [ref=e707]: −
                                  - generic [ref=e708]: "7"
                      - generic [ref=e715]:
                        - generic [ref=e719]:
                          - generic [ref=e720]: s
                          - generic [ref=e721]: AAA
                          - generic [ref=e722]: AAB
                          - generic [ref=e723]: ABA
                          - generic [ref=e724]: ABB
                          - generic [ref=e725]: BAA
                          - generic [ref=e726]: BAB
                          - generic [ref=e727]: BBA
                          - generic [ref=e728]: BBB
                        - generic [ref=e736]:
                          - generic [ref=e737]: a − b
                          - generic [ref=e738]: "3"
                          - generic [ref=e739]: "1"
                          - generic [ref=e740]: "1"
                          - generic [ref=e741]: −1
                          - generic [ref=e742]: "1"
                          - generic [ref=e743]: −1
                          - generic [ref=e744]: −1
                          - generic [ref=e745]: −3
                        - generic [ref=e753]:
                          - generic [ref=e754]: k
                          - generic [ref=e755]: "2"
                          - generic [ref=e756]: "1"
                          - generic [ref=e757]: "1"
                          - generic [ref=e758]: "2"
                          - generic [ref=e759]: "1"
                          - generic [ref=e760]: "2"
                          - generic [ref=e761]: "2"
                          - generic [ref=e762]: "3"
                        - generic [ref=e770]:
                          - generic [ref=e771]: 贡献
                          - generic [ref=e773]:
                            - text: −
                            - generic [ref=e774]:
                              - text: A
                              - generic [ref=e775]: "5"
                            - text: − A
                          - generic [ref=e780]: A
                          - generic [ref=e781]: A
                          - generic [ref=e782]:
                            - text: −A −
                            - generic [ref=e783]:
                              - text: A
                              - generic [ref=e784]: −3
                          - generic [ref=e790]: A
                          - generic [ref=e791]:
                            - text: −A −
                            - generic [ref=e792]:
                              - text: A
                              - generic [ref=e793]: −3
                          - generic [ref=e799]:
                            - text: −A −
                            - generic [ref=e800]:
                              - text: A
                              - generic [ref=e801]: −3
                          - generic [ref=e807]:
                            - text: A + 2
                            - generic [ref=e808]:
                              - text: A
                              - generic [ref=e809]: −3
                            - text: +
                            - generic [ref=e815]:
                              - text: A
                              - generic [ref=e816]: −7
                    - button "查依据 · 态和为什么与展开顺序无关" [ref=e829] [cursor=pointer]
                    - generic "本段文献依据" [ref=e830]:
                      - group [ref=e831]:
                        - generic "来源 Knots Knotes §4.3，印刷p.53，三叶八态树" [ref=e832] [cursor=pointer]:
                          - text: 来源 Knots Knotes
                          - generic [ref=e833]: §4.3，印刷p.53，三叶八态树
                  - listitem [ref=e834]:
                    - heading "把双B与全B行算清" [level=5] [ref=e835]
                    - paragraph [ref=e836]:
                      - text: 双
                      - generic [ref=e838]:
                        - math [ref=e840]:
                          - generic [ref=e841]: B
                        - generic [ref=e845]: B
                      - text: 行的权重是
                      - generic [ref=e847]:
                        - math [ref=e849]:
                          - generic [ref=e852]:
                            - generic [ref=e853]: A
                            - generic [ref=e854]:
                              - generic [ref=e855]: −
                              - generic [ref=e856]: "1"
                        - generic [ref=e859]:
                          - text: A
                          - generic [ref=e860]: −1
                      - text: ，两个圈给
                      - generic [ref=e867]:
                        - math [ref=e869]:
                          - generic [ref=e870]: δ
                        - generic [ref=e874]: δ
                      - text: ，所以每行是
                      - generic [ref=e876]:
                        - math [ref=e878]:
                          - generic [ref=e880]:
                            - generic [ref=e881]: −
                            - generic [ref=e882]: A
                            - generic [ref=e883]: −
                            - generic [ref=e884]:
                              - generic [ref=e885]: A
                              - generic [ref=e886]:
                                - generic [ref=e887]: −
                                - generic [ref=e888]: "3"
                        - generic [aria-hidden] [ref=e889]:
                          - generic [ref=e890]: −A −
                          - generic [ref=e892]:
                            - text: A
                            - generic [ref=e893]: −3
                      - text: 。BBB有三个圈，先把
                      - generic [ref=e900]:
                        - math [ref=e902]:
                          - generic [ref=e903]: δ
                        - generic [ref=e907]: δ
                      - text: 平方展开，再向下平移三个指数。
                    - generic [ref=e910]:
                      - math [ref=e912]:
                        - generic [ref=e914]:
                          - generic [ref=e915]:
                            - generic [ref=e916]: A
                            - generic [ref=e917]:
                              - generic [ref=e918]: −
                              - generic [ref=e919]: "1"
                          - generic [ref=e920]: δ
                          - generic [ref=e921]: =
                          - generic [ref=e922]: −
                          - generic [ref=e923]: A
                          - generic [ref=e924]: −
                          - generic [ref=e925]:
                            - generic [ref=e926]: A
                            - generic [ref=e927]:
                              - generic [ref=e928]: −
                              - generic [ref=e929]: "3"
                          - generic [ref=e930]: ","
                          - generic [ref=e931]:
                            - generic [ref=e932]: A
                            - generic [ref=e933]:
                              - generic [ref=e934]: −
                              - generic [ref=e935]: "3"
                          - generic [ref=e936]:
                            - generic [ref=e937]: δ
                            - generic [ref=e938]: "2"
                          - generic [ref=e939]: =
                          - generic [ref=e940]: A
                          - generic [ref=e941]: +
                          - generic [ref=e942]: "2"
                          - generic [ref=e943]:
                            - generic [ref=e944]: A
                            - generic [ref=e945]:
                              - generic [ref=e946]: −
                              - generic [ref=e947]: "3"
                          - generic [ref=e948]: +
                          - generic [ref=e949]:
                            - generic [ref=e950]: A
                            - generic [ref=e951]:
                              - generic [ref=e952]: −
                              - generic [ref=e953]: "7"
                      - generic [aria-hidden] [ref=e954]:
                        - generic [ref=e955]:
                          - generic [ref=e956]:
                            - text: A
                            - generic [ref=e957]: −1
                          - text: δ =
                        - generic [ref=e963]: −A −
                        - generic [ref=e964]:
                          - generic [ref=e965]:
                            - text: A
                            - generic [ref=e966]: −3
                          - text: ","
                          - generic [ref=e972]:
                            - text: A
                            - generic [ref=e973]: −3
                          - generic [ref=e979]:
                            - text: δ
                            - generic [ref=e980]: "2"
                          - text: =
                        - generic [ref=e985]: A +
                        - generic [ref=e986]:
                          - text: "2"
                          - generic [ref=e987]:
                            - text: A
                            - generic [ref=e988]: −3
                          - text: +
                        - generic [ref=e995]:
                          - text: A
                          - generic [ref=e996]: −7
                    - button "查依据 · 额外圆环与非空归一化" [ref=e1002] [cursor=pointer]
                  - listitem [ref=e1003]:
                    - heading "保留重数按四组相加" [level=5] [ref=e1004]
                    - paragraph [ref=e1005]:
                      - text: 零
                      - generic [ref=e1007]:
                        - math [ref=e1009]:
                          - generic [ref=e1010]: B
                        - generic [ref=e1014]: B
                      - text: 有1行、一
                      - generic [ref=e1016]:
                        - math [ref=e1018]:
                          - generic [ref=e1019]: B
                        - generic [ref=e1023]: B
                      - text: 有3行、二
                      - generic [ref=e1025]:
                        - math [ref=e1027]:
                          - generic [ref=e1028]: B
                        - generic [ref=e1032]: B
                      - text: 有3行、三
                      - generic [ref=e1034]:
                        - math [ref=e1036]:
                          - generic [ref=e1037]: B
                        - generic [ref=e1041]: B
                      - text: 有1行。把1、3、3、1的重数写出来，可避免漏掉相同值状态。
                    - generic [ref=e1044]:
                      - math [ref=e1046]:
                        - generic [ref=e1048]:
                          - generic [ref=e1049]: ⟨
                          - generic [ref=e1050]: D
                          - generic [ref=e1051]: ⟩
                          - generic [ref=e1052]: =
                          - generic [ref=e1053]:
                            - generic [ref=e1054]: A
                            - generic [ref=e1055]: "3"
                          - generic [ref=e1056]: δ
                          - generic [ref=e1057]: +
                          - generic [ref=e1058]: "3"
                          - generic [ref=e1059]: A
                          - generic [ref=e1060]: +
                          - generic [ref=e1061]: "3"
                          - generic [ref=e1062]:
                            - generic [ref=e1063]: A
                            - generic [ref=e1064]:
                              - generic [ref=e1065]: −
                              - generic [ref=e1066]: "1"
                          - generic [ref=e1067]: δ
                          - generic [ref=e1068]: +
                          - generic [ref=e1069]:
                            - generic [ref=e1070]: A
                            - generic [ref=e1071]:
                              - generic [ref=e1072]: −
                              - generic [ref=e1073]: "3"
                          - generic [ref=e1074]:
                            - generic [ref=e1075]: δ
                            - generic [ref=e1076]: "2"
                      - generic [aria-hidden] [ref=e1077]:
                        - generic [ref=e1078]: ⟨D⟩ =
                        - generic [ref=e1079]:
                          - generic [ref=e1080]:
                            - text: A
                            - generic [ref=e1081]: "3"
                          - text: δ +
                        - generic [ref=e1086]: 3A +
                        - generic [ref=e1087]:
                          - text: "3"
                          - generic [ref=e1088]:
                            - text: A
                            - generic [ref=e1089]: −1
                          - text: δ +
                        - generic [ref=e1095]:
                          - generic [ref=e1096]:
                            - text: A
                            - generic [ref=e1097]: −3
                          - generic [ref=e1103]:
                            - text: δ
                            - generic [ref=e1104]: "2"
                    - button "查依据 · 态和为什么与展开顺序无关" [ref=e1109] [cursor=pointer]
                  - listitem [ref=e1110]:
                    - heading "对齐指数做整数相加" [level=5] [ref=e1111]
                    - paragraph [ref=e1112]:
                      - generic [ref=e1114]:
                        - math [ref=e1116]:
                          - generic [ref=e1119]:
                            - generic [ref=e1120]: A
                            - generic [ref=e1121]: "5"
                        - generic [ref=e1124]:
                          - text: A
                          - generic [ref=e1125]: "5"
                      - text: 只来自AAA，系数
                      - generic [ref=e1132]:
                        - math [ref=e1134]:
                          - generic [ref=e1136]:
                            - generic [ref=e1137]: −
                            - generic [ref=e1138]: "1"
                        - generic [ref=e1140]: −1
                      - text: 。
                      - generic [ref=e1142]:
                        - math [ref=e1144]:
                          - generic [ref=e1147]:
                            - generic [ref=e1148]: A
                            - generic [ref=e1149]: "1"
                        - generic [ref=e1152]:
                          - text: A
                          - generic [ref=e1153]: "1"
                      - text: 的四组系数抵消为0。
                      - generic [ref=e1160]:
                        - math [ref=e1162]:
                          - generic [ref=e1165]:
                            - generic [ref=e1166]: A
                            - generic [ref=e1167]:
                              - generic [ref=e1168]: −
                              - generic [ref=e1169]: "3"
                        - generic [ref=e1172]:
                          - text: A
                          - generic [ref=e1173]: −3
                      - text: 从双
                      - generic [ref=e1180]:
                        - math [ref=e1182]:
                          - generic [ref=e1183]: B
                        - generic [ref=e1187]: B
                      - text: 组得
                      - generic [ref=e1189]:
                        - math [ref=e1191]:
                          - generic [ref=e1193]:
                            - generic [ref=e1194]: −
                            - generic [ref=e1195]: "3"
                        - generic [ref=e1197]: −3
                      - text: 、从BBB得+2。
                      - generic [ref=e1199]:
                        - math [ref=e1201]:
                          - generic [ref=e1204]:
                            - generic [ref=e1205]: A
                            - generic [ref=e1206]:
                              - generic [ref=e1207]: −
                              - generic [ref=e1208]: "7"
                        - generic [ref=e1211]:
                          - text: A
                          - generic [ref=e1212]: −7
                      - text: 只来自BBB，系数+1。
                    - generic [ref=e1220]:
                      - math [ref=e1222]:
                        - generic [ref=e1224]:
                          - generic [ref=e1225]:
                            - generic [ref=e1226]: 指数
                            - generic [ref=e1229]: "5"
                            - generic [ref=e1232]: "1"
                            - generic [ref=e1237]:
                              - generic [ref=e1238]: −
                              - generic [ref=e1239]: "3"
                            - generic [ref=e1242]:
                              - generic [ref=e1243]: −
                              - generic [ref=e1244]: "7"
                          - generic [ref=e1245]:
                            - generic [ref=e1246]: 总系数
                            - generic [ref=e1251]:
                              - generic [ref=e1252]: −
                              - generic [ref=e1253]: "1"
                            - generic [ref=e1256]:
                              - generic [ref=e1257]: −
                              - generic [ref=e1258]: "1"
                              - generic [ref=e1259]: +
                              - generic [ref=e1260]: "3"
                              - generic [ref=e1261]: −
                              - generic [ref=e1262]: "3"
                              - generic [ref=e1263]: +
                              - generic [ref=e1264]: "1"
                            - generic [ref=e1267]:
                              - generic [ref=e1268]: −
                              - generic [ref=e1269]: "3"
                              - generic [ref=e1270]: +
                              - generic [ref=e1271]: "2"
                            - generic [ref=e1272]: "1"
                      - generic [ref=e1281]:
                        - generic [ref=e1285]:
                          - generic [ref=e1286]: 指数
                          - generic [ref=e1288]: 总系数
                        - generic [ref=e1297]:
                          - generic [ref=e1298]: "5"
                          - generic [ref=e1299]: −1
                        - generic [ref=e1306]:
                          - generic [ref=e1307]: "1"
                          - generic [ref=e1308]: −1 + 3 − 3 + 1
                        - generic [ref=e1315]:
                          - generic [ref=e1316]: −3
                          - generic [ref=e1317]: −3 + 2
                        - generic [ref=e1324]:
                          - generic [ref=e1325]: −7
                          - generic [ref=e1326]: "1"
                    - button "查依据 · Kauffman bracket 态求和" [ref=e1334] [cursor=pointer]
                  - listitem [ref=e1335]:
                    - heading "写下结果并作边界检查" [level=5] [ref=e1336]
                    - paragraph [ref=e1337]:
                      - text: 总和的最大指数5、最小指数
                      - generic [ref=e1339]:
                        - math [ref=e1341]:
                          - generic [ref=e1343]:
                            - generic [ref=e1344]: −
                            - generic [ref=e1345]: "7"
                        - generic [ref=e1347]: −7
                      - text: 。用全
                      - generic [ref=e1349]:
                        - math [ref=e1351]:
                          - generic [ref=e1352]: A
                        - generic [ref=e1356]: A
                      - text: 的
                      - generic [ref=e1358]:
                        - math [ref=e1360]:
                          - generic [ref=e1362]:
                            - generic [ref=e1363]: (
                            - generic [ref=e1364]: "3"
                            - generic [ref=e1365]: +
                            - generic [ref=e1366]: "2"
                            - generic [ref=e1367]: ⋅
                            - generic [ref=e1368]: "2"
                            - generic [ref=e1369]: −
                            - generic [ref=e1370]: "2"
                            - generic [ref=e1371]: )
                            - generic [ref=e1372]: =
                            - generic [ref=e1373]: "5"
                        - generic [aria-hidden] [ref=e1374]:
                          - generic [ref=e1375]: (3 +
                          - generic [ref=e1376]: 2 ⋅
                          - generic [ref=e1377]: 2 −
                          - generic [ref=e1378]: 2) =
                          - generic [ref=e1379]: "5"
                      - text: 和全
                      - generic [ref=e1381]:
                        - math [ref=e1383]:
                          - generic [ref=e1384]: B
                        - generic [ref=e1388]: B
                      - text: 的
                      - generic [ref=e1390]:
                        - math [ref=e1392]:
                          - generic [ref=e1394]:
                            - generic [ref=e1395]: (
                            - generic [ref=e1396]: −
                            - generic [ref=e1397]: "3"
                            - generic [ref=e1398]: −
                            - generic [ref=e1399]: "2"
                            - generic [ref=e1400]: ⋅
                            - generic [ref=e1401]: "3"
                            - generic [ref=e1402]: +
                            - generic [ref=e1403]: "2"
                            - generic [ref=e1404]: )
                            - generic [ref=e1405]: =
                            - generic [ref=e1406]: −
                            - generic [ref=e1407]: "7"
                        - generic [aria-hidden] [ref=e1408]:
                          - generic [ref=e1409]: (−3 −
                          - generic [ref=e1410]: 2 ⋅
                          - generic [ref=e1411]: 3 +
                          - generic [ref=e1412]: 2) =
                          - generic [ref=e1413]: −7
                      - text: 作候选界，可在本例核对；一般图候选端项仍可能抵消。
                    - generic [ref=e1416]:
                      - math [ref=e1418]:
                        - generic [ref=e1425]:
                          - generic [ref=e1426]: ⟨
                          - generic [ref=e1427]:
                            - generic [ref=e1428]:
                              - generic [ref=e1429]: σ
                              - generic [ref=e1430]: "1"
                              - generic [ref=e1431]: "3"
                            - generic [ref=e1432]: ^
                          - generic [ref=e1433]: ⟩
                          - generic [ref=e1434]: =
                          - generic [ref=e1435]: −
                          - generic [ref=e1436]:
                            - generic [ref=e1437]: A
                            - generic [ref=e1438]: "5"
                          - generic [ref=e1439]: −
                          - generic [ref=e1440]:
                            - generic [ref=e1441]: A
                            - generic [ref=e1442]:
                              - generic [ref=e1443]: −
                              - generic [ref=e1444]: "3"
                          - generic [ref=e1445]: +
                          - generic [ref=e1446]:
                            - generic [ref=e1447]: A
                            - generic [ref=e1448]:
                              - generic [ref=e1449]: −
                              - generic [ref=e1450]: "7"
                      - generic [ref=e1459]:
                        - text: ⟨
                        - generic [ref=e1464]:
                          - text: σ
                          - generic [ref=e1468]:
                            - generic [ref=e1469]: "1"
                            - generic [ref=e1470]: "3"
                        - text: ⟩ = −
                        - generic [ref=e1479]:
                          - text: A
                          - generic [ref=e1480]: "5"
                        - text: −
                        - generic [ref=e1485]:
                          - text: A
                          - generic [ref=e1486]: −3
                        - text: +
                        - generic [ref=e1492]:
                          - text: A
                          - generic [ref=e1493]: −7
                    - generic "本段文献依据" [ref=e1503]:
                      - group [ref=e1504]:
                        - generic "来源 The Spread and Extreme Terms of Jones Polynomials §1，PDF pp.2–3" [ref=e1505] [cursor=pointer]:
                          - text: 来源 The Spread and Extreme Terms of Jones Polynomials
                          - generic [ref=e1506]: §1，PDF pp.2–3
              - region "具体用途" [ref=e1507]:
                - heading "具体用途" [level=3] [ref=e1508]
                - paragraph [ref=e1509]: 把三叶结的图、每态圈数、Laurent行与最终多项式完整对照。
                - paragraph [ref=e1510]:
                  - generic [ref=e1512]:
                    - math [ref=e1514]:
                      - generic [ref=e1517]:
                        - generic [ref=e1518]: A
                        - generic [ref=e1519]:
                          - generic [ref=e1520]: −
                          - generic [ref=e1521]: "3"
                    - generic [ref=e1524]:
                      - text: A
                      - generic [ref=e1525]: −3
                  - text: 总系数来自ABB、BAB、BBA各
                  - generic [ref=e1532]:
                    - math [ref=e1534]:
                      - generic [ref=e1536]:
                        - generic [ref=e1537]: −
                        - generic [ref=e1538]: "1"
                    - generic [ref=e1540]: −1
                  - text: 以及BBB的+2，所以最后是
                  - generic [ref=e1542]:
                    - math [ref=e1544]:
                      - generic [ref=e1546]:
                        - generic [ref=e1547]: −
                        - generic [ref=e1548]: "1"
                    - generic [ref=e1550]: −1
                  - text: 。
                  - generic [ref=e1552]:
                    - math [ref=e1554]:
                      - generic [ref=e1557]:
                        - generic [ref=e1558]: A
                        - generic [ref=e1559]: "1"
                    - generic [ref=e1562]:
                      - text: A
                      - generic [ref=e1563]: "1"
                  - text: 则由
                  - generic [ref=e1570]:
                    - math [ref=e1572]:
                      - generic [ref=e1574]:
                        - generic [ref=e1575]: −
                        - generic [ref=e1576]: "1"
                        - generic [ref=e1577]: +
                        - generic [ref=e1578]: "3"
                        - generic [ref=e1579]: −
                        - generic [ref=e1580]: "3"
                        - generic [ref=e1581]: +
                        - generic [ref=e1582]: "1"
                    - generic [aria-hidden] [ref=e1583]:
                      - generic [ref=e1584]: −1 +
                      - generic [ref=e1585]: 3 −
                      - generic [ref=e1586]: 3 +
                      - generic [ref=e1587]: "1"
                  - text: 完全抵消。
                - button "继续看 · Jones 多项式归一化" [ref=e1588] [cursor=pointer]
              - region "条目原文出处" [ref=e1589]:
                - heading "出处与核读位置" [level=3] [ref=e1590]
                - generic "本段文献依据" [ref=e1591]:
                  - group [ref=e1592]:
                    - generic "来源 Knots Knotes §4.3，p.53" [ref=e1593] [cursor=pointer]:
                      - text: 来源 Knots Knotes
                      - generic [ref=e1594]: §4.3，p.53
                  - group [ref=e1595]:
                    - generic "来源 State Models and the Jones Polynomial Proposition 2.2，p.397" [ref=e1596] [cursor=pointer]:
                      - text: 来源 State Models and the Jones Polynomial
                      - generic [ref=e1597]: Proposition 2.2，p.397
              - navigation "相关入门小节" [ref=e1598]:
                - button "A/B 平滑怎样选" [ref=e1599] [cursor=pointer]
                - button "逐态相加与系数抵消" [ref=e1602] [cursor=pointer]
              - region "当前概念的真实实验" [ref=e1605]:
                - heading "把概念带回实验" [level=3] [ref=e1606]
                - navigation [ref=e1607]:
                  - generic [ref=e1608]:
                    - link "从空间三叶进入精确计算" [ref=e1609] [cursor=pointer]:
                      - /url: "#spatial?example=trefoil"
                    - paragraph [ref=e1610]: 从当前三维投影生成 Diagram，再查看当前态和与规范值。
                  - generic [ref=e1611]:
                    - link "逐态追踪三叶的八个平滑" [ref=e1612] [cursor=pointer]:
                      - /url: "#draw?example=trefoil"
                    - paragraph [ref=e1613]: 在二维账本沿真实闭环走一圈，核对每一项。
                - paragraph [ref=e1614]: 先修概念见学习路线；数学证明依赖和 Lean 实际依赖见定理页。
              - region "概念关系子图" [ref=e1615]:
                - generic [ref=e1616]:
                  - heading "理解它，需要哪些知识？" [level=3] [ref=e1622]
                  - generic [ref=e1623]: 4 条局部关系
                - generic "知识关系类型" [ref=e1624]:
                  - button "全部关系" [pressed] [ref=e1625] [cursor=pointer]
                  - button "概念前置" [ref=e1626] [cursor=pointer]
                  - button "证明依赖" [ref=e1627] [cursor=pointer]
                  - button "后续应用" [ref=e1628] [cursor=pointer]
                - generic [ref=e1629]:
                  - text: 按课程查看
                  - combobox "关系图课程筛选" [ref=e1630]:
                    - option "全部课程" [selected]
                    - option "代数拓扑预备"
                    - option "纽结基础"
                    - option "Kauffman bracket"
                    - option "Jones 多项式"
                    - option "Alexander 多项式"
                    - option "纽结外部与纽结群"
                    - option "三维流形与 Dehn 手术"
                    - option "带标架链环与 Kirby 入门"
                - group [ref=e1631]:
                  - generic "展开当前条目的局部关系图" [ref=e1632] [cursor=pointer]
                - generic [ref=e1633]:
                  - article [ref=e1634]:
                    - generic [ref=e1635]:
                      - generic [ref=e1636]:
                        - generic [ref=e1637]: 前置知识 · 教学整理
                        - button "正三叶结的八态账本" [ref=e1638] [cursor=pointer]
                      - button "切换一处平滑，圈数恰差一" [ref=e1641] [cursor=pointer]
                    - paragraph [ref=e1642]: 这项概念为当前条目的阅读准备必要的语言与条件。
                    - paragraph [ref=e1643]: 人工先修来源：data/knowledge/nodes.json 的 prerequisites；不是编译依赖。
                  - article [ref=e1644]:
                    - generic [ref=e1645]:
                      - generic [ref=e1646]:
                        - generic [ref=e1647]: 前置知识 · 教学整理
                        - button "正三叶结的八态账本" [ref=e1648] [cursor=pointer]
                      - button "额外圆环与非空归一化" [ref=e1651] [cursor=pointer]
                    - paragraph [ref=e1652]: 这项概念为当前条目的阅读准备必要的语言与条件。
                    - paragraph [ref=e1653]: 人工先修来源：data/knowledge/nodes.json 的 prerequisites；不是编译依赖。
                  - article [ref=e1654]:
                    - generic [ref=e1655]:
                      - generic [ref=e1656]:
                        - generic [ref=e1657]: 前置知识 · 教学整理
                        - button "正三叶结的八态账本" [ref=e1658] [cursor=pointer]
                      - button "态和为什么与展开顺序无关" [ref=e1661] [cursor=pointer]
                    - paragraph [ref=e1662]: 这项概念为当前条目的阅读准备必要的语言与条件。
                    - paragraph [ref=e1663]: 人工先修来源：data/knowledge/nodes.json 的 prerequisites；不是编译依赖。
                  - article [ref=e1664]:
                    - generic [ref=e1665]:
                      - generic [ref=e1666]:
                        - generic [ref=e1667]: 类比 · 教学整理
                        - button "正三叶结的八态账本" [ref=e1668] [cursor=pointer]
                      - button "三叶群表示的可逆消元" [ref=e1671] [cursor=pointer]
                    - paragraph [ref=e1672]: 同一标准三叶图既支持态和，也支持弧生成元；两种计算保留的信息不同，不能互相代替证明。
                    - paragraph [ref=e1673]: 人工教学整理：data/knowledge/relations.json，沿用原条目与文献说明。
                - paragraph [ref=e1674]:
                  - link "查看 Alexander、Jones 与二元 Kauffman 的不变量脉络" [ref=e1675] [cursor=pointer]:
                    - /url: "#invariants"
                - paragraph [ref=e1676]: 实线与文字关系由教学整理；Lean 形式依赖来自已审计声明，单独标注。阅读依赖不能替代数学证明。
              - generic "相关概念" [ref=e1677]:
                - generic [ref=e1678]:
                  - button "Jones 多项式归一化" [ref=e1679] [cursor=pointer]
                  - button "当前平滑态的 Lean 核验" [ref=e1680] [cursor=pointer]
              - region "形式化依据" [ref=e1681]:
                - heading "形式化状态" [level=3] [ref=e1682]
                - generic [ref=e1683]: 待 Lean 形式化
              - paragraph [ref=e1685]:
                - link "文献 1" [ref=e1686] [cursor=pointer]:
                  - /url: https://mathweb.ucsd.edu/~justin/Papers/knotes.pdf
                - link "文献 2" [ref=e1687] [cursor=pointer]:
                  - /url: https://webhomes.maths.ed.ac.uk/~v1ranick/papers/kauffmanjones.pdf
              - button "在当前结试做 · 展开 bracket 态求和" [ref=e1688] [cursor=pointer]
        - generic [ref=e1693]:
          - progressbar "正文滚动位置" [ref=e1694]
          - generic [ref=e1695]: 正文位置 0%
          - button "返回顶部" [disabled] [ref=e1696]
```

# Test source

```ts
  1   | import { expect, test, type Locator, type Page } from '@playwright/test';
  2   | 
  3   | const readerFor = (page: Page) => page.getByTestId('knowledge-reader');
  4   | const scrollTop = (element: Locator) => element.evaluate(node => node.scrollTop);
  5   | 
  6   | async function readingPosition(reader: Locator) {
  7   |   return reader.evaluate(node => ({ top: node.scrollTop, height: node.clientHeight }));
  8   | }
  9   | 
  10  | async function expectPositionRestored(reader: Locator, position: { top: number; height: number }) {
  11  |   // Compare the actual departure position, allowing a small fraction of a viewport
  12  |   // for subpixel font/layout differences rather than depending on an article height.
  13  |   await expect.poll(async () => Math.abs(await scrollTop(reader) - position.top))
  14  |     .toBeLessThan(Math.max(2, position.height / 25));
  15  | }
  16  | 
  17  | async function expectHistoryFocus(page: Page, destination: string) {
  18  |   const active = await page.evaluate(() => {
  19  |     const element = document.activeElement;
  20  |     return {
  21  |       tag: element?.tagName,
  22  |       role: element?.getAttribute('role'),
  23  |       label: element?.getAttribute('aria-label'),
  24  |       className: element?.className,
  25  |       inReader: Boolean(element?.closest('[data-testid="knowledge-reader"]')),
  26  |     };
  27  |   });
  28  |   console.log('History focus:', destination, JSON.stringify(active));
  29  |   await test.info().attach('history-focus-' + destination, { body: JSON.stringify(active, null, 2), contentType: 'application/json' });
  30  |   expect.soft(active.tag, `History navigation to ${destination} must not leave keyboard focus on the page body`).not.toBe('BODY');
  31  | }
  32  | 
  33  | async function moveOverVisibleContent(page: Page, target: Locator) {
  34  |   const reader = readerFor(page);
  35  |   const [box, viewport] = await Promise.all([target.boundingBox(), reader.boundingBox()]);
  36  |   expect(box).not.toBeNull();
  37  |   expect(viewport).not.toBeNull();
  38  |   const left = Math.max(box!.x, viewport!.x);
  39  |   const right = Math.min(box!.x + box!.width, viewport!.x + viewport!.width);
  40  |   const top = Math.max(box!.y, viewport!.y);
  41  |   const bottom = Math.min(box!.y + box!.height, viewport!.y + viewport!.height);
  42  |   expect(right).toBeGreaterThan(left);
  43  |   expect(bottom).toBeGreaterThan(top);
  44  |   await page.mouse.move((left + right) / 2, (top + bottom) / 2);
  45  | }
  46  | 
  47  | async function wheelReader(page: Page) {
  48  |   const reader = readerFor(page);
  49  |   const before = await readingPosition(reader);
  50  |   await moveOverVisibleContent(page, reader);
  51  |   await page.mouse.wheel(0, before.height * 0.8);
  52  |   await expect.poll(() => scrollTop(reader)).toBeGreaterThan(before.top);
  53  |   return before;
  54  | }
  55  | 
  56  | async function expectFixedShell(page: Page, headerTop: number) {
  57  |   const header = page.locator('.app-header');
  58  |   await expect(header).toBeInViewport();
  59  |   await expect.poll(async () => Math.abs((await header.boundingBox())!.y - headerTop)).toBeLessThan(1);
  60  |   await expect.poll(() => page.evaluate(() => Math.abs(window.scrollY))).toBeLessThan(1);
  61  |   const [heading, reader, toolbar] = await Promise.all([
  62  |     header.boundingBox(), readerFor(page).boundingBox(), page.locator('.reader-toolbar').boundingBox(),
  63  |   ]);
  64  |   expect(reader!.y).toBeGreaterThanOrEqual(heading!.y + heading!.height - 1);
  65  |   expect(reader!.y + reader!.height).toBeLessThanOrEqual(page.viewportSize()!.height + 1);
  66  |   expect(toolbar!.y).toBeGreaterThanOrEqual(heading!.y + heading!.height - 1);
  67  |   const buttons = await header.getByRole('button').evaluateAll(elements => elements.map(element => {
  68  |     const box = element.getBoundingClientRect();
  69  |     return { name: element.getAttribute('aria-label') || element.textContent, left: box.left, right: box.right, top: box.top, bottom: box.bottom };
  70  |   }));
  71  |   expect(buttons.length).toBeGreaterThan(0);
  72  |   for (const button of buttons) {
  73  |     const message = `Header button ${button.name} should stay inside the header and above the reading toolbar`;
  74  |     expect(button.left, message).toBeGreaterThanOrEqual(heading!.x - 1);
> 75  |     expect(button.right, message).toBeLessThanOrEqual(heading!.x + heading!.width + 1);
      |                                   ^ Error: Header button  文献图书馆 should stay inside the header and above the reading toolbar
  76  |     expect(button.top, message).toBeGreaterThanOrEqual(heading!.y - 1);
  77  |     expect(button.bottom, message).toBeLessThanOrEqual(heading!.y + heading!.height + 1);
  78  |     expect(button.bottom, message).toBeLessThanOrEqual(toolbar!.y + 1);
  79  |   }
  80  | }
  81  | 
  82  | const readingPages = [
  83  |   { name: 'knowledge entry', hash: '#knowledge/trefoil-eight-states', ready: '.node-detail .teaching-steps' },
  84  |   { name: 'course lesson', hash: '#course/state-sum', ready: '.worked-example .worked-steps' },
  85  |   { name: 'source catalog', hash: '#sources', ready: '.source-catalog .source-card' },
  86  | ];
  87  | 
  88  | for (const entry of readingPages) test(`scrolls the ${entry.name} with a real wheel while the application header stays visible`, async ({ page }) => {
  89  |   await page.goto('/' + entry.hash);
  90  |   const reader = readerFor(page);
  91  |   await expect(reader).toHaveAccessibleName('知识正文');
  92  |   await expect(reader).toHaveAttribute('tabindex', '0');
  93  |   await expect(reader.locator(entry.ready).first()).toBeAttached();
  94  |   await expect(page.locator('.app-shell')).toHaveClass(/reading-session/);
  95  |   await expect.poll(() => reader.evaluate(node => node.scrollHeight - node.clientHeight)).toBeGreaterThan(0);
  96  |   const headerTop = (await page.locator('.app-header').boundingBox())!.y;
  97  |   await wheelReader(page);
  98  |   await expectFixedShell(page, headerTop);
  99  |   const nestedScrollers = await reader.evaluate(node => Array.from(node.querySelectorAll<HTMLElement>('*'))
  100 |     .filter(child => child.scrollHeight > child.clientHeight + 2 &&
  101 |       /^(auto|scroll)$/.test(getComputedStyle(child).overflowY))
  102 |     .map(child => child.getAttribute('aria-label') || child.className || child.tagName));
  103 |   expect(nestedScrollers, 'Long reading content should use the main vertical scrollbar').toEqual([]);
  104 | });
  105 | 
  106 | test('lets vertical wheel input over long Lean source continue through the main reader', async ({ page }) => {
  107 |   await page.goto('/#lean/KnotLab.PortDiagram.openSkeleton_restore/source');
  108 |   const reader = readerFor(page);
  109 |   const source = reader.locator('.lean-source pre');
  110 |   await expect(source).toContainText('theorem openSkeleton_restore');
  111 |   await source.evaluate(node => node.scrollIntoView({ block: 'start' }));
  112 |   const before = await readingPosition(reader);
  113 |   const sourceTop = await scrollTop(source);
  114 |   await moveOverVisibleContent(page, source);
  115 |   await page.mouse.wheel(0, before.height / 2);
  116 |   await expect.poll(() => scrollTop(reader)).toBeGreaterThan(before.top);
  117 |   expect(await scrollTop(source)).toBe(sourceTop);
  118 |   expect(await source.evaluate(node => node.scrollHeight - node.clientHeight)).toBeLessThanOrEqual(2);
  119 |   await expect.poll(() => page.evaluate(() => Math.abs(window.scrollY))).toBeLessThan(1);
  120 | });
  121 | 
  122 | test('jumps to the same proof again after the reader has scrolled back to its paragraph links', async ({ page }) => {
  123 |   await page.goto('/#knowledge/r2-bracket');
  124 |   const reader = readerFor(page);
  125 |   const jump = reader.getByRole('button', { name: '跳到证明', exact: true });
  126 |   const proof = reader.getByRole('region', { name: '详细证明', exact: true });
  127 |   const heading = proof.getByRole('heading', { name: '详细证明', exact: true });
  128 |   await expect(proof.locator('.teaching-steps > li')).toHaveCount(3);
  129 |   for (let attempt = 0; attempt < 2; attempt++) {
  130 |     await jump.scrollIntoViewIfNeeded();
  131 |     const before = await scrollTop(reader);
  132 |     await jump.click();
  133 |     await expect(page).toHaveURL(/#knowledge\/r2-bracket\/proof$/);
  134 |     await expect.poll(() => scrollTop(reader)).toBeGreaterThan(before);
  135 |     await expect(heading).toBeInViewport();
  136 |     const [proofBox, readerBox] = await Promise.all([heading.boundingBox(), reader.boundingBox()]);
  137 |     expect(proofBox!.y).toBeGreaterThanOrEqual(readerBox!.y - 1);
  138 |     expect(proofBox!.y - readerBox!.y).toBeLessThan(readerBox!.height / 4);
  139 |   }
  140 | });
  141 | 
  142 | test('restores the source filters and the actual reading position after a course visit', async ({ page }) => {
  143 |   await page.goto('/#sources');
  144 |   const reader = readerFor(page);
  145 |   const catalog = reader.getByRole('region', { name: '课程文献索引' });
  146 |   const directory = page.getByRole('complementary', { name: '知识目录', exact: true });
  147 |   const query = directory.getByRole('searchbox', { name: '搜索文献' });
  148 |   const chapter = directory.getByLabel('文献所属章节');
  149 |   await query.fill('Jones');
  150 |   await chapter.selectOption('jones');
  151 |   await expect.poll(() => catalog.locator('.source-card').count()).toBeGreaterThan(1);
  152 |   const count = await catalog.locator('.source-card').count();
  153 |   await wheelReader(page);
  154 |   const courseLink = catalog.locator('.source-card').last().getByRole('button', { name: /^课程 ·/ }).first();
  155 |   await courseLink.scrollIntoViewIfNeeded();
  156 |   const departure = await readingPosition(reader);
  157 |   expect(departure.top).toBeGreaterThan(0);
  158 |   await courseLink.click();
  159 |   await expect(page.locator('.course-heading h2')).toBeFocused();
  160 |   await expect(page.locator('.course-heading h2')).toBeInViewport();
  161 |   await page.goBack();
  162 |   await expect(page).toHaveURL(/#sources$/);
  163 |   await expect(query).toHaveValue('Jones');
  164 |   await expect(chapter).toHaveValue('jones');
  165 |   await expect(catalog.locator('.source-card')).toHaveCount(count);
  166 |   await expectPositionRestored(reader, departure);
  167 |   await expect(courseLink).toBeInViewport();
  168 |   await expectHistoryFocus(page, 'source-back');
  169 | });
  170 | 
  171 | test('keeps independent article and course reading positions through back and forward navigation', async ({ page }) => {
  172 |   await page.goto('/#knowledge/trefoil-eight-states');
  173 |   const reader = readerFor(page);
  174 |   const article = reader.locator('.node-detail');
  175 |   await expect(article.locator('.teaching-steps > li').first()).toBeAttached();
```