# Iteration 07 · 实际界面截图索引

**更新：候选02原目录回归的6张实际截图已追加至文末。原候选01与预冻结开发记录保留其原始来源；独立解包候选02浏览器回归仍在进行。**

记录时间：2026-12-05T05:00:33.682440+00:00。审阅者为教材代理；所有截图均来自真实 Chromium 自动化操作，真人参与者 **0**，教师 **0**、学生 **0**。本次只读现有图片，没有重新启动浏览器、占用服务器端口或编辑图片。

## 初次记录：候选01与预冻结开发来源

当前运行时已在 **2026-12-05 04:55:15 UTC** 冻结为候选02。本索引选取的前四张图来自**候选01**的原目录生产回归，后两张来自更早的独立开发审查；**均不得称为候选02新截图**。候选02最终截图须由根代理在其实际回归结束后另行加入，并注明运行记录。

前四张使用版本固定的 `release/screenshots` 路径。其原始文件名、原mtime和SHA-256均保存在[候选01截图保全记录](candidate01-screenshot-preservation.json)。候选01原目录生产回归的起止时间为 2026-12-05 04:32:15.778537—04:41:38.798535 UTC，来源见[执行记录](release/browser-gates.json)与[原始日志](release/production-e2e.log)。文件保全后的拷贝mtime不用于冒充拍摄时间；下表使用保全记录中的原mtime。

手机图的实际浏览器为 Chromium 159.0.8154.6。主审查始于 04:15:23.564 UTC，见[独立操作记录](curriculum/independent-ui-navigation.json)和[审查说明](independent-ui-navigation-review.md)；单独画布截图见[捕获日志](curriculum/capture-selected-edges-mobile.log)。这些开发记录证明记录中的具体操作，不替代冻结后的发布回归。

## 六张选图

| 场景 / 图片 | 实际画面与可支持的结论 | 运行来源 |
|---|---|---|
| [安全路径：确认应用之前](release/screenshots/motion-safe-before-confirmation.png) | 五边形只移动一个点至 (0,2,1)；两片绿色扫掠面、整路径通过文字与确认按钮同时可见，坐标输入仍是原点位。 | 候选01原目录完整生产浏览器回归；1440×1407 | 
| [起终合法而途中碰撞](release/screenshots/motion-intermediate-collision.png) | 同一两分支输入；红色阻挡边和扫掠面，精确时间 τ=1/2、位置 (0,0,0)、边1与边6明确可读，没有确认应用按钮。 | 候选01原目录完整生产浏览器回归；1440×1407 | 
| [近退化：未能认证](release/screenshots/motion-near-degenerate.png) | 目标 (0.5,2.5,1e-12)；橙色近退化扫掠与有理角度阈值未通过提示，页面明确不把 uncertain 当成已发现碰撞。 | 候选01原目录完整生产浏览器回归；1440×1407 | 
| [真实三叶的完整投影证据](release/screenshots/projection-complete-evidence.png) | 36点三叶；630边对=36邻接+591不交+3横截交叉。首交叉为界面边2/23，参数、深度、端口以及黄青空间高亮可见；证据只针对当前固定投影。 | 候选01原目录完整生产浏览器回归；1440×1162 | 
| [390px深色：长有理数局部滚动](curriculum/independent-fraction-mobile-dark.png) | 实际390×844视口。该次输入为P4作过小幅编辑的三叶；参数代码行保留为单行局部横滚。是否真实滚动由同次JSON中的 scroll offset=500、内容881/client235 支持，单张图片本身不证明交互。 | 预冻结独立开发可用性审查，04:15 UTC；390×844 | 
| [390px深色：回到空间查看两条边](curriculum/independent-selected-edges-mobile.png) | 该次重新载入未编辑的标准三叶；关闭证据面板后黄上穿边、青下穿边保留。实际画布元素截图364×361，来自390px页面；不是整页截图，也不是上一张编辑输入。 | 预冻结独立补充截图，04:17 UTC；364×361 | 

## 时间与文件身份

| 图片 | 原始记录时间（UTC） | SHA-256 |
|---|---|---|
| [安全路径：确认应用之前](release/screenshots/motion-safe-before-confirmation.png) | 2026-12-05T04:39:04.920985+00:00 | `553f9dd756aa99691097ea0cb81cb1d899af1ca827ba305cc1768bf230add5d8` |
| [起终合法而途中碰撞](release/screenshots/motion-intermediate-collision.png) | 2026-12-05T04:39:11.156916+00:00 | `3971971761fd2f4c9ad4507b62b3da8287cab06245e91ccd50e7ed893070d129` |
| [近退化：未能认证](release/screenshots/motion-near-degenerate.png) | 2026-12-05T04:39:16.868853+00:00 | `2975f763c47969743e0fef31af2e5305d61bd73baf5c593ada5a7fe6a3416c7b` |
| [真实三叶的完整投影证据](release/screenshots/projection-complete-evidence.png) | 2026-12-05T04:39:20.828809+00:00 | `a8727bec2d61931e2dda6b004ab473ec58aab20356773ef41a536e636533c4f3` |
| [390px深色：长有理数局部滚动](curriculum/independent-fraction-mobile-dark.png) | 2026-12-05T04:15:30.520676+00:00 | `b6e8a318f7640d3bbbf79b1e5791708de8ecd275cae1dcc400d4d1d9d07a4962` |
| [390px深色：回到空间查看两条边](curriculum/independent-selected-edges-mobile.png) | 2026-12-05T04:17:10.011578+00:00 | `3e72ed4c7528b16d6a7684c2354a82c9e132acb379331d2cba08d093819b2a1f` |

## 教学使用边界

运动截图中的 certified 是受支持的单顶点直线运动及其完整固定输入通过有理谓词检查；它不是任意拖动、所有空间同痕的判定程序，也不是 Lean 定理证书。blocked 给出实际碰撞，uncertain 只表示本检查器未完成认证，两者不能混称。

投影截图支持当前保存输入与固定投影的有限边对证据，不证明角度邻域中的稳定性。桌面图和手机补充图的输入并不完全相同，已在每行注明。下载、往返读位、历史和滚动等行为应查同次操作记录，不能只凭截图推断已测试全部功能。

## 初次记录中的候选02补入规则

初次记录时，候选02原目录与独立解包回归仍在执行，因此当时不填写尚未核实的完成状态。现已按下节追加原目录真实结果；独立解包回归状态仍待最终结果。上述候选01/开发标签、来源、时间和文件哈希全部保留；全局 `screenshots` 中可能被后续运行覆盖的同名文件不作为旧版本证据。

## 候选02：原目录最终生产截图（追加）

追加核对时间：2026-12-05T05:08:31.290736+00:00。以下6图来自候选02冻结后的**原目录**真实浏览器回归，固定保存于 `release-02/screenshots`。本轮完整浏览器流程实际起止为 **2026-12-05 04:55:31.603135—05:06:27.037106 UTC**；其中生产E2E为04:55:31.603384—05:05:15.259696 UTC。已读取[本轮browser-gates](release-02/browser-gates.json)和[production-e2e原始日志](release-02/production-e2e.log)：生产 **173通过**；另有[静态24通过](release-02/static.log)、[Firefox 5通过](release-02/firefox.log)。[浏览器后冻结核对](release-02/freeze-after-browser.log)记录运行时464份、dist171份保持一致。

截图收集回执为[artifact-collection.json](release-02/artifact-collection.json)，实际收集时间为 2026-12-05T05:07:02.033255+00:00。该次收集48项PNG/JSON/MD；历史路径的新输出另存后恢复原06内容。下表时间来自每项`originalMtimeNs`，SHA-256由当前固定路径文件重新计算并与回执比对。相同场景在两次运行可生成相同字节，图片哈希相同不用于推断来源；本轮归属同时依据实际执行记录、原mtime和收集回执。

本次只读取图片，没有运行新的浏览器。已重新实看本轮安全、碰撞、近退化、手机运动和手机投影5张；桌面投影图与此前已实看的候选01图片哈希完全相同。审查为代理自动化与代理读图，真人参与数仍为0。**独立解包候选02浏览器回归在本次追加时仍运行中，此处没有标记其通过。**

| 场景 / 当前候选02图片 | 实际画面与审查范围 | PNG尺寸 |
|---|---|---|
| [安全单点运动：待确认](release-02/screenshots/motion-safe-before-confirmation.png) | 5点闭曲线、目标(0,2,1)、两片绿色扫掠面及“确认应用已认证的移动”；原坐标仍在编辑区，已实看本轮图片。 | 1440×1407 |
| [合法端点之间的碰撞](release-02/screenshots/motion-intermediate-collision.png) | 两分支9点，目标(0,0,1)；t=1/2、原点与边1/6碰撞信息明确，红色扫掠面与阻挡边可见，没有确认应用按钮。已实看本轮图片。 | 1440×1407 |
| [近退化未能认证](release-02/screenshots/motion-near-degenerate.png) | 目标(0.5,2.5,1e-12)；橙色近退化面与保守阈值提示，明确“未能认证”不等于已经证明碰撞。已实看本轮图片。 | 1440×1407 |
| [固定投影完整证据](release-02/screenshots/projection-complete-evidence.png) | 36点三叶，630=36+591+3；首交叉边2/23、精确参数/深度/端口和黄青边高亮。此图与已逐张审读的候选01同场景图SHA-256完全相同，本轮来源按新回执单列。 | 1440×1162 |
| [390px深色运动见证](release-02/screenshots/motion-mobile-390.png) | 390px宽页面的整页截图；确认按钮、已检查条目、导入导出入口与绿色扫掠面均可读。已实看本轮图片，没有把整页像素高度误称设备视口高度。 | 390×1837 |
| [390px深色投影证据](release-02/screenshots/projection-mobile-390.png) | 390px宽页面的整页截图；完整边对计数与交叉1端口可读，长精确参数位于局部单行区域；静态图片本身不证明滚动动作。已实看本轮图片。 | 390×1647 |

| 候选02图片 | 原始mtime（UTC，纳秒字段） | SHA-256 |
|---|---|---|
| [安全单点运动：待确认](release-02/screenshots/motion-safe-before-confirmation.png) | 2026-12-05T05:02:39.321342218Z | `553f9dd756aa99691097ea0cb81cb1d899af1ca827ba305cc1768bf230add5d8` |
| [合法端点之间的碰撞](release-02/screenshots/motion-intermediate-collision.png) | 2026-12-05T05:02:45.305275930Z | `3971971761fd2f4c9ad4507b62b3da8287cab06245e91ccd50e7ed893070d129` |
| [近退化未能认证](release-02/screenshots/motion-near-degenerate.png) | 2026-12-05T05:02:51.165211013Z | `7a4417744e09d9ba7b884fa47adb1afa8e66ffe9713c8106513da8efd3b32a27` |
| [固定投影完整证据](release-02/screenshots/projection-complete-evidence.png) | 2026-12-05T05:02:54.601172955Z | `a8727bec2d61931e2dda6b004ab473ec58aab20356773ef41a536e636533c4f3` |
| [390px深色运动见证](release-02/screenshots/motion-mobile-390.png) | 2026-12-05T05:02:57.441141498Z | `e72f2474216e4fa702cb41c4b55c86b3ae4fe2a8a0f62729c0a7504dc64ee735` |
| [390px深色投影证据](release-02/screenshots/projection-mobile-390.png) | 2026-12-05T05:02:58.121133964Z | `34243adee8b70f2216e2569dc2fadc57fc1ee08d5cb5787c39f0cc8cfa742bfb` |

## 独立候选02最终收尾（根代理追加）

独立重建目录的完整门禁已于 **2026-12-05T05:16:20.208043+00:00** 实际结束：173生产、24静态、5Firefox全部通过，末次freeze保持464 runtime与171 dist逐字节相同。该结论来自[独立执行回执](independent-browser-02/browser-gates.json)、[原始生产日志](independent-browser-02/production-e2e.log)和[截图收集回执](independent-browser-02/artifact-collection.json)，取代本页先前时间点的“仍运行中”状态；前面的旧轮来源仍保留。

以下六张是从独立目录本轮实际写出的截图复制，未编辑像素。单张截图支持其可见画面，完整交互仍以同次测试/JSON为准。

| 独立截图 | 实际尺寸 | 原始mtime UTC | SHA-256 | 与原目录02比较 |
|---|---:|---|---|---|
| [motion-intermediate-collision.png](independent-browser-02/screenshots/motion-intermediate-collision.png) | 1440×1407 | 2026-12-05T05:12:42.486674+00:00 | `3971971761fd2f4c9ad4507b62b3da8287cab06245e91ccd50e7ed893070d129` | 与原目录02相同 |
| [motion-mobile-390.png](independent-browser-02/screenshots/motion-mobile-390.png) | 390×1837 | 2026-12-05T05:12:54.534541+00:00 | `e72f2474216e4fa702cb41c4b55c86b3ae4fe2a8a0f62729c0a7504dc64ee735` | 与原目录02相同 |
| [motion-near-degenerate.png](independent-browser-02/screenshots/motion-near-degenerate.png) | 1440×1407 | 2026-12-05T05:12:47.974613+00:00 | `2975f763c47969743e0fef31af2e5305d61bd73baf5c593ada5a7fe6a3416c7b` | 独立截图字节 |
| [motion-safe-before-confirmation.png](independent-browser-02/screenshots/motion-safe-before-confirmation.png) | 1440×1407 | 2026-12-05T05:12:36.530740+00:00 | `553f9dd756aa99691097ea0cb81cb1d899af1ca827ba305cc1768bf230add5d8` | 与原目录02相同 |
| [projection-complete-evidence.png](independent-browser-02/screenshots/projection-complete-evidence.png) | 1440×1162 | 2026-12-05T05:12:51.502574+00:00 | `a8727bec2d61931e2dda6b004ab473ec58aab20356773ef41a536e636533c4f3` | 与原目录02相同 |
| [projection-mobile-390.png](independent-browser-02/screenshots/projection-mobile-390.png) | 390×1647 | 2026-12-05T05:12:55.094534+00:00 | `34243adee8b70f2216e2569dc2fadc57fc1ee08d5cb5787c39f0cc8cfa742bfb` | 与原目录02相同 |
