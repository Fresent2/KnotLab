# KnotLab · Iteration10

可以从石片上的古绳读起，也可以在 Jones 课程里对照交叉图、平滑态和指数。课程共 38 课、439 节正文和 211 道附加题。[公开版](https://fresent2.github.io/KnotLab/)

## 直接打开随包生产站

解压后，在本目录执行（Node ≥22.12）：

```bash
node scripts/serve-static.mjs
```

打开以下入口，无需先安装npm依赖：

- [Jones 三图关系实验](http://127.0.0.1:4173/#course/jones-variable) 可切换三叶结、八字结和单个卷曲，在闭辫指定位置对照正交叉、负交叉与定向平滑。
- [结理论历史](http://127.0.0.1:4173/#history) 从史前绳索写到 2026 年，分为五个时期、44 篇故事，插图与原始出处随章呈现。
- [课程学院](http://127.0.0.1:4173/#academy)：保留7单元7问题路线；每门旧课ID与阅读入口不变。
- [同一张图的三条不变量路线](http://127.0.0.1:4173/#invariants)：现有Jones与Fox真实同图计算，二元Kauffman继续明确有限范围。
- [Fox证书可靠性](http://127.0.0.1:4173/#theorem/fox-certificate-soundness)：中文对象/前提/结论、逐步证明、实际类型、源码、公理与缺口。
- [一般Alexander余子式](http://127.0.0.1:4173/#theorem/alexander-cofactor-theorem)：沿用09的完整自然证明C，完整Lean仍缺。
- [自由绘图](http://127.0.0.1:4173/#draw)／[空间xyz](http://127.0.0.1:4173/#spatial)／[闭辫工作台](http://127.0.0.1:4173/#geometry)。

普通静态站可以计算、阅读证明与下载完整模块，不能执行本机Lean检查器。HTTP服务保留Worker、字体和资源相对路径；不要直接用file协议打开dist/index.html。子路径可执行 `node scripts/serve-static.mjs --port 4188 --base /knotlab/`，入口为 http://127.0.0.1:4188/knotlab/#history 。

## 建议的课程阅读顺序

1. 历史页的涡旋原子与结表 → `read-diagram`：区分研究动机、当前图与结型最小交叉数。
2. 局部变形节点 → `local-moves`：读完整窗内/窗外，区分有限证书与一般Reidemeister完备性。
3. 补空间群节点 → `diagram-wirtinger`：用S3商观察三叶群，再问普通交换化为何不够。
4. Fox节点 → `alexander-module`、`alex-minor`：先取指数核、看提升边与负字母层号，再看边界核、余子式和单位类。
5. Jones与括号节点 → `state-sum`、`invariant-test`：从全部真实闭合态理解多项式保留的信息。
6. 二元Kauffman及存在唯一性节点 → `jones-normalize`：明确Λ、F和单变量括号的不同定义、卷曲前提与代换环。

每站都可进入原文、相关课程、知识节点及同一注册证明页。目录支持问题/人物/年份搜索、阶段筛选、上下方向键/Home/End，390px可收起目录。新历史关系是人工依据文献整理的关系，不是Lean自动提取的依赖。

## 启用真实本机Lean核验

固定npm **11.13.0**，Lean/Lake与Mathlib **4.24.0**，不升级锁文件。完整数据导出、图生成及独立检查另需 **Python 3.10或更高版本**，这些Python脚本只用标准库，无需pip安装；仅查看随包静态站仍只需Node。本机须先有可用的Lean/Lake 4.24.0（通过elan安装，或将相应工具链加入PATH）；工具链不放入ZIP，`formal:prepare`准备锁定的第三方Lean依赖与缓存，不代替工具链安装。停止占用4173的静态服务后执行：

```bash
python3 --version
lean --version
lake --version
npm exec --yes --package=npm@11.13.0 -- npm ci --ignore-scripts
npm exec --yes --package=npm@11.13.0 -- npm run formal:prepare
LEAN_NUM_THREADS=2 npm exec --yes --package=npm@11.13.0 -- npm run formal:verify
npm exec --yes --package=npm@11.13.0 -- npm run data:export
npm exec --yes --package=npm@11.13.0 -- npm run figures:export
npm exec --yes --package=npm@11.13.0 -- npm run build
npm exec --yes --package=npm@11.13.0 -- npm run preview -- --port 4173
```

同一`.lake`不可同时运行Lake。预览服务提供真实原生桥接；正确当前Fox证书取得接受后，面板可改动一个矩阵系数并真实提交拒绝。旧接受不适用于已改输入。`KnotLab.FoxCheck.check_sound`的前提仍是`check c = true`，不自动覆盖整个几何到拓扑识别。

闭辫工作台的“RIII 当前输入”保留09受限三股协议：完整原词与相同窗外、六种严格高度型、两侧真实态账本，原生当前接受才可应用，支持撤销/重做。普通静态站明确显示核验不可用。

## 归档版本规模（09 与 Iteration 10 初版）

| 口径 | 09输入 | 10 初版 |
| --- | ---: | ---: |
| 章节／课程／单元／问题路线 | 8／38／7／7 | 8／38／7／7 |
| 正文小节／附加题／结构化手算例 | 410／191／38 | 434／207／38 |
| 教材SVG（计算或精确参数／示意） | 47（22／25） | 51（26／25） |
| 另列二元局部/卷曲SVG | 6 | 6 |
| 知识节点／原关系 | 85／229 | 85／229 |
| 来源作品／已核读所列范围 | 44／43 | 48／47 |
| 教学命题／固定实例 | 101／6 | 101／6 |
| 自然完整／完整匹配Lean | 96／49 | 96／49 |
| A／B／C／D／E | 49／13／34／5／6 | 49／13／34／5／6 |
| 技术审计声明／theorem | 497／299 | 497／299 |

新增历史页13节点（其中保留4个旧历史ID）、14条人工解释关系、13个带提示/答案的节点任务和4个跨时代比较问题，独立于207道课程附加题计数。本轮没有新增Lean定理，没有提高证明覆盖率。真人教师、学生、真人审稿和试用场次均为0。

四图分别展示同一十二点输入的全镜像系数、自由图覆盖前缀链、只切一个交叉的同影子比较，以及三叶全部八态/跨度。每图有完整输入、生成器、哈希和独立检查；V=1不被当作一般平凡结判别，覆盖图不假装带有完整二维结外部关系。

## 准确的软件预算

- 普通空间：1200点／8分支／256投影交叉。
- 完整精确计算：640点／4分支／12交叉；最多4096态，显示分页32态，完整下载不截断。
- Fox–Alexander只支持单结；实时Fox证书≤6交叉、≤5阶余子式、≤256KiB。
- 连续单点运动≤160点／4分支；只认证已实现的有限直线移动充分条件，不是通用同痕编辑器。
- 投影证据≤160点／4分支／128交叉、≤2,000,000字节。
- 受限RIII证书：3股、≤12交叉、≤16KiB。

普通自由编辑与认证模式保持区分；数学定理的量词不由这些工程预算替代。当前任意输入二元F求值器、通用Seifert配对、角度邻域证书及一般几何Lean接口仍未交付。

## 独立复核与交接

- [本轮课程审查](docs/iteration-10/CURRICULUM-REVIEW.md)、[数学范围审查](docs/iteration-10/MATHEMATICAL-REVIEW.md)、[历史来源审查](docs/iteration-10/HISTORY-SOURCE-REVIEW.md)。
- [最终验证](docs/iteration-10/VALIDATION.md)、[独立解包重建](docs/iteration-10/INDEPENDENT-UNPACK.md)和`evidence/iteration-10/`中的原始命令、退出码、截图、失败与修复。
- [下一轮可执行任务](NEXT-ITERATION-PROMPT.md)。旧轮次docs/evidence保留原字节，旧测试这次产生的输出另存本轮。

输入ZIP：321,076,679字节，SHA-256 `6a9f5af7c24582493a12a2d01aed029a445a190fa52ff3a88ec85b8a5b1f8b27`。
已核对5979份payload，无缺失、额外、重复或危险路径。最终10 ZIP的大小与外部SHA-256单列在包外发布回执；包内manifest校验全payload，避免自包含ZIP哈希循环。站点部署状态以本轮实际回执为准，不把既有地址当成新版本已发布的证据。
