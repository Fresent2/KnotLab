# 课程专项验证记录

本记录覆盖课程代理实际运行的检查。最终生产构建、全仓回归、静态部署和独立解压复测以 `VALIDATION.md` 及相应生产日志为准；以下开发服务器结果不标成生产证据。

## 已实际运行

| 检查 | 实际结果 | 具体范围 |
|---|---|---|
| `npx vitest run tests/unit/knowledge.test.ts tests/unit/learning-paths.test.ts` | 14/14通过 | 原75节点/32课ID保留；原24课程相对顺序；JSON schema；实际读过的引用；全部公式；先修DAG与概念无环；38课结构入口；固定5例全部状态/PD/Fox/Burau及独立参考值；实际三叶矩阵一致 |
| `npm run typecheck` | 通过 | 包括课程UI、案例矩阵、六阶段路线及新增Playwright测试 |
| `python scripts/author-theorem-reviews.py` 后 `npm run data:export` | 通过 | 85节点、229边、327审计Lean声明、38课；40核读且实际引用来源、1仅题录；97教学定理/35双证/6实例 |
| `node scripts/export-course-cases.mjs` | 5例全部通过 | 平凡、三叶、镜像、八字、T(2,5)，全部1/8/8/16/32态；Fox/Burau规范值及已有独立参考固定值一致 |
| `academy.spec.ts` + `learning-paths.spec.ts` 开发服务器首轮 | 19/21通过，2项定位后修复 | 38页实际正文/KaTeX、6阶段路由、5案例、Fox格点击、Lean代码/下载、阅读位置恢复等全部通过；失败为一处测试文案与一处真实手机溢出 |
| 两项针对性浏览器复测 | 2/2通过，8.6秒 | 空圆“图已通过检查”准确文案；390px深色手机页面不横向溢出，Fox矩阵单独横滚且格选择可用 |
| `course.spec.ts` + `reading-release.spec.ts` 同进程开发复测 | 18/19通过，末项数值写法断言修复 | 原24实践课、全部8个reading-release、移动触屏和跨页状态通过；最后一项只因`.12`和`0.12`的字符串不同失败 |
| 圈高亮与真实Lean单态回执针对性复测 | 1/1通过，14.4秒 | 严格数值高亮、真实AAA/ABA接受、输入改变后回执失效、Lean源码跳转、手机横滚、返回课程保留状态 |

## 发现并修复的问题

1. 原24课程数组的测试假定不允许插入新课程。改成检查全部原ID及相对顺序，同时独立验证38课完整覆盖；保留原深链接测试。
2. 新知识证明步骤直接引用来源，但原来源反向索引只扫描条目标题引用。改为从当前课程、例题步骤和知识证明步骤精确生成，避免来源目录漏掉真实引用。
3. 自由群LaTeX含未包裹的中文字，严格KaTeX拒绝。改为显式 `\text{reduced words}`。
4. 三叶纸笔Fox案例原用保留有限预设的x,y,z列序。将主矩阵、删行列、手算、统一实例ID全部对齐当前一般图追踪器的x₁,x₂,x₃；另保留显式换名对照。
5. 14课将本课主node放入前置知识。移除这类自先修，并在正式验证器与unit中加断言；课程DAG和概念先修图同时检查。
6. 学院组件作为flex子项缺少宽度约束，在手机展开矩阵时撑宽到658px。增加width:100%、min-width:0和局部横滚容器；真实390px复测通过。
7. CourseLab静态导入包含全部案例数据的LearningRoadmap，破坏App的lazy边界。已拆出独立 `LessonStudyGuide.tsx`；学院115KB固定案例快照保持按需加载。
8. 几处旧文字仍称“工作台只用Burau”“只支持闭辫JSON”。更新为闭辫保留Burau、自由图走Wirtinger–Fox，Seifert固定例仍为纸笔范围。

## 首轮生产回归后的修复

- `course.spec.ts` 首轮10项在旧 `openCourse` helper 失败：顶栏“课程学院”按本轮要求改为六阶段首页，而测试仍期待直接进入课文。helper 现在先断言真实学院首页，再点击“继续上次课程”；所有原有选结、C₂/C₃、平滑、矩阵、Lean、滚动与跨页状态断言保留。原四章逐章验证的六节实践课按已有 target 精确筛选；新增自由群、群呈示、一般图 Wirtinger 讲义有独立课程/路线浏览器覆盖，不强行套用旧 Burau 实践面板断言。
- `reading-release.spec.ts` 的 read-diagram 用例发现真实回归：深化课文时替换了原五步三叶读图算例，丢失其图解与一键载入。已从原 Iteration03 ZIP 恢复原完整算例、三个图解面板和 `presetId=trefoil`，并恢复单元测试对该例的明确负面词汇验证。新增平凡结自由绘制与两个多项式推导仍保留在八段连续讲义中。没有修改或削弱 reading-release 的图解、载入和往返断言。

- 同进程开发复测继续发现圈高亮测试把 SVG 数值要求为字符串 `.12`。当前自适应图宽逻辑生成数值 `0.12`，视觉数值一致；断言改为读取属性后严格比较数值 `0.12`，圈选择、暗化与实时 Lean 绑定检查全部保留。

- 最终来源审校发现 read-diagram 的环境同痕定义与补空间限制同胚证明误挂 Hatcher 的 van Kampen 定位。已将这三处改为此前核读的 Roberts §2.1–2.3 定义背景，明确限制映射及逆映射证明为本项目原创推导。Hatcher 顶层引用仅保留为后续群与填充的粘合背景。定理陈述、正文推导及Lean证明均未改动；已重导出全部数据与定理注册表。

## 证据位置

- `evidence/iteration-04/academy-e2e-development.log`：首轮真实浏览器结果及两处失败。
- `evidence/iteration-04/academy-e2e-targeted-fix.log`：修复后的两项真实复测。
- `evidence/iteration-04/course-reading-development-followup.log`：19项开发复测，18通过及SVG数值写法失败定位。
- `evidence/iteration-04/course-lean-highlight-targeted.log`：修正数值断言后1项完整真实Lean链通过。
- `evidence/iteration-04/course-followup-server-isolation.log`：一次服务启动环境失败；全部请求停在page.goto，与应用功能结果无关，已由同进程服务器复测替代。
- `evidence/iteration-04/academy/mobile-dark-fox-case.png`：实际浏览器深色手机矩阵界面。
- `data/knowledge/iteration-04/baseline-node-ids.json`：从原上传ZIP读取的75节点ID及SHA-256。
- `data/knowledge/iteration-04/course-completion.json`：逐课14类入口与明确证明提纲/条件依赖。

没有真人教学试用，也没有把数学内核对固定例的算法一致性当作一般TypeScript形式化证明。
