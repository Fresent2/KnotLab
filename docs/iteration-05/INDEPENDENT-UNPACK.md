# Iteration 05 · 独立解压与完整复测

**独立解压、固定依赖重新安装、网页重建、项目Lean重新编译与全部回归均已实际通过。** 这是同一Linux主机上的新项目目录；没有称为另一台机器或完全无缓存环境。

## 1. 被验证对象与时间顺序

候选ZIP为64,515,497字节、1494个有效载荷，SHA-256为：

```text
5b19396ec02ef750fe61aa9c609b8ab287b4f22dc83c09cf2abe70b0d3236d96
```

2026-12-04 15:02 UTC冻结运行源码与静态构建后，独立校验ZIP整体SHA和全部manifest字节；随后解压到新的 `iteration05-independent/KnotLab-Iteration-05`。在安装任何依赖之前，再核对解压后的1494个文件，全部符合清单。初始目录没有 `node_modules` 或项目 `.lake/build`。

这是候选包的哈希，不是最终交付ZIP哈希。最终包只补入本次真实报告、日志、截图及交接文档；运行源码和静态文件必须继续与同一冻结清单逐字节一致。最终ZIP的整体SHA和全清单校验另随交付文件提供，避免在ZIP内写自身哈希形成循环。

## 2. 实际执行与结果

| 门槛 | 独立目录真实结果 | 证据 |
|---|---:|---|
| 解压前后完整manifest | **1494/1494**，没有缺失/多余/哈希异常 | `independent-pristine-manifest.json`、`candidate-archive-check.json` |
| 固定npm重新安装 | npm11.13.0，新增67个固定包，退出0 | `independent/npm-version.log`、`npm-ci.log` |
| 数据/注册表/绘图账本验证 | 通过 | `independent/build.log` |
| 全部单元 | **279/279，19文件，0跳过** | `independent/unit.log` |
| TypeScript + Vite | **成功**，独立生成dist | `independent/build.log` |
| 正式Lean重编译 | **42个项目模块重新生成，3021jobs成功** | `independent/lean/formal-verify.log` |
| 公理审计 | **410声明、246theorem**，白名单通过 | 同上及`independent/lean/summary.json` |
| 全部真实CLI | **71/71** | 同上及`independent/lean/cli-receipts.json` |
| 全部生产浏览器 | **123/123，0跳过** | `independent/browser-production.log` |
| 普通静态根/子路径 | **18/18，0跳过** | `independent/static.log` |
| 独立生产截图 | **23/23**；JS/HTTP/KaTeX错误0、整页横溢出0 | `unpacked/ui-report.json`与PNG |
| 重建后源码/静态字节 | **322运行源码 +115静态文件全部相同** | `independent/freeze-after-build.json`、`freeze-after-all.json` |
| 文件集合完整性 | 运行树/静态树缺失0、额外0 | `independent/freeze-file-set-check.json` |

所有证据路径相对 `evidence/iteration-05/`。机器可读总结果为 `independent/summary.json`。生产123例已经包含真实鼠标、旧功能、Fox回执、RI、Seifert、全页LaTeX与阅读，不把这些子路径重复累加成更多测试。

## 3. 缓存范围与没有复用的项目产物

npm使用新的项目 `node_modules`，执行固定版本 `npm ci`；既有全局包下载缓存可被npm使用。没有复制原项目 `node_modules`。安装前状态和锁哈希在 `independent/npm-install-provenance.json`。

Lean复用已安装的固定 `leanprover/lean4:v4.24.0` 工具链。新目录仅将 `formalization/.lake/packages` 接到已核对的外部依赖缓存；Mathlib及其8个依赖的实际Git修订全部与锁定清单一致。精确9项列表见 `independent/lean/cache-scope.json`。

**没有复制旧项目的 `.olean`、生成C、项目配置产物或checker。** 新 `.lake/build` 由实际Lake运行生成，日志明确出现全部42个KnotLab/Main模块的Built记录；Audit随后实际执行。新checker是独立目录中新生成的普通文件，不是指向旧checker的符号链接。

| 指纹 | 新目录与冻结值完全一致 |
|---|---|
| 正式源码 | `a1c12541cd5cf01a525da7df246fd2d39f8e70d1c53adebaca3ea51d946833ce` |
| 审计JSON | `4dea3fd835eb5300231867258457ec8b019335b7008eacf984c3b9b7054af3c2` |
| 新编译checker | `b76fb57df436910d27a3c65cd2bbd418f2ec645ad69b5887953439e923f29b2f` |

## 4. 真实checker与几何路径

CLI的71次判定包括8个旧RII案例、9个正确平滑态、12个平滑篡改拒绝，以及新Fox的9接受/33拒绝。新目录生产服务随后实际调用自己的新checker，Fox HTTP得到9接受、19个原生Lean拒绝、14个结构/几何绑定拒绝；`productionPreview=true`、`mocked=false`，并记录当前新二进制指纹。

鼠标从空白画圆与三叶、设置上下穿、两多项式、导入/导出、改变交叉、撤销、实际RI插入/消去后再取得回执，均在新目录重新执行。回执→完整中文证明→下载与真实源码相同的Lean模块→返回当前图也重新通过。

普通静态站在根路径及 `/knotlab/` 下重新运行；没有本机端点时准确显示不可用，浏览器数学计算正常。受控传输竞态测试仍只用于旧响应丢弃，不被算为实际Lean接受。85知识正文、106证明记录和38课程的全部数学阅读审计在新目录再次通过。

## 5. 最终归档的证据边界

独立测试完成后只把报告、日志与真实截图复制回发布项目。所有runtime与dist字节、文件集合在之后重新核验，不允许通过补报告悄改被测程序。最终ZIP另经完整清单与整体SHA检查，并在另一个未安装依赖的目录检查冻结字节与随包静态网页；外部最终回执不纳入其自身ZIP。

这次复现使用同一Chromium158环境，不等于Safari/Firefox或真机验证。Vite的大chunk提醒保持在真实日志中。**真人教师0、学生0、试用场次0**；独立解压、自动化和代理审读均不替代人类教学效果。
