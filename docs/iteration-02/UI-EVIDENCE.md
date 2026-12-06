# Iteration 02 · 阅读界面与实测

本页使用最终生产构建的原始浏览器截图。完整交互坐标、布局测量与错误记录见 [最终 UI 报告](../../evidence/iteration-02/final/ui/README.md) 和 [JSON](../../evidence/iteration-02/final/ui/reader-release.json)。修改前的 18 张基线图独立保存在 [baseline](../../evidence/iteration-02/baseline/README.md)，第一轮问题与第二轮修复记录保存在 release/integration 目录；这些中期图没有冒充最终版本。

## 桌面：一个目录与连续正文

![桌面知识阅读](../../evidence/iteration-02/final/ui/desktop-knowledge-light-first.png)

左侧统一课程、条目和文献导航；右侧同一篇正文包含条件、图解、论证、用途、概念关系和来源。顶栏与工具条保持可见，原生滚动条位于正文右缘。

## 手机：正文与公式各自正确处理宽度

![手机知识阅读](../../evidence/iteration-02/final/ui/mobile-knowledge-light-first.png)

390×844 下正文可见宽与内容宽均为 375 px；长公式在自己的 346 px 框内横向滚动。顶部标签没有覆盖当前结与本页目录按钮。

## 深色目录与长源码

![手机深色知识目录](../../evidence/iteration-02/final/ui/mobile-directory-dark-open.png)

![桌面深色长 Lean 源码](../../evidence/iteration-02/final/ui/desktop-lean-dark-after-wheel.png)

目录选中后把焦点交给正文。长源码完整展开，纵向滚轮继续移动主正文。

## 与修改前比较

| 同一任务 | 修改前 | 最终生产版 |
| --- | --- | --- |
| 三类页面的滚轮 +950 | window 0→950，顶栏 top=−950 | reader 0→950，window/header top=0 |
| 72 行 Lean 声明上滚轮 +450 | pre 0→450，正文位置不变 | reader +450，pre=0 |
| 第二次点击同一证明入口 | 证明位置仍在下方，未重新定位 | 桌面/手机均定位到正文上缘约 +22 px |
| 正文原生滚动条 | 整页滚动模型 | 实际 thumb 拖动成功：桌面 0→1178、手机 0→1499 |
| 手机公式横滚后纵滚 | 本轮新增明确验收 | 公式横滚 115 px，随后正文纵滚 319 px |

最终六个页面/尺寸组合全部可滚到底，0 JS 未捕获异常、0 HTTP 4xx/5xx，95 个生产文件在采集前后逐字节一致。截图不代表真人试用、真实手机或其他浏览器已完成验证。

## 其余最终截图

- [桌面课程](../../evidence/iteration-02/final/ui/desktop-course-light-first.png)
- [桌面文献索引](../../evidence/iteration-02/final/ui/desktop-sources-light-first.png)
- [桌面深色知识页](../../evidence/iteration-02/final/ui/desktop-knowledge-dark-first.png)
- [桌面知识正文末尾](../../evidence/iteration-02/final/ui/desktop-knowledge-light-bottom.png)
- [手机课程](../../evidence/iteration-02/final/ui/mobile-course-light-first.png)
- [手机文献索引](../../evidence/iteration-02/final/ui/mobile-sources-light-first.png)
- [手机文献正文末尾](../../evidence/iteration-02/final/ui/mobile-sources-light-bottom.png)
- [手机深色知识页](../../evidence/iteration-02/final/ui/mobile-knowledge-dark-first.png)
