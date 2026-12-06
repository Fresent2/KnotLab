# KnotLab · Iteration 05

本包包含实际源码、固定依赖清单、已经构建的静态网页、课程、知识数据、Lean 源码与审计、测试和验证记录。Iteration05 的两条核心新增路径是**当前自由绘图的真实 Fox 计算证书**和**经空圆盘检查的实际 RI 插入与消去**。另有实际 Seifert 平滑圈、带、整数循环基及构造亏格实验；知识正文公式采用显式 LaTeX 排版。

## 直接运行随包网页

安装 Node.js 22.12 或更新版本，在解压后的项目根目录执行：

```sh
node scripts/serve-static.mjs
```

打开 **http://127.0.0.1:4173/#academy**。此命令直接提供 `apps/web/dist/`，无需安装 npm 依赖。不要双击 `index.html`：模块、Worker 和相对资源需要通过 HTTP 访问。

## 先完成一条真实实验

1. 打开“图与几何 → 绘制纽结”或 `#draw`，从空白画布逐点画闭合曲线。新交叉需要逐个确认或明确确认默认上下穿。
2. 运行“计算 Jones 与 Alexander”。Jones 面板展示真实平滑圈、全部态和、writhe 补偿；Alexander 面板展示生成弧、关系字、Fox 贡献、可点击矩阵、余子式及单位。
3. 选择“局部 RI”，点击一条直边内部。绿色圆盘通过空窗检查后，可插入正或负卷曲。重新运行两侧精确比较，查看卷曲因子与 Jones 补偿；“消去这个卷曲”从见证精确恢复原对象。撤销/重做保留操作对象。
4. 打开“Seifert”，检查当前图的真实有向平滑、圈与带、循环基和所构造曲面的亏格。这里没有通用 Seifert 矩阵，也不把构造亏格当作纽结最小亏格。
5. 打开 `#theorem/fox-certificate-soundness` 或 `#theorem/trefoil-presentation-equivalence`，阅读完整中文证明、实际 Lean 类型、依赖、公理与可下载模块；返回绘图保留当前输入。

静态站的精确计算正常工作，但**静态站没有本机 Lean 接口**。欲取得当前图的真实 Fox 回执，按下节恢复固定工具链并启动本机开发服务；不可用状态不会伪装成接受。

## 本机真实 Lean 证书

本机证书命令要求先安装 Git 与 [官方 Elan](https://github.com/leanprover/elan/blob/master/README.md#installation)，并使 `lake` 可执行。Elan 会读取 `formalization/lean-toolchain` 选择固定 4.24.0；`formal:prepare` 恢复项目依赖，不负责安装 Elan。

```sh
npm exec --yes --package=npm@11.13.0 -- npm ci
npm run formal:prepare
LEAN_NUM_THREADS=2 npm run formal:verify
npm run dev -- --port 4173
```

使用固定 Lean 4.24.0 / Mathlib 4.24.0。打开同一个本机页面，在 Alexander 账本下提交当前 Fox 主张。只有本机编译的 `knotcheck` 实际接受，才显示“Lean 已核验当前 Fox 计算”。第一版证书限单分支、至多 6 交叉、5 阶余子式；普通精确算法仍支持 12 交叉。图修改、重新计算或取消立即撤下旧回执。

## 阅读入口

- [README](README.md)、[交接](HANDOFF.md)、[架构](ARCHITECTURE.md)、[数学约定](conventions.md)。
- [本轮实际验证](docs/iteration-05/VALIDATION.md)、[独立解压](docs/iteration-05/INDEPENDENT-UNPACK.md)、[数学审核](docs/iteration-05/MATHEMATICAL-REVIEW.md)。
- [Fox 证书与可靠性](docs/iteration-05/FOX-CERTIFICATES.md)、[真实 RI](docs/iteration-05/RI-GEOMETRY.md)、[Seifert 实验](docs/iteration-05/SEIFERT-EXPERIMENT.md)。
- [课程深化](docs/iteration-05/COURSE-ROADMAP.md)、[公式排版审查](docs/iteration-05/LATEX-REVIEW.md)、[实际计算案例](docs/iteration-05/CASEBOOK.md)。
- [教学定理覆盖](docs/iteration-05/THEOREM-COVERAGE.md)、[真实 Lean 验证](docs/iteration-05/LEAN-VALIDATION.md)、[证明缺口](docs/iteration-05/LEAN-PROOF-GAPS.md)、[当前限制](docs/limitations.md)。
- [下一轮可直接使用的工程提示词](docs/iteration-05/NEXT-ITERATION-PROMPT.md)。

## 完整性与许可证

解压后运行 `python3 scripts/check-package.py`，核对 `archive-manifest.json` 中全部有效载荷字节数与 SHA-256。清单不包含自己；ZIP 的整体哈希在外部校验文件和交付消息中，避免循环定义。修改源码后，快照检查按预期不再通过。

随包提供源码和构建网页；不打包 `node_modules`、平台相关 `.lake`、工具链或测试浏览器。许可见 [LICENSE](LICENSE) 与 [第三方说明](docs/iteration-01/THIRD_PARTY_NOTICES.md)。没有再分发第三方教材全文或扫描图片。
