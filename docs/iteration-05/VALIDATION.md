# Iteration 05 · 实际验证与发布记录

本报告区分输入基线、开发中失败、候选门槛及独立解压。历史Iteration04报告不作为本轮通过证据。本目录候选门槛与独立解压门槛均已实际通过；两套真实日志分别记录，不用同目录结果替代独立重建。

## 1. 输入与环境

输入 `KnotLab-Iteration-04.zip` 为58,823,884字节，SHA-256 `17ad97536f46cb41d2a82d11c1f2e1cd6e372da80f90a2064f143836929385d9`。解压前逐项核对1285个有效载荷的字节数与SHA；证据 `input-integrity.json`。

Node24.22.3，固定npm11.13.0，Lean4.24.0，Mathlib4.24.0精确提交 `f897ebcf72cd16f89ab4577d0c826cd14afaafc7`。`package.json`、npm锁、Lean工具链、Lake配置与清单相对输入逐字节不变，证据 `fixed-dependencies.json`。

开始时无可用Elan/Lean或Mathlib缓存，实际恢复工具链，按锁恢复外部依赖并取1467项指定Mathlib缓存；KnotLab正式源码和checker随后真实编译。初始系统Chromium包装器缺少有效payload，按已记录版本恢复Chromium158.0.8127.0。所用临时 `@sparticuz/chromium@158.0.0` 包不加入项目依赖、不进入ZIP；来源大小与SHA在 `browser-environment.json`。该浏览器以实际可执行路径交给Playwright，没有用截图替身或DOM模拟器。

本环境不同执行任务的loopback隔离，所以服务与对应浏览器在同一进程组启动。并行Playwright任务使用不同输出目录；初轮共享目录引发的trace清理冲突作为失败保留。报告中的计时用原工具输出，Vitest自身本地显示时区与UTC时钟不同，不重写原时间。日期均为2026-12-04。

## 2. 从原包实际重跑的基线

| 门槛 | 实际结果 | 证据（相对evidence/iteration-05） |
|---|---:|---|
| 数据验证 | 通过：85节点229边、38课、327声明、97教学定理/A35 | `baseline-data.log` |
| 全部原单元 | 193/193，15文件 | `baseline-unit.log` |
| 生产构建/TypeScript | 通过，有原大chunk提醒 | `baseline-build.log` |
| 空白鼠标圆与三叶 | 2/2生产路径通过 | `baseline-mouse.log` |
| 原Lean构建 | 2943jobs成功 | `lean/baseline-build.log` |
| 原声明审计 | 327声明/211theorem，白名单通过 | `lean/baseline-audit.log` |
| 原CLI基线 | 17/17；8RII+9正确平滑 | `lean/baseline-cli.json` |

## 3. 当前候选门槛

| 门槛 | 实际最终候选结果 | 原始证据（相对evidence/iteration-05） |
|---|---:|---|
| 数据、审计/注册表与绘图账本验证 | 通过 | `build-release.log` |
| 全部单元 | **279/279，19文件，0跳过** | `unit-release.log` |
| TypeScript与Vite生产构建 | 通过；保留大chunk提醒 | `build-release.log` |
| 全部生产浏览器 | **123/123，0跳过，6.5分钟** | `browser-production-release.log` |
| 普通静态根/子路径 | **18/18，0跳过** | `static-release.log` |
| 生产截图场景 | **23/23**，JS/HTTP/KaTeX错误均0，无整页横溢出 | `release/ui-report.json`及PNG |
| 正式Lean | **3021jobs成功，410声明/246theorem审计通过** | `lean/formal-verify-release.log` |
| 新实际Fox CLI | **9接受、33拒绝** | `fox/cli-receipts.json` |
| 新实际Fox HTTP | **9接受、19原生Lean拒绝、14传输/几何边界拒绝** | `fox/http-receipts.json`，productionPreview=true、mocked=false |
| 旧实际CLI | **8RII、9正确平滑、12平滑篡改拒绝** | `lean/formal-verify-release.log` |
| 旧实际HTTP | **11接受、9拒绝** | `browser-production-release.log`的Actual Lean HTTP及对应JSON |
| 全量正文LaTeX DOM | **85知识/106证明/38课，均0原始公式残留、0KaTeX错误** | `curriculum/latex-dom-summary.json` |
| 源码作者数学严格解析 | **7,282片段，0错误** | `curriculum/latex-strict-audit.json` |
| 旧ID与数学目标保留 | 38课/85节点/41来源/327声明/229边全部保留 | `release-inventory.json` |

实际HTTP、真实鼠标、RI/Seifert、旧课程/手术和阅读路径均包含在123条生产用例内，不把同一个测试重复相加。3条受控传输生命周期用例明确只计UI竞态，不计真实Lean证据。全部候选结果来自当前源码与最终静态构建；下节另列实际完成的独立解压。

## 4. 初次失败及其修复，保留原始记录

| 记录 | 真实问题 | 处理 |
|---|---|---|
| `lean/initial-interpreted-probe.json` | Fox绘图字段数误写为6，正确图实际5字段而拒绝 | 修正解析；随后真实解释及本机9正例接受，33负例拒绝 |
| `build-ri-first.log` | 并行开发期间Lean源码已变，旧审计源哈希陈旧 | 数据门槛正确拒绝；待正式构建/审计及export后通过，未关闭校验 |
| `seifert-unit-first.log` | 测试使用不存在的预设ID `torus-2-5` | 改为实际 `cinquefoil`，不改数学期望值；13项后续通过 |
| `ri-seifert-browser-first.log` | 4通过/1失败，失败为并行Playwright共用输出目录的trace ENOENT | 使用独立输出目录重跑5/5，原失败保留 |
| `unit-integrated-first.log` | 270通过/2失败：来源映射指向尚未被该来源实际支持的小节；旧测试仍断言未排版矩阵文本 | 删除不实来源映射，矩阵原4元素保持、断言改为实际LaTeX；后续272/272 |
| `build-integrated-first.log` | 案例计算scope文案变化后生成账本陈旧 | 从实际8图重新执行导出，数学值及独立对照保持，通过校验 |
| `build-ui-reviewed.log` | 新公式审计测试的TypeScript数组推导出现unknown | 明确测试数据类型，未放宽产品类型检查 |
| `curriculum/latex-browser-first.log` | 全页KaTeX零错误，但图解caption、范围说明与嵌入实验有裸写数学 | 补显式LaTeX并明确正文/控件审计范围；初轮DOM保存在latex/first-failed |
| `browser-production-first.log` | 120通过/1失败：自动由标题生成的证明思路有裸写H₁ | 为该条提供显式LaTeX策略并接入统一生成器；失败截图/context保存在failures/theorem-strategy-latex |
| `independent-geometry-review.md` | 半扭带glyph上下轨选反；不影响圈数/多项式但符号显示错误 | 独立行列式推导、修复UI实际调用，并增加双符号/旋转回归 |
| `ui-before/`及独立复核G4–G6 | 平行带标签挤叠、新面板继承旧scrollTop、短公式有多余横滚 | 统一无向显示轴、按panel变化重置、短公式可收缩；新增真实桌面/390测试 |

没有把初次失败覆盖成“全部一次通过”，也没有将开发期间明确的中间状态用于发布完成率。未完成的数学义务继续保留在注册表和证明缺口。

## 5. 实际验证范围

新Fox单元包含完整格式/绑定、33种篡改、真实字母贡献、重复生成元、预算边界与HTTP传输层不代替Lean。CLI直接执行当前编译checker；HTTP表分别列真正Lean拒绝和传输/几何绑定拒绝。受控网络生命周期3例只核对错键、取消、旧回写，不计Lean接受证据。

真实鼠标从空白画圆和三叶、显式交叉选择、真实Worker、两多项式、保存/导出/导入、编辑、取消和撤销；新RI还包括实际边盘选择、合法/非法半径、正负插入、精确逆操作、两侧账本和原生Fox回执。当前回执进入完整证明页、下载真实Lean模块并逐字节比较后返回绘图。

数学回归覆盖平凡、正/镜像三叶、八字、五交叉、冗余RI/RII、明确辫RIII、Hopf/无链接边界，Fox/Burau与态和/匹配，所有选定余子式、重标/方向/起点、零主元/换行/空矩阵及单位规范。Seifert有72个有界闭辫内部输入与股数独立对应，内部循环输入不另刷测试条目数。

阅读测试逐页走85知识、106注册记录、38课程，正文无暴露公式定界符/未排版指数，所有KaTeX合法。实际作者数据7,282个片段严格解析零错误；重复出现不计作新数学定理。1440和390px、深色、原生滚轮、长代码、矩阵横滚、无WebGL和历史URL状态保留均在实际浏览器验证。

普通静态根和 `/knotlab/` 子路径按相同构建资源运行，两路径均没有本机Lean端点；界面准确显示不可用而精确算法可继续。

## 6. 独立解压与最终归档

独立解压已实际完成：1494项候选清单全部通过；npm11.13.0重新安装67包；279单元、123生产浏览器、18静态部署、23截图场景全部通过。Lean在新的项目构建目录实际重编译42个模块、3021jobs，审计410声明/246theorem，71次真实CLI通过；生产HTTP再次真实接受/拒绝。322个运行源码与115个静态文件逐字节相同，文件集合无额外/缺失。缓存仅复用固定外部工具链/依赖，不复制旧项目checker。完整命令与范围见 [INDEPENDENT-UNPACK](INDEPENDENT-UNPACK.md)，机器记录在 `evidence/iteration-05/independent/summary.json`。

`release-freeze.json`只绑定被测运行源码、数学数据、Lean源、测试和dist，docs/evidence可补真实独立结果。最终ZIP清单绑定归档内全部字节；外部SHA绑定ZIP整体，不能写入包自身造成循环。静态产物包含本地字体、Worker、课程/审计、可下载Lean模块。

## 7. 已知提醒与没有做的验证

Vite保留大分块体积提醒，当前主JS约3.6MB（压缩后约650KiB），不把所测机器速度承诺给低端设备。当前Vite同时提示将来native configLoader的导入兼容建议；固定本版本的构建和服务实际工作，未借此更换依赖。npm代理配置和NO_COLOR/FORCE_COLOR提示原样保存。

没有Safari/Firefox或真实iOS/Android本轮验收，没有长期设备性能/完整辅助技术实测。**教师0、学生0、真人试用0场。** 自动化、独立算法与代理审查不替代教学效果研究。
