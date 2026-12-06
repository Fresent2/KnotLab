# Iteration09 · 最终验证记录

## 结论与最终候选

最终候选02完成了真实独立解包、固定依赖重装、项目Lean重新编译、全部数据重新导出、生产重建和完整浏览器复验。**401项单元、196项生产浏览器、34项普通静态根/子路径、7项实际Firefox全部通过**。所有正式命令退出码均为0；567个冻结源码/数据文件和189个dist文件逐字节一致。

最终冻结时间为 **2026-12-05T16:25:54.016709+00:00**。本文记录时距该冻结已实际执行 **21.69分钟**；该阶段用于重装、重编、复测和归档准备，没有用空等填充。第一候选因当前历史页仍显示旧D状态而被替换；它不作为最终验收候选，详见 [首候选页面勘误](POST-FREEZE-ERRATUM.md)。

| 身份 | 实测值 |
| --- | --- |
| 最终验收候选 | `KnotLab-Iteration-09-candidate-02.zip` |
| 候选ZIP字节数 | 305,160,383 |
| 候选ZIP SHA-256 | `5c1fb3e662c4f049046767f18d5849b4f3dfe029198d3c5fe1ed476c3a5c435c` |
| 候选payload文件 | 5813 |
| 冻结清单SHA-256 | `3ae3fbdf9a323b16ce8fbc9393245b0d40dc2fbc428ef91c270302a552804f83` |
| dist | 189文件，7,735,074字节 |
| 独立目录 | `/workspace/scratch/5b2ca3ecb71a/iteration09-independent-02/KnotLab-Iteration-09` |

最终交付ZIP在相同冻结运行时基础上补齐本文、交接和最终原始证据，因此外部ZIP身份与候选不同。最终ZIP大小/SHA和内部manifest SHA另外随包外回执交付，不能写入ZIP自身形成循环。

## 真实08输入与固定环境

实际收到的 `KnotLab-Iteration-08.zip` 为 **144,721,330字节**，SHA-256为 `455a7c5fb8ea1f9b1f5509e9a2c9baedd255121607819afd44de0f164d801c83`，2,973项payload全部核对。原08目录保持独立且不修改；执行基线另用副本。记录见 [input-identity](../../evidence/iteration-09/input-identity.json)。

Node实际24.22.3，满足≥22.12；npm安装和正式运行器固定11.13.0；Lean/Lake4.24.0、Mathlib4.24.0。所有九份第三方Lean依赖Git提交与lake-manifest一致。依赖锁、lean-toolchain和原数学内核字节保持。

08基线实跑384项单元、生产构建、正式Lean、公理审计及旧CLI：479声明/293theorem，RII8项、单态9接受/12拒绝、Fox9接受/33拒绝。最初主机默认npm为11.19.1，发现后以固定11.13.0完整复跑基线单元、构建和正式Lean，均退出0；前后日志均保留，见 [固定运行器复跑](../../evidence/iteration-09/baseline/pinned-rerun.json)。冷的第三方本机构建使首次Lean基线超过最初15分钟，这一偏差没有用参考数字掩盖。

独立重建只复用主机npm下载缓存和锁定的第三方 `.lake/packages` 缓存；项目node_modules、项目 `.lake/build`、项目olean和knotcheck均从不存在开始。删除归档dist后实际重建。完整缓存范围、命令、时间和逐项Git提交见 [INDEPENDENT-UNPACK](INDEPENDENT-UNPACK.md) 与构建回执。

## 全部最终命令、退出码与原始日志

本表来自候选02新目录的实际运行回执。npm命令均通过 `npm exec --yes --package=npm@11.13.0 -- npm …` 执行；完整argv、环境覆盖、开始/结束时间和cwd保存在 [build-gates](../../evidence/iteration-09/independent/logs/build-gates.json) 与 [browser-gates](../../evidence/iteration-09/independent/logs/browser-gates.json)。

| 命令阶段 | 退出码 | 秒 | 证据 |
| --- | ---: | ---: | --- |
| node-version | 0 | 0.010 | [原始日志](../../evidence/iteration-09/independent/logs/node-version.log) |
| npm-version | 0 | 4.394 | [原始日志](../../evidence/iteration-09/independent/logs/npm-version.log) |
| lean-version | 0 | 0.173 | [原始日志](../../evidence/iteration-09/independent/logs/lean-version.log) |
| lake-version | 0 | 0.075 | [原始日志](../../evidence/iteration-09/independent/logs/lake-version.log) |
| npm-ci | 0 | 7.868 | [原始日志](../../evidence/iteration-09/independent/logs/npm-ci.log) |
| formal-prepare | 0 | 12.309 | [原始日志](../../evidence/iteration-09/independent/logs/formal-prepare.log) |
| formal-verify | 0 | 158.161 | [原始日志](../../evidence/iteration-09/independent/logs/formal-verify.log) |
| data-export | 0 | 16.454 | [原始日志](../../evidence/iteration-09/independent/logs/data-export.log) |
| spatial-export | 0 | 7.758 | [原始日志](../../evidence/iteration-09/independent/logs/spatial-export.log) |
| figures-export | 0 | 14.151 | [原始日志](../../evidence/iteration-09/independent/logs/figures-export.log) |
| witness-export | 0 | 8.815 | [原始日志](../../evidence/iteration-09/independent/logs/witness-export.log) |
| build | 0 | 59.456 | [原始日志](../../evidence/iteration-09/independent/logs/build.log) |
| unit | 0 | 12.592 | [原始日志](../../evidence/iteration-09/independent/logs/unit.log) |
| freeze-rebuild | 0 | 0.315 | [原始日志](../../evidence/iteration-09/independent/logs/freeze-rebuild.log) |
| textbook-independent | 0 | 0.057 | [原始日志](../../evidence/iteration-09/independent/logs/textbook-independent.log) |
| route-independent | 0 | 0.057 | [原始日志](../../evidence/iteration-09/independent/logs/route-independent.log) |
| reference-independent | 0 | 0.043 | [原始日志](../../evidence/iteration-09/independent/logs/reference-independent.log) |
| source-algebra-independent | 0 | 0.069 | [原始日志](../../evidence/iteration-09/independent/logs/source-algebra-independent.log) |
| cofactor-independent | 0 | 0.087 | [原始日志](../../evidence/iteration-09/independent/logs/cofactor-independent.log) |
| cofactor-figures-independent | 0 | 0.083 | [原始日志](../../evidence/iteration-09/independent/logs/cofactor-figures-independent.log) |
| production-e2e | 0 | 819.466 | [原始日志](../../evidence/iteration-09/independent/logs/production-e2e.log) |
| static | 0 | 98.460 | [原始日志](../../evidence/iteration-09/independent/logs/static.log) |
| firefox | 0 | 32.704 | [原始日志](../../evidence/iteration-09/independent/logs/firefox.log) |
| freeze-after-browser | 0 | 0.347 | [原始日志](../../evidence/iteration-09/independent/logs/freeze-after-browser.log) |

生产构建包含全数据、Schema、TS及资源检查。独立数学检查覆盖5个真实输入、52项余子式和2幅新程序化SVG；其余既有教材、三叶路线、原文特化代数检查也真实重跑。没有以这些有限例替代一般余子式的自然证明。

## 正式Lean与真实原生协议

实际审计 **497声明/299 theorem**。唯一新增数学模块R3Check带来18项审计声明、6个theorem，教学命题分母仍为101。实际公理并集仅 `Classical.choice`, `Quot.sound`, `propext`；正式扫描和证明项审计没有sorry/admit、自定义逃逸axiom或替代证明的opaque。完整类型、源码和类型/证明项直接依赖随包导出。

| 原生CLI | 最终独立运行 |
| --- | --- |
| 原RII | 8个正反案例合计通过 |
| 单平滑态 | 9接受、12拒绝 |
| Fox | 9接受、33拒绝 |
| 新RIII | 13接受、12拒绝 |
| 重新编译的knotcheck | 224,322,200字节 |
| knotcheck SHA-256 | `f1007032d16a518c9da766d11a5db1a094fe7e405e47c0836e3ed672c94678be` |
| Lean源码审计sourceHash | `ba5289f28d06532f78e8a3682d35b3aad39bcf723a30b965d3b999c142d32896` |

原生回执含实际stdout/stderr、退出码、输入及二进制身份，见 `independent/logs/fox-cli`、`independent/logs/r3-cli` 与正式日志。新RIII从接受推出提交的原始before/after闭辫括号相等，严格限三股、连续窗口、六种高度型及相同窗外；原一般RIII教学命题仍B。JSON inputKey/intent绑定属于实际测试过的传输和界面层，不冒称已在Lean Claim中形式化。

## 浏览器实际覆盖

最终生产套件从新目录的真实dist和真实原生HTTP桥运行，完整 196 项；普通无桥静态根与 `/knotlab/` 子路径共 34 项；Firefox共 7 项。测试覆盖：

- 当前自由绘图明确发送、同一Diagram的Jones/Fox、实际闭合状态、生成弧与矩阵/余子式原标签、负字母下降前缀、零/单交叉边界、12交叉4096态与32行分页。
- 鼠标编辑、镜像、导入、撤销/重做、取消、快速重复导入、相同几何的新意图及迟到Worker/HTTP回执隔离；改变输入即撤下旧结果和接受。
- 当前四交叉八字和固定三叶：真实Fox接受后只改一个矩阵系数，实际Lean阶段拒绝；完整证明模块下载与字节比对。
- RIII六种高度、非法高度/股身份/窗外/圈数/系数，真实鼠标接受、修改拒绝、恢复接受、应用及撤销，取消和迟到回执隔离。
- 历史关系页的自然C/完整Lean仍缺、原命题链接、准确轮次统计；五命题十三契约及来源/源码/返回路径；38课数学排版。
- 保留的空间xyz编辑、单点连续运动safe/blocked/uncertain、完整投影证据、RII/单态/RI、Jones/Fox/Burau、Seifert和外围/手术功能。
- 390px深浅主题、键盘选择、长矩阵与SVG局部滚动、无整页横溢出、WebGL回退与错误提示。

实际Chromium为Chrome Headless Shell159.0.8154.6，软件WebGL2可用并执行空间真实鼠标路径。**实际Firefox159.0未提供WebGL2**；其数值编辑、投影、精确Worker、回退与阅读路径通过，Firefox原生3D鼠标渲染未测。没有WebKit验收、真实手机硬件验收或真人教学试用。

Firefox版本/时间来自本次 `actual-firefox-engine.json`。能力测试实际读取 `canvas.getContext('webgl2')`；其runtime JSON与继承文件字节相同，历史保护器因此没有再次复制该相同内容，不能单独拿旧路径文件冒称新增档案。当前原始Firefox测试日志证明该能力测试真实执行。

本次独立运行截图另列在 [final-screenshot-index](../../evidence/iteration-09/release/final-screenshot-index.json)，每项含候选SHA、冻结SHA及自身字节哈希。开发/冻结前/首候选截图另存，未混作最终候选结果。

## 保留检查与统计

实际23项保留检查全部通过：41个原计算内核、44个原数学Lean模块、51份旧SVG及固定锁逐字节相同；38课、398旧小节ID及顺序、183旧题完整对象与顺序、38手算例、107条原命题陈述/假设/顺序、85节点229原关系均保留；2,120份旧轮次文档和原始证据字节保持。09当前历史数据另有新文件，08历史原字节保持，见 [当前状态独立审阅](../../evidence/iteration-09/research/current-state-copy-review.json)。

当前为8章38课、410小节、191附加题、38手算例、44来源作品（43已核读）；47教材SVG（22计算/精确参数、25示意），08的6份局部图另列。注册107=101教学命题+6实例，A/B/C/D/E=49/13/34/5/6；自然完整96，完整匹配Lean49。

## 原始失败、修复与重试

原始失败均保留，包括整合时生成数据/Schema/类型检查的纠正、固定npm运行器复跑、浏览器环境启动/下载失败，以及第一遍完整生产的193通过/3失败。后三项是两道新增题的裸露Unicode下标、旧测试对cofactor D的过期预期，以及课程实验入口改为同图推导后的旧导航预期；针对修复后整套196/34/7在冻结前实际通过。

首候选随后在真实CUA阅读中暴露历史页遗留D说明，被明确废弃，独立浏览器以130主动中断。修正当前数据引用及三处轮次标签后重新导出、全单元、构建、冻结成候选02；本文件的最终结果来自候选02完整新目录复验。修复测试曾因两个同类说明元素产生严格选择器歧义，保留失败trace后改为按实际文字定位，并通过。详见 [POST-FREEZE-ERRATUM](POST-FREEZE-ERRATUM.md)。

原始日志中的主机显示时区可能为UTC+8；JSON回执使用明确UTC，技术时间没有凭空平移。旧历史测试写入的当前结果保存到09运行目录，然后恢复旧字节，回执记录这一过程。

## 已部署入口与仍未完成的范围

修正后生产资源已通过Sites原生发布接口成功部署，回执见 [deployment-candidate-02](../../evidence/iteration-09/hosting/deployment-candidate-02.json)。沿用原站点URL及仅拥有者的访问范围。云浏览器实际看到普通登录门槛，未伪称完成登录后的托管UI验收；精确同一dist已在本机生产、普通静态和托管本地预览中实际操作。静态版能计算和阅读，但本机Lean实时核验显示不可用；完整原生服务随源码提供。

一般余子式自然证明为C，完整Lean仍缺；五项原D、一般RI/RIII几何接口、通用二元Kauffman求值器/存在唯一性Lean、真实Seifert推离矩阵及一般环境同痕编辑器均未宣称完成。全部限额保持，详见 [数学审查](MATHEMATICAL-REVIEW.md)、[形式缺口](LEAN-PROOF-GAPS.md)、[启动入口](../../START-HERE.md) 与 [下一轮具体任务](NEXT-ITERATION-PROMPT.md)。真人教师、学生、数学审稿和试用场次均0。
