# Iteration 05 · 知识正文 LaTeX 与连续阅读审查

## 实际更改

知识图谱的数学陈述、直觉说明、完整证明、图解说明、用途、关系解释，课程正文、假设、手算与习题，以及统一定理页面的陈述、证明步骤和缺口说明，共用显式 LaTeX 阅读管线。没有运行时猜公式的启发式代码：作者必须把公式明确写为 `$…$`、`$$…$$`、`\(…\)` 或 `\[…\]`。反引号中的 Lean 标识符、源码路径和代码保持原文。

`packages/knowledge-engine/reading-math.ts` 负责分词，`ReadingText.tsx` 保持普通文本与代码的 React 转义，只将显式数学送给 `MathText.tsx`。后者使用本地 KaTeX，保持 `trust: false`，同时输出 HTML 与 MathML。非法 LaTeX 保留可检测的 `.katex-error`，不会悄悄变换数学内容。

作者数据直接保存 LaTeX，不依赖浏览器根据字母形状猜测。公式输入、数学源码和实际 DOM 分别可检查；`data-math-source` 与 `data-math-mode` 让浏览器审计直接追踪到每个公式的作者输入。

## 数学含义审查

排版迁移保留原有数学约定，重点逐项核查了下列容易被错误分组的表达式：

- Jones 变量代换 $A=t^{-1/4}$，Hopf 例的半整数幂 $-t^{1/2}-t^{5/2}$。
- Alexander 单位平移 $t^{-(m+M)/2}$，不能只把分子的一部分放进指数。
- 交叉符号的行列式 $u_xv_y-u_yv_x$，不将下标误当普通乘积。
- Wirtinger 关系中的 $o^{-\varepsilon}$ 与重复生成元贡献，保留实际标签。
- 实际提取三叶余子式 $Q=\begin{pmatrix}-1&t\\1-t&-1\end{pmatrix}$，保留原排列与符号，不套用不同标号的矩阵。
- 镜像上横线、圆环符号、集合括号、负指数与矩阵换行。

第一批原文与修改记录位于 `evidence/iteration-05/curriculum/math-prose-before.json`、`math-prose-proposed.json`。后续 94 个图解、证明范围与关系说明字段的记录在 `math-prose-final-caption-review.json`。这些记录是审查证据；当前课程及审查 JSON 才是正式可编辑来源，不能重放早期草稿覆盖后续数学修正。

术语、标题中的交叉编号、按钮标签、图内 SVG 编号与真实代码有各自用途，保留原有名称和可访问标签。正文审计明确排除这些非正文控件，不把导航标签的 Unicode 编号误报为未排版的数学论证；图解 caption 和解释段落仍在审计范围。

## 阅读布局

公式采用连续正文中的行内与独立行两种样式。长矩阵和长公式拥有自身的水平滚动；主正文保留原生纵向滚轮，不增加固定高度的公式卡片或嵌套纵向阅读窗。证明 Lean 代码默认折叠，展开后仍沿主文阅读。桌面与 390px 布局共用相同数学输入，手机只调整字级与宽度约束；深色主题沿用项目颜色变量。

实际截图审查发现宽行距段落会把 inline-block 的数学单字抬高，已在数学跨度内明确 `line-height: 1.2` 与 `vertical-align: middle`，并移除冲突的旧覆盖。修正后的真实开发页截图为 `evidence/iteration-05/latex/dev-inline-baseline.png`，实际测得 1440px 页面宽等于视口、KaTeX 错误为零；最终生产截图由发布脚本重新生成。

涉及组件包括 `ReadingText`、`MathText`、`KnowledgeTeaching`、`KnowledgeFigures`、`LocalKnowledgeGraph`、`TheoremRegistryView`、`CourseReading`、`LessonStudyGuide`、`SourceReferences`，以及旧 Wirtinger/手术嵌入实验中的正文说明。新增样式集中于 `apps/web/src/components/math-reading.css`。

## 可复现的验证

`tests/unit/reading-math.test.ts` 验证显式定界符、代码保护、未闭合符号、HTML 转义、全部作者数学片段的严格 KaTeX 解析、敏感指数及矩阵、旧 ID 保留和证明范围。当前实际严格解析 7,282 个片段，零错误：节点 282、知识教学 1,618、课程 3,120、注册定理 2,139、学习要求 106、关系描述 17。结果在 `evidence/iteration-05/curriculum/latex-strict-audit.json`。数量包括同一数学事实在不同阅读位置的实际出现，不作为定理数量。

`tests/e2e/math-reading.spec.ts` 使用真正生产浏览器逐页检查 85 个知识正文、106 个注册记录和 38 节课程，记录实际公式节点、KaTeX 错误与正文中暴露的定界符/未排版指数。另在 1440px 与 390px 检查原生滚轮、展开 Lean、独立长公式宽度与深色主题，保存知识正文和 Seifert 课程截图。

首轮全页审计已真实运行：知识页 1,824 个、证明页 1,851 个、课程页 3,142 个实际公式节点，均未出现 KaTeX 解析错误，但分别发现 36、8、51 条候选原始数学文本。这里包含标题/控件编号，也包含真正遗漏的图解及旧实验正文。首轮记录为失败，日志 `evidence/iteration-05/curriculum/latex-browser-first.log` 保留。后续补齐正文、收紧到真实正文的审计范围，并修正测试中错误的节点名称与数据硬编码；最终复测结果以本轮生产日志和 `evidence/iteration-05/latex/*-dom-audit.json` 为准，不将首轮失败改写成通过。

第一轮全量生产回归保留 120 通过、1 失败：唯一剩余项是 `alexander-cover-chain-model` 由步骤标题拼接出的证明思路仍有原始 `H₁`。已在正式人工审查源写入显式 `$H_1$` 思路并让课程级注册条目读取该字段；不改变定理陈述、状态或证明数量。源码重导出与 TypeScript 再检查已通过，日志 `export-proof-strategy-corrected.log`、`typecheck-proof-strategy-corrected.log`。最终全量复测结果另见 `VALIDATION.md`。

修正后的 TypeScript 检查已通过，日志为 `typecheck-reading-corrected.log`；相关公式、课程、注册表的 20 项单元测试通过，日志为 `reading-unit-second.log`。这只是局部结果；全量构建、最终生产回归及独立解压结果记录在 `VALIDATION.md`。

## 当前生产候选的最终正文结果

本目录的最终生产构建已经通过全部五项 `math-reading.spec.ts` 检查。直接读取浏览器 DOM 审计，结果如下；这些是实际公式出现次数，不能当成不同定理或不同数学事实的数量。

| 页面范围 | 实际访问页数 | 实际公式节点 | KaTeX 错误 | 正文原始数学候选残留 |
| --- | ---: | ---: | ---: | ---: |
| 知识正文 | 85 | 1,933 | 0 | 0 |
| 统一证明注册页 | 106 | 1,853 | 0 | 0 |
| 连续课程 | 38 | 3,228 | 0 | 0 |

1440px 桌面与 390px 深色布局的原生滚轮、Lean 展开和长公式页面宽度检查也已真实通过。截图为 `evidence/iteration-05/latex/knowledge-fox-1440.png`、`knowledge-fox-390-dark.png`、`seifert-reading-1440.png`、`seifert-reading-390-dark.png`。实际查看了桌面知识正文、手机深色 Fox 正文和 Seifert 正文截图；修正后的行内公式与文字行保持一致的视觉基线。

原始结果为 `evidence/iteration-05/latex/knowledge-dom-audit.json`、`theorem-dom-audit.json`、`course-dom-audit.json`，汇总为 `evidence/iteration-05/curriculum/latex-dom-summary.json`。本目录完整生产日志是 `evidence/iteration-05/browser-production-release.log`，之前失败的完整运行保留在 `browser-production-first.log`；最早专项失败另留在 `curriculum/latex-browser-first.log` 和 `latex/first-failed/`。

以上记录源目录的生产候选结果；独立解压复测亦已完成，实际结果见本页末段、`VALIDATION.md` 与独立目录日志。两套真实执行分别记录，没有用源目录的通过结果替代新目录复测。

没有开展真人教师或学生阅读试用，人数为 0。自动无错误解析只能排除指定输入和显示故障，不能证明所有自然语言数学含义都正确；正式覆盖仍由定理逐项人工审查、实际 Lean 类型和公理审计共同决定。

## 独立解压复测补记

最终独立目录重新安装固定npm并重建后，完整123项生产浏览器（含本页5项数学阅读审计）全部通过，0跳过。85知识、106注册证明、38课程再次无正文原始公式残留、无KaTeX错误；实际新日志为 `evidence/iteration-05/independent/browser-production.log`，新DOM记录为 `independent/latex/`，缓存范围与新构建说明见 `INDEPENDENT-UNPACK.md`。这仍是自动化验证，真人参与人数0。
