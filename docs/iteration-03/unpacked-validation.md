# Iteration 03 独立解压复测

## 实际结论

独立代理将已冻结的候选 ZIP 解压到全新目录，重新安装依赖、导出数据、编译生产站并执行浏览器流程。**102 项单元测试、10 项普通静态测试、38 项代表性生产浏览器测试全部通过；163 个运行时文件和 99 个生产资源与冻结版本逐字节一致。**

没有使用原工作目录的 node_modules，没有复制或软链接 `.lake`。本次解压验收没有重建 Lean；正式 Lean 构建、公理审计与实际 checker 验证来自同一源码之前的真实执行记录，并通过冻结源码哈希对应。

完整机器记录：[result.json](../../evidence/iteration-03/unpacked/result.json)。

## 候选包与安全展开

用于重装和复测的中间候选名为 `KnotLab-Iteration-03-candidate.zip`，**49,274,634 字节**：

```text
28e17bbf23eb9413aa13313a6584ca467dcf4192b71ef24cc6ee34d1c252959e
```

该候选在最终测试证据和交接文档整理完成前产生，包含最终冻结的运行时、课程、数学数据、Lean 源码及生产站。最终交付文件名为 `KnotLab-Iteration-03.zip`，补入完整验收日志和文档，因此它的总字节数与压缩包摘要会不同；不能把上述中间候选摘要当作最终交付摘要。

初次解压前核对候选 SHA-256、大小、CRC、路径边界、重复文件名和符号链接类型；目标目录此前不存在。展开后先运行 `scripts/check-package.py`，**979 个 payload 文件全部匹配**；加上清单自身共 980 个文件。然后才开始安装或生成文件。

证据：[展开记录](../../evidence/iteration-03/unpacked/extraction.json)、[原始包清单检查](../../evidence/iteration-03/unpacked/package-manifest-before.json)。

## 干净安装与重建

实际环境为 Linux、Node 24.22.3、npm 11.13.0、Chromium 158.0.8127.0；使用解压目录自己的项目配置和生产资源。

| 步骤 | 结果 | 原始证据 |
| --- | --- | --- |
| 初始冻结清单 | 163 runtime、99 dist，差异 0 | [freeze-before.log](../../evidence/iteration-03/unpacked/freeze-before.log) |
| 固定 npm fresh ci | 退出 0，新的 node_modules | [npm-ci.log](../../evidence/iteration-03/unpacked/npm-ci.log) |
| 单元测试 | 102/102，退出 0 | [unit.log](../../evidence/iteration-03/unpacked/unit.log) |
| 数据导出 | 退出 0 | [data-export.log](../../evidence/iteration-03/unpacked/data-export.log) |
| Schema、交叉引用、TypeScript 与生产构建 | 退出 0 | [build.log](../../evidence/iteration-03/unpacked/build.log) |
| 重建后的冻结清单 | 163 runtime、99 dist，差异 0 | [freeze-after-build.log](../../evidence/iteration-03/unpacked/freeze-after-build.log) |
| 普通静态站 | 10/10；零跳过、失败、flaky；29.0 秒 | [static-report.json](../../evidence/iteration-03/unpacked/static-report.json)、[static.log](../../evidence/iteration-03/unpacked/static.log) |
| 代表性生产预览 | 38/38；零跳过、失败、flaky；77.6 秒 | [representative-report.json](../../evidence/iteration-03/unpacked/representative-report.json)、[representative.log](../../evidence/iteration-03/unpacked/representative.log) |

重建后的 `apps/web/dist/index.html` SHA-256 仍为：

```text
a1d9b47e11603940767ff2635495b0631fe447e9bbc19fc89dfecdc755fda033
```

比较涵盖全部冻结文件，未只比较 index。候选 ZIP 在测试前后也保持原摘要，未把解压后的安装目录重新冒充原始包。

## 浏览器复测范围

普通静态测试使用两台独立静态文件服务：根路径和 `/knotlab/` 子路径，覆盖刷新、资源与 hash 深链接、新课程／实验、以及无本机 Lean checker 时的诚实状态。

代表性测试使用解压目录自己启动的生产 preview：

| 测试文件 | 实际通过数 | 主要范围 |
| --- | ---: | --- |
| academy.spec.ts | 12 | 新课程、知识跳转、Lean 源码下载、文献映射与返回位置 |
| reader-scroll.spec.ts | 11 | 原生滚轮、PageDown、目录、长源码／公式、历史与工作台回程 |
| surgery-worker.spec.ts | 3 | 精确结果、过期 Worker 响应、失败后撤下旧结果 |
| surgery.spec.ts | 9 | 斜率、非本原／非法输入、Smith、自由部分、参数传递 |
| wirtinger.spec.ts | 3 | 真弧与群关系定位、键盘、手机公式及图注不遮挡曲线 |
| **合计** | **38** | **零失败、零跳过、零 flaky** |

本组不包括真实 Lean 服务用例，因为解压目录按交付约定不含 `.lake` 和系统工具链。源工作区的最终完整 76 项已包含真实服务核验，详见 [validation.md](validation.md)。测试结束后，实际端口绑定核对 4173、4187、4188 均已释放。

## 最终包的对应关系

独立复测后，运行时源文件、数学数据、Lean 源及生产站继续保持冻结，只补充对照说明、完整日志和交接结果。最终包重新生成逐文件 `archive-manifest.json`，覆盖其全部有效载荷；交付时再从最终 ZIP 展开检查该清单以及同一份运行时／dist 冻结清单。

在自己刚解压的项目根目录，可以运行：

```sh
python3 scripts/check-package.py
python3 scripts/check-release-freeze.py
node scripts/serve-static.mjs
```

如需重新开发：

```sh
npx --yes npm@11.13.0 ci
npm test
npm run data:export
npm run build
```

本记录证明已列环境下的独立安装、重建和主要学习路径。它不证明真实手机或其他浏览器兼容，也不代表真人教学效果已取得验证。
