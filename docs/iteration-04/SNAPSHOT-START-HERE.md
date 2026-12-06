# KnotLab · Iteration 04

这是已经实现并构建的完整项目：中文课程、逐点自由绘图、Jones/Fox–Alexander精确计算、统一证明注册表、Lean源码/审计、测试和实际静态网页都在包内。先用随包网页，再根据需要恢复开发或Lean环境。

## 直接运行

安装Node.js 22.12或更新版本，在本文件所在目录执行：

```sh
node scripts/serve-static.mjs
```

打开 **http://127.0.0.1:4173/#academy**。这个命令直接提供随包的 `apps/web/dist/`，无需下载npm依赖。请通过HTTP打开，不要双击index.html；Worker和相对资源路径需要完整静态服务器。

## 先走一条真正的计算路径

1. 从学院第一课认识结图，再点击“图与几何→绘制纽结”，或打开 `#draw`。
2. 在空白画布逐点画封闭多边形；点击起点或“闭合曲线”。三叶图有交叉时，逐个点击或明确确认当前默认上下穿。
3. “PD编码”显示从当前图重新生成的四端口结构；“计算Jones与Alexander”启动精确Worker。
4. 打开Jones面板，看实际平滑圈、全部状态、部分和、writhe及换元；打开Alexander面板，看生成弧、关系字、Fox逐项贡献、可点矩阵、余子式和单位归一化。
5. 进入相关课程或证明页，再返回继续编辑；绘图和交叉确认保留。保存并导出JSON后可以在另一个浏览器重新导入计算。

学院的八章38课与六阶段路线同时保留。`#proofs`查看统一证明完成情况；`#theorem/fox-wirtinger-row`阅读一个完整双重证明并下载真实Lean模块。传统闭辫、三维、RII、Burau、Dehn和Smith工作台继续可用。

## 文档入口

- [README](README.md)：学习结构、功能范围、开发、重建、测试和静态托管。
- [HANDOFF](HANDOFF.md)：实际交接、代码位置、未完成接口与下一轮顺序。
- [实际验证](docs/iteration-04/VALIDATION.md)：真实命令、通过数、浏览器恢复、截图和独立解压复测。
- [课程路线与逐课缺口](docs/iteration-04/COURSE-ROADMAP.md)：六阶段、深化内容、四类习题和来源。
- [真实几何综合案例](docs/iteration-04/CASEBOOK.md)：八图的全部平滑态、关系字、Fox矩阵和精确行列式。
- [自由绘图架构](docs/iteration-04/DRAWING-ARCHITECTURE.md)与[Fox–Alexander算法](docs/iteration-04/FOX-ALEXANDER.md)。
- [教学定理覆盖](docs/iteration-04/THEOREM-COVERAGE.md)、[正式Lean验证](docs/iteration-04/LEAN-VALIDATION.md)、[证明缺口](docs/iteration-04/LEAN-PROOF-GAPS.md)。
- [数学复核](docs/iteration-04/MATHEMATICAL-REVIEW.md)、[独立审读](docs/iteration-04/INDEPENDENT-MATH-REVIEW.md)、[当前限制](docs/limitations.md)。
- [下一轮详细工程提示词](docs/iteration-04/NEXT-ITERATION-PROMPT.md)。

## 完整性与许可

`archive-manifest.json`记录每个发布有效载荷文件的字节数和SHA-256，排除清单自身。解压后先运行 `python scripts/check-package.py`；开发后文件变化会按预期使发布快照检查失败。完整ZIP的SHA-256和下载入口见交付消息，不能把压缩包自身哈希写入它自身造成循环定义。

源码和构建静态站已随包，node_modules、Mathlib/Lake缓存和临时测试浏览器不随包。源码许可见[LICENSE](LICENSE)，第三方代码/字体许可和文献使用范围见[THIRD_PARTY_NOTICES](docs/iteration-01/THIRD_PARTY_NOTICES.md)。没有再分发第三方教材全文或扫描图。
