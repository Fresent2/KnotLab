# KnotLab · 课程、历史问题与可追溯证明

## 在线试用

[打开 KnotLab 实验室](https://fresent2.github.io/KnotLab/) · [阅读《一根绳的历史》](https://fresent2.github.io/KnotLab/#history) · [进入课程学院](https://fresent2.github.io/KnotLab/#academy) · [提交试用反馈](https://github.com/Fresent2/KnotLab/issues/new)

在 [Jones 三图实验](https://fresent2.github.io/KnotLab/#course/jones-variable) 选择「单个卷曲」，先猜定向平滑有几个分支，再核对三个多项式。也可以从 [不变量发展史](https://fresent2.github.io/KnotLab/#history/history-homfly-1985) 进入原作，或在 [Jones 不变性定理](https://fresent2.github.io/KnotLab/#theorem/jones-topological-invariance) 按引用编号查出处。欢迎在反馈中附上页面链接、设备和让你停下来的那一步。

在线版可直接绘图、计算和阅读证明。实时 Lean 核验需要在本机运行。[本机启动说明](START-HERE.md)

Iteration10 在完整09源码上优化课程与结理论历史。先读 [START-HERE](START-HERE.md) 获取准确启动入口、全部规模、工程预算和证明范围。开发者首先阅读 [AGENTS](AGENTS.md)、[ARCHITECTURE](ARCHITECTURE.md)、[conventions](conventions.md)、[FORMALIZATION_STATUS](FORMALIZATION_STATUS.md)。

## Jones 课程与阅读版式

- 四门课程增加五节正文和四道练习，涵盖闭辫的迹、卷曲归一化、Jones 三图关系、变量约定和分次欧拉示性数。
- 38 课的导读直接衔接讲解，211 道练习及其提示、解答集中在每课末尾，篇首设有直达按钮。课程、历史和定理的完整题录集中在文末，展开编号可查原文位置并返回引用处。
- 《一根绳的历史》共 44 篇，按五个时期编排。101,823 个正文汉字从马拉岩棚石片上的三股绳写到 2026 年的解结数反例。时间轴可逐站预览，每篇有三步图解和文末出处。展开「近期扭结研究」可获取期刊的在线题录。
- 课程的定义、证明与手算例使用逐段对齐的页边图。Jones 换元一课的圈数、指数和模 4 余类由程序根据图的端口与平滑选择计算。

## Iteration 10 初版内容

- 独立历史阅读页 `#history`，13个问题节点跨4阶段，每站包含年份/原文位置、贡献、边界、课程/知识/证明链接及带提示和答案的学习任务。
- 8门旧课各增3段2题，完整保留原410节与191题。新增课程段落、动机和历史关联集中在 `data/knowledge/iteration-10/course-enrichment.json`。
- 14条写明含义和限制的历史关系，分别标注动机、表示、计算、归一化、定理应用或局限；不混入Lean依赖。
- 4幅可重新生成、可独立精确检查的SVG，包含固定三叶镜像、覆盖前缀链、同影子交叉切换和全八态跨度。
- 错误深链接有明确状态；历史目录可搜索、筛选和键盘导航；课程与历史双向链接；移动端图形只在局部滚动。

## 既有能力

自由绘图、上下穿确认、镜像、RI、闭辫RII与受限RIII、真实xyz、单点连续运动见证、完整投影证据、Jones/Fox/Burau、Seifert圈带、外围/手术、真实原生Lean与静态不可用状态均保留。五命题十三契约和完整类型/正文/公理/依赖追溯继续使用同一ID与源码索引。

## 固定依赖与开发

Node≥22.12，npm11.13.0，Lean/Lake4.24.0，Mathlib4.24.0；锁文件不变。完整导出／重建另需Python≥3.10，相关生成器与独立检查仅使用Python标准库。本机须先安装指定Lean/Lake工具链并使其可用；`formal:prepare`准备第三方Lean依赖，不代替工具链安装。只阅读随包生产站时，使用START-HERE中的Node静态服务即可。

```bash
npm exec --yes --package=npm@11.13.0 -- npm ci --ignore-scripts
npm exec --yes --package=npm@11.13.0 -- npm run formal:prepare
LEAN_NUM_THREADS=2 npm exec --yes --package=npm@11.13.0 -- npm run formal:verify
npm exec --yes --package=npm@11.13.0 -- npm run data:export
npm exec --yes --package=npm@11.13.0 -- npm run data:validate
npm exec --yes --package=npm@11.13.0 -- npm run typecheck
npm exec --yes --package=npm@11.13.0 -- npm test
npm exec --yes --package=npm@11.13.0 -- npm run build
npm exec --yes --package=npm@11.13.0 -- npm run preview -- --port 4173
```

正式发布门使用固定npm执行每个命令。完整新增数据重新导出顺序由 `data:export` 管理；全部图重建用 `figures:export`。后者保留旧图分区，不覆盖其历史字节。原生桥接只用于本机dev/preview；普通静态服务 `node scripts/serve-static.mjs` 不提供实时Lean。

## 内容和证据

本轮真实输入身份、09冷基线、课程/来源/图审查、开发失败与修复及冻结候选记录在 `evidence/iteration-10/`。最终门禁和独立解包说明在 `docs/iteration-10/`；历史01–09材料原样保留。自然完整96、完整匹配Lean49；技术审计497/299；本轮增量均为0。教学图、历史解释和有限算例不改变数学证明状态。

项目原创代码和图采用 MIT 许可。马拉岩棚的两幅研究影像采用 CC BY 4.0 许可，摄影与成像署名见图注。所引文献保留各自版权，仅记录题录、页码、研究范围和链接，不把论文全文作为项目原创材料发布。真人教学参与与真人审稿人数0。
