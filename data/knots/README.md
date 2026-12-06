# 标准示例数据

`library.json` 的七个条目是本项目手写的有向闭辫构造，原创构造与派生坐标按仓库 MIT 许可提供。编号、手性识别、最小交叉数和数学值附有参考来源。`braid.word.length` 给出当前标准图的交叉数。

三维采样、分支、组合图和 PD 元组使用各条目的辫词实时派生。`references.json` 保存独立测试用数学值，Jones 用 A 的指数、Alexander 用 t 的指数。浏览器计算器直接使用组合图和闭辫，参考值由测试引入。

`tests/unit/mathematics.test.ts` 检查三种采样精度下七例的端口、分支和参考多项式。来源与许可判断见 [调研记录](../../docs/research/existing-projects.md)。
