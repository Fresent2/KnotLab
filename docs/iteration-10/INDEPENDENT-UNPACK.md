# Iteration10 · 独立解包与重建

## 被重建的候选

候选01ZIP **345,694,592字节**，SHA-256 **`401ce497de4fd890119e0c9aa8e248aff4edfae79d024c0d8644feffb4e02084`**。独立ZIP核对及全新目录安装前核对均检查6311份payload／461,544,200字节，并拒绝重复、大小写碰撞、危险路径、符号链接、缺失／额外成员。两次实际退出0。完整身份和命令在[independent-preflight.json](../../evidence/iteration-10/independent/logs/independent-preflight.json)。

独立项目目录为`/workspace/scratch/5b2ca3ecb71a/iteration10-independent-candidate01/KnotLab-Iteration-10`。它最初没有node_modules、项目.lake/build或packages目录。固定npm11.13.0实际ci重新建立node_modules；只复用主机npm包下载缓存。第三方Lean packages以硬链接复用，逐一核对9个仓库的实际commit等于锁文件。没有带入任何项目olean、项目C对象或knotcheck。

| 第三方包 | 实测锁定commit |
| --- | --- |
| mathlib | `f897ebcf72cd16f89ab4577d0c826cd14afaafc7` |
| plausible | `dfd06ebfe8d0e8fa7faba9cb5e5a2e74e7bd2805` |
| LeanSearchClient | `99657ad92e23804e279f77ea6dbdeebaa1317b98` |
| importGraph | `d768126816be17600904726ca7976b185786e6b9` |
| proofwidgets | `556caed0eadb7901e068131d1be208dd907d07a2` |
| aesop | `725ac8cd67acd70a7beaf47c3725e23484c1ef50` |
| Qq | `dea6a3361fa36d5a13f87333dc506ada582e025c` |
| batteries | `8da40b72fece29b7d3fe3d768bac4c8910ce9bee` |
| Cli | `91c18fa62838ad0ab7384c03c9684d99d306e1da` |

## 实际构建

构建阶段从 **2026-12-06T06:43:00.214367+00:00** 至 **2026-12-06T06:47:31.654742+00:00**，全部25项命令退出0。formal:prepare使用固定第三方缓存，formal:verify从空项目build实际编译45数学模块与入口／runner，执行完整公理、类型／依赖导出和全部原生CLI。日志的3039个任务含第三方依赖和C对象，不能读成3039个新数学模块。

数据、空间案例、全部SVG和见证重新导出后，脚本明确删除候选中已有的`apps/web/dist`，再执行数据／Schema／TS／生产构建。单元405项／33文件通过。详细25项命令和原始输出见[构建门](../../evidence/iteration-10/independent/logs/build-gates.json)与[构建审阅](INDEPENDENT-BUILD-REVIEW.md)。

冻结清单SHA-256为 **`f36519522d391b743c3220ece126b9c1da0f6d0636d7637a3adc1dfa6d9c1e6e`**。重建后、完整浏览器结束后分别核对 **614份冻结运行时文件**与 **194份dist文件／7,978,023字节**：缺失、额外、字节不同均为0。独立dist比较另存[dist-byte-comparison.json](../../evidence/iteration-10/independent/logs/dist-byte-comparison.json)。

重编原生checker为 **224,322,200字节**，SHA-256 **`f1007032d16a518c9da766d11a5db1a094fe7e405e47c0836e3ed672c94678be`**；与原构建相同。工具链和浏览器本身是已记录版本的外部构建工具，不声称重新编译这些第三方工具，也不将它们装入交付包。

## 完整浏览器复验

独立浏览器阶段从 **2026-12-06T06:47:54.518084+00:00** 至 **2026-12-06T07:01:21.934308+00:00**，生产202、普通静态根／子路径36、Firefox8全部通过；无跳过、无flaky、无未预期失败。所有截图与成功观察附件绑定同一候选及冻结清单，参见[VALIDATION](VALIDATION.md)。旧证据守卫在构建及浏览器阶段均恢复继承原字节，当前输出另行留存。

冻结清单的实际写入UTC为 **2026-12-06T06:41:55.130661+00:00**，权威会话时钟读数为 **2026-12-06T06:41:31+00:00**。最终完整发布完成时间及冻结后实际阶段时长将由包外发布回执记录，不能用早期候选创建时间冒充整个流程已完成。

## 最终ZIP与候选的关系

最终完整ZIP在冻结运行时和dist不变的前提下，补充本次独立日志、截图、成功附件、文档审阅、启动说明与实际部署回执；因此最终ZIP哈希与候选不同。最终归档的全payload验证、另一个未安装目录的完整解包核对及冻结检查，以包外发布回执记录的实际结果为准。本文记录的是生成最终归档之前对同一运行时的独立重建。外部ZIP SHA与内嵌manifest SHA分别记录在包外回执，避免自包含循环。

交付包排除node_modules、工具链、浏览器和.lake缓存，保留历史材料及当前失败trace。普通阅读只需`node scripts/serve-static.mjs`；完整重建另需Python≥3.10（图生成／独立检查只使用标准库）。重新验证的固定npm与Lean准备步骤见根START-HERE。没有依赖缓存的首次安装需要获取锁定第三方依赖；本次只复用了明确列出的第三方缓存，不把项目构建复用当成独立重建。
