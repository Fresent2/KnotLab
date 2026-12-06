# Iteration 05 · 已完成的本轮进展

2026-12-04完成真实Fox证书、带空圆盘见证的自由图RI、Seifert圈带/循环基、三叶实际PresentedGroup同构、7课深化及全知识正文LaTeX。原ID、闭辫、精确数学、手术/Smith和阅读深链接保留。

当前：100独立教学定理另6实例，自然完整75、完整Lean48、双重39；技术声明410/其中246theorem。原目录及独立解压均通过279单元、123生产浏览器、18静态部署、正式Lean和真实CLI/HTTP。独立重建42个项目模块，源码/审计/checker与冻结指纹一致。

[实际验证](docs/iteration-05/VALIDATION.md) · [独立解压](docs/iteration-05/INDEPENDENT-UNPACK.md) · [交接与剩余义务](HANDOFF.md)。没有真人试用，人数0。

---

## 以下为历史进度原文；“当前/本轮”均指各历史段落版本

# 开发进度

## 2026-12-03 · Iteration 03：代数拓扑、手术课程与真实 Lean 证明

本轮从完整 Iteration 02 ZIP 恢复同一项目，输入为 37,655,303 字节，SHA-256 为 `77c7afcae3fc1ea7ae8562f047e709d54b4a66ff1948a6257ff73ecfef36dbc5`；恢复基线为 `43c2e01`。上传任务书保存在 [taskbook.txt](docs/iteration-03/taskbook.txt)。开发按用户约 180 分钟预算组织，最后 20 分钟留给发布构建、打包与独立解压复测；预算不是实际累计工时，本记录不声称已经进行了三小时有效开发。

- **课程与知识内容。** 保留原 24 课及原 56 节点，新增代数拓扑预备、纽结外部与群、Dehn 手术、带标架链环与 Kirby 入门四章 8 课。最终内容为 8 章 32 课、75 节点、203 条关系、37 项有实际核读范围的来源、26 个完整算例、66 道带提示和答案的练习、72 个连续讲义小节。72 节由新课 51 节和原四章深化 21 节组成。[课程地图](docs/iteration-03/course-map.md) · [来源记录](docs/iteration-03/references.md)
- **连续阅读与学习回程。** 课程、知识和文献继续使用一个主正文滚区与可折叠目录，原生滚轮、滚动条、PageDown、本页定位和浏览器历史可用。返回课程或实验时恢复对应参数与阅读位置；课程已读、收藏和最近阅读状态有独立含义，已读不代表掌握。Lean 阅读可用更宽布局，长源码随正文纵向展开，仅长行保留横向滚动。正文中的裸 LaTeX 已改为真实行内数学或明确 Unicode 记号。[本轮 UI 证据](docs/iteration-03/UI-EVIDENCE.md)
- **新的精确实验。** 原创 SVG 实验连接经纬线、指定三叶的 Wirtinger 弧与关系、本原斜率和填充、整数链接矩阵与 Smith 标准形。斜率统一为 pμ+qλ，拒绝非本原输入，单独处理零与无穷；Hopf、奇异矩阵和无链接环显示完整自由部分与挠因子。可变计算经独立手术 Worker 传送 BigInt，过期请求、非法输入及失败不会继续显示旧结果；原 bracket/Jones/Alexander 内核边界保持。[计算内核与限制](docs/iteration-03/math-kernel.md)
- **真实形式化。** 固定 Lean/Mathlib 4.24.0 的全库 Lake 构建实际完成 2937 个任务；正式审计为 288 个声明、182 个定理，本轮增加 61 个声明、40 个定理。29 个 CLI 正反例全部通过，新增模块按 warningAsError 要求构建。新代码包括三叶消元与具体非交换 S₃ 例、外围整数核、循环商、Hopf 余核、受限柄滑动、卷曲与条件性归一化、Burau 局部辫关系和 Seifert 型矩阵恒等式。源指纹为 `4b1288d42c0b833c4d4387a7bf117beabf3e9acf6a15a6c51ca4c8c1630590b1`。[正式验证](docs/iteration-03/lean-verification.md) · [逐课代码范围](docs/iteration-03/LEAN_COURSE_GUIDE.md)
- **数学可信边界。** 所有新课均有适当范围的实际 Lean 入口；拓扑 van Kampen、Hurewicz、Mayer–Vietoris、一般 Wirtinger 识别、完整填充和 Kirby 几何仍分别依文献及中文论证。矩阵合同不判定 Kirby 等价，H₁ 相同不判定同胚，新增 Dehn/Smith 实验没有新增实时 Lean 证书类型。[独立数学复核](docs/iteration-03/mathematical-review.md)
- **最终构建与浏览器验证。** 102/102 单元通过；末次图注 CSS 修复后重新构建、冻结，生产浏览器 76/76 通过，零跳过、失败与 flaky，280.3 秒；静态根路径／子路径 10/10 通过，38.5 秒。16 张最终场景截图和 12 张阅读器截图完成，六组页面场景、八项专项探针全部通过。手机 Wirtinger 图注现在独立位于 SVG 下方，真实曲线没有非交叉断口；相应边界断言已加入手机浏览器测试。[本轮验收](docs/iteration-03/validation.md) · [视觉复核](docs/iteration-03/final-visual-review.md)
- **独立解压与交付验证。** 新目录的 979 个候选 payload 初始清单全部匹配；固定 npm fresh ci、102 单元、数据导出和生产重建通过，163 个 runtime 与 99 个 dist 文件逐字节一致。解压目录的静态测试 10/10、代表性生产浏览器 38/38 全部通过；该目录未复制或重建 Lean 缓存。最终交付仅补齐文档与证据后重新打包，并附全文件清单。[解压记录](docs/iteration-03/unpacked-validation.md) · [机器结果](evidence/iteration-03/unpacked/result.json)
- **真人与跨环境验证。** 教师 0 人、学生 0 人、真人场次 0；代理复核和自动化不计入。真实教师/学生试教、Firefox、Safari/WebKit、真实手机、辅助技术以及低端设备与慢网络性能仍需验证；通用 Seifert、一般外围字、完整拓扑 Lean 链和 Kirby 几何按路线图推进。[下一轮入口](HANDOFF.md) · [长期验收](REQUIREMENTS.md)

以下 Iteration 02 及更早条目保留原阶段事实，其测试数量、未执行 Lean 的陈述与截图不作为 Iteration 03 的最终证据。


## 2026-12-03 · Iteration 02：同一阅读页、原生滚动与导航位置

- 从完整 Iteration 01 ZIP 恢复原源码，按用户 HANDOFF 继续开发。知识条目、四章课程和文献索引共享固定顶栏、可折叠知识目录与一个连续正文滚区；右侧原生滚动条可拖动，鼠标在长 Lean 源码上也继续滚动正文。知识图、命题/条件、证明、用途、关系、来源与形式化依据在同一篇正文内连续呈现。[阅读说明](docs/iteration-02/RELEASE_NOTES.md)
- 保留全部四章24节、56节点145边、32份作品、18手算例与41结构化练习。87个保护文件（数学、正式data、Lean、执行生命周期、依赖及约定）与恢复ZIP逐字节一致，本轮没有新增数学或Lean证明。[完整性清单](evidence/iteration-02/source-integrity.json)
- 修复重复段落跳转、Portal目录事件、手机输入误关闭风险、隐式网格导致的正文裁切、手机顶栏覆盖、工作台来源冲突及浏览器历史焦点落BODY。正文和目录在同一会话保存位置；课程保持挂载以保存书签；历史恢复焦点使用preventScroll。[独立集成审查](docs/iteration-02/integration-review.md)
- 固定npm11.13.0重新ci；77单测、数据导出/校验、TypeScript、生产build通过。最终生产浏览器49项为46通过、3真实Lean跳过、0失败，新增11项全部通过；普通静态根/子路径8/8通过。三个Lean跳过源于本轮未恢复checker，不算接受证据。[最终验收](docs/iteration-02/validation.md)
- 最终6个页面/尺寸组合、8专项、12张原始图全部检查通过，0 JS未捕获异常/HTTP错误。滚轮正文0→950时window及header不动；手机正文375/375无裁切；滚动条真实拖动成功；长Lean源码自身不竖滚；重复证明两次对齐正文上缘。[新旧对照与截图](docs/iteration-02/UI-EVIDENCE.md)
- 2026-12-03 17:57:28 PST记录128份运行时文件和95份生产文件的SHA-256冻结清单。独立解压验收、重建字节核对与最终包清单见[解压记录](docs/iteration-02/unpacked-validation.md)。交付包后续仅补齐文档和证据，运行时与冻结一致。
- 本轮没有重新运行Lean构建；真人教师、学生和场次仍为0。多浏览器、真实手机、辅助技术、端到端性能及更完整的形式化链继续作为下一轮任务；已有Iteration01真实Lean记录保留为历史证据。


## 2026-12-03 · Iteration 01：课程阅读、来源索引与精确计算优化

- 在原项目同一份源码上保留四章 24 节、40 个旧知识 ID 和全部旧 Lean 深链接；新增 16 条实质条目，知识图成为 56 节点、145 边。32 份去重作品核读了指定原文并进入正文，章节覆盖为 12/10/10/12；新增 18 个固定手算例、41 道带提示和答案的结构化练习。正文区分固定例与当前对象，纯文献课允许没有 Lean 声明。[实际内容清单](docs/iteration-01/content-inventory.md)
- 修复 SVG 放大焦点框、手机首屏图位置、侧栏焦点、长课滚动、跨课答案展开和来源返回上下文。390 px 同一视口的平面图顶部由约 955 降至 440 px；新增课程／来源深链接、原文逐步引用、筛选、原创三层八态树、正卷曲、3×3 余子式和 Seifert 示意。[24 张本轮生产截图](docs/iteration-01/UI-EVIDENCE.md)
- 真实 Worker 路径使用固定弧预压缩、同闭辫 Burau 复用、空闲 Worker 复用和过期结果隔离。4096 态相同输入的纯内核中位数 31.524 → 18.175 ms；同闭辫五次请求 Burau 5 → 1。保留 BigInt、两算法交叉核对、独立圆环与六股十二交叉限制。[测量与边界](docs/iteration-01/kernel.md)
- 固定 npm 11.13.0 的最终 `npm ci`、数据导出／校验、类型检查和生产构建通过；77 项单元、38 项生产预览、8 项普通静态根／子路径测试全部通过，最后两类无失败或跳过。最终生产产物为 `apps/web/dist/`；Vite 的大块提示仍存在。[命令、范围与解压记录](docs/iteration-01/validation.md)
- 实际重建 Lean 4.24.0／Mathlib，审计227声明／142定理，29份CLI正反例通过；生产HTTP20份输入为11接受9拒绝，并核对界面当前回执。34份Lean源与固定清单及审计JSON与原包逐字节一致，本轮没有新增Lean证明。[真实核验与限制](docs/iteration-01/lean-verification.md)
- 从ZIP解压到独立目录后，固定npm重新安装、77单测、数据导出/校验、生产构建和8项静态检查再次通过；95个生产文件与随包版本逐字节一致。交付ZIP包含完整源码、实际dist、截图、日志和逐文件SHA-256清单，不含依赖/Lean缓存。
- 已准备真实教师／初学者试用任务和空白记录，实际参与人数仍为0；跨浏览器、真机、辅助技术、低端设备端到端性能及更一般的形式化对应继续验证。[教师试用](docs/iteration-01/teacher-trial.md) · [下一轮具体入口](HANDOFF.md)

以下保留原项目历史阶段，其旧版测试数量、旧截图和环境不计入本轮最终验收。

## 2026-12-03 · 接入知识检索与多项式同屏图解

- 「查定理」可按名称、别名、Lean 全名及短名、数学符号或用途检索，并与现有筛选叠加。左栏可按编号或族名查找七个本地纽结预设。40 个知识条目均有图示、分步说明与实例用途，227 个已审计 Lean 声明均可定位其源码及直接依赖。[RII 条目截图](docs/workbench-proposal/knowledge-and-polynomials/workbench-theorem.png) · [索引数据](data/knowledge/declaration-index.json)
- 顶栏改为「图与几何」「多项式」「知识图谱」。RII 历史、导入和当前操作共享「RII 证书可靠性」条目内的实例面板，可查看前后多项式、四端窗口核对、Lean 回执与证书 JSON。几何与计算中的证明入口直接定位知识条目。[证书实例面板](apps/web/src/components/RiiCertificatePanel.tsx)
- 多项式页沿当前图从交叉到完整平滑态、状态贡献和逐项和。Jones 可从最终 $t$ 项追回归一化后的 $A$ 项。Alexander 可点展开辫层、更新列和乘后矩阵格，再划去首行首列。有效的 XY 图与辫层双向定位，退化时仍可从闭辫演算 Alexander。[三叶结同屏截图](docs/workbench-proposal/knowledge-and-polynomials/workbench-polynomials.png)
- 本次 63 项单元测试、图谱导出与数据校验、生产构建均通过。Edge 生产预览通过 24 项端到端测试，逐页核对了 40 个图解条目，并覆盖证书实际接受、篡改拒绝和模拟验证服务不可用。390 像素视口的三个多项式入口均在屏内。首轮发现的筛选控件无障碍名称和证书测试定位已修复。构建仍提示主包体积较大，主 JavaScript gzip 后约 401 kB。[知识与多项式验收](tests/e2e/knowledge-workbench.spec.ts) · [证书验收](tests/e2e/lab.spec.ts)
- 下一项教学验收是邀请实际学习者完成看图找定理、数圈和矩阵乘加，记录卡点及反馈修订。完整态和及 Jones 的 Lean 计算回执、一般 RIII 和 Alexander 的形式化对应仍在数学路线图中。[下一项优先工作](ROADMAP.md)

## 2026-12-03 · 知识检索、条目证明与多项式图解方案

- 完成改版设计和两张数学样图，覆盖查定理、七个纽结预设的搜索、逐条图解与用途、证明和证书入口迁移，以及三类多项式的同屏计算。下一批先交付两处搜索与一般位置投影、平面图编码、RII 局部恒等式三张样页。[方案与分期验收](docs/workbench-proposal/knowledge-and-polynomials/README.md)
- 本次复验的是现有工作台基线。63 项单元测试、数据校验、生产构建和 Edge 生产预览的 20 项端到端测试通过。数据校验覆盖 40 个知识节点、227 个已审计声明及 24 节课程。生产构建仍提示主包体积较大。新界面验收及实际学习者试用列在实施阶段。

## 2026-12-03 · 单态 Lean 核验与沿图数圈

- 「逐步推导」和知识图谱课程共用单态核验。在「平滑与数圈」点图中的圈号可追踪这一圈。在任一受支持的 XY 态或累加项点「用 Lean 核验本态」，本机检查器接受后可查看证明。切换状态或图会清除相应回执。[课程实践](docs/workbench-proposal/learning-path/README.md) · [Edge 的 ABA 回执截图](docs/workbench-proposal/learning-path/smoothing-receipt.png)
- Lean 重新生成含旁路、接缝及闭合边的骨架。分量标签与图的连通定义一致，因此可对每份提交核对端口压缩定理的两个前提。检查器接好 A/B 平滑后独立计算圈数和 Laurent 系数。静态的浏览器遍历正确性和完整态和、Jones 的实时核验仍待完成。[形式化状态](FORMALIZATION_STATUS.md) · [单态回执](formalization/KnotLab/SmoothingCheck.lean)
- 公理审计导出 227 个声明、142 条定理。编译后的检查器通过原有 8 个 RII 正反例、9 个单态正例和 12 个篡改反例。数据导出包含 40 个知识节点、115 条边和 24 节课程。已运行 63 项单元测试、数据校验与生产构建。[单态固定例](tests/fixtures/smoothing-cases.json) · [数据导出](data/knowledge/graph.json)
- Edge 158 的生产预览通过 20 项端到端测试。验证三叶结 AAA 与 ABA 接受、换态清除回执、错误的弧或系数被拒绝，以及展开源码后 390 像素宽的页面没有横向溢出。两份原型也在 Edge 复核。本机 5173 入口复现了同一 ABA 回执。生产构建仍提示主包较大，当前主 JavaScript gzip 后约 434 kB。[浏览器验收](tests/e2e/course.spec.ts)
- 后续数学任务依次为状态枚举的覆盖证明、实际 bracket 总和核验和 Jones 归一化回执。课程学习效果待初学者试用。[下一批验收](docs/workbench-proposal/learning-path/README.md)

## 2026-12-03 · 四章课程与当前结图联动

- 知识图谱默认提供纽结基础、Kauffman bracket、Jones 和 Alexander，每章六节。24 节都可从中文讲解进入当前结的具体演算，从公式看到审计源码，再返回同一节。知识节点可以反查课程。图谱导出含课程目录，保留 39 个知识节点和 111 条关系边。[课程指南](docs/workbench-proposal/learning-path/README.md) · [导出数据](data/knowledge/graph.json)
- 实际演算可追踪分支、辨认上下穿、切换 A/B、数圈、查看累计项、归一化和换元。Alexander 可定位生成元、单格乘加、累积矩阵、余子式或单位类。只有逐端口匹配的 XY 图联动交叉与辫层。退化投影仍可独立计算闭辫矩阵。[三叶结 C₂](docs/workbench-proposal/learning-path/course-trefoil-c2.png) · [八字结 C₄](docs/workbench-proposal/learning-path/course-figure-eight-cell.png)
- 原有讲义的七条定理及一个行更新定义已纳入正式构建。新增四端口对径定理、负 Burau 行定义，以及正负行更新双向互逆的证明。Lean 共导出 214 个声明、134 条定理，公理审计、九条教学定理的独立公理复核、8 个 RII 证书正反例通过。[Lean 源码](formalization/KnotLab/LessonExamples.lean) · [正式范围](FORMALIZATION_STATUS.md)
- 63 项单元测试、数据导出与校验、TypeScript 和生产构建均通过。Microsoft Edge 158 运行生产预览，19 项端到端用例通过，包括新增 10 项课程验收。逐一打开 24 节、核对每条引用的 Lean 源码，并核对三叶结、镜像、八字结、Hopf、平凡结、倾斜及退化投影，覆盖桌面和 390 像素窄屏。构建仍提示主包较大，当前主 JavaScript 压缩后约 423 kB。[课程浏览器用例](tests/e2e/course.spec.ts) · [既有工作台回归](tests/e2e/lab.spec.ts)
- 下一项数学任务是证明闭辫遍历的弧与无端口分支满足接线定理的两个前提，再为一个具体平滑态接入 Lean 回执。课程的自动化验收已完成，初学者独立作答与提示效果待试用。[后续验收](docs/workbench-proposal/learning-path/README.md)

## 2026-12-03 · 原结图裁切与四章入门课程方案

- 在 Edge 生产预览复现三叶结第 3 步的裁切。在 1792 × 800 视口、卡片未内滚时，曲线下缘超出卡片约 149 CSS 像素。推导图使用明确的网格行列尺寸后，原图和交叉标签全部可见。新增用例在旧版捕获越界，在修正版走完桌面与 390 像素宽的五步，并在展开 Lean 依据时实际点选 C₂ 和 C₃。[浏览器用例](tests/e2e/lab.spec.ts)
- 写出纽结基础、Kauffman bracket、Jones、Alexander 四章的目录、三叶结手算样课、判别练习及课程和证明的验收顺序。Edge 核对了当前知识页默认列出 39 个节点，Jones 总览的实验入口返回平滑第一步。章节导航及按小节定位仍待实现。[课程方案与实测对照图](docs/workbench-proposal/learning-path/README.md)
- 七个独立教学定理在项目的 Lean 4.24.0 下通过编译，逐条检查的公理都属于白名单。正式库复验导出 203 个声明、125 条定理，8 个 RII 证书正反例通过。当前课程例题的证明范围、经典不变性和端口对应的待办分别记录。[例题源码](docs/workbench-proposal/learning-path/LessonExamples.lean) · [形式化状态](FORMALIZATION_STATUS.md)
- `npm test` 通过 63 项。数据导出与校验通过，覆盖 39 个节点、111 条边、5 个实验和 7 个预设。生产构建通过，Vite 仍提示主包较大。Edge 生产预览通过 9 项端到端测试。下一批先交付四章课程与原图定位，学习效果待初学者实际试用。

## 2026-12-03 · 局部 RII 形变、Burau 矩阵与闭辫接线骨架

- 工作台在实际 XY 结图上提供拖动、精确定位相切帧、正放和逆放。空间视图同步重绘。窗外采样、四端及旁路股用同一布局，提交前后的投影分别与证书的组合图核对。松手到终点后提交，操作历史保存变换外形并可回放。选中的旧交叉按窗口位置重标，撤销可恢复选区和原外形。
- 图下可对当前闭辫 RII 调用本机 Lean。预览中的计算面板继续显示当前已提交图，临界处只显示投影曲线。实际提交与 Lean 回执是两个独立步骤。
- Alexander 实验显示当前辫层、生成元块、右乘前后矩阵、受影响的两列以及单格乘加。按第一行展开余子式，区分单结对称归一化与多分支单位等价类。
- Lean 在实际接线顶点中构造全局端口单射，并证明保留旁路、接缝和闭合边的骨架在加入各交叉平滑配对后恢复完整接线。条件性圈数定理接到已有的完整环带计数。仍需证明浏览器生成的弧及独立圈满足骨架连通性的两个前提。
- `npm test` 通过 63 项。`npm run formal:verify` 通过 8 个 RII 正反例，导出 203 个声明，其中 125 条定理。`npm run data:export` 与 `npm run data:validate` 核对 39 个节点和 111 条边。`npm run build` 通过，主 JavaScript 包 gzip 后 403.92 kB，Vite 保留主包体积提示。
- Microsoft Edge 生产预览通过 8 项端到端测试。新增用例以真实指针完成 3→5→3，核对相切预览、已提交 PD、相机、选区、原位 Lean 回执和正反回放，并在 390 像素视口复算三叶结矩阵格与 Hopf 单位等价类。[浏览器测试](tests/e2e/lab.spec.ts)
- 后续先补完这两个前提，建立浏览器计算的核验流程，并在明确的三股窗口内推进 RIII。正式初学者试用仍待组织。[后续验收](docs/workbench-proposal/README.md)

## 2026-12-03 · 三叶结同屏推导与端口证明

- 在**图与几何**接入逐步推导，保留原结图与交叉选择。同一屏切换 C2 的 A/B 平滑，显示编号闭环、本态贡献、各态的精确前缀和、同次幂系数表、writhe、归一化及逐项换元。每一步可查看公式和对应的 Lean 源码与审计状态。
- 组合追踪按当前选择连接定向弧与平滑配对，并保留独立圆环。几何视图用投影线段绘制实际闭环，核对绘制的路径条数与 Worker 圈数。新增单元用例枚举标准例的全部状态，核对端口环与原有并查集，覆盖闭环投影和独立圈。
- `KnotLab.PortDiagram` 证明规范四端口在匹配层中互异、正负交叉的 A/B 配对与指数对应，以及端口骨架在明确连通性与独立圈前提下保持闭环数。证明尚需建立这些前提对闭辫浏览器构图的实例。
- `npm test` 通过 56 项。`npm run formal:verify` 完成 Lake 构建、公理审计与 8 个证书正反例，导出 193 个声明，其中 119 条定理。`npm run data:export` 和 `npm run data:validate` 核对 38 个节点与 107 条边。生产构建通过，Vite 仍提示主包较大，主 JavaScript 包 gzip 后为 390.25 kB。
- Microsoft Edge 生产预览通过全部 6 项 Playwright 用例。新增用例用鼠标点 C2，核对 AAA、ABA 的实际 SVG 圈数、全部八次精确累加、AAB 的系数抵消、Jones 的三个步骤与 Lean 源码，并验证 390 像素下的同屏操作和平凡纽结退化时清除旧结果。[浏览器用例](tests/e2e/lab.spec.ts)
- 后续优先证明闭辫接缝与端口骨架的对应，并将现有 RII 证书接到真实画布的局部拖动与回放。Alexander 的逐层矩阵和后续验收见[工作台调整方案](docs/workbench-proposal/README.md)。初学者试用尚待组织。

## 2026-12-03 · 0.2 任意股数的闭辫态和与 RII 证书

- 建立含双侧单位的平面配对代数。对基底配对 (P,Q)，复合保留外露配对，并给出 `δ^c`，其中 `c` 是接缝中新闭合的圈数。Lean 已证明乘法的双线性、结合律和任意相容宽度的单位律。普适二次商代数的整词展开映到实际的 Laurent 配对展开。
- `bracket_eq_wiredBracket` 证明任意正股数的合法闭辫，先做 Laurent 乘法再环带闭合，等于保留每层端点和全部接缝、逐态闭合数圈后的加权和。证明包含空词和正单交叉的闭包公式。
- `invariants_of_check` 证明所有通过现有 Lean 检查器的 RII 证书均保持 Lean 环带配对模型中的 bracket 和 writhe 归一化 Jones。`wiredBracket_of_check` 将 bracket 结论接到完整平滑接线图。Proof Lab 在当前证书通过且回传股数吻合时提示定理适用，并标明上方的系数由 TypeScript 独立计算。
- `npm test` 通过 53 项。新增用例核对了 2 至 6 股、所有相邻位置、正负两个方向的 30 个单交叉闭包。两个 TypeScript 算法分别与预期的单卷曲 bracket 和归一化 unlink 权重比较。
- `npm run formal:verify` 通过默认 Lake 构建、公理审计和 8 个证书正反例。导出 188 个精选声明，其中 115 条为定理。`npm run data:export` 与 `npm run data:validate` 确认 36 个节点和 103 条边，其中 36 条由 elaborated 依赖生成。
- `npm run build` 通过。Vite 仍提示主包体积，主 JavaScript 包为 379.30 kB gzip。Microsoft Edge 生产预览 4 项 Playwright 测试通过，核对了两股和三股证书的实时回执、篡改拒绝、环带定理入口及完整接线态和的 Lean 源码。

后续优先证明浏览器端口图与 Lean 接线图的逐态连通分支对应。然后可利用实际配对代数中的相邻回接关系推进闭辫 RIII。 [形式化清单](FORMALIZATION_STATUS.md) · [路线图](ROADMAP.md)

## 2026-12-03 · 0.2 平面配对复合、结合律与回接平方

- Lean 用相邻端点缝合构造任意宽度的外露配对。`verticalMatching_represents` 证明算法精确恢复接缝图连通关系。`exteriorNoncrossing` 证明此前由图连通分支定义的外露对合确实无交错。`verticalClosedWeight_eq` 对非空外露边界给出带圆环因子的归一化闭包公式。
- `LoopMatching.stack_assoc` 证明三层任意相容宽度的配对在两种拼接顺序下得到相同边界和相同累计圆环数，包含最终边界为空的情况。`LoopMatching.stack_turnback` 证明同位回接平方恰产生一圈并保留回接。两项结果将作为几何配对代数的基底乘法依据。
- `npm test` 通过 52 项。新增测试用直接遍历完整三层图的算法核对 372 个相容的平面配对三元组，覆盖边界宽度 0 至 3 的两种结合方式，以及 2 至 6 股的 15 个回接位置。
- `npm run formal:verify` 通过默认 Lake 构建、公理审计和 8 个证书正反例。导出 146 个声明，其中 86 条为定理。`npm run data:export` 与 `npm run data:validate` 确认 33 个节点和 89 条边，其中 31 条由 elaborated 依赖生成。
- `npm run build` 通过。Vite 仍提示主包体积，输出的主 JavaScript 包为 364.72 kB gzip。Microsoft Edge 生产预览通过 4 项 Playwright 测试，核对了新知识节点的公理审计状态、Lean 源码与节点跳转，并再次验证实时 Lean 证书流程。

下一步是对基底复合做 Laurent 线性延拓及单位律，构造普适二次商代数到具体配对代数的映射，并证明环带评价与整图态和一致。当前任意股数的几何配对定理及两股闭包不变量证明分别可查。实时证书检查的范围见 [形式化清单](FORMALIZATION_STATUS.md) 与 [已知局限](docs/limitations.md)。

## 2026-12-03 · 0.2 任意股数的拼接与代数态和

- Lean 建立任意宽度的开放接缝图。度数和有限连通图定理推出，每个接触外部边界的分支恰有两个外露端点。诱导对合精确恢复这些连接。闭包圆环权按内部环和边界闭包分解。单位贯通层对任意宽度已证明恢复下层配对且不增加内部环。
- 证明任意股数的贯通和相邻回接配对可平面嵌入，环带闭合的圆环数分别为 n 和 n−1。
- 证明枚举所有二项平滑状态等于逐层有序展开。在仅施加 `Eᵢ²=δEᵢ` 的非交换 Laurent 商代数中，Lean 接受的任意股数 RII 证书保持完整态展开。附有三股辫词第二对相邻股的 Lean 实例。几何闭合评价仍待形式化。
- Proof Lab 沿真实证书切口构造四端外部，分别计算贯通配对、回接配对和逆交叉对的闭包值。`npm test` 通过 50 项，其中外部算法核对覆盖两至六股、每个选定辫词的全部切口、两种逆对次序及插入／消去两个方向，共 230 对插入和消去证书。
- `npm run formal:verify` 完成 Lake 构建和公理审计，导出 118 个精选声明（含 67 条定理），Lean 可执行程序通过 8 个证书正反例。`npm run data:export` 与 `npm run data:validate` 验证了 30 个知识节点和 78 条边。
- `npm run build` 通过，Vite 仍提示主包体积。Microsoft Edge 生产预览通过 4 项 Playwright 测试，验证了 Proof Lab 窗外闭包结果、前后图态和核对、实时 Lean 证书回执及原有操作。

下一步是在 Lean 中证明诱导的边界配对无交错、复合的结合律及圆环累积规律，再建立普适代数到几何配对的实现。 [形式化清单](FORMALIZATION_STATUS.md) · [后续路线](ROADMAP.md)

## 2026-12-03 · 0.2 边界配对与两股 RII

- 建立平面边界非交错配对。TypeScript 支持纵向复合、内生圆环计数与闭包。独立的逐层 bracket 算法按相同配对合并 Laurent 系数，在证明工作区为证书前后两图各自核对整图态求和。
- Lean `KnotLab.Tangle` 将边界粘合后的连通分支数变成闭包权重，证明闭合运算双线性、固定外部展开下的替换、任意四端外部展开下的 RII 抵消，以及该闭包与两股环带迹公式相等。
- Lean `KnotLab.TwoStrand.invariants_of_check` 从通过检查的两股证书推出闭包模型的 bracket 和归一化 Jones 分别相等。RII 保持符号和的证明覆盖组合闭辫关系的所有宽度。证明页利用本机验证器回传的股数报告两股定理是否适用。
- `npm test` 本机通过 46 项，包括 7 个标准示例、全部 341 条长度至多四的有符号三股辫、宽四股的两种逆交叉对、六股十二交叉上限和不合法边界测试。Lean 文件包含 5 项可重现的闭包实例证明。
- `npm run formal:verify` 构建通过，66 个精选声明（含 33 条定理）通过公理白名单，Lean 可执行程序通过 8 个证书正反例。`npm run data:export` 与 `npm run data:validate` 验证了 24 个知识节点和 61 条边。
- `npm run build` 通过，保留 Vite 的主包体积提示。Microsoft Edge 生产预览的 4 项 Playwright 测试通过，覆盖两股证书适用性、三股证书通过组合核验时显示定理范围、篡改拒绝和算法交叉核对。
- 桌面和项目根目录均放置 `KnotLab.lnk`。核对了两处链接的目标、参数和工作目录。按相同参数实际执行启动入口，验证冷启动返回 HTTP 200、后续调用复用服务，并在 Microsoft Edge 中打开工作台。自动命令环境拒绝直接激活 `.lnk`，快捷方式的实际双击留作桌面交互验证。

下一步是在 Lean 中构造任意股数的配对复合，并证明与整图状态枚举的等价。当前 Lean 保持性与 TypeScript 算法核对分别记录。 [形式化清单](FORMALIZATION_STATUS.md) · [后续路线](ROADMAP.md)

## 2026-12-03 · 0.1 本地基线

- 在空目录初始化 Git 与 npm 工作区。固定前端依赖、Lean 4.24.0 及 Mathlib 4.24.0，建立本地和 CI 验证入口。
- 同一闭辫生成实际空间曲线和严格组合闭包。数值投影恢复端口、上下穿越与方向。七个标准示例均通过三档采样下的 XY 端口一致性检查。侧投影退化可被拒绝。
- Laurent 系数全程使用 `BigInt`。Bracket、Jones 和 Alexander 在 Worker 内计算，输出平滑状态贡献和 Burau 矩阵过程。约定和独立参考见 [数学约定](conventions.md) 与 [调研记录](docs/research/existing-projects.md)。
- 工作台实现双视图、跨视图交叉高亮、镜像、主题、折叠、历史和导入导出。RII 的局部窗口支持插入与消去。Proof Lab 显示前后求和、证书 JSON 和本机 Lean 判定。18 个知识节点关联五个实验。
- `lake build` 已构建 Lean 库和本地 `knotcheck`。23 个精选声明含 9 条定理，公理审计使用约定的白名单。当前两项阶段核心为 `KnotLab.Certificate.check_sound` 与 `KnotLab.TL.r2_laurent`。 [形式化清单](FORMALIZATION_STATUS.md) · [自动审计](data/knowledge/lean-audit.json)

## 已执行验证

| 命令 | 结果 |
| --- | --- |
| `npm test` | 32 项 Vitest 通过，涵盖精确代数、空间投影、独立参考多项式、归一化与组合证书。 |
| `npm run formal:prepare` | 固定版 Mathlib 的相关导入缓存可用。首次配置时恢复了 ProofWidgets 构建路径。 |
| `npm run formal:verify` | Lake 构建成功，公理审计通过，Lean 可执行程序通过 8 个正反证书用例。 |
| `npm run data:export` / `npm run data:validate` | 18 个节点与 39 条边通过 JSON Schema、ID、引用和 Lean 源版本校验。 |
| `npm run build` | TypeScript 检查与 Vite 生产构建通过。主 JavaScript 包约 320 KiB gzip，Vite 输出拆包体积提示。 |
| `npm run test:e2e` | Windows Microsoft Edge 下开发版及生产预览各 4 项 Playwright 通过，覆盖实际相机拖动、RII/实时 Lean、导入与退化处理、小屏与主题。 |

## 证明、交互和验收的剩余工作

0.1 基线的主要数学缺口是连接局部两股代数与任意平面图的闭合态求和。0.2 已完成的子问题和下一步见本页首节。RⅠ、RIII、Alexander 形式化及二元 Kauffman 理论仍列于路线图。

第一版采用数值投影与可证明的闭辫窗口，严格适用范围见 [已知局限](docs/limitations.md)。GitHub Actions 工作流已写入仓库，当前证据来自本机执行。学术指标最终口径、真实试用反馈和 TRL 评级继续列在 [验收跟踪](REQUIREMENTS.md)。
