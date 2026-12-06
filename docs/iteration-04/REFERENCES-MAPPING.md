# Iteration-04 文献核读与内化映射

## 来源统计与使用原则

共41个来源记录：40项有明确实际核读范围且在课程或知识条目中引用，1项仅核对官方索引、未读到正文。上一轮37项已核读来源继续复用，不把新一次工具读取或重复引用计成新文献。这里没有重新分发第三方PDF或图片；所有新增中文组织、例题推演及界面表格为项目原创。

当前137条 `supported-by-source` 记录连接实际来源与课程；每条列出具体定义/定理/证明section ID、例题步骤、习题、实验入口和相关Lean声明。人工来源支持与Lean实际依赖分开；某本书支持数学陈述，不表示它证明了TypeScript实现或本轮形式化代码。

## 本轮实际新增或补读

| 来源 | 实际版本与定位 | 项目中实际支持的内容 | 限制 |
|---|---|---|---|
| Allen Hatcher, *Algebraic Topology* | 作者Cornell `ATch1.pdf`；补读§1.2印刷pp.40–42；§1.3 Theorem1.38 p.67、Proposition1.39 p.71 | 自由积/约化字；覆盖与子群分类、正规覆盖与甲板群的正式陈述 | 不声称本轮通读§1.3；覆盖分类/甲板识别仍D |
| 苏黎世大学MAT723课程讲义, *4.1 Fox calculus* | PDF页首日期16/04/2018，URL在fs19；§4.1 Def4.1、4.4、Example4.5、Prop4.6 pp.1–2；Def4.9 pp.3–4；Obs4.17 pp.8–9 | 群环、Fox定义、关系矩阵；项目重新推导正负前缀和重复标签贡献 | PDF无个人作者署名；官方课程目录的教师信息不自动推定PDF作者；交叉符号依本项目重算 |
| Ozsváth–Stipsicz–Szabó, *Grid Homology for Knots and Links* | 作者Princeton公开预版；§2.4.1印刷pp.29–30 Thm2.4.16；§11.5–11.5.1 pp.199–202 Thm11.5.5、Cor11.5.6 | Fox子式与Alexander、循环覆盖、绝对与相对模的区别 | 不猜测预版发布日期；Jacobi行列转置与项目约定明确换算；未把转引定理算成完整机证 |
| Bar-Natan–van der Veen, *Perturbed Gaussian generating functions for universal knot invariants* | 作者稿题头December16,2023，快照文件`PG@240212.pdf`；§8.4印刷pp.43–44，Eq(22) | 固定八字Seifert矩阵[[-1,0],[-1,1]]及规范Alexander值 | 只核读并使用此固定例；未宣称核读整篇新不变量构造；未实现通用Seifert曲面算法 |
| Jae Choon Cha, *Math422 Introduction to Geometric Topology*, Spring2026 | 官方索引Chapter6/7/10/11；直开首页和所试正文失败 | 后续补读路线 | **metadata-only**；不计已核读，不用它支撑尚未看到的证明；不把Ch11默认当Fox Laurent余子式路线 |

原文入口与详细readNote均在 `data/knowledge/sources.json`，网页文献目录可打开实际URL与逐课映射。

## 从数学逻辑到课程的对应

- Hatcher自由积/泛性质 → `free-groups`、`group-presentations` → 约化代表唯一性、自由群/呈示群泛性质 → 完整堆栈及商群证明 → GroupCourse Lean → 三叶关系的读取与消去。
- Roberts图式、Reidemeister及Kauffman原文§2 → 图、端口、完整状态 → RII四态、局部RIII代数、RI校正 → 三叶8态及镜像 → 当前Jones工作台与严格区分的局部Lean证明。
- UZH Fox及OSS覆盖/模 → `fox-calculus`、`alexander-module`、`fox-alexander-matrix` → 自由字前缀、正负局部行、绝对模核基、余子式 → 实际x₁,x₂,x₃三叶/八字账本 → 已审计交换化Fox Lean。完整非交换群环Fox的形式化仍单独保留缺口。
- 已核读Burau来源及Collins三叶Seifert例 → `cut-braid`至`alex-unit` → 单层Fox Jacobi与Burau块的对应、精确更新、固定向量、规范唯一性 → 与通用Fox的实际比较；新八字Seifert来源仅补充指定固定矩阵。
- Hatcher、Calegari、Martelli既有核读 → 外部、经纬线、填充、手术同调、整数链接矩阵 → 从群到商到余核的连续推导。MV、覆盖分类、一般几何Wirtinger、四维几何交叉形式的未完成证明在正式定理注册表保留。

## 禁止从映射推断的结论

本轮运行项目自己的精确算法并与原独立结表/公开软件例值比较；没有把“文献提到Sage”改写成“已实际安装并执行Sage”。没有发布第三方全文或截图，也没有真人教学实验。源定位只指实际核读的版本和段落，不推断未打开的页。
