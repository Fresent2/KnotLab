# 固定 Lean 工具链的本轮恢复与核验

## 来源和版本

本轮开始时，执行环境没有 `elan`、`lean` 或 `lake`。通过官方 GitHub Release API 确认发行资产的名称、长度及 SHA-256 后，从其公开发行地址下载；下载完成后按官方摘要再次核对。临时签名跳转地址不写入项目。

| 工具 | 官方发行版本 | 实际下载字节 | SHA-256 |
| --- | --- | ---: | --- |
| Elan | [v4.5.0](https://github.com/leanprover/elan/releases/tag/v4.5.0) | 5,350,019 | `797beeb1244d07a6887942f85b32b5c03339c5a69adbb24ffa6ca747eb6bd5e4` |
| Lean | [v4.24.0](https://github.com/leanprover/lean4/releases/tag/v4.24.0) | 459,625,674 | `b14f5e5159219dd1a1956c3b806813319f5e94ccd5bdfd56f54520609a5bb5ec` |

实际版本输出为 Elan `4.5.0`、Lean `4.24.0`（提交 `797c613eb9b6d4ec95db23e3e00af9ac6657f24b`）和 Lake `5.0.0-src+797c613`。Lean 发行包此次下载耗时 35.14 秒。这是本次网络的观测，不是安装耗时承诺。

工具安装在任务临时目录，未修改全局 PATH。采用的安装命令为：

```sh
elan-init -y --no-modify-path --default-toolchain none
elan toolchain link leanprover/lean4:v4.24.0 <已核对摘要并解压的官方目录>
```

随后在为该临时 Elan 设置 `ELAN_HOME` 和 PATH 的进程中，执行仓库原有的准备和核验脚本。发布包不包含这一工具目录、依赖缓存或编译器二进制。

## 固定依赖与准备记录

`formalization/lake-manifest.json` 列出的九个依赖全部从记录的官方仓库取出，并检出其精确 40 位提交。Mathlib 的提交仍是 `f897ebcf72cd16f89ab4577d0c826cd14afaafc7`。准备过程没有改写项目的 `lean-toolchain`、`lakefile.toml`、`lake-manifest.json` 或任何项目 Lean 源文件。

```sh
npm run formal:prepare
```

首次执行在 ProofWidgets 云发行包处停止。具体原因是本轮先按精确提交浅取依赖，本地尚无发行标签；Lake 报告该提交找不到 release tag。补取官方 `v0.0.74` 标签后，确认它指向已有的锁定提交 `556caed0eadb7901e068131d1be208dd907d07a2`，再运行准备脚本。第二次成功下载并解包所需的 **1398/1398** 份 Mathlib 缓存。

这次失败属于工具恢复中的标签元数据问题，没有修改证明来绕过检查，也没有更换任何锁定版本。

## 验证入口与证据文件

```sh
npm run formal:verify
```

该命令本轮已经完整通过：Lake 构建 **2874 jobs**，重新审计 **227 个声明、142 条定理**，所有传递公理均在 `propext`、`Classical.choice`、`Quot.sound` 白名单内。实际编译的 `knotcheck` 通过 **8 个 RII 正反例、9 个单态接受例和 12 个篡改拒绝例**，共 29 份输入。

`lean-audit.json` 已由这次真实执行重新导出。直接与原 ZIP 比较的 34 个项目 Lean 源文件及固定清单全部逐字节相同；审计源哈希仍为 `caa9e9a2921dfbdfac594f4ab7e26ba99c8644eb2c8c90812b2275adc7d0fe3a`。这份核验确认本轮保留的形式化范围可重建，未增加新的定理覆盖范围。

集成和共享 Schema 修复后，UTC 16:23 又做一次只读完整性复核：当前仍为 34 份项目 Lean 源及固定清单，无增删，全部与原 ZIP 逐字节相同；审计 JSON 本身也与原 ZIP 完全相同。复核没有重跑审计或改写数据，记录在 `evidence/iteration-01/lean-source-final-recheck.json`。

| 记录 | 内容 |
| --- | --- |
| `evidence/iteration-01/lean-official-release-probe.json` | 官方下载入口连通性、HTTP 状态及资产长度 |
| `evidence/iteration-01/lean-toolchain-install.json` | 官方摘要核对、实际版本、字节数及原始清单哈希 |
| `evidence/iteration-01/lean-package-prepare.json` | 九个依赖的精确提交及根清单未变的检查 |
| `evidence/iteration-01/lean-prepare.log` | 首次准备失败的原始输出 |
| `evidence/iteration-01/lean-proofwidgets-probe.log` | 缺少发行标签的精确错误 |
| `evidence/iteration-01/lean-prepare-retry.log` | 补齐标签后的成功准备输出 |
| `evidence/iteration-01/lean-verify.log` | 正式构建、公理审计和真实证书执行日志 |
| `evidence/iteration-01/lean-source-integrity.json` | 34 个项目 Lean 源及清单与原 ZIP 的逐字节核对 |
| `evidence/iteration-01/lean-verification-result.json` | 成功退出状态、声明和证书计数、公理白名单及源哈希 |

## 生产预览中的真实 HTTP 与界面核验

构建当前源码后，本轮在 Chromium 158 中运行新增的 `tests/e2e/real-lean.spec.ts`，**3/3 通过，14.1 秒**。该组测试没有拦截路由或模拟接口回执；Playwright 启动实际 Vite 生产预览，接口调用本轮编译的 `knotcheck`。

第一项逐个提交 **20 份 HTTP 输入**：RII 的 2 个接受例与 6 个拒绝例，单态的 9 个接受例与 3 个篡改拒绝例。所有响应均为 HTTP 200，数学状态分别为 **11 次 accepted、9 次 rejected**。单态接受例包括三叶结 AAA/ABA、镜像、Hopf 环、无端口的 1 圈与 3 圈、带闲置股的闭辫，以及 6 股 12 交叉上限；拒绝例分别篡改圈数、Laurent 系数和完整弧连接。

第二项从实际 RII 界面生成证书，确认尚未提交时不出现接受状态，提交后收到真实定理标识 `KnotLab.Certificate.check_sound` 才显示接受回执；撤销再恢复后必须重新提交。第三项在三叶结推导界面分别提交 AAA 与 ABA，检查请求中的状态、圈数和实际回执一致，再切换倾斜投影，确认当前 UI 不提供未经对应核对的单态证书入口。

```sh
npm run build
KNOTLAB_E2E_PREVIEW=1 npm run test:e2e -- tests/e2e/real-lean.spec.ts --reporter=line
```

本环境通过 `PLAYWRIGHT_EXECUTABLE_PATH` 指定独立 Chromium 158 二进制；容器临时路径不随包发布，一般环境按 README 安装 Playwright 浏览器即可。此测试文件在缺少真实 `knotcheck` 时会明确跳过，跳过不能记作真实 Lean 接受验收。`tests/e2e/kernel.spec.ts` 的延迟 HTTP 测试用于验证请求取消和旧回执隔离，仍属于模拟传输的生命周期测试，与此处真实接口证据分开计数。

| 记录 | 内容 |
| --- | --- |
| `evidence/iteration-01/real-lean-production-build.log` | 本次生产构建输出 |
| `evidence/iteration-01/real-lean-e2e.log` | 三项真实接口与界面测试的完整输出 |
| `evidence/iteration-01/real-lean/http-receipts.json` | 20 份实际回执、执行时间及实际 checker 的 SHA-256 |
| `evidence/iteration-01/real-lean/ui-smoothing-receipts.json` | 从界面提交的完整 AAA/ABA 单态请求及实际回执 |
| `evidence/iteration-01/real-lean/rii-accepted.png` | 实际接受 RII 证书后的界面 |
| `evidence/iteration-01/real-lean/aba-accepted.png` | 实际接受 ABA 单态后的界面 |

这项测试使用生产前端产物及本机 Vite 验证服务。静态发布产物仍不自带可执行 Lean 服务：读者可离线阅读已审计声明，在本机按 README 恢复固定工具链后启用实例核验。普通静态 HTTP 服务上的接口缺失与解压复测由整包发布验收单独记录。
