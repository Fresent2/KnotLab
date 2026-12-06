# 独立解压复测证据

结果：**通过**。候选 ZIP 大小 37,627,118 bytes，SHA-256 为 `48ec0df41905b3b3e3f353c7597b35af93609fdca9c1f1120fb882d164bee8d0`。

在全新 `<WORKSPACE>/verification/KnotLab-Iteration-02` 中完成：

- 699 个随包 payload 文件校验通过。
- 固定 npm 11.13.0 `ci`、77 项单元测试、`data:export`、生产构建全部通过。
- 重建 95 个 dist 文件与候选 ZIP 内对应文件逐字节一致。
- 128 个运行时冻结文件在构建前、构建后和浏览器测试后均不变；原项目运行时亦不变。
- 静态站 8 项通过，生产阅读回归 11 项通过。

完整解释与边界见 `docs/iteration-02/unpacked-validation.md`。本目录中的 `summary.json` 汇总退出码、命令、耗时和一致性结果；`candidate-receipt.json` 记录验收输入；其余 `.log` 和 `.json` 保留原始命令输出及逐文件比较。

本次没有重建 Lean，也没有真人试用。候选验收后最终 ZIP 仅补充文档与证据时，最终 ZIP 的大小/文件数/SHA-256会变化，应使用最终包自己的清单验证完整性。
