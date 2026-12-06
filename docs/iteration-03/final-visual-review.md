# Iteration 03：最终构建截图复核

## 当前结论

已逐张查看下列 **9 张最终构建截图**，使用的是 `evidence/iteration-03/release/` 与 `reader-final/`，没有将 `integration-screens/` 当作最终验收依据。首轮发现 **1 处图形遮挡并在打包前关闭**：手机 Wirtinger 图的说明条原先覆盖了非交叉处的一段青色 x 弧。重新查看修正后桌面和手机截图，已确认该弧完整连续、图注独立位于其下方。所检查范围内没有仍未处理的明显裁切、标签缺字或控件重叠问题。

集成方只调整 Wirtinger 图注的布局位置并重建。**V01 已经修复后截图复核通过**；本记录保留发现过程，不以先前自动化结果代替修复后验收。

首轮复核对应 `dist/index.html` SHA-256：

```text
560bf33586680efad6c568c3cfeb3c4cee41dadd2e2414f34164cfa534ead8e0
```

修复后再次查看两张 Wirtinger 最终截图，对应的 `dist/index.html` SHA-256：

```text
a1d9b47e11603940767ff2635495b0631fe447e9bbc19fc89dfecdc755fda033
```

重建后还重新打开了桌面/手机带标架链环截图及深色目录截图。原手机几何图和三张文献正文截图的 PNG SHA-256 与首轮逐张查看的文件完全一致，确认其像素内容没有变化。

## 实际检查的文件

| 截图 | 可见状态与检查结果 |
| --- | --- |
| [release/desktop-wirtinger.png](../../evidence/iteration-03/release/desktop-wirtinger.png) | 桌面双栏布局。三个弧标签、交叉标签、生成元按钮和三条关系完整可见；选中 x 的说明已显示，其他弧淡显的语义明确。修复后重新查看：图注独立位于曲线下方，没有遮挡。 |
| [release/mobile-wirtinger.png](../../evidence/iteration-03/release/mobile-wirtinger.png) | 手机单栏、紧凑页头和完整曲线可见。首轮图注遮挡了青色 x 弧；修复后重新查看，青色下弧连续完整，说明条与曲线分离。新增图注行将后续按钮稍向下推，属于正常纵向续页。 |
| [release/desktop-framed-link.png](../../evidence/iteration-03/release/desktop-framed-link.png) | Hopf 链环的两个标架标签、上下穿缺口、方向箭头与图下注释可见。右栏预设、两个输入框、四个快捷例及 Smith 对角矩阵和 H₁ 结果排布完整。 |
| [release/mobile-framed-link.png](../../evidence/iteration-03/release/mobile-framed-link.png) | 链环图整体位于卡片内；两个标架标签和链接数说明可见。选择框、双输入框与四个例题按钮没有挤出页面。后续结果位于当前视口以下，不把正常纵向续页当作裁切。 |
| [release/mobile-geometry.png](../../evidence/iteration-03/release/mobile-geometry.png) | 原三叶结曲线、C₁/C₂/C₃ 标签与图注分离。C₃ 在最终截图内完整可读，没有看到标签被绘图区边缘裁掉；没有因为先前的清晰度疑问改动原几何视图。 |
| [reader-final/desktop-sources-light-first.png](../../evidence/iteration-03/reader-final/desktop-sources-light-first.png) | 左侧搜索和章节筛选、上方阅读工具条、右侧正文滚动条可见。第一份文献的作者、定位、支持内容和课程入口按行排列；长定位换行，未见横向截断。 |
| [reader-final/mobile-sources-light-first.png](../../evidence/iteration-03/reader-final/mobile-sources-light-first.png) | 顶栏和阅读工具条分层显示。文献标题、作者、核读标记、长章节定位与列表在卡片内换行；正文有独立的原生纵向滚动条。截图底部是当前滚动视口的边界。 |
| [reader-final/mobile-sources-light-bottom.png](../../evidence/iteration-03/reader-final/mobile-sources-light-bottom.png) | 补看文献正文末端。SageMath 的长英文题名分为两行，课程和条目入口完整排列，来源映射与许可折叠项可见；底部进度显示 100%，最后卡片未被页脚遮没。 |
| [reader-final/mobile-directory-dark-open.png](../../evidence/iteration-03/reader-final/mobile-directory-dark-open.png) | 深色目录抽屉打开，正文按该状态压暗。关栏按钮及其焦点轮廓、搜索框、主题/类型/状态筛选与结果标题均可见；目录自身滚动条存在。没有将抽屉覆盖正文这一预期状态记作布局错误。 |

## 已关闭的具体问题

**V01（已关闭）：手机 Wirtinger 图注覆盖非交叉弧。** [修复前的冻结构建截图](../../evidence/iteration-03/pre-caption-release/mobile-wirtinger.png) 中，说明条使用不透明背景，位于绘图区底部，盖住了 x 弧下部的一段。这里不是图中的下穿交叉，额外的可见断口会干扰学生对连通弧的识别，因此不能仅以“元素仍在边界内”判为通过。

只读检查确认原 `.diagram-caption` 使用绝对定位，而手机 Wirtinger 图的 SVG 高度为 250 px。集成方采用限定于 `.surgery-wirtinger .diagram-caption` 的修正，让图注在 SVG 之后参与正常布局；原几何视图与数学数据保持不变。随后再次实际打开桌面与手机两张新截图：下弧连续，图注不再压住曲线。状态：**已关闭，修复后视觉复核通过**。

## 自动化证据与本次视觉检查的边界

这次视觉结论来自代理对真实浏览器生成图片的逐张查看，与自动化交互测试分开记录。被查看的图片来自无头 Chromium 158.0.8127.0；桌面视口为 1440×900，手机视口为 390×844。阅读截图的配置保留原生滚动条，设备缩放因子为 1，并使用 reduced-motion 设置。[最终页面截图报告](../../evidence/iteration-03/release/ui-report.json) 与 [最终阅读测量报告](../../evidence/iteration-03/reader-final/reader-release.json) 分别保存页面错误、宽度、实际滚轮/键盘/滚动条操作等数据；修复后阅读报告的失败列表为空，构建文件的前后哈希一致。

首轮查看的页面报告有 16 个场景，未记录页面异常或页面宽度溢出；阅读报告未记录失败。但这些检查没有检测到 V01 的内部图注遮挡，因此“自动化错误为零”不能替代逐图复核。截图里正常的纵向续页不等于内容丢失，交互是否可滚动到达以阅读测量记录为据。

390 px 的浏览器视口模拟不等于真实手机验收。本记录没有声称已覆盖 iOS Safari、真实 Android 设备、系统放大字体、高像素密度屏幕或屏幕阅读器。也没有据截图判断课程已被学生掌握或数学内容已获专家评审。

**真人教师、真人学生及其他可用性试用参与者均为 0。** 代理查看截图、自动化浏览器操作和代码复核不计入真人试用人数。

## 修复后的静态部署复测

按集成任务要求，已对修复后同一构建重新执行根路径和 `/knotlab/` 子路径的完整静态套件：**10/10 通过，38.5 秒，无跳过、无异常、无 flaky**。使用 Node 24.22.3、固定 npm 11.13.0 与 `<BROWSER_EXECUTABLE>`。前后 `dist/index.html` 哈希均为本页记录的 `a1d9b47e…`，测试结束后实际端口绑定检查确认 4187、4188 均已释放。

最终日志为 [final-static.log](../../evidence/iteration-03/final-static.log)、[完整 Playwright JSON](../../evidence/iteration-03/final-static.json) 和 [带构建哈希的摘要](../../evidence/iteration-03/final-static-summary.json)。修复前的记录由集成方保留为 `pre-caption-final-static*`，未将其当作修复后的通过结果。

视觉复核只修改本文件；复测另写入指定的静态验收记录。没有修改运行时代码或测试。
