# Iteration10 · 最终验证

本文件只报告冻结候选01独立解包后的最终结果。候选ZIP为 **345,694,592字节**，SHA-256 **`401ce497de4fd890119e0c9aa8e248aff4edfae79d024c0d8644feffb4e02084`**；冻结清单SHA-256 **`f36519522d391b743c3220ece126b9c1da0f6d0636d7637a3adc1dfa6d9c1e6e`**。最终完整发布ZIP在保留同一冻结运行时的前提下加入本次报告和证据，外部身份另列，不把候选哈希冒充交付哈希。

## 实际结果

| 验证项 | 结果 |
| --- | --- |
| 固定依赖与数据重导出 | npm11.13.0重新ci；数据、Schema、所有新旧图与空间见证重导出／检查均退出0 |
| TypeScript与生产构建 | `npm run build`实际依次执行完整data:validate、tsc和Vite；退出0 |
| 全单元 | **405项，33文件，通过** |
| 完整生产浏览器 | **202项，通过** |
| 普通静态根与子路径 | **36项，通过** |
| 实际Firefox | **8项，通过** |
| 正式Lean与公理 | **497声明／299theorem**；仅`propext`、`Classical.choice`、`Quot.sound` |
| 冻结源码／数据／Lean／测试／关键输入 | **614文件**重建后及浏览器后均一致 |
| 生产dist | **194文件／7,978,023字节**，文件集合与字节差异0 |
| 原内容保留 | 25类inventory核对通过；38课、410旧段、191完整旧题及顺序、53旧SVG和全部旧ID保留 |

原生CLI实际结果：

- Lean executable: 8 positive and negative certificate cases passed.
- Lean executable: 9 accepted smoothing states and 12 rejected changes.
- Actual Lean Fox CLI: 9 accepted, 33 rejected; executable SHA-256 f1007032d16a518c9da766d11a5db1a094fe7e405e47c0836e3ed672c94678be.
- Actual Lean RIII CLI: 13 accepted, 12 rejected; max 1965.5 ms; executable SHA-256 f1007032d16a518c9da766d11a5db1a094fe7e405e47c0836e3ed672c94678be.

数学检查器二进制是在独立目录重编的，大小 **224,322,200字节**，SHA-256 **`f1007032d16a518c9da766d11a5db1a094fe7e405e47c0836e3ed672c94678be`**。相同哈希是重编后的比较结果，不是复制旧二进制。

## 每条正式命令

所有npm门禁由`npm exec --yes --package=npm@11.13.0 -- npm …`运行；完整argv、工作目录、环境覆盖、开始／结束UTC时间在[build-gates.json](../../evidence/iteration-10/independent/logs/build-gates.json)与[browser-gates.json](../../evidence/iteration-10/independent/logs/browser-gates.json)。下列秒数来自实际进程计时，未把后台等待写成数学工作。

| 命令阶段 | 退出码 | 秒 | 原始日志 |
| --- | ---: | ---: | --- |
| node-version | 0 | 0.006 | [node-version.log](../../evidence/iteration-10/independent/logs/node-version.log) |
| npm-version | 0 | 5.459 | [npm-version.log](../../evidence/iteration-10/independent/logs/npm-version.log) |
| lean-version | 0 | 0.155 | [lean-version.log](../../evidence/iteration-10/independent/logs/lean-version.log) |
| lake-version | 0 | 0.049 | [lake-version.log](../../evidence/iteration-10/independent/logs/lake-version.log) |
| npm-ci | 0 | 7.254 | [npm-ci.log](../../evidence/iteration-10/independent/logs/npm-ci.log) |
| formal-prepare | 0 | 9.946 | [formal-prepare.log](../../evidence/iteration-10/independent/logs/formal-prepare.log) |
| formal-verify | 0 | 136.795 | [formal-verify.log](../../evidence/iteration-10/independent/logs/formal-verify.log) |
| data-export | 0 | 17.057 | [data-export.log](../../evidence/iteration-10/independent/logs/data-export.log) |
| spatial-export | 0 | 6.881 | [spatial-export.log](../../evidence/iteration-10/independent/logs/spatial-export.log) |
| figures-export | 0 | 15.330 | [figures-export.log](../../evidence/iteration-10/independent/logs/figures-export.log) |
| witness-export | 0 | 7.239 | [witness-export.log](../../evidence/iteration-10/independent/logs/witness-export.log) |
| build | 0 | 52.007 | [build.log](../../evidence/iteration-10/independent/logs/build.log) |
| unit | 0 | 9.595 | [unit.log](../../evidence/iteration-10/independent/logs/unit.log) |
| freeze-rebuild | 0 | 0.187 | [freeze-rebuild.log](../../evidence/iteration-10/independent/logs/freeze-rebuild.log) |
| textbook-independent | 0 | 0.029 | [textbook-independent.log](../../evidence/iteration-10/independent/logs/textbook-independent.log) |
| route-independent | 0 | 0.030 | [route-independent.log](../../evidence/iteration-10/independent/logs/route-independent.log) |
| reference-independent | 0 | 0.027 | [reference-independent.log](../../evidence/iteration-10/independent/logs/reference-independent.log) |
| source-algebra-independent | 0 | 0.024 | [source-algebra-independent.log](../../evidence/iteration-10/independent/logs/source-algebra-independent.log) |
| cofactor-independent | 0 | 0.039 | [cofactor-independent.log](../../evidence/iteration-10/independent/logs/cofactor-independent.log) |
| cofactor-figures-independent | 0 | 0.041 | [cofactor-figures-independent.log](../../evidence/iteration-10/independent/logs/cofactor-figures-independent.log) |
| learning-export-consistency | 0 | 0.068 | [learning-export-consistency.log](../../evidence/iteration-10/independent/logs/learning-export-consistency.log) |
| course-enrichment-independent | 0 | 0.053 | [course-enrichment-independent.log](../../evidence/iteration-10/independent/logs/course-enrichment-independent.log) |
| course-figures-independent | 0 | 0.057 | [course-figures-independent.log](../../evidence/iteration-10/independent/logs/course-figures-independent.log) |
| history-schema-and-links | 0 | 0.157 | [history-schema-and-links.log](../../evidence/iteration-10/independent/logs/history-schema-and-links.log) |
| history-figures-independent | 0 | 0.034 | [history-figures-independent.log](../../evidence/iteration-10/independent/logs/history-figures-independent.log) |
| production-e2e | 0 | 695.226 | [production-e2e.log](../../evidence/iteration-10/independent/logs/production-e2e.log) |
| static | 0 | 80.746 | [static.log](../../evidence/iteration-10/independent/logs/static.log) |
| firefox | 0 | 29.553 | [firefox.log](../../evidence/iteration-10/independent/logs/firefox.log) |
| freeze-after-browser | 0 | 0.267 | [freeze-after-browser.log](../../evidence/iteration-10/independent/logs/freeze-after-browser.log) |

## 浏览器验收的实际范围

最终测试在独立新目录重建的生产dist上运行，生产服务由Playwright自己的webServer进程树启动。Chromium159.0.8154.6、Firefox159.0；端口分别为4173、4187／4188和4189，输出目录独立。JSON报告的unexpected、flaky和skipped均为0。使用实际鼠标／键盘和真实原生检查器；延迟场景只扣住真实Worker或HTTP结果，没有用虚构Lean接受替代。

新路径覆盖13历史节点的原文定位、边界和提示答案，8课24段16题、历史检索与键盘、错误深链接、课程／知识／证明往返，四图的实际加载／放大／下载SHA，390px深浅主题及导航不遮挡。实际鼠标创建三叶、送入同图推导、选中Fox矩阵、全镜像、历史绕行、撤销的结果保持由交叉符号检查，不只比较外形。

旧功能覆盖当前绘图与xyz、空间安全／中途碰撞／不确定连续运动、完整投影证据、Jones／Fox／Burau、手术、RII／单态／受限RIII、正确Fox接受后篡改系数的拒绝、取消与迟到File／Worker／HTTP隔离、静态不可用状态及完整Lean模块下载。数学定理假设与软件预算分别保留。

Firefox在本环境测得WebGL2不可用，实际验证了其回退阅读／数值编辑／Worker路径；Chromium另测得WebGL2可用。没有把两个引擎的截图或能力互换。Safari/WebKit和实体手机没有测试；390px指浏览器视口。真人教师、学生、真人审稿和教学场次均为0。

## 证据身份、截图与成功附件

保存了 **91份最终截图**和 **27份成功测试JSON观察附件**。截图索引为[independent/screenshot-index.json](../../evidence/iteration-10/independent/screenshot-index.json)，每项含候选身份、路径、大小和SHA。成功附件从Playwright原始JSON报告中解码另存[independent/observations/index.json](../../evidence/iteration-10/independent/observations/index.json)，保留原报告、用例、项目与内容哈希。它们不替代中文语义审阅，更不称为学生反馈。

结构化回执统一记录UTC；原始工具日志自身的时间显示格式保持原样。中文审阅日期按America/Los_Angeles记录。旧01–09 evidence若被历史测试写入，守卫将本次不同输出另存10后恢复继承字节；两阶段originalBytesRestored均为true。原始失败没有被新成功覆盖。

## 实际失败与修复

1. 开发数据同步曾遗漏新增小节的两个阅读完成度字段；改为从不可变09的course-study保留其他全部字段并重算计数。新SVG标题ID不符合原有可访问性契约，生成器改为每图唯一ID后重导出。原单元失败日志保留在development。
2. 新测试的JSON导入缺少Node24所需import attributes，首轮业务用例未加载；补明`with { type: 'json' }`后执行，不能把最初空收集当作通过。
3. 390px截图发现第六导航按钮遮挡阅读工具条；改为三列两行自动高度，并增加实际按钮边界和工具条不相交断言。17项新增／原阅读联合复验通过。
4. 首轮完整生产测试为**201通过／1失败**：旧余子式测试仅按Fox书名定位，新课程带来第二个不同页段的合法引用。修正为原确切页码且断言唯一，保留全部原证明／链接检查；定点2项通过，本次最终全202项再次通过。首轮截图、error-context与trace.zip保留。
5. 来源与图独立审阅修正了跨度推论的单结连通范围、Thomson会议／卷标日期，以及镜像图负系数标签位置。图的错误交叉和错误系数负例只改临时副本，取得预期拒绝，正式数据未被污染。
6. 环境恢复的Firefox首下载失败后改用官方镜像；构建／数学门禁的实际日志保留。部署准备的一次路径比较误用了相对Path父目录，纠正绝对工作目录后194份待部署dist与冻结清单完全相同；没有修改应用文件。

开发、冻结前、独立最终验收分别列目录。09冷基线的401单元和189dist仅说明输入可复建，不计为10的最终结果。本轮新增Lean声明／theorem／教学状态升级均为0。

完整内容与边界见[RELEASE-NOTES](RELEASE-NOTES.md)、[数学审查](MATHEMATICAL-REVIEW.md)、[课程审查](CURRICULUM-REVIEW.md)、[历史来源核读](HISTORY-SOURCE-REVIEW.md)及[独立解包](INDEPENDENT-UNPACK.md)。
