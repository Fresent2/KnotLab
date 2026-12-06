# KnotLab · Iteration 03

这是可继续开发的完整项目，包含源码、固定依赖清单、Lean 源、教学与来源数据、测试、实际生产产物和本轮验收证据。

## 先运行

安装 Node.js 22.12 或以上后，在本文件所在目录执行：

```sh
node scripts/serve-static.mjs
```

访问 `http://127.0.0.1:4173/`。此命令直接提供随包 `apps/web/dist/`，不需要先下载 npm 依赖。请通过 HTTP 打开，不要直接双击 `index.html`。

从“课程学院”进入八章学习路径；“图与几何”包含原有多项式与新增手术实验；“知识图谱”和“文献图书馆”用于追查定义、证明与原文。正文用鼠标滚轮或右侧滚动条阅读；手机先点“展开知识目录”。顶部“本页目录”可定位当前文章的段落。

建议依次打开 `#course/wirtinger-trefoil`、`#course/primitive-slopes`、`#course/dehn-homology-examples`、`#course/framed-link-homology`。修改实验参数后可以进入实验室，并返回刚才的课程位置。每段 Lean 依据均可展开、复制或下载完整模块；代码只覆盖该声明的精确结论。

## 再选择入口

- [README](README.md)：本机开发、重新构建、静态托管、启用真实 Lean。
- [教师发布说明](docs/iteration-03/RELEASE_NOTES.md)：八章课程、四个学习空间、手术实验及能力边界。
- [本轮验收记录](docs/iteration-03/validation.md)：真实命令、工具版本、通过数和解压复测。
- [交接记录](HANDOFF.md)：输入、阶段、当前状态，以及下一轮三个具体任务。
- [课程与经典讲义对应表](docs/iteration-03/course-map.md)：八节新课及原四章补充的定义、证明、实验与练习。
- [Lean 逐课指南](docs/iteration-03/LEAN_COURSE_GUIDE.md)：288 个已审计声明、182 条定理与未形式化的拓扑范围。
- [新版截图与前后对照](docs/iteration-03/UI-EVIDENCE.md)：生产网页、原生滚动与手机阅读实测。
- [旧版截图索引](evidence/historical-ui/INDEX.md)：原上传包的 126 张历史图，仅用于追溯。

## 完整性与许可

`archive-manifest.json` 记录压缩包每个有效载荷文件的 SHA-256，排除清单自身。包中不包含 `node_modules`、`.lake`、`.git`、临时浏览器或凭据；实际 Lean 检查器须按固定清单在本机恢复。日志里的容器路径已经按清单说明规范化，结果数值和截图像素未改写。

解压后可用 Python 3.10 或以上执行 `python scripts/check-package.py`，核对每个文件。重新开发后出现哈希差异是预期行为；该命令核对发布时的快照。

本项目许可见 [LICENSE](LICENSE)，第三方代码、字体与文献使用范围见 [第三方声明](docs/iteration-01/THIRD_PARTY_NOTICES.md)。生产目录内也包含完整许可声明。
