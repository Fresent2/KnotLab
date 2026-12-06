# Iteration08 · Fox 标签记号澄清

最终逐项核读发现，旧 `fox-wirtinger-row` 的两个自然证明段落先以b作为第四个字母的生成元标签，却把最后的列基向量写成未说明的β。实际Lean类型、新中文合同及关系字均使用b。此问题来自旧中文排版，不是Lean证明错误。

本轮作以下限定修正：

- `fox-wirtinger-positive-proof`、`fox-wirtinger-negative-proof` 中的 `e_{\beta }` 改为 `e_b`，使每一个前缀贡献对应实际关系字的第四个字母。
- `fox-row-sum-zero` 的旧数学陈述保持原字节，另在阅读注意事项明确 `β=b`：β就是该陈述量化的第三个标签b，并非额外独立变量。公式中的 `δ_{bj}` 和实际Lean类型因此与阅读文字一致。

当前作者源 `data/knowledge/iteration-08/author-proof-traces.py` 有专门的幂等修正函数，避免以后有意识重放作者生成器时丢失修复。本次仅隔离执行该函数，没有重放整个生成器；对应教学正文由教材代理同步。

所有原有数学陈述、假设、Lean类型、形式证明、定理ID与A/B/C/D/E状态均未改动。新增说明没有减少量词、要求标签互异或改变命题范围。

精确前后文本与字段路径见 `evidence/iteration-08/fox-notation-errata.json`。本修正为项目代理审读；真人审稿人数为0。
