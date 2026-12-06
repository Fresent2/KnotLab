# Iteration 07 · 独立导航与手机可用性复核

审查者为教材代理；未编写本轮空间见证面板和 Worker 实现。实际使用 Chromium 159.0.8154.6、1440×1000 桌面与390×844手机视口，浏览器及Vite服务在同一执行环境启动，输出使用独立目录。最终完整复测开始于 **2026-12-05 04:15:23 UTC**。真人参与数为0。

**结论：本次导航、文件入口和显示检查全部通过，最终 `findings` 与 `pageErrors` 均为空。** 这是开发环境中实际浏览器的独立检查，不替代根代理的生产包、静态子路径、Worker压力、Lean或独立解包门禁。

## 实际覆盖的操作

1. 从真实36点三叶开始，通过坐标表修改P4的Z坐标，再重新生成投影证据。实际投影枚举630边对、3交叉；所选第一交叉的两条边以黄色/青色显示，桌面截图可直接辨认。
2. 从证据面板进入投影课程，滚动到新增局部参数手算并展开插图来源；返回工作台，再回到同一课程。正文读位 **6481px → 6481px**，来源展开状态恢复。空间修改、选中的P4、当前证据和已选交叉均保留。
3. 返回后执行撤销与重做，分别恢复原坐标与编辑后的坐标。没有因阅读课程而重载预设覆盖用户编辑。
4. 实际点击下载空间JSON、运动见证JSON、投影证据JSON和原创SVG，核对文件名、内容及SHA。SVG字节与当前源文件一致；投影JSON保留630边对与3条交叉；安全运动JSON的真实状态为certified。三个导入按钮各自唤起正确、独立的文件输入，不混用空间模型、运动见证与投影证据。
5. 在390px浅色与深色页面，使用真实水平滚轮移动长有理数。代码区域宽235px、内容宽881px，实际 `scrollLeft` 分别到250与500；页面宽仍为390px。文字前景在浅色为rgb(32,34,55)，深色为rgb(238,238,250)，截图可辨认；这次观察没有宣称完成全站无障碍认证。
6. 手机点击“在空间中查看这两条边”后，证据浮层关闭，切回三维视图，两条当前证据边持续高亮，画布保持在可见视口内。额外画布局部截图独立重新载入标准三叶，未应用主审流程中的P4微调；截取前正常滚动至画布，由浏览器直接捕获，没有编辑图片。补充截图输入和步骤保存在同目录 `capture-selected-edges-mobile.mjs`。

## 本次发现及修复

| 独立发现 | 原表现 | 根代理修正 | 最终实测 |
|---|---|---|---|
| 插图来源展开状态丢失 | 课程往返后原生details重新合上 | 接入现有ReadingDetails与稳定图ID | 来源保持展开，正文读位保持 |
| 长有理数没有局部横向滚动 | 继承逐字换行，235px内容宽等于容器宽 | 明确nowrap与正常断字，同时限制本地overflow | 内容881px，在235px区域可真实横滚，页面不溢出 |
| 手机定位交叉仍被浮层遮挡 | 按钮只选择交叉，面板继续盖住画布 | 独立定位回调收起面板、切三维并保留当前有效高亮 | 浮层关闭，2条边持续显示 |

早期失败记录已保留。审查脚本在撤销/重做后最初忘记重新展开交叉，造成一次定位超时；这属于脚本前置条件遗漏，不列为应用缺陷。修复应用问题后的最终复测没有省略失败检查或用截图代替数据断言。

## 可复核证据

- [最终结构化结果](curriculum/independent-ui-navigation.json)与[实际运行日志](curriculum/independent-ui-navigation.log)
- [可重放审查脚本](curriculum/independent-ui-navigation.mjs)
- [桌面交叉高亮](curriculum/independent-projection-highlight-desktop.png)
- [课程读位](curriculum/independent-course-reading-position.png)
- [手机浅色长分数](curriculum/independent-fraction-mobile-light.png)与[手机深色长分数](curriculum/independent-fraction-mobile-dark.png)
- [手机定位后的真实页面](curriculum/independent-projection-highlight-mobile.png)与[选中边的画布局部截图](curriculum/independent-selected-edges-mobile.png)
- [最初来源状态失败](curriculum/independent-ui-navigation-first-failure.json)、[分数显示失败](curriculum/independent-ui-navigation-fraction-failure.json)与[最后两项修复前记录](curriculum/independent-ui-navigation-before-final-fixes.json)

本报告没有重复执行空间代理负责的文件读取竞态、Worker取消/陈旧回执及预算压力审查，也没有把上述有限操作推广为所有输入与浏览器均无问题。
