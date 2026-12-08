# KnotLab Iteration10 · 交接

先读START-HERE、AGENTS和NEXT-ITERATION-PROMPT。用户本轮重心是课程与历史，不是追加形式声明计数。

## 本轮源文件

- `packages/knowledge-engine/knot-history.ts`：版本化历史内容类型、真实ID查找、错误深链接解析、问题/年份/阶段检索。
- `apps/web/src/components/KnotHistory.tsx`与`knot-history.css`：独立长篇故事阅读、原文脚注、目录筛选与阅读位置。正文在 data/knowledge/history-stories/，旧历史链接继续由目录解析。
- `CourseHistoryContext.tsx`：旧课及知识对象通向实际历史节点；App保持旧模型与工作区状态。
- `data/knowledge/iteration-10/`：课程overlay、13历史节点、4新来源、两组计算账本、图册和参数。
- `export-iteration10-learning.mjs`：从不可变09快照合并sources/figures，复算全部课程阅读统计；不从正在导出的10复制基线。
- 课程和历史各有独立图生成与检查器。数据导出/校验命令已串联；严格Schema与旧保留测试继续执行。

## 容易误写的边界

Thomson只有已读原文excerpt；Seifert收到稿件1934与卷期1935分开。Kauffman1987最小交叉讨论须保留连通约化交替及适用对象条件。EKT2003是k≥2多分支结果，不能改成单结反例。历史先后不推出多项式特化；F→Jones保持原始和式、具体代换与局部化约定，不画F→Alexander箭头。

图48是全镜像，图50只切一个交叉，二者不能混称。图48、50、51的结图输入来自固定十二点参考，与原36点空间图的编号不混用。图49另取自由两生成元图的覆盖，只有一链，无二维结外部关系。图51全八态来自同一张三叶图，不拼接其他采样。

教学101项与技术497声明不同分母；本轮没有新的Lean声明或自然定理补全。旧一般余子式C完整保留，不能退回D提纲，也不能升级A。

## 运行与发布

固定npm11.13.0、Node≥22.12、Lean/Mathlib4.24.0。完整来源/目录和真实门禁见START-HERE与docs/iteration-10。旧01–09证据由historical-evidence guard保护，新运行若写旧路径会转存10后恢复旧字节。不要删除失败日志或旧截图。

冻结、独立解包重建和部署都有各自身份。最终包不包含依赖缓存和工具链。私人托管站访问权沿用原所有者；本机实时Lean与静态站不可用状态必须保持区别。没有真人试用；下一轮可以安排真实教学观察，但不能把代理审阅改称真人反馈。
