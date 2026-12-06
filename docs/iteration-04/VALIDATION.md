# Iteration 04 · 验证与发布记录

日期：2026-12-04。此报告记录实际执行；所有引用日志随包交付，失败尝试与最终成功分别保存。没有使用模拟输出替代编译、计算或浏览器操作。完整ZIP的外部SHA-256另附，不写入自身内容。

## 1. 恢复与保留

| 检查 | 实际结果 |
| --- | --- |
| 上传ZIP | 49,306,441 bytes |
| 输入SHA-256 | `00825e1620d4ef545a922514bba36b515f6d81ed4e1b4676d5e5f14e38dc2be9`，与指定值相同 |
| 解压前文件清单 | 999个payload逐项核对，另有清单本身 |
| 基线单元测试 | 102/102通过 |
| 基线内容 | 8章32课、75节点、203关系、37来源、288审计声明/182 theorem |
| 原ID与关系 | 原32课、75节点、37来源、203关系、288声明名全部保留 |
| 原Lean源与固定配置 | 37份中35份字节完全不变；只扩展根导入与Audit目录/类型导出 |
| 本轮新增Lean | 3模块，39声明/29 theorem |
| 依赖锁定 | 原应用依赖锁文件、Lean工具链和Mathlib锁文件版本不变 |

证据：`evidence/iteration-04/input-integrity.json`、`baseline-unit.log`、`baseline-preservation.json`、`release-inventory.json`、`lean/source-preservation.json`。原Iteration03报告与截图保留为历史，不能冒充本轮执行结果。

## 2. 实测环境

Node **24.22.3**，固定 npm **11.13.0**；TypeScript、Vite、React、Playwright版本均来自原锁文件。正式Lean **4.24.0**、Mathlib **4.24.0**。当前代码不需要外部数学计算服务；生产网页中的多项式在真实Web Worker里计算。

主机 `/usr/bin/chromium` 仅有包装脚本、缺实际二进制，Playwright官方CDN下载返回HTTP403。先前基线静态测试因此失败，不属于网页断言失败。随后从npm包 `@sparticuz/chromium@158.0.0` 恢复 **Chromium158.0.8127.0**，以 `PLAYWRIGHT_EXECUTABLE_PATH` 运行；该可执行文件不作为仓库依赖，也不放入ZIP。其来源、包SHA和恢复过程见 `browser-environment.json`。恢复后基线静态测试10/10通过。

浏览器覆盖为Linux Chromium；没有声明测试过Firefox、Safari、Windows本机或真人手机。390CSS像素截图、触摸事件和滚轮是自动浏览器测试；真实教师、学生参与人数为 **0**。

## 3. 发布构建与数据

发布命令：

```sh
npx --yes --package=npm@11.13.0 npm ci
npm run data:export
npm run data:validate
npm test
npm run build
KNOTLAB_E2E_PREVIEW=1 npm run test:e2e
npm run test:static
LEAN_NUM_THREADS=2 npm run formal:verify
```

当前完整单元套件 **193/193通过、15文件**；`unit-release.log`为成功记录。数据验证同时检查课程前置与知识引用、注册表状态/源码哈希/声明位置、八份绘图JSON的schema及真实重提取、完整计算账本重现。`build-release.log`记录TypeScript检查和Vite生产构建。

构建仍有主包体积警告（正文、知识图谱、审计数据当前大量内置），不影响构建退出码；不将警告隐藏或宣称已完成加载性能优化。后续优化应测量实际首屏及阅读路径，并保持普通静态子目录部署。

### 生产浏览器最终结果

工作目录修复版完整生产套件 **103/103通过（6.5分钟）**，见 `production-e2e.log`。随后只精修首课三处文献定位并重新导出/构建；最终冻结产物随后在独立新目录重建，再次完整 **103/103通过（380.84秒）**；193单元与16静态同样全部通过，重建前后285运行文件/108静态文件逐字节一致。详细记录见 `INDEPENDENT-UNPACK.md`。首轮已真实执行103项，92通过/11失败；10项是学院入口改为六阶段地图后旧测试helper未进入“继续上次课程”，1项是深化read-diagram手算例时丢失原数学图解的真实回归。前者调整真实导航步骤而保留所有原断言；后者恢复原三叶闭辫→分支→PD→四端口的完整五步图解和预设载入。首次日志与失败截图保留在 `production-e2e-first.log`、`production-first-failures/`。

### 普通静态部署

实际 **16/16通过**，分别以站点根目录与嵌套子路径运行，每组8项。覆盖模块和字体相对路径、真实Worker、学院与proofs深链接刷新、完整Lean模块下载、手术入口、离线Lean诚实反馈、无WebGL回退、移动布局与Fox矩阵横向滚动。日志：`static-release.log`。

## 4. 绘图与算法检查

真实鼠标从空白画布完成平凡结和12控制点三叶结；逐点闭合、逐个确认上下穿、显示PD、Jones平滑图、Fox关系/矩阵及最后结果均有浏览器断言。保存导出后重新导入，再次实际运行计算，不读取保存文件中的声称结果。

专项还覆盖控制点拖动、插入和删除、开放折线反向、镜像、撤销/重做、缩放和平移、多分支限制、退化输入、输入改变即撤下结果、旧线程迟到/取消及Worker启动失败。新绘图从课堂和证明页面返回时保留修改，包含带example历史URL不重新覆盖当前输入的回归。

算法层检查正负Fox字母、前缀乘积、自由消去、基本公式、重复弧列贡献、正负Wirtinger矩阵行与零行和、合法余子式单位等价、负指数、零主元/换行、空矩阵，以及严格单结对称规范化。子集行列式另与独立排列展开比较24个维数不超过4的Laurent矩阵；Fox与保留的Burau路径交叉检查128个独立生成、交叉数不超过12的单分支闭辫图。Jones保留四端口态和与闭辫配对两条路径。所有对照的输入范围见测试源码，任意自定义图不会显示未经执行的闭辫对照。

标准例含平凡结、正/镜像三叶、八字、T(2,5)、冗余RI/RII及合法辫RIII对照；Hopf和无链接环只使用适用的Jones/链接/手术功能，新Fox单结算法明确拒绝多分支。固定结表与文献约定继承原已核读数据，数学核对详见 `MATHEMATICAL-REVIEW.md` 和 `FOX-ALEXANDER.md`。

### 十二交叉实际边界

固定σ₁¹¹σ₂几何夹具：1分支、376控制点、12横截交叉；4096个Jones状态；12×12 Fox矩阵、11×11余子式、2048子集。实际完整内核调用约267.86ms；早期真实浏览器Worker一次约314.3ms，完整返回JSON1,045,727bytes。最终生产回归也实际计算并翻到4096态、展开行列式。以上是单样本环境测时，不能推广为所有输入或设备的性能保证。

证据：`twelve-crossing-kernel.json`、`twelve-crossing-input.json`、`drawing-reliability-dev/twelve-crossing-browser.json`，以及最终生产测试日志/截图。

## 5. 正式Lean与真实证书

当前源哈希：

```text
f3debf856c1605e3ee589b16f38521be0b335e960e80580200ec66893fe43975
```

最终本轮构建2943 jobs成功，327声明/211 theorem重新导出；全部传递公理只在既有白名单 `propext`、`Classical.choice`、`Quot.sound` 中。三份新模块均独立以 `-DwarningAsError=true` 编译退出0。没有sorry/admit/custom axiom。

CLI实际checker：8个RII正反用例、9个平滑态接受、12个篡改拒绝通过。生产HTTP专项另有 **3/3浏览器测试**，真实请求 **11接受/9拒绝**，`mocked=false`、`productionPreview=true`；UI回执绑定实际选中状态。两类计数分开，不把HTTP请求数当作新的教学定理数。

首次运行继承测试路径曾把本轮HTTP证据写入03目录；已将本轮证据移到 `evidence/iteration-04/real-lean/`，并从输入ZIP逐字节恢复旧03四份文件。`provenance.json`保存两版SHA。测试默认路径现为04。

完整说明和实际日志见 `LEAN-VALIDATION.md`、`lean/result.json`、`lean/formal-verify-release.log`。这些结果不代表新Fox计算具备实时形式化证书，也不证明TypeScript几何算法已由Lean验证。

## 6. 数学内容与证明覆盖

最终内容为8章38课、266结构段、38完整算例、89练习，85节点229关系。六阶段覆盖全部38课，前置引用解析且无循环。原32课未删ID；课程14项结构入口检查与定理证明完整性是不同口径。

统一注册表97个教学定理＋6实例；自然语言完整70、完整Lean范围46、A双重35。B11/C24/D27/E6保留，双重35/97=36.08%。本轮12个新核心教学定理真正达成双重对应。原49节点同口径回审为17双重，不能把扩大登记后的分母变化伪装成历史覆盖率变化。

课程前置、人工作出的数学证明依赖、Lean真实proof-term直接依赖和文献映射分别记录。人工核读自由文本中的隐含定理仍需要持续维护；本工具没有形式化证明已识别全部中文数学命题。

## 7. 真实截图与检查范围

`evidence/iteration-04/release/` 包含16份当前生产静态页面截图：学院、Fox课、空白画布、真实鼠标三叶待确认/Jones/Fox/矩阵、深色绘图、证明覆盖页、Fox中文/Lean、Hopf手术，以及390px学院/绘图/矩阵/证明。`ui-report.json`绑定实际构建index SHA、浏览器版本、URL、可见标题、捕获时刻、页面宽度和错误。

已实际查看桌面Jones、学院和移动Fox矩阵等PNG；不是设计稿或生成图。16场景均无捕获的pageerror、HTTP错误或KaTeX错误，页面宽度未超过视口。并未因此宣称所有设备或所有页面组合均无缺陷。

## 8. 独立解压和发布冻结

最终独立解压路径、完整命令、退出码、归档清单与冻结检查以 `INDEPENDENT-UNPACK.md` 和对应机器记录为准。重新安装依赖和重建在新的目录进行，不复用原node_modules或原项目构建目录。如Lean使用同版本已下载的Mathlib缓存，其范围明确记录；项目自身正式模块仍在新目录重新构建与审计。

运行源码与dist冻结清单排除docs/evidence，使独立复测报告可加入最终ZIP。最终归档须再次通过全文件SHA清单检查。冻结后的交付只允许补报告与证据，不允许静默改变算法或前端产物。未完成的具体事项留在HANDOFF与LEAN-PROOF-GAPS中，不从注册表删除。
