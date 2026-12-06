# Iteration10 历史路线独立代理审读

审读者：独立项目代理 `/root/baseline10`。审读日期：2026-12-06 UTC（用户所在时区为 2026-12-05）。这是代理进行的数学与教学语义审读；没有外部真人审稿、教师试用或学生访谈，真人参与人数为 **0**。

## 审读对象与结论

逐项阅读 `data/knowledge/iteration-10/knot-history.json` 的 13 个里程碑、14 条关系、每站活动与提示解答，以及 4 个跨站比较问题；同时阅读八门课程新增的 24 段和 16 道题。输入 SHA-256、审读范围与限制保存在 `evidence/iteration-10/review/baseline-independent-review.json`。

修正下述连通性表述后，未发现阻断本轮交付的数学问题。这个结论不是自动证明中文陈述与 Lean 等价，也不是对全部引用作品的全文复审。历史作者的逐源阅读记录另见 `HISTORY-SOURCE-REVIEW.md` 与 `evidence/iteration-10/history/reading-ledger.json`。

## 独立打开的一手文献

| 原作与定位 | 本次独立核对内容 | 结论 |
| --- | --- | --- |
| [Jones, 1985 原作](https://metaphor.ethz.ch/x/2019/fs/401-3574-61L/files/Jones_original_1985.pdf)，pp.103–105 | 闭辫表示与 Markov 移动的问题、迹构造的来源、Theorems 1–3；p.103 的收稿日期与卷期 | 收稿为 1984-08-15，刊期为 1985-01。历史页将这两个日期区分，且没有把后来的括号教学入口当成最初发现过程。 |
| [Kauffman, State Models and the Jones Polynomial](https://webhomes.maths.ed.ac.uk/~v1ranick/papers/kauffmanjones.pdf)，pp.396–403 | 状态权重、writhe 归一化、Theorem 2.8 换元；Proposition 2.9、Theorem 2.10 与 Dual State Lemma 2.11 的连通、约化及交替条件 | 原文支撑所列计算路线。跨度等式与一般连通图上界须分别引用，不能删除对象条件。 |
| [Eliahou–Kauffman–Thistlethwaite, 2003](https://homepages.math.uic.edu/~kauffman/ekt.pdf)，pp.155–156、164–165 | Corollary 3.3.1 的分支数量词，以及 §4.1 偶数参数族的 Jones 与 Alexander 值 | 结论针对至少两分支链环；不能推出 Jones 等于 1 的非平凡单结。历史页没有把论文写作时的未知状态说成 2026 年的新近结论。 |

本次通过原 PDF 的网页阅读器打开并按定理定位核对；另请求了 1987 年 p.403 和 2003 年 pp.164–165 的页面截图。没有将原论文全文重新分发进发布包。

## 一项建议及实际修复

`history-tait-minimality-1987` 原段落从“任意连通图”的跨度上界转到最小交叉数。建议显式说明此处先讨论单结：单结的每张投影图都连通，因此比较覆盖了全部表示图。多分支链环允许断开的投影，需另列对应条件。

作者已接受并修正该段，把单结范围及多分支边界写入正文。该修复是对量词与适用范围的澄清，不是新增一般拓扑定理或 Lean 声明。

## 保持的证明边界

历史动机、表示关联、计算路线、归一化与特化、经典定理应用、反例局限分别标注；历史先后不充当证明依赖。年代与原作定位也不提升项目的形式化等级。

一般 Alexander 余子式沿用 09 的自然证明 C；Fox 当前接受只验证提交证书的有限代数结论。一般 Reidemeister 完备性与 Seifert–Alexander 接口等缺口继续保留。二元 Kauffman 条目明确使用原始和式，Jones 代换先进入适当局部化；未建立一般 F 到 Alexander 的特化，也未声称已提供通用二元求值器。

本次另外阅读了未改动的 `KnotLab.Kauffman` 源码，确认正负卷曲律仍是条件归一化声明的显式前提。课程新增内容没有把该系数恒等式改说成已完成几何识别、一般存在唯一性或一般 RII/RIII 形式证明。

浏览器按钮、深链接、SVG 标签与箭头是否在成品页面正确显示，仍以实际浏览器与独立 SVG 检查为准；本审读不能替代这些验收。
